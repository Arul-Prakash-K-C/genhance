<script>
  import Wall from '../lib/Wall.svelte';
  import { questions } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
</script>

<section id="questions" class="relative isolate overflow-hidden bg-white pt-[clamp(6rem,8vw,7rem)] short:pt-20! short:pb-6! pb-[clamp(4rem,8vw,7rem)] text-deep">
  <div class="absolute inset-0 -z-10 text-[#fdeadd]"><Wall value={2468} rods={4} class="size-full" /></div>
  <div class="wrap">
    <h2 class="big text-[clamp(3.6rem,11vw,10.5rem)] short:text-[3.4rem]!">{t('Parents ask')}</h2>
    <dl class="mt-10 short:mt-5! short:gap-x-8! short:columns-3! gap-x-14 sm:columns-2 lg:columns-3">
      {#each questions as [q, a]}
        <div class="mb-11 short:mb-6! break-inside-avoid">
          <dt class="big text-[2.1rem] short:text-[1.8rem]! leading-[0.95]! text-rust">{t(q)}</dt>
          <dd class="mt-2.5 short:mt-1.5! short:text-base! text-xl leading-snug font-medium">{t(a)}</dd>
        </div>
      {/each}
    </dl>
  </div>
</section>
