<script>
  import Logo from '../lib/Logo.svelte';
  import { canEnquire } from '../lib/site.js';
  const links = [['#story', 'Our story'], ['#benefits', 'Benefits'], ['#programme', 'Programme'], ['#classes', 'Classes'], ['#play', 'Game'], ['#film', 'Film'], ['#questions', 'Questions']];
  const BEADS = 12;
  let y = $state(0), h = $state(1), open = $state(false), tall = $state(1);
  // The bar is a rod: its beads cross from right to left as the page is read.
  let read = $derived(Math.round(Math.min(1, y / Math.max(1, tall - h)) * BEADS));
  const measure = () => { tall = document.documentElement.scrollHeight; };
</script>

<svelte:window bind:scrollY={y} bind:innerHeight={h} onscroll={measure} onresize={measure} onkeydown={(e) => { if (e.key === 'Escape') open = false; }} />

<header class="fixed inset-x-0 top-0 z-50 bg-navy text-white">
  <nav class="wrap flex h-16 items-center gap-3 sm:gap-7" aria-label="Main">
    <a href="#top" class="mr-auto" aria-label="GenHance Abacus Academy, back to the top"><Logo /></a>
    <div class="hidden gap-5 xl:gap-7 text-lg font-semibold lg:flex">
      {#each links as [href, name]}<a {href} class="py-2 decoration-gold decoration-4 underline-offset-8 hover:underline">{name}</a>{/each}
    </div>
    <a href={canEnquire ? '#enquire' : '#play'} class="btn btn-gold min-h-11! px-6! max-[374px]:px-5! text-lg! sm:px-8!">{canEnquire ? 'Enquire' : 'Play'}</a>
    <button class="-mr-2 grid size-11 shrink-0 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label="Menu" onclick={() => (open = !open)}>
      <svg viewBox="0 0 24 24" class="size-7" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d={open ? 'M5 5L19 19M19 5L5 19' : 'M3 7H21M3 17H21'} /></svg>
    </button>
  </nav>
  {#if open}
    <div id="menu" class="wrap grid max-h-[calc(100svh-4.75rem)] overflow-y-auto pb-8 short:grid-flow-col short:grid-rows-4 short:pb-5! lg:hidden">
      {#each links as [href, name]}<a {href} class="big py-2 text-5xl" onclick={() => (open = false)}>{name}</a>{/each}
    </div>
  {/if}
  <div class="relative h-3 bg-navy" aria-hidden="true">
    <div class="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-peach"></div>
    {#each { length: BEADS } as _, i}
      <span class="bead absolute inset-y-0 w-6 bg-orange transition-[left] duration-500 ease-bead" style="left:{i < read ? `${i * 1.5}rem` : `calc(100% - ${(BEADS - i) * 1.5}rem)`}"></span>
    {/each}
  </div>
</header>
