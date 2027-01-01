// English or Tamil. The choice is kept for the next visit. A link that ends in ?lang=ta opens the site in Tamil.
import { tick } from 'svelte';
import { TAMIL } from './tamil.js';

const first = () => {
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'ta' || asked === 'en') return asked;
  try { return localStorage.getItem('lang') === 'ta' ? 'ta' : 'en'; } catch { return 'en'; }
};

export const ui = $state({ lang: first() });

/** The text in the chosen language. {n} and {s} are filled in from `put`. */
export function t(text, put = {}) {
  const said = ui.lang === 'ta' ? (TAMIL[text] ?? text) : text;
  return said.replace(/\{(\w+)\}/g, (all, k) => put[k] ?? all);
}

function page() {
  document.documentElement.lang = ui.lang;
  document.title = t('GenHance Abacus Academy | Abacus and mental maths for children');
}
page();

/** Changes the language and keeps the reader at the same section, because Tamil texts are longer. */
export async function swap() {
  const here = [...document.querySelectorAll('main > section, #enquire')].findLast((s) => s.getBoundingClientRect().top <= innerHeight / 3);
  const from = here?.getBoundingClientRect().top ?? 0;
  ui.lang = ui.lang === 'ta' ? 'en' : 'ta';
  try { localStorage.setItem('lang', ui.lang); } catch { /* private window */ }
  page();
  await tick();
  if (here) scrollBy({ top: here.getBoundingClientRect().top - from, behavior: 'instant' });
  dispatchEvent(new Event('resize')); // the stops and the 3D abacus are measured again
}
