import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A burst of little beads from the middle of a box, for a right answer. */
export function burst(box, count = 18) {
  if (calm || !box) return;
  const colours = ['#e8590c', '#f59e0b', '#f8c9ae'];
  for (let i = 0; i < count; i++) {
    const bead = document.createElement('i');
    Object.assign(bead.style, {
      position: 'absolute', left: '50%', top: '42%', width: '26px', height: '20px', pointerEvents: 'none', zIndex: 5,
      background: colours[i % 3], clipPath: 'polygon(0 50%, 38% 0, 62% 0, 100% 50%, 62% 100%, 38% 100%)'
    });
    box.append(bead);
    const a = (i / count) * Math.PI * 2, r = 130 + Math.random() * 130;
    gsap.timeline({ onComplete: () => bead.remove() })
      .fromTo(bead, { xPercent: -50, yPercent: -50, scale: 0.4 }, { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8 - 40, rotation: gsap.utils.random(-200, 200), scale: 1, duration: 0.5, ease: 'power3.out' })
      .to(bead, { y: '+=170', opacity: 0, duration: 0.5, ease: 'power2.in' }, '-=0.08');
  }
}

let audio;
/** Short wooden knocks made in the browser, no sound files. */
export function sound(kind) {
  try {
    audio ??= new AudioContext();
    const notes = { bead: [[900, 0]], right: [[660, 0], [990, 0.09]], end: [[520, 0], [660, 0.12], [880, 0.24]] }[kind];
    for (const [pitch, wait] of notes) {
      const t = audio.currentTime + wait, osc = audio.createOscillator(), vol = audio.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch * 1.5, t);
      osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.03);
      vol.gain.setValueAtTime(0.16, t);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'bead' ? 0.07 : 0.22));
      osc.connect(vol).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  } catch { /* no sound on this device */ }
}
