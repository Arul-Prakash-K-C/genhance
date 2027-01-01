import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { TAMIL } from './tamil.js';
import { MODES, question } from './soroban.js';

const src = new URL('../', import.meta.url);
const pages = readdirSync(new URL('sections/', src)).map((f) => [f, readFileSync(new URL(`sections/${f}`, src), 'utf8')]);

test('every text on the pages has Tamil', () => {
  const missing = [];
  for (const [file, code] of pages) for (const [, text] of code.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) if (!(text in TAMIL)) missing.push(`${file}: ${text}`);
  assert.deepEqual(missing, []);
});

test('the words in site.js and the game have Tamil', () => {
  const site = readFileSync(new URL('lib/site.js', src), 'utf8').split('export const story')[1];
  const texts = [...site.matchAll(/'((?:[^'\\]|\\.)+)'/g)].map((m) => m[1]);
  assert.ok(texts.length > 40);
  for (const m of MODES) texts.push(m.name, m.help);
  for (let i = 0; i < 200; i++) for (const id of ['show', 'sums']) texts.push(question(id, i % 12).hint);
  assert.deepEqual([...new Set(texts)].filter((x) => !(x in TAMIL)), []);
});

test('the places for numbers are the same in both languages, and the Tamil is Tamil', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [en, ta] of Object.entries(TAMIL)) {
    assert.equal(holes(ta), holes(en), en);
    if (en !== 'years old.') assert.match(ta, /[\u0b80-\u0bff]/, en);
  }
});

test('no English is left outside t() in the pages', () => {
  const left = [];
  for (const [file, code] of pages) {
    const html = code.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
    for (const [, text] of html.matchAll(/>([^<>{}]*[A-Za-z]{3,}[^<>{}]*)</g)) if (!/=>|&&|===|Bead Rush|Tamil film voice|Piper|trained|eration|Hance|^Gen|nbsp/.test(text)) left.push(`${file}: ${text.trim()}`);
    for (const [, text] of html.matchAll(/(?:aria-label|placeholder|alt)="([^"{]*[A-Za-z]{3,}[^"{]*)"/g)) left.push(`${file}: ${text}`);
  }
  assert.deepEqual(left, []);
});
