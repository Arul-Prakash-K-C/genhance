<script>
  import Logo from '../lib/Logo.svelte';
  import { canEnquire } from '../lib/site.js';
  import { swap, t, ui } from '../lib/lang.svelte.js';
  const links = [['#story', 'Our story'], ['#benefits', 'Benefits'], ['#programme', 'Programme'], ['#classes', 'Classes'], ['#play', 'Game'], ['#film', 'Film'], ['#questions', 'Questions']];
  const BEADS = 12;
  let y = $state(0), h = $state(1), open = $state(false), tall = $state(1);
  // The bar is a rod: its beads cross from right to left as the page is read.
  let read = $derived(Math.round(Math.min(1, y / Math.max(1, tall - h)) * BEADS));
  const measure = () => { tall = document.documentElement.scrollHeight; };
</script>

<svelte:window bind:scrollY={y} bind:innerHeight={h} onscroll={measure} onresize={measure} onkeydown={(e) => { if (e.key === 'Escape') open = false; }} />

<header class="fixed inset-x-0 top-0 z-50 bg-navy text-white">
  <nav class="wrap flex h-16 items-center gap-3 sm:gap-7" aria-label={t('Main')}>
    <a href="#top" class="mr-auto" aria-label={t('GenHance Abacus Academy, back to the top')}><Logo /></a>
    <div class="links hidden gap-5 xl:gap-7 text-lg font-semibold lg:flex">
      {#each links as [href, name]}<a {href} class="py-2 decoration-gold decoration-4 underline-offset-8 hover:underline">{t(name)}</a>{/each}
    </div>
    <button class="min-h-11 shrink-0 border-2 border-peach/60 px-3 text-lg leading-none font-bold whitespace-nowrap hover:bg-white/10" lang={ui.lang === 'ta' ? 'en' : 'ta'} aria-label={ui.lang === 'ta' ? 'Read in English' : 'தமிழில் படிக்க'} onclick={swap}>{ui.lang === 'ta' ? 'English' : 'தமிழ்'}</button>
    <a href={canEnquire ? '#enquire' : '#play'} class="btn btn-gold min-h-11! text-lg! max-sm:hidden! sm:px-8!">{canEnquire ? t('Enquire') : t('Play')}</a>
    <button class="-mr-2 grid size-11 shrink-0 place-items-center lg:hidden burger" aria-expanded={open} aria-controls="menu" aria-label={t('Menu')} onclick={() => (open = !open)}>
      <svg viewBox="0 0 24 24" class="size-7" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d={open ? 'M5 5L19 19M19 5L5 19' : 'M3 7H21M3 17H21'} /></svg>
    </button>
  </nav>
  {#if open}
    <div id="menu" class="wrap grid max-h-[calc(100svh-4.75rem)] overflow-y-auto pb-8 short:grid-flow-col short:grid-rows-4 short:pb-5! lg:hidden">
      {#each links as [href, name]}<a {href} class="big py-2 text-5xl" onclick={() => (open = false)}>{t(name)}</a>{/each}
      <a href="#enquire" class="big py-2 text-5xl text-gold sm:hidden" onclick={() => (open = false)}>{t('Enquire')}</a>
    </div>
  {/if}
  <div class="relative h-3 bg-navy" aria-hidden="true">
    <div class="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-peach"></div>
    {#each { length: BEADS } as _, i}
      <span class="bead absolute inset-y-0 w-6 bg-orange transition-[left] duration-500 ease-bead" style="left:{i < read ? `${i * 1.5}rem` : `calc(100% - ${(BEADS - i) * 1.5}rem)`}"></span>
    {/each}
  </div>
</header>
