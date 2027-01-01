<script>
  import { onMount } from 'svelte';
  import Wall from '../lib/Wall.svelte';
  import { classParts } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
  import { calm } from '../lib/motion.js';

  // A page of a school maths notebook: squared paper, a red margin, and four things to look at.
  const pick = (not) => { let n; do n = 10 + Math.floor(Math.random() * 90); while (n === not); return n; };
  let card = $state(63), shown = $state(false), work = $state(482);
  function flip() {
    if (shown) card = pick(card);
    shown = !shown;
  }
  onMount(() => {
    if (calm) return;
    const timer = setInterval(() => { if (!document.hidden) work = 100 + Math.floor(Math.random() * 900); }, 2600);
    return () => clearInterval(timer);
  });
  const said = ['forty-two', 'seventeen', 'eighty', 'five'];
</script>

<section id="classes" class="paper pt-24 pb-8 short:pt-20! text-deep">
  <div class="inner">
    <h2 class="big text-[clamp(3.6rem,min(11vw,17svh),10.5rem)] short:text-[3.4rem]!">{t('In class')}</h2>

    <div class="mt-8 short:mt-3! short:grid-cols-4! short:gap-x-6! grid gap-x-16 gap-y-16 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-9">
      {#each classParts as c, i}
        <div class={[i % 2 && 'md:max-lg:mt-32 short:mt-0!', i > 1 && 'md:max-lg:-mt-16 short:mt-0!']}>
          <div class="flex h-64 short:h-[26svh]! items-end sm:h-80 lg:h-[clamp(9rem,56svh-12.5rem,20rem)]">
            {#if i === 0}
              <Wall value={work} rods={3} frame mark="var(--color-gold)" class="h-full bg-white text-orange" />
            {:else if i === 1}
              <button class="relative grid h-full w-64 short:w-full! place-items-center border-[6px] border-navy bg-gold sm:w-80 lg:w-full lg:max-w-72" onclick={flip} aria-label={shown ? t('The card showed {n}. Next card', { n: card }) : t('Flash card with beads. Tap to see its number')}>
                {#if shown}<span class="big text-[9rem] short:text-[4.5rem]! sm:text-[12rem] lg:text-[17svh]">{card}</span>
                {:else}<Wall value={card} rods={2} class="h-[74%] text-navy" />{/if}
                <span class="absolute bottom-1.5 text-base font-bold whitespace-nowrap short:bottom-0.5! short:text-sm!">{shown ? t('Next card') : t('Which number? Tap')}</span>
              </button>
            {:else if i === 2}
              <p class="w-full max-w-md text-[clamp(2.4rem,min(4.2vw,6.4svh),3.7rem)] short:text-[6svh]! text-rust" aria-hidden="true">
                {#each said as w, k}<span class="big block leading-[1.05]!" style="margin-left:{k * 1.6}rem">{t(w)}{k < 3 ? ',' : ''}</span>{/each}
              </p>
            {:else}
              <svg viewBox="0 0 200 224" class="h-full" aria-hidden="true">
                <path d="M84 8H116V32H84Z" fill="var(--color-navy)" /><circle cx="100" cy="126" r="86" fill="#fff" stroke="var(--color-navy)" stroke-width="16" />
                <path d="M100 126V48A78 78 0 0 1 178 126Z" fill="var(--color-gold)" />
                <g class="hand"><path d="M100 126V62" stroke="var(--color-navy)" stroke-width="7" /><path d="M72 70L92 59H108L128 70V74L108 85H92L72 74Z" fill="var(--color-orange)" /></g><circle cx="100" cy="126" r="9" fill="var(--color-navy)" />
              </svg>
            {/if}
          </div>
          <h3 class="big mt-5 text-[clamp(2.4rem,3.6vw,3.6rem)] short:mt-3! short:text-[2rem]!">{t(c.name)}</h3>
          <p class="mt-1 max-w-[25rem] short:text-lg! text-xl leading-snug font-medium">{t(c.text)}</p>
        </div>
      {/each}
    </div>

    <p class="mt-14 tiny:mt-6! tiny:text-xl! short:mt-5! short:max-w-none! short:text-lg! max-w-[36rem] text-2xl lg:mt-8 lg:max-w-[62rem] lg:text-xl leading-snug font-semibold">{t('Students work through our own books and practise at home. There is a test at the end of each level, and a certificate for finishing it.')}</p>
  </div>
</section>

<style>
  .paper {
    --sq: 2rem; --edge: clamp(2.6rem, 11vw, 11rem);
    background:
      linear-gradient(90deg, transparent var(--edge), #e0564b var(--edge) calc(var(--edge) + 2px), transparent calc(var(--edge) + 2px) calc(var(--edge) + 6px), #e0564b calc(var(--edge) + 6px) calc(var(--edge) + 8px), transparent calc(var(--edge) + 8px)),
      linear-gradient(#bfd6ee 1px, transparent 1px) 0 0 / var(--sq) var(--sq),
      linear-gradient(90deg, #bfd6ee 1px, transparent 1px) 0 0 / var(--sq) var(--sq),
      #fdfeff;
  }
  .inner { padding-left: calc(var(--edge) + clamp(1rem, 3.5vw, 3.5rem)); padding-right: clamp(1.25rem, 4.5vw, 4rem); max-width: 92rem; }
  .hand { transform-origin: 100px 126px; animation: tick 12s steps(12) infinite; }
  @keyframes tick { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .hand { animation: none; } }
</style>
