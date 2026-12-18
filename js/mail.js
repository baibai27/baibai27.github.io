/* Sends a message through EmailJS's REST endpoint (no SDK needed). */
import { site } from './content.js';

/* Turn EmailJS's replies into something a visitor can read. The raw reply goes to the console for debugging. */
function friendly(status, text) {
  if (/invalid grant|reconnect/i.test(text)) return 'the mail service is temporarily unavailable';
  if (status === 429 || /limit/i.test(text)) return 'too many messages right now — please try again later';
  if (status >= 500) return 'the mail service is down right now';
  return 'the message could not be delivered';
}

export async function sendMail({ name, email, message }) {
  const { service, template, publicKey, toName, toEmail } = site.email;
  let res;
  try {
    res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: service,
        template_id: template,
        user_id: publicKey,
        // Same parameter names the EmailJS template already uses.
        template_params: { form_name: name, form_email: email, to_name: toName, to_email: toEmail, message },
      }),
    });
  } catch {
    throw new Error('no internet connection');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.warn(`[mail] EmailJS ${res.status}: ${text}`);
    throw new Error(friendly(res.status, text));
  }
}
