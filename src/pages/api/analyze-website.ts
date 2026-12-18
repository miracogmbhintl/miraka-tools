import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { translator } from '../../lib/i18n';
import type { AnalyzeResponse } from '../../lib/audit-types';
import { analyzeWithAI } from '../../server/ai';
import { auditPage } from '../../server/audit';
import { fetchPage, fetchSiteFile, UserError } from '../../server/fetch-page';
import { guard, json } from '../../server/guard';

export const POST: APIRoute = async ({ request, locals, url: here }) => {
  const body = (await request.json().catch(() => null)) as { url?: unknown; ai?: unknown; lang?: unknown } | null;
  const lang = body?.lang === 'de' ? 'de' : 'en';
  const t = translator(lang);
  try {
    // Every analysis costs money, so it is limited per visitor.
    await guard(request, here, locals, 'analyze', 'Too many checks in a short time. Try again in a minute.');
    if (typeof body?.url !== 'string' || !body.url || body.url.length > 2000) throw new UserError('Enter a website address.');

    const fetched = await fetchPage(body.url);
    const [robots, sitemap] = await Promise.all([fetchSiteFile(fetched.url.origin, '/robots.txt'), fetchSiteFile(fetched.url.origin, '/sitemap.xml')]);
    const { page, findings, paragraphs } = auditPage({ ...fetched, robots, sitemap, noindexHeader: fetched.headers.get('x-robots-tag'), lang });
    const result: AnalyzeResponse = { page, findings, analysis: null, checkedAt: new Date().toISOString() };

    if (body.ai !== false) {
      // Read at runtime on purpose: import.meta.env would write the key into the build output.
      const apiKey = getSecret('OPENAI_API_KEY');
      if (!apiKey) result.analysisNote = t('The written assessment is switched off right now. The measured checks below are complete.');
      else {
        try { result.analysis = await analyzeWithAI(page, paragraphs, findings, apiKey, getSecret('OPENAI_MODEL') || 'gpt-4o-mini', lang); }
        catch (e) {
          console.error('[analyze] AI step failed:', e instanceof Error ? e.message : e);
          result.analysisNote = t('The written assessment could not be created this time. The measured checks below are complete.');
        }
      }
    }
    return json(result);
  } catch (e) {
    if (e instanceof UserError) return json({ error: t(e.message, e.vars) }, e.status);
    console.error('[analyze]', e);
    return json({ error: t('The check failed on our side. Try again in a moment.') }, 500);
  }
};
