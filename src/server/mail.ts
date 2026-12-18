import { getSecret } from 'astro:env/server';

export const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;
export const line = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max) : '');
export const office = () => getSecret('CONTACT_TO') || 'office@miraka.ch';
/** Without both secrets the forms fall back to a prefilled email. */
export const mailReady = () => !!(getSecret('RESEND_API_KEY') && getSecret('CONTACT_FROM'));

export async function sendMail(mail: { to: string; reply_to?: string; subject: string; text: string; attachments?: { filename: string; content: string }[] }): Promise<boolean> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15_000),
    headers: { Authorization: `Bearer ${getSecret('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...mail, to: [mail.to], from: getSecret('CONTACT_FROM') }),
  });
  if (!res.ok) console.error('[mail] service answered', res.status);
  return res.ok;
}
