<script>
  // A flat, printed abacus that shows a real number. Fills its box as a background, or stands in a frame as a picture.
  // The colour comes from the text colour, so a section can tint it.
  import { beadsOf, digitsOf } from './soroban.js';
  let { value = 0, rods = 5, frame = false, mark = null, class: cls = '' } = $props();
  const GAP = 130, H = 424;
  let digits = $derived(digitsOf(value, rods));
  const y = (digit, id) => {
    const { upper, lower } = beadsOf(digit);
    return id === 4 ? (upper ? 98 : 44) : 166 + id * 56 + (id < lower ? 0 : 50);
  };
</script>

<svg viewBox={frame ? `-14 -14 ${rods * GAP + 28} ${H + 28}` : `0 0 ${rods * GAP} ${H}`} preserveAspectRatio={frame ? 'xMidYMid meet' : 'xMidYMid slice'} class={cls} aria-hidden="true">
  {#each digits as d, i}
    <g transform="translate({(i + 0.5) * GAP} 0)">
      <path d="M0 0V{H}" stroke="currentColor" stroke-width="7" />
      {#each [4, 0, 1, 2, 3] as id}
        <path class="bead" style="transform:translateY({y(d, id)}px); transition-delay:{i * 45}ms" fill={mark && i === rods - 1 && id === 4 ? mark : 'currentColor'} d="M-57 -4L-16 -26H16L57 -4V4L16 26H-16L-57 4Z" />
      {/each}
    </g>
  {/each}
  <path d="M0 131H{rods * GAP}" stroke={frame ? 'var(--color-navy)' : 'currentColor'} stroke-width="11" />
  {#if frame}<rect x="-6" y="-6" width={rods * GAP + 12} height={H + 12} fill="none" stroke="var(--color-navy)" stroke-width="16" />{/if}
</svg>

<style>
  .bead { transition: transform 0.7s cubic-bezier(0.3, 1.5, 0.5, 1); }
</style>
