<script>
  import { tick } from 'svelte';
  import { t } from '../lib/lang.svelte.js';
  let lang = $state('en'), playing = $state(false), video = $state();
  async function play(l) {
    lang = l;
    playing = true;
    await tick();
    video?.focus({ preventScroll: true });
    video?.play().catch(() => {});
  }
</script>

<section id="film" class="bg-deep pt-19 text-white">
  <h2 class="sr-only">{t('Our film')}</h2>
  <div data-block class={['relative mx-auto max-h-[calc(100svh-4.75rem)] w-full overflow-hidden sm:aspect-video', playing ? 'aspect-video' : 'aspect-3/4']}>
    {#if playing}
      {#key lang}
        <!-- svelte-ignore a11y_media_has_caption (captions are in the track below) -->
        <video bind:this={video} class="size-full" src="./media/film-{lang}.mp4" poster="./media/film.webp" controls playsinline>
          <track kind="captions" src="./media/film-{lang}.vtt" srclang="en" label="English" />
        </video>
      {/key}
    {:else}
      <img src="./media/film.webp" alt={t('Wooden beads of an abacus, close up')} width="1280" height="720" loading="lazy" class="size-full object-cover" />
      <!-- two beads on one rod, to pick the language -->
      <div class="absolute inset-x-0 bottom-[9%] flex flex-wrap items-center justify-center gap-3 sm:flex-nowrap sm:gap-0">
        <span class="absolute inset-x-0 top-1/2 hidden h-2 -translate-y-1/2 bg-peach sm:block" aria-hidden="true"></span>
        {#each [['en', 'Watch in English', 'one minute'], ['ta', 'தமிழில் பார்க்க', 'ஒரு நிமிடம்']] as [l, name, long], i}
          <button class={['bead relative grid h-[clamp(8rem,17vw,15rem)] w-[clamp(17rem,35vw,31rem)] content-center text-navy transition-transform duration-500 ease-bead focus-visible:underline focus-visible:decoration-4', i ? 'bg-peach font-tamil sm:hover:translate-x-6' : 'bg-gold sm:hover:-translate-x-6']} lang={l} onclick={() => play(l)}>
            <span class={['block font-extrabold', i ? 'text-[clamp(1.5rem,2.7vw,2.5rem)] leading-tight' : 'big text-[clamp(2.1rem,4vw,3.7rem)]']}>{name}</span><span class="mt-1 block text-lg font-semibold">{long}</span>
          </button>
        {/each}
      </div>
    {/if}
  </div>
</section>
