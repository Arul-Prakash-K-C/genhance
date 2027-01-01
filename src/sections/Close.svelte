<script>
  import Logo from '../lib/Logo.svelte';
  import Wall from '../lib/Wall.svelte';
  import { contact, showForm } from '../lib/site.js';
  import { mailLink, phoneOk, sendEnquiry } from '../lib/enquiry.js';
  import { t } from '../lib/lang.svelte.js';

  let name = $state(''), phone = $state(''), age = $state(''), note = $state(''), trap = $state(''), step = $state(''); // step: '', 'number', 'sending', 'sent' or 'failed'
  const calls = [contact.phone && [`tel:${contact.phone.replace(/[^+\d]/g, '')}`, 'Call {n}', contact.phone], contact.email && [`mailto:${contact.email}`, '{n}', contact.email]].filter(Boolean);
  // The wall behind the form shows the age as it is typed.
  let wall = $derived(Number(String(age).slice(0, 2)) || 0);
  async function send(e) {
    e.preventDefault();
    if (step === 'sending') return;
    if (!phoneOk(phone)) { step = 'number'; return; }
    step = 'sending';
    step = (await sendEnquiry({ name, phone, age, note }, trap)) ? 'sent' : 'failed';
    if (step === 'sent') name = phone = age = note = '';
  }
</script>

<div data-page class="grid min-h-svh grid-rows-[1fr_auto]">
<section id="enquire" class="relative isolate content-center overflow-hidden bg-orange text-deep">
  <div class="absolute inset-0 -z-10 text-[#f0681b]"><Wall value={wall} rods={4} class="size-full" /></div>
  <div class="wrap pt-28 pb-12 max-sm:pt-24 max-sm:pb-8 short:pt-20! short:pb-5!">
    <h2 class="big text-[clamp(3.6rem,11vw,10.5rem)] short:text-[4rem]! text-white">{t('Write to us')}</h2>
    {#if showForm}
      <!-- a fill-in-the-blanks line, like a page of a workbook -->
      <form class="mt-8 max-w-[64rem] short:mt-4!" onsubmit={send}>
        <p class="big text-[clamp(2.1rem,4.4vw,4rem)] leading-[1.25]! short:text-[2.4rem]!">
          <span class="block">{t('Hello, I am')} <input class="blank w-[min(8.5em,100%)]" name="name" autocomplete="name" aria-label={t('Your name')} placeholder={t('your name')} required bind:value={name} />.</span>
          <span class="block">{t('My child is')} <input class="blank w-[2.9em] text-center" name="age" type="number" inputmode="numeric" min="2" max="99" aria-label={t('Child’s age')} placeholder={t('age')} required bind:value={age} /> {t('years old.')}</span>
          <span class="block">{t('Call me on')} <input class="blank w-[min(7.5em,100%)]" name="phone" type="tel" autocomplete="tel" aria-label={t('Your phone number')} placeholder={t('phone number')} required bind:value={phone} />.</span>
          <input class="blank w-full" name="note" maxlength="1000" aria-label="{t('Your question')} {t('(optional)')}" placeholder={t('anything you want to ask?')} bind:value={note} />
        </p>
        <input class="absolute -left-[999rem]" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" bind:value={trap} />
        <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 short:mt-3!">
          <button class="btn btn-navy text-2xl!" disabled={step === 'sending'}>{step === 'sending' ? t('Sending…') : t('Send')}</button>
          <p class="min-h-7 max-w-[34rem] text-xl leading-snug font-bold text-white" role="status">{#if step === 'number'}{t('Please write a phone number with at least 10 digits.')}{:else if step === 'sent'}{t('Thank you! Your message has reached us. We will call you soon.')}{:else if step === 'failed'}{t('Sorry, the message was not sent. Please call us, or')} <a class="underline underline-offset-2" href={mailLink({ name, phone, age, note })}>{t('send it from your own email')}</a>.{/if}</p>
        </div>
        <p class="mt-3 max-w-[40rem] text-base leading-snug font-medium">{t('We use your details only to answer you. The form is delivered to our email by FormSubmit.')}</p>
      </form>
    {/if}
    {#if calls.length}<div class="mt-6 flex flex-wrap gap-2 short:mt-3!">{#each calls as [href, text, n]}<a {href} class="btn btn-white max-sm:px-6! max-sm:text-lg!">{t(text, { n })}</a>{/each}</div>{/if}
    {#if contact.address || contact.hours}<p class="mt-8 text-2xl leading-snug font-semibold">{contact.address}{#if contact.address && contact.hours}<br />{/if}{contact.hours}</p>{/if}
  </div>
</section>

<footer class="bg-navy text-white">
  <div class="wrap pt-10 pb-8 max-sm:pt-7 max-sm:pb-6 short:pt-5! short:pb-4!">
    <p class="big text-[clamp(1.9rem,6.1vw,5.8rem)] short:text-[2.2rem]! text-gold">{t('Small beads, big confidence!')}</p>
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
