<script>
  // Same drawing as make_logo.py in the book project.
  let { class: cls = '' } = $props();
  const beads = [30, 50, 70, 90, 110].flatMap((x, i) => Array.from({ length: Math.min(i + 1, 4) }, (_, k) => [x, 99 - k * 17]));
</script>

<span class="inline-flex items-center gap-3 {cls}">
  <svg viewBox="0 0 140 124" class="h-[1em] w-auto shrink-0 text-[2.4rem] sm:text-[2.75rem]" aria-hidden="true">
    {#each [30, 50, 70, 90, 110] as x}<path d="M{x} 12V112" stroke="#f8c9ae" stroke-width="3" />{/each}
    <rect x="6" y="6" width="128" height="112" rx="14" fill="none" stroke="#e8590c" stroke-width="6" />
    {#each beads as [x, y]}<circle cx={x} cy={y} r="8.5" fill="#e8590c" />{/each}
    <circle cx="110" cy="31" r="8.5" fill="#f59e0b" />
  </svg>
  <span class="font-logo leading-none">
    <span class="block text-[1.45rem] font-extrabold tracking-[-0.03em]">GenHance</span>
    <span class="mt-1 block text-[0.62rem] font-bold whitespace-nowrap tracking-[0.171em] text-peach">ABACUS ACADEMY</span>
  </span>
</span>
