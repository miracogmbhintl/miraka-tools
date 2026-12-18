import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { analyzeWithAI } from '../../server/ai';
import { auditPage } from '../../server/audit';
import { fetchPage, fetchSiteFile, UserError } from '../../server/fetch-page';
import type { AnalyzeResponse } from '../../lib/audit-types';

interface RateLimiter { limit(options: { key: string }): Promise<{ success: boolean }> }

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, locals, url: here }) => {
  try {
    // Every analysis costs money, so only this site's own pages may start one.
    if (request.headers.get('origin') !== here.origin) throw new UserError('Requests from other websites are not allowed.', 403);

    const env = (locals.runtime?.env ?? {}) as unknown as { ANALYZE_LIMITER?: RateLimiter };
    if (env.ANALYZE_LIMITER) {
      const { success } = await env.ANALYZE_LIMITER.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
      if (!success) throw new UserError('Too many checks in a short time. Try again in a minute.', 429);
    }

    const body = (await request.json().catch(() => null)) as { url?: unknown; ai?: unknown } | null;
    if (typeof body?.url !== 'string' || !body.url || body.url.length > 2000) throw new UserError('Enter a website address.');

    const fetched = await fetchPage(body.url);
    const [robots, sitemap] = await Promise.all([fetchSiteFile(fetched.url.origin, '/robots.txt'), fetchSiteFile(fetched.url.origin, '/sitemap.xml')]);
    const { page, findings, paragraphs } = auditPage({ ...fetched, robots, sitemap, noindexHeader: fetched.headers.get('x-robots-tag') });
    const result: AnalyzeResponse = { page, findings, analysis: null, checkedAt: new Date().toISOString() };

    if (body.ai !== false) {
      // Read at runtime on purpose: import.meta.env would write the key into the build output.
      const apiKey = getSecret('OPENAI_API_KEY');
      if (!apiKey) result.analysisNote = 'The written assessment is switched off right now. The measured checks below are complete.';
      else {
        try { result.analysis = await analyzeWithAI(page, paragraphs, findings, apiKey, getSecret('OPENAI_MODEL') || 'gpt-4o-mini'); }
        catch (e) {
          console.error('[analyze] AI step failed:', e instanceof Error ? e.message : e);
          result.analysisNote = 'The written assessment could not be created this time. The measured checks below are complete.';
        }
      }
    }
    return json(result);
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, e.status);
    console.error('[analyze]', e);
    return json({ error: 'The check failed on our side. Try again in a moment.' }, 500);
  }
};
