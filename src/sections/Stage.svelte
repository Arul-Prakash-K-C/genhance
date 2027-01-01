<script>
  import { onMount } from 'svelte';
  import Wall from '../lib/Wall.svelte';
  import { Abacus3D } from '../lib/abacus3d.js';
  import { canEnquire } from '../lib/site.js';
  import { t } from '../lib/lang.svelte.js';
  import { ScrollTrigger } from '../lib/motion.js';

  // The opening: an abacus to play with, and a wall of giant beads behind it that always shows the same number.
  // Scrolling floods the stage with a new ink each time, through a hole the shape of a bead.
  const START = 12345; // one bead more on every rod, like the logo
  const scenes = [
    { value: START, ink: 'var(--color-orange)', wall: '#f0681b', paint: { frame: '#0b2545', bead: '#fff3ea', mark: '#ffc02e' } },
    { value: 50505, ink: 'var(--color-gold)', wall: '#f9b13a', paint: { frame: '#0b2545', bead: '#e55300', mark: '#fff6ee' }, word: 'Touch', text: 'Children slide real beads. A number stops being a mark on paper and becomes something they can hold.' },
    { value: 97531, ink: 'var(--color-peach)', wall: '#fbd8c4', paint: { frame: '#0b2545', bead: '#e55300', mark: '#f79a00' }, word: 'See', text: 'Every number has its own shape on the abacus. With practice they read the beads at a glance, without counting.' },
    { value: 97531, ink: 'var(--color-navy)', wall: '#12315a', paint: { frame: '#5b7aa6', bead: '#ff8a4a', mark: '#ffc02e' }, word: 'Think', text: 'The abacus goes away and the picture stays. They move the beads in their head and say the answer.', ghost: 1 }
  ];
  const hole = (s) => `polygon(${[[-50, 0], [-12, -50], [12, -50], [50, 0], [12, 50], [-12, 50]].map(([x, y]) => `${50 + x * s}% ${50 + y * s}%`).join(',')})`;

  let section, canvas, title, abacus;
  let step = $state(0), value = $state(START), failed = $state(false);

  function place(turn = 0) {
    if (!abacus) return;
    const wide = innerWidth >= 900 || innerWidth / innerHeight >= 1.2, ghost = scenes[step].ghost ?? 0;
    // on a phone the abacus fills the space between the menu bar and the headline
    const H = canvas.clientHeight, from = document.querySelector('header').offsetHeight + 8, to = title.offsetTop - 10;
    const high = { x: 0, y: 0.5 - (from + to) / 2 / H, width: 0.86, height: Math.min(0.36, (to - from) / H) };
    if (!step) abacus.pose(wide ? { x: 0.2, y: 0.075, width: 0.5, height: 0.56, rx: 0.14, ry: -0.3, ghost } : { ...high, rx: 0.12, ry: -0.18, ghost });
    else abacus.pose({ ...(wide ? { x: 0.2, y: -0.12, width: 0.5, height: 0.6 } : high), rx: 0.12, ry: 0.4 - turn * 0.75, ghost });
  }

  function go(n) {
    if (n === step) return;
    step = n;
    value = scenes[n].value;
    abacus?.set(value);
    abacus?.paint(scenes[n].paint);
  }

  onMount(() => {
    try {
      abacus = new Abacus3D(canvas, { rods: 5, value: START, colours: scenes[0].paint, onChange: (v) => { value = v; } });
    } catch { failed = true; }
    place();
    const scroll = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress: p }) => { go(Math.round(p * 3)); place(p); }
    });
    const size = () => place(scroll.progress);
    addEventListener('resize', size);
    document.fonts.ready.then(size);
    return () => { scroll.kill(); removeEventListener('resize', size); abacus?.destroy(); };
  });
</script>

<section id="top" data-scenes={scenes.length} bind:this={section} class="relative h-[420vh] bg-orange">
  <div class="sticky top-0 h-svh overflow-hidden">
    {#each scenes as s, i}
      {#if i}<div class="absolute inset-0 transition-[clip-path] duration-900 ease-bead" style="background:{s.ink}; clip-path:{hole(step >= i ? 2 : 0)}"></div>{/if}
    {/each}
    <div class="absolute inset-0 transition-colors duration-700" style="color:{scenes[step].wall}"><Wall {value} class="size-full" /></div>

    {#each scenes as s, i}
      {#if s.word}
        <p class={['big pointer-events-none absolute bottom-[max(21svh,4svh+7.5rem)] left-[clamp(1.25rem,4.5vw,4rem)] text-[45vw] leading-[0.8]! transition-[translate,opacity] duration-700 ease-bead wide:top-28 wide:bottom-auto wide:text-[min(34vw,68svh)] short:top-20! short:text-[min(34vw,58svh)]!', i === 3 ? 'text-gold' : 'text-deep', step !== i && 'invisible translate-y-16 opacity-0']} aria-hidden="true">{t(s.word)}</p>
      {/if}
    {/each}

    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas bind:this={canvas} class="absolute inset-0 size-full touch-pan-y" role="img" aria-label={t('Abacus with sliding beads, showing {n}', { n: value })}></canvas>

    <div class={['wrap pointer-events-none absolute inset-0 text-deep transition-opacity duration-300 tall:flex tall:flex-col tall:justify-end tall:pb-5', step && 'invisible opacity-0']}>
      <h1 bind:this={title} class="big">
        <span class="block text-[7vw] leading-none wide:pt-[17svh] short:pt-[5.6rem]! wide:text-[3.4vw]">{t('Small beads.')}</span>
        <span class="block text-[min(24vw,11.5svh)] text-white wide:absolute wide:bottom-[4.5svh] wide:left-[clamp(1.25rem,4.2vw,3.8rem)] wide:text-[min(16.6vw,33svh)] short:text-[min(14vw,26svh)]! wide:whitespace-nowrap">{t('Big confidence.')}</span>
      </h1>
      <div class="intro mt-3 wide:mt-4 wide:max-w-[25rem] short:mt-2! short:max-w-[40vw]!">
        <p class="text-xl leading-snug font-semibold wide:text-2xl short:text-lg!">{t('GenHance Abacus Academy teaches abacus and mental maths. Children start with beads they can touch and learn to work out sums in the mind.')}</p>
        <div class="pointer-events-auto mt-4 short:mt-2! flex w-fit flex-wrap gap-2">
          {#if canEnquire}<a href="#enquire" class="btn btn-navy">{t('Ask about classes')}</a>{/if}
          <a href="#play" class={['btn', canEnquire ? 'btn-white' : 'btn-navy']}>{t('Play')}</a>
        </div>
        {#if !failed}<p class="tip mt-3 text-lg font-semibold short:hidden">{t('The beads show')} <b class="tabular-nums">{value.toLocaleString('en-IN')}</b>. {t('Tap one.')}</p>{/if}
      </div>
    </div>

    {#each scenes as s, i}
      {#if s.word}
        <p class={['pointer-events-none absolute bottom-[4svh] left-[clamp(1.25rem,4.5vw,4rem)] max-w-[min(25rem,85vw)] short:max-w-[38vw]! text-xl leading-snug font-semibold transition-opacity duration-300 wide:bottom-[9svh] wide:text-2xl short:bottom-[6svh]! short:text-lg!', i === 3 ? 'text-white' : 'text-deep', step === i ? 'delay-300' : 'invisible opacity-0']}><span class="sr-only">{t(s.word)}. </span>{t(s.text)}</p>
      {/if}
    {/each}
  </div>
</section>
