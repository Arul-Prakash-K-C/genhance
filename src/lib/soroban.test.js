import test from 'node:test';
import assert from 'node:assert/strict';
import { addMove, digitsOf, MODES, question, tap, valueOf } from './soroban.js';

test('digits and value are opposites', () => {
  for (const n of [0, 7, 15, 90, 12345]) assert.equal(valueOf(digitsOf(n, 5)), n);
});

test('tapping a bead moves it and every bead between it and the divider', () => {
  assert.equal(tap(0, 'upper'), 5);
  assert.equal(tap(7, 'upper'), 2);
  assert.equal(tap(0, 2), 3); // the third bead takes two others up with it
  assert.equal(tap(9, 1), 6); // the second bead brings the third and fourth down
  for (let d = 0; d < 10; d++) for (const b of ['upper', 0, 1, 2, 3]) {
    const n = tap(d, b);
    assert.ok(n >= 0 && n <= 9 && n !== d);
  }
});

test('moves match the book', () => {
  assert.equal(addMove(2, 2), 'direct');
  assert.equal(addMove(4, 3), 'small');
  assert.equal(addMove(7, 8), 'big');
  assert.equal(addMove(6, 7), 'combo');
});

test('every question is correct, solvable and starts unsolved', () => {
  for (const { id } of MODES) {
    let last = null;
    for (let i = 0; i < 3000; i++) {
      const q = question(id, i % 12, last);
      const [a, ...rest] = q.text.split(' ');
      let sum = Number(a);
      for (let k = 0; k < rest.length; k += 2) sum += (rest[k] === '+' ? 1 : -1) * Number(rest[k + 1]);
      assert.equal(sum, q.answer);
      assert.ok(q.answer >= 1 && q.answer <= 999 && q.answer !== q.start, q.text);
      assert.notEqual(q.text, last);
      if (id === 'flash') assert.ok(q.flash.length >= 3 && q.flash.every((n, k) => n !== q.flash[k - 1]));
      last = q.text;
    }
  }
});
