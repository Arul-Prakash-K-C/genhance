<script>
  import { onMount } from 'svelte';
  import { ScrollTrigger } from './lib/motion.js';
  import { steps } from './lib/steps.js';
  import Nav from './sections/Nav.svelte';
  import Stage from './sections/Stage.svelte';
  import Story from './sections/Story.svelte';
  import Gains from './sections/Gains.svelte';
  import Programme from './sections/Programme.svelte';
  import Classes from './sections/Classes.svelte';
  import Game from './sections/Game.svelte';
  import Film from './sections/Film.svelte';
  import Questions from './sections/Questions.svelte';
  import Close from './sections/Close.svelte';

  onMount(() => {
    return steps({ scene: 1000, onLayout: () => ScrollTrigger.refresh() });
  });
</script>

<Nav />
<main>
  <Stage />
  <Story />
  <Gains />
  <Programme />
  <Classes />
  <Game />
  <Film />
  <Questions />
</main>
<Close />
