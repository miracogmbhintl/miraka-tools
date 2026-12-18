import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { translator } from '../../lib/i18n';
import { UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';

const line = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max) : '');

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
    if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(email)) throw new UserError(t('Fill in your name, a valid email address and your message.'));
    if (body?.consent !== true) throw new UserError(t('Confirm that we may use your details to answer.'));

    const key = getSecret('RESEND_API_KEY'), from = getSecret('CONTACT_FROM');
    if (!key || !from) return json({ unavailable: true }, 503);
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: [getSecret('CONTACT_TO') || 'office@miraka.ch'], reply_to: email, subject: `Miraka Tools: ${tool || 'Request'} (${name})`,
        text: `Name: ${name}\nEmail: ${email}\nTool: ${tool}\n\n${message}${attachment ? `\n\n----- Result from the tool -----\n${attachment}` : ''}`,
      }),
    });
    if (!res.ok) { console.error('[contact] mail service answered', res.status); return json({ unavailable: true }, 502); }
    return json({ ok: true });
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    console.error('[contact]', e instanceof Error ? e.message : e);
    return json({ unavailable: true }, 500);
  }
};
