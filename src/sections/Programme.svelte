<script>
  import { onMount } from 'svelte';
  import { stages } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
  import { calm, ScrollTrigger } from '../lib/motion.js';

  // The logo, drawn as big as the page: one bead more on every rod.
  let stand, down = $state(calm);
  onMount(() => {
    if (calm) return;
    const t = ScrollTrigger.create({ trigger: stand, start: 'top 85%', once: true, onEnter: () => { down = true; } });
    return () => t.kill();
  });
</script>

<section id="programme" class="relative overflow-hidden content-start bg-peach pt-22 text-deep stairs:h-svh">
  <div class="wrap">
    <h2 class="big max-w-[9ch] text-[3.6rem] short:max-w-none! short:text-[3.2rem]! stairs:text-[clamp(3rem,min(9vw,26svh-6.6rem),8.5rem)]">{t('One more bead at every step')}</h2>
    <p class="mt-3 max-w-[27rem] text-lg leading-snug stairs:max-w-[19rem] close:max-w-[21vw]! close:text-base! short:max-w-none! font-medium">{t('The programme goes level by level. Each skill stands on the one before it, and a child moves on when they are ready.')}</p>
  </div>

  <ol bind:this={stand} class="wrap grid gap-x-[2.5vw] gap-y-12 pt-14 short:grid-cols-2 short:gap-x-12! short:gap-y-7! short:pt-6! stairs:absolute stairs:inset-x-0 stairs:bottom-5 stairs:grid-cols-4 stairs:items-end stairs:pt-0">
    {#each stages as s, i}
      <li>
        <h3 class="big text-[clamp(2.6rem,3.7vw,3.7rem)] leading-[0.9]!">{t(s.name)}</h3>
        <p class="mt-3 text-lg leading-snug font-medium close:text-base! short:mt-1.5!">{t(s.text)}</p>
        <div class="relative mt-6 short:mt-3! flex gap-1 overflow-hidden stairs:flex-col-reverse stairs:gap-0 stairs:pt-8" aria-hidden="true">
          <span class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-navy stairs:inset-x-auto stairs:inset-y-0 stairs:left-1/2 stairs:h-auto stairs:w-2 stairs:-translate-x-1/2 stairs:translate-y-0"></span>
          {#each { length: i + 1 } as _, k}
            <span class={['bead relative aspect-[2.15] w-1/5 short:w-1/8! stairs:aspect-auto stairs:h-[min(13svh,9vw)] close:h-[min(13svh,9vw,(100svh-27.5rem)/4.2)]! transition-transform duration-900 ease-bead stairs:w-full', i === 3 && k === 3 ? 'bg-gold' : 'bg-orange', !down && 'flat:translate-x-[90vw] stairs:-translate-y-[70svh]']} style="transition-delay:{i * 130 + k * 90}ms"></span>
          {/each}
        </div>
      </li>
    {/each}
  </ol>
  <div class="mt-10 h-5 bg-navy flat:invisible stairs:absolute stairs:inset-x-0 stairs:bottom-0 stairs:mt-0"></div>
</section>
