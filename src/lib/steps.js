// The whole page moves from one stop to the next. One scroll, swipe or arrow key goes to the next stop and always finishes there.
// Where the stops are:
//   a section with data-scenes="4"      four stops along it (the opening film)
//   a list with data-stops="center"     one stop for each item, in the middle of the screen
//   every other section                 its top, and then whole blocks at a time until all of it has been seen
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const NEAR = 2; // pixels that still count as "at" a stop
const AIR = 20; // space between the menu bar and a block
const DOWN = ['ArrowDown', 'PageDown', ' '], UP = ['ArrowUp', 'PageUp'];
const BLOCKS = '[data-block], li, dl > div, details, form, div:has(> h3), h1, h2, h3, p, img, video, .btn';

const bar = () => document.querySelector('header > nav').offsetHeight + (document.querySelector('header > nav ~ div[aria-hidden]')?.offsetHeight ?? 0);
/** How far the reveal animation (motion.js) still holds this element below its real place. */
const shift = (el) => { const r = el.closest('[data-reveal] > *'); return r ? new DOMMatrixReadOnly(getComputedStyle(r).transform).m42 : 0; };
const box = (el) => { const b = el.getBoundingClientRect(), y = scrollY - shift(el); return { top: b.top + y, bottom: b.bottom + y }; };

/** What must be read in a section, as blocks that are never cut in two. A picture with data-skip is only decoration. */
function blocksOf(section) {
  const all = [...section.querySelectorAll(BLOCKS)].filter((el) => el.offsetHeight > 4 && !el.closest('[aria-hidden=true], [data-skip]') && !el.parentElement.closest(BLOCKS));
  // a block taller than the screen (the game on a phone) is read part by part
  const parts = all.flatMap((el) => (el.matches('[data-block]') && el.children.length > 1 && el.offsetHeight > innerHeight - bar() - AIR ? [...el.children] : [el]));
  return parts.map(box).sort((a, b) => a.top - b.top);
}

/** The scroll position where this block starts the screen, without half of another block above or beside it. */
function startOf(blocks, b, nav) {
  const top = Math.min(b.top, ...blocks.filter((o) => o.top < b.top - 1 && o.bottom > b.top + 1).map((o) => o.top));
  const above = Math.max(-Infinity, ...blocks.filter((o) => o.bottom <= top + 1).map((o) => o.bottom));
  return top - nav - Math.max(0, Math.min(AIR, top - above - 4));
}

function stopsOf(section) {
  const vh = innerHeight, nav = bar(), { top, bottom } = box(section), end = bottom - vh;
  if (section.dataset.scenes) {
    const n = section.dataset.scenes - 1;
    return Array.from({ length: n + 1 }, (_, i) => top + ((end - top) * i) / n);
  }
  const list = section.querySelector('[data-stops=center]');
  if (list) return [...list.children].map((li) => { const b = box(li); return (b.top + b.bottom - vh) / 2; });
  const blocks = blocksOf(section);
  if (!blocks.length || end <= top + NEAR) return [top];
  const first = blocks[0].top, last = Math.max(...blocks.map((b) => b.bottom)), room = vh - nav;
  // everything fits on one screen: put it in the middle of the space under the menu bar
  if (last - first <= room - AIR) return [Math.max(Math.min(top, first - nav - AIR), Math.min(end, (first + last - vh - nav) / 2))];
  const out = [Math.min(top, first - nav - AIR)];
  for (let y = out[0], i = 0; i < 40; i++) {
    const cut = blocks.find((b) => b.bottom > y + vh); // the first block that is not all on the screen
    if (!cut) break;
    let to = startOf(blocks, cut, nav);
    if (to < y + 40) to = Math.min(y + room * 0.75, cut.bottom + AIR - vh); // taller than the screen: read on
    // the last stop of a section: start it with a whole block as well
    if (to > end) to = blocks.map((b) => startOf(blocks, b, nav)).find((p) => p > y + NEAR && p >= last + AIR - vh && p <= end + NEAR) ?? end;
    y = Math.min(to, end);
    if (y <= out.at(-1) + NEAR) break;
    out.push(y);
    if (y >= end) break;
  }
  return out;
}

const pages = () => document.querySelectorAll('main > section, [data-page], footer:not([data-page] footer)');

/** Adds a little space under long sections, so that their last stop can start with a whole block instead of half of one. */
function tidy() {
  const vh = innerHeight, nav = bar(), y = scrollY;
  for (const s of pages()) {
    if (s.dataset.scenes || s.querySelector('[data-stops]') || s.matches('[data-page]')) continue; // nothing may come after the footer
    s.style.transition = 'none'; // the new height must be there at once, also with the reduced motion rule in app.css
    s.style.paddingBottom = '';
    const blocks = blocksOf(s), end = box(s).bottom - vh;
    if (!blocks.length) continue;
    const last = Math.max(...blocks.map((b) => b.bottom));
    if (last - blocks[0].top <= vh - nav - AIR || blocks.some((b) => b.bottom - b.top > vh - nav)) continue;
    const at = blocks.map((b) => startOf(blocks, b, nav)).find((p) => p >= last + AIR - vh), more = at - end;
    if (more > 0 && more < vh * 0.5) s.style.paddingBottom = `${parseFloat(getComputedStyle(s).paddingBottom) + more}px`;
  }
  // taking the space away and putting it back can make the browser move the page: stay where we were
  if (Math.abs(scrollY - y) > 0.5) scrollTo({ top: y, behavior: 'instant' });
}

export function pageStops() {
  const max = document.documentElement.scrollHeight - innerHeight, out = [];
  for (const s of pages()) {
    for (const y of stopsOf(s)) {
      const p = Math.round(Math.min(max, Math.max(0, y)));
      if (!out.length || p > out.at(-1) + 24) out.push(p);
    }
  }
  if (max > out.at(-1) + 24) out.push(max);
  else out[out.length - 1] = Math.round(max);
  return out;
}

let go = null;
/** Moves the page to the stop that shows this element. */
export const goTo = (el) => go?.(el);

/** scene: milliseconds between two scenes of the opening. onLayout: called when heights on the page have changed. Call once for the page; gives back a function that stops it. */
export function steps({ scene = 1000, onLayout = () => {} } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, off = new AbortController();
  const on = (type, fn, passive = true) => addEventListener(type, fn, { passive, signal: off.signal });
  let raf = 0, tail = false, freeAt = 0, lastWheel = 0, lastSize = 0, touch = null, idle, tabbing = false;

  const next = (d) => {
    const s = pageStops(), y = scrollY;
    return d > 0 ? s.find((p) => p > y + NEAR) : s.findLast((p) => p < y - NEAR);
  };
  const nearest = (y) => pageStops().reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));

  function move(to) {
    cancelAnimationFrame(raf);
    clearTimeout(idle);
    tabbing = false;
    const from = scrollY, film = document.querySelector('[data-scenes]'), end = film.offsetHeight - innerHeight + NEAR, start = performance.now();
    const ms = still ? 1 : from <= end && to <= end ? scene : Math.min(1300, 650 + Math.abs(to - from) * 0.35);
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      scrollTo({ top: from + (to - from) * inOut(t), behavior: 'instant' });
      if (t < 1) raf = requestAnimationFrame(tick);
      else { raf = 0; freeAt = now + 350; settle(); }
    };
    raf = requestAnimationFrame(tick);
  }

  go = (el) => requestAnimationFrame(() => { tidy(); move(nearest(box(el).top - bar() - AIR)); });

  on('wheel', (e) => {
    if (e.ctrlKey || document.fullscreenElement || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.target.closest?.('textarea') && e.target.closest('textarea').scrollHeight > e.target.closest('textarea').clientHeight) return;
    const now = performance.now(), size = Math.abs(e.deltaY), gap = now - lastWheel;
    // A trackpad keeps sending a fading tail after the fingers lift: it belongs to the same scroll and must not start another move.
    // A new scroll comes after a pause, is clearly stronger, or is the steady turn of a mouse wheel.
    const fresh = gap > 160 || size > lastSize * 1.4 + 6 || (now > freeAt && size >= 80 && size === lastSize);
    lastWheel = now;
    lastSize = size;
    e.preventDefault();
    if (raf || size <= 1 || (tail && !fresh)) return;
    const to = next(Math.sign(e.deltaY));
    tail = to !== undefined;
    if (to !== undefined) move(to);
  }, false);

  on('keydown', (e) => {
    if (e.key === 'Tab') { tabbing = true; return; } // the browser brings the focused link into view: leave it there
    const d = DOWN.includes(e.key) && !e.shiftKey ? 1 : UP.includes(e.key) || e.key === ' ' ? -1 : 0;
    if (!d || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input, textarea, select, video, [role=spinbutton]')) return;
    if (e.key === ' ' && e.target.closest?.('a, button, summary')) return;
    e.preventDefault();
    const to = raf ? undefined : next(d);
    if (to !== undefined) move(to);
  }, false);

  on('touchstart', (e) => { touch = e.touches.length === 1 && !e.target.closest?.('input, textarea, video') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; });
  on('touchmove', (e) => {
    if (!touch || touch.free) return;
    const dx = touch.x - e.touches[0].clientX, dy = touch.y - e.touches[0].clientY;
    if (!touch.held) {
      // sideways lists scroll as usual, and so does pulling down at the very top
      if (Math.abs(dx) > Math.abs(dy) || (!raf && next(Math.sign(dy)) === undefined)) { touch.free = true; return; }
      touch.held = true;
    }
    if (e.cancelable) e.preventDefault();
    if (!touch.done && !raf && Math.abs(dy) > 24) {
      touch.done = true;
      const to = next(Math.sign(dy));
      if (to !== undefined) move(to);
    }
  }, false);
  const lift = () => { touch = null; settle(); };
  on('touchend', lift);
  on('touchcancel', lift);

  // links inside the page go straight to the first stop of their section
  on('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]'), el = a && document.querySelector(a.getAttribute('href'));
    if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const top = box(el).top, s = pageStops();
    move(s.find((p) => p >= top - bar() - AIR - NEAR) ?? s.at(-1));
    history.replaceState(null, '', a.getAttribute('href'));
    el.tabIndex = -1;
    el.style.outline = 'none';
    el.focus({ preventScroll: true });
  }, false);

  // The scrollbar or a new window size can still leave the page between two stops: finish the move.
  function settle() {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (raf || touch || tabbing || document.fullscreenElement) return;
      const to = nearest(scrollY);
      if (Math.abs(to - scrollY) > NEAR) move(to);
    }, 160);
  }
  on('scroll', () => { if (!raf) settle(); });
  const lay = () => { tidy(); onLayout(); };
  on('resize', () => { lay(); settle(); });
  lay();
  // text that gets its font late, an opened answer or a started game changes the height of a section
  let soon;
  const again = () => { clearTimeout(soon); soon = setTimeout(() => (raf ? again() : lay()), 60); };
  const sizes = new ResizeObserver(again);
  pages().forEach((s) => sizes.observe(s));

  return () => { off.abort(); sizes.disconnect(); clearTimeout(soon); cancelAnimationFrame(raf); clearTimeout(idle); go = null; };
}
