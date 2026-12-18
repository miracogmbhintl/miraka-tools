import type { APIRoute } from 'astro';
import { translator } from '../../lib/i18n';
import { UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';
import { EMAIL, line, mailReady, office, sendMail } from '../../server/mail';

export const POST: APIRoute = async ({ request, locals, url }) => {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown> | null;
  const t = translator(body?.lang === 'de' ? 'de' : 'en');
  try {
    await guard(request, url, locals, 'contact', t('Too many requests in a short time. Try again in a minute.'));
    // Filled in only by bots. They get a normal answer and nothing is sent.
    if (line(body?.trap, 10)) return json({ ok: true });

    const name = line(body?.name, 120), email = line(body?.email, 200), tool = line(body?.tool, 80);
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 8000) : '';
    const attachment = typeof body?.attachment === 'string' ? body.attachment.slice(0, 30_000) : '';
    if (!name || !message || !EMAIL.test(email)) throw new UserError(t('Fill in your name, a valid email address and your message.'));
    if (body?.consent !== true) throw new UserError(t('Confirm that we may use your details to answer.'));

    if (!mailReady()) return json({ unavailable: true }, 503);
    const sent = await sendMail({
      to: office(), reply_to: email, subject: `Miraka Tools: ${tool || 'Request'} (${name})`,
      text: `Name: ${name}\nEmail: ${email}\nTool: ${tool}\n\n${message}${attachment ? `\n\n----- Result from the tool -----\n${attachment}` : ''}`,
    });
    if (!sent) return json({ unavailable: true }, 502);
    return json({ ok: true });
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    console.error('[contact]', e instanceof Error ? e.message : e);
    return json({ unavailable: true }, 500);
  }
};
