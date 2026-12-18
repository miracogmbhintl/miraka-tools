import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { BOOKING_URL, discountCode } from '../../lib/bonus';
import { translator } from '../../lib/i18n';
import { UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';
import { EMAIL, line, mailReady, office, sendMail } from '../../server/mail';

const GAMES = ['Tic Tac Toe', 'Snake', 'Ampersand Run', 'City Courier'];

/** Sends the discount code from the hidden bonus. The code only goes out by email, so the address has to be real. */
export const POST: APIRoute = async ({ request, locals, url }) => {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown> | null;
  const t = translator(body?.lang === 'de' ? 'de' : 'en');
  try {
    await guard(request, url, locals, 'bonus', t('Too many requests in a short time. Try again in a minute.'));
    if (line(body?.trap, 10)) return json({ ok: true });
    const email = line(body?.email, 200);
    if (!EMAIL.test(email)) throw new UserError(t('Enter a valid email address.'));
    if (!mailReady()) return json({ unavailable: true }, 503);

    const game = GAMES.find((g) => g === body?.game) ?? 'Miraka Tools';
    if (body?.kind === 'call') {
      const asked = await sendMail({ to: office(), reply_to: email, subject: 'Miraka Tools: free consulting call', text: `Someone found the hidden bonus and would like the free 20-minute call. Please suggest a time.\nEmail: ${email}\nGame: ${game}` });
      return asked ? json({ ok: true }) : json({ unavailable: true }, 502);
    }
    const code = await discountCode(email, getSecret('RESEND_API_KEY')!);
    // Miraka gets the code first: a code that nobody can look up would be worthless.
    const recorded = await sendMail({ to: office(), reply_to: email, subject: `Miraka Tools: ${code}`, text: `10% discount code: ${code}\nEmail: ${email}\nGame: ${game}\nMay be contacted about a project: ${body?.contact === true ? 'yes' : 'no'}` });
    const sent = recorded && (await sendMail({
      to: email, reply_to: office(), subject: t('Your 10% discount code from Miraka & Co.'),
      text: `${t('You found the hidden bonus')}.\n\n${t('Your code: {code}', { code })}\n\n${t('It gives you 10% off your next project with us. Mention it when you contact us: {email}', { email: office() })}${BOOKING_URL ? `\n\n${t('Would you rather talk first? Book a free 20-minute call: {url}', { url: BOOKING_URL })}` : ''}\n\nMiraka & Co. GmbH\nhttps://www.miraka.ch`,
    }));
    return sent ? json({ ok: true }) : json({ unavailable: true }, 502);
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    console.error('[bonus]', e instanceof Error ? e.message : e);
    return json({ unavailable: true }, 500);
  }
};
