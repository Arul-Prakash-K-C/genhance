<script>
  import Logo from '../lib/Logo.svelte';
  import Wall from '../lib/Wall.svelte';
  import { canWrite, contact, showForm } from '../lib/site.js';

  let parent = $state(''), age = $state(''), note = $state(''), said = $state('');
  const calls = [
    contact.phone && [`tel:${contact.phone.replace(/[^+\d]/g, '')}`, `Call ${contact.phone}`],
    contact.whatsapp && contact.email && [`mailto:${contact.email}`, 'Email us']
  ].filter(Boolean);
  // The wall behind the form shows the age as it is typed.
  let wall = $derived(Number(String(age).slice(0, 2)) || 0);

  // Nothing is stored: the form writes the message, and the parent sends it from their own WhatsApp or email.
  function send(e) {
    e.preventDefault();
    if (!canWrite) { said = 'Not connected yet. Add your WhatsApp number or email in src/lib/site.js.'; return; }
    const text = [`Hello GenHance Abacus Academy, I am ${parent.trim()}.`, `My child is ${age} years old and I would like to know about classes.`, note.trim()].filter(Boolean).join('\n');
    if (contact.whatsapp) {
      window.open(`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      said = 'WhatsApp is opening with your message. Press send there.';
    } else {
      location.href = `mailto:${contact.email}?subject=${encodeURIComponent('Abacus classes')}&body=${encodeURIComponent(text)}`;
      said = 'Your email app is opening with the message. Press send there.';
    }
  }
</script>

<div data-page class="grid min-h-svh grid-rows-[1fr_auto]">
<section id="enquire" class="relative isolate content-center overflow-hidden bg-orange text-deep">
  <div class="absolute inset-0 -z-10 text-[#f0681b]"><Wall value={wall} rods={4} class="size-full" /></div>
  <div class="wrap pt-28 pb-12 max-sm:pt-24 max-sm:pb-8 short:pt-20! short:pb-5!">
    <h2 class="big text-[clamp(3.6rem,11vw,10.5rem)] short:text-[4rem]! text-white">{showForm ? 'Write to us' : 'Come and try'}</h2>
    {#if showForm}
      <!-- a fill-in-the-blanks line, like a page of a workbook -->
      <form class="mt-8 max-w-[62rem]" onsubmit={send}>
        <p class="big text-[clamp(2.3rem,5vw,4.6rem)] leading-[1.25]!">
          <span class="block">Hello, I am <input class="blank w-[min(8.5em,100%)]" name="name" autocomplete="name" aria-label="Your name" placeholder="your name" required bind:value={parent} />.</span>
          <span class="block">My child is <input class="blank w-[2.4em] text-center" name="age" type="number" inputmode="numeric" min="2" max="99" aria-label="Your child’s age" placeholder="age" required bind:value={age} /> years old.</span>
          <input class="blank w-full" name="note" aria-label="Anything we should know (optional)" placeholder="anything we should know?" bind:value={note} />
        </p>
        <button class="btn btn-navy mt-8 text-2xl!">{contact.email && !contact.whatsapp ? 'Write the email' : 'Send on WhatsApp'}</button>
        <p class="mt-3 min-h-7 text-xl font-bold" role="status">{said}</p>
      </form>
    {:else if !calls.length}
      <a href="#play" class="btn btn-navy mt-8 short:mt-4! text-2xl!">Play Bead Rush</a>
    {/if}
    {#if calls.length}<div class="mt-6 flex flex-wrap gap-2">{#each calls as [href, name]}<a {href} class="btn btn-white">{name}</a>{/each}</div>{/if}
    {#if contact.address || contact.hours}<p class="mt-8 text-2xl leading-snug font-semibold">{contact.address}{#if contact.address && contact.hours}<br />{/if}{contact.hours}</p>{/if}
  </div>
</section>

<footer class="bg-navy text-white">
  <div class="wrap pt-10 pb-8 max-sm:pt-7 max-sm:pb-6 short:pt-5! short:pb-4!">
    <p class="big text-[clamp(1.9rem,6.1vw,5.8rem)] short:text-[2.2rem]! text-gold">Small beads, big confidence!</p>
    <div class="mt-8 max-sm:mt-6 short:mt-4! flex flex-wrap items-end justify-between gap-8 max-sm:gap-5 short:flex-nowrap!">
      <Logo />
      <p class="max-w-[38rem] leading-snug text-mist">
        Tamil film voice: <a class="underline underline-offset-2 hover:text-white" href="https://huggingface.co/tinisoft/piper-ta_IN-rasa_male-medium">Piper ta_IN “Rasa Male” by tinisoft</a> (pitch changed), trained on the AI4Bharat Rasa dataset, CC BY 4.0. Stock video and music: Mixkit.
      </p>
    </div>
  </div>
</footer>
</div>

<style>
  .blank { background: none; border: 0; border-bottom: 0.09em solid var(--color-deep); color: #fff; padding: 0 0.1em; line-height: 1; border-radius: 0; font: inherit; line-height: 1.05; }
  .blank::placeholder { color: var(--color-deep); opacity: 0.85; font-weight: 500; }
  .blank[type='number'] { appearance: textfield; }
  .blank::-webkit-inner-spin-button { appearance: none; }
</style>
