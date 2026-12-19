import type { APIRoute } from 'astro';
import { translator } from '../../lib/i18n';
import { checkWholeSite } from '../../server/check-whole-site';
import { UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';

/** Whole website: several pages, links and duplicates. Measured only, without AI. */
export const POST: APIRoute = async ({ request, locals, url: here }) => {
  const body = (await request.json().catch(() => null)) as { url?: unknown; lang?: unknown } | null;
  const lang = body?.lang === 'de' ? 'de' : 'en', t = translator(lang);
  try {
    await guard(request, here, locals, 'site', 'Too many checks in a short time. Try again in a minute.', 4);
    if (typeof body?.url !== 'string' || !body.url || body.url.length > 2000) throw new UserError('Enter a website address.');
    return json(await checkWholeSite(body.url, lang));
  } catch (e) {
    if (e instanceof UserError) return json({ error: t(e.message, e.vars) }, e.status);
    console.error('[site]', e);
    return json({ error: t('The check failed on our side. Try again in a moment.') }, 500);
  }
};
