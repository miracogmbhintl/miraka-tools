import type { APIRoute } from 'astro';
import { translator } from '../../lib/i18n';
import { cleanRequest, REF } from '../../lib/request';
import { buildRequestPdf } from '../../lib/request-pdf';
import { UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';
import { EMAIL, line, mailReady, office, sendMail } from '../../server/mail';

/** Free request with the saved tool results as a PDF. Called a second time with booked: true when an appointment was chosen. */
export const POST: APIRoute = async ({ request, locals, url }) => {
  const raw = await request.text().catch(() => '');
  let body: Record<string, unknown> = {};
  try { body = (JSON.parse(raw.slice(0, 400_000)) ?? {}) as Record<string, unknown>; } catch { /* answered below */ }
  const de = body.lang === 'de', t = translator(de ? 'de' : 'en');
  try {
    await guard(request, url, locals, 'request', t('Too many requests in a short time. Try again in a minute.'));
    if (line(body.trap, 10)) return json({ ok: true });
    const r = cleanRequest(body);
    if (!r.company || !r.name || !EMAIL.test(r.email)) throw new UserError(t('Fill in your company, your name and a valid email address.'));
    if (body.consent !== true) throw new UserError(t('Confirm that we may use your details to answer.'));
    if (!REF.test(r.ref)) throw new UserError(t('Your request could not be sent. Try again in a moment.'));
    if (!mailReady()) return json({ unavailable: true }, 503);

    const pdf = await buildRequestPdf(r, t, de ? 'de-CH' : 'en-GB').catch((e) => { console.error('[request] pdf', e instanceof Error ? e.message : e); return null; });
    const booked = body.booked === true;
    const sent = await sendMail({
      to: office(), reply_to: r.email,
      // The same subject keeps both emails in one thread.
      subject: `Anfrage ${r.ref}: ${r.company}`,
      text: [
        booked ? 'TERMIN GEWÄHLT: Der Termin steht in Calendly und im verbundenen Kalender. Das PDF zur Vorbereitung liegt nochmals bei.' : 'Neue kostenlose Anfrage über Miraka Tools.',
        `Firma: ${r.company}\nName: ${r.name}\nE-Mail: ${r.email}\nTelefon: ${r.phone || '-'}\nWebsite: ${r.website || '-'}\nAnfrage: ${r.ref}`,
        `Tools: ${r.results.map((x) => `${x.tool}${x.subject ? ` (${x.subject})` : ''}`).join(', ') || r.tool || '-'}`,
        r.message && `Nachricht:\n${r.message}`,
        pdf ? '' : 'Das PDF konnte nicht erstellt werden. Die Angaben:\n\n' + r.results.map((x) => `${x.tool}\n${x.sections.map((s) => `${s.title}\n${s.rows.map((p) => p.filter(Boolean).join(': ')).join('\n')}`).join('\n\n')}`).join('\n\n') + (r.answer ? `\n\n${r.answer}` : ''),
      ].filter(Boolean).join('\n\n'),
      attachments: pdf ? [{ filename: `Anfrage-${r.ref}.pdf`, content: toBase64(pdf) }] : undefined,
    });
    return sent ? json({ ok: true }) : json({ unavailable: true }, 502);
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    console.error('[request]', e instanceof Error ? e.message : e);
    return json({ unavailable: true }, 500);
  }
};

const toBase64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
