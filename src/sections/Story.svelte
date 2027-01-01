<script>
  import { onMount } from 'svelte';
  import { story } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
  import { calm, ScrollTrigger } from '../lib/motion.js';

  // Two long words close up like beads on a rod, and what is left is our name.
  let words, joined = $state(calm);
  onMount(() => {
    if (calm) return;
    const t = ScrollTrigger.create({ trigger: words, start: 'top 45%', onEnter: () => { joined = true; }, onLeaveBack: () => { joined = false; } });
    return () => t.kill();
  });
</script>

{#snippet extra(letters)}<span class={['inline-grid overflow-hidden transition-[grid-template-columns,opacity] duration-1000 ease-bead', joined ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-55']}><span class="min-w-0 overflow-hidden">{letters}</span></span>{/snippet}

<section id="story" class="overflow-hidden bg-gold pt-[clamp(6rem,8vw,7rem)] short:pt-20! short:pb-6! pb-[clamp(4rem,8vw,7rem)] text-deep">
  <h2 class="wrap text-2xl font-bold">{t('Our story')}</h2>
  <div class="relative mt-6 short:mt-1!">
    <p bind:this={words} lang="en" class="big wrap relative flex flex-col items-start text-[23vw] leading-none! whitespace-nowrap md:flex-row md:text-[13.4vw] short:flex-row! short:text-[17svh]!" aria-hidden="true">
      <span class="flex items-baseline">Gen{@render extra('eration')}</span><span class={['flex items-baseline text-white transition-[margin] duration-1000 ease-bead', !joined && 'md:ml-[0.22em]']}>{@render extra('en')}Hance</span>
    </p>
    <span class="sr-only">{t('GenHance: generation and enhance.')}</span>
  </div>
  <div class="wrap mt-10 grid gap-x-14 gap-y-10 md:mt-14 md:grid-cols-3 short:mt-4! short:grid-cols-3! short:gap-x-8!">
    {#each story as s}
      <div>
        <h3 class="big text-[clamp(2.5rem,3.9vw,3.9rem)] short:text-[2.1rem]! leading-[0.92]!">{t(s.name)}</h3>
        <p class="mt-4 short:mt-2! short:text-lg! max-w-[27rem] text-xl leading-snug font-medium">{t(s.text)}</p>
      </div>
    {/each}
  </div>
</section>
