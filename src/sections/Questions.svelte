<script>
  import Wall from '../lib/Wall.svelte';
  import { questions } from '../lib/site.js';
</script>

<section id="questions" class="relative isolate overflow-hidden bg-white pt-[clamp(4rem,8vw,7rem)] pb-[clamp(4rem,8vw,7rem)] text-deep">
  <div class="absolute inset-0 -z-10 text-[#fdeadd]"><Wall value={2468} rods={4} class="size-full" /></div>
  <div class="wrap">
    <h2 class="big text-[clamp(3.6rem,11vw,10.5rem)]">Parents ask</h2>
    <dl class="mt-10 gap-x-14 sm:columns-2 lg:columns-3">
      {#each questions as [q, a]}
        <div class="mb-11 break-inside-avoid">
          <dt class="big text-[2.1rem] leading-[0.95]! text-rust">{q}</dt>
          <dd class="mt-2.5 text-xl leading-snug font-medium">{a}</dd>
        </div>
      {/each}
    </dl>
  </div>
</section>
