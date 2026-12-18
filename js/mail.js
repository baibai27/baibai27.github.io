/* Sends a contact message through Web3Forms (https://web3forms.com).
   Web3Forms emails it to the inbox the access key was created with; replying
   to that email replies to the visitor. No account connection to expire. */
import { site } from './content.js';

/* Turn the service's replies into something a visitor can read. The raw reply goes to the console for debugging. */
function friendly(status, text) {
  if (status === 429 || /limit|too many/i.test(text)) return 'too many messages right now — please try again later';
  if (status >= 500) return 'the mail service is down right now';
  return 'the message could not be delivered';
}

export async function sendMail({ name, email, message }) {
  // Sent as plain form data (like Web3Forms' own snippet): a JSON body would make the browser send a
  // CORS preflight request first, which Web3Forms' firewall rejects.
  const body = new FormData();
  body.append('access_key', site.mail.web3formsKey);
  body.append('subject', `Portfolio message from ${name}`);
  body.append('from_name', `${site.osName} portfolio`);
  body.append('name', name);
  body.append('email', email); // Web3Forms sets this as the reply-to address
  body.append('message', message);
  let res;
  try {
    res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body });
  } catch {
    throw new Error('no internet connection');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    console.warn(`[mail] Web3Forms ${res.status}: ${data.message || '(no message)'}`);
    throw new Error(friendly(res.status, data.message || ''));
  }
}
