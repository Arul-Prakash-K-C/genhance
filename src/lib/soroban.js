// The rules of the abacus, with no drawing code: used by the 3D abacus and the game.

/** Beads of one digit: is the Upper Bead down, and how many Lower Beads are up. */
export const beadsOf = (digit) => ({ upper: digit >= 5, lower: digit % 5 });

export const digitsOf = (value, rods) => String(value).padStart(rods, '0').slice(-rods).split('').map(Number);
export const valueOf = (digits) => Number(digits.join(''));

/** The new digit after a tap on a bead. bead: 'upper', or 0 to 3 for the Lower Beads, counted from the divider. */
export function tap(digit, bead) {
  const { upper, lower } = beadsOf(digit);
  if (bead === 'upper') return digit + (upper ? -5 : 5);
  return (upper ? 5 : 0) + (bead < lower ? bead : bead + 1);
}

/** How to add d (1 to 9) on a rod that shows `digit`. */
export function addMove(digit, d) {
  if (digit + d <= 9) return d < 5 && (digit % 5) + d > 4 ? 'small' : 'direct';
  const friend = 10 - d;
  return friend < 5 && digit % 5 < friend ? 'combo' : 'big';
}

const direct = (a, b) => digitsOf(a, 2).every((x, i) => {
  const y = digitsOf(Math.abs(b), 2)[i];
  if (!y) return true;
  if (b > 0) return x + y <= 9 && addMove(x, y) === 'direct';
  return x >= y && !(y < 5 && x % 5 < y);
});

export const MODES = [
  { id: 'show', name: 'Show it', help: 'Make the number on the abacus.' },
  { id: 'sums', name: 'Bead maths', help: 'The first number is ready. Move the beads for the second.' },
  { id: 'flash', name: 'Flash mind', help: 'Numbers flash by. Add them in your mind, then show the total.' }
];

/**
 * One question: text to read, the number on the abacus at the start, the answer and a hint.
 * Flash questions also have the numbers to flash. Questions get harder as more are solved.
 */
export function question(mode, solved = 0, last = null, rng = Math.random) {
  const int = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  for (;;) {
    let q;
    if (mode === 'show') {
      const n = solved < 2 ? int(1, 9) : solved < 5 ? int(10, 99) : int(100, 999);
      q = { text: `${n}`, start: 0, answer: n, hint: 'A bead above the bar is worth 5. A bead below it is worth 1. Slide them to the bar.' };
    } else if (mode === 'sums') {
      const [lo, hi, from, to] = solved < 3 ? [1, 8, 1, 8] : solved < 7 ? [11, 88, 10, 66] : [100, 899, 11, 99];
      const a = int(lo, hi), b = (rng() < 0.5 ? -1 : 1) * int(from, to);
      if (a + b < 1 || a + b > 999 || (solved < 7 && (a + b > 99 || !direct(a, b)))) continue;
      q = { text: `${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, start: a, answer: a + b,
        hint: b > 0 ? 'Adding: slide beads towards the bar.' : 'Taking away: slide beads away from the bar.' };
    } else {
      const flash = Array.from({ length: Math.min(5, 3 + Math.floor(solved / 3)) }, () => (solved < 6 ? int(1, 9) : int(5, 30)));
      if (flash.some((n, i) => n === flash[i - 1])) continue; // the same number twice in a row would look like one
      q = { text: flash.join(' + '), flash, start: 0, answer: flash.reduce((a, b) => a + b), hint: `The numbers were ${flash.join(', ')}.` };
    }
    if (q.text !== last) return q;
  }
}
