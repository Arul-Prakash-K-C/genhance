// Sends the enquiry form to the academy's email through formsubmit.co, so the site needs no server of its own.
// The very first message from a new web address makes FormSubmit send an activation link to that email. Press it once.
import { contact } from './site.js';

export const phoneOk = (phone) => String(phone).replace(/\D/g, '').length >= 10;

const rows = ({ name, phone, age, note }) => ({ 'Parent': name.trim(), 'Phone': String(phone).trim(), 'Age of the child': String(age), 'Message': note.trim() || '(no message)' });

/** Gives true when the message was accepted. trap: a field that people do not see; only robots fill it in. */
export async function sendEnquiry(form, trap = '') {
  if (trap) return true;
  try {
    const answer = await fetch(`https://formsubmit.co/ajax/${contact.email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...rows(form), _subject: `New enquiry: ${form.name.trim()}`, _template: 'table', _captcha: 'false' }),
      signal: AbortSignal.timeout(20000)
    });
    const said = await answer.json();
    return answer.ok && String(said.success) === 'true';
  } catch { return false; }
}

/** The same message for the parent's own email app, if the form could not be sent. */
export const mailLink = (form) => `mailto:${contact.email}?subject=${encodeURIComponent('Enquiry about abacus classes')}&body=${encodeURIComponent(Object.entries(rows(form)).map(([k, v]) => `${k}: ${v}`).join('\n'))}`;
