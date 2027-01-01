<script>
  import { onMount } from 'svelte';
  import { gains } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
  import { calm } from '../lib/motion.js';

  // Five rods from edge to edge. The beads on each one cross over, all the way, when its word comes on the screen.
  const BEADS = 9, inks = ['var(--color-orange)', 'var(--color-navy)', 'var(--color-gold)', 'var(--color-navy)', 'var(--color-orange)'];
  let rows = [], moved = $state(gains.map(() => (calm ? BEADS : 0)));
  onMount(() => {
    if (calm) return;
    const io = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting: seen, boundingClientRect: b }) => {
      if (seen) moved[rows.indexOf(target)] = BEADS;
      else if (b.top > innerHeight / 2) moved[rows.indexOf(target)] = 0; // below the screen: ready to cross again
    }), { threshold: 0.7 });
    rows.forEach((row) => io.observe(row));
    return () => io.disconnect();
  });
</script>

<section id="benefits" class="overflow-hidden bg-white pt-28 short:pt-20! pb-[3.75rem]">
  <h2 class="wrap text-2xl font-bold">{t('What abacus practice trains')}</h2>
  <ul class="mt-1.5">
    {#each gains as g, i}
      <li class="flex min-h-[calc((100svh-10rem)/3)] flex-col justify-end">
        <div class="wrap grid items-end gap-x-10 gap-y-2 md:grid-cols-[1.7fr_1fr] short:grid-cols-[1fr_1fr]!">
          <h3 class="big text-[min(clamp(3.6rem,13vw,12.5rem),17svh)]">{t(g.name)}</h3>
          <p class="max-w-[24rem] pb-[0.6vw] text-xl max-[374px]:text-lg short:max-w-none! short:text-lg! leading-snug font-medium">{t(g.text)}</p>
        </div>
        <div bind:this={rows[i]} class="relative mt-3 h-[min(clamp(1.7rem,4vw,3.6rem),6svh)] [--b:clamp(2.4rem,5.2vw,4.7rem)]" aria-hidden="true">
          <div class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-peach"></div>
          {#each { length: BEADS } as _, k}
            <span class="bead absolute inset-y-0 left-0 w-(--b) transition-transform duration-700 ease-bead" style="background:{inks[i]}; transition-delay:{(moved[i] ? k : BEADS - k) * 55}ms; transform:translateX({k < moved[i] ? `calc(var(--b) * ${k - 0.5})` : `calc(100vw - var(--b) * ${BEADS - k - 0.5})`})"></span>
          {/each}
        </div>
      </li>
    {/each}
  </ul>
</section>
