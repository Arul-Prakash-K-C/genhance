<script>
  import { onMount } from 'svelte';
  import { stages } from '../lib/site.js';
  import { calm, ScrollTrigger } from '../lib/motion.js';

  // The logo, drawn as big as the page: one bead more on every rod.
  let stand, down = $state(calm);
  onMount(() => {
    if (calm) return;
    const t = ScrollTrigger.create({ trigger: stand, start: 'top 85%', once: true, onEnter: () => { down = true; } });
    return () => t.kill();
  });
</script>

<section id="programme" class="relative overflow-hidden content-start bg-peach pt-22 text-deep md:h-svh">
  <div class="wrap">
    <h2 class="big max-w-[9ch] text-[3.6rem] md:text-[clamp(3rem,min(9vw,26svh-6.6rem),8.5rem)]">One more bead at every step</h2>
    <p class="mt-3 max-w-[27rem] text-lg leading-snug md:max-w-[19rem] font-medium">The programme goes level by level. Each skill stands on the one before it, and a child moves on when they are ready.</p>
  </div>

  <ol bind:this={stand} class="wrap grid gap-x-[2.5vw] gap-y-12 pt-14 md:absolute md:inset-x-0 md:bottom-5 md:grid-cols-4 md:items-end md:pt-0">
    {#each stages as s, i}
      <li>
        <h3 class="big text-[clamp(2.6rem,3.7vw,3.7rem)] leading-[0.9]!">{s.name}</h3>
        <p class="mt-3 text-lg leading-snug font-medium">{s.text}</p>
        <div class="relative mt-6 flex gap-1 overflow-hidden md:flex-col-reverse md:gap-0 md:pt-8" aria-hidden="true">
          <span class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-navy md:inset-x-auto md:inset-y-0 md:left-1/2 md:h-auto md:w-2 md:-translate-x-1/2 md:translate-y-0"></span>
          {#each { length: i + 1 } as _, k}
            <span class={['bead relative aspect-[2.15] w-1/5 md:aspect-auto md:h-[min(13svh,9vw)] transition-transform duration-900 ease-bead md:w-full', i === 3 && k === 3 ? 'bg-gold' : 'bg-orange', !down && 'max-md:translate-x-[90vw] md:-translate-y-[70svh]']} style="transition-delay:{i * 130 + k * 90}ms"></span>
          {/each}
        </div>
      </li>
    {/each}
  </ol>
  <div class="mt-10 h-5 bg-navy max-md:invisible md:absolute md:inset-x-0 md:bottom-0 md:mt-0"></div>
</section>
