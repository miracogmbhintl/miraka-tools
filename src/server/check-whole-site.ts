import type { SiteReport, Status } from '../lib/audit-types';
import { scoresOf } from '../lib/audit-types';
import { translator, type Lang } from '../lib/i18n';
import { auditPage } from './audit';
import { fetchPage, fetchSiteFile, probe } from './fetch-page';

const MAX_LINKS = 16;
const key = (u: string) => u.split(/[?#]/)[0].replace(/\/$/, '').toLowerCase();
const isFile = (u: string) => /\.(pdf|jpe?g|png|gif|webp|avif|svg|zip|docx?|xlsx?|mp[34]|ics|vcf|xml|json)$/i.test(key(u));
/** Runs at most `width` jobs at once: friendly to the checked server and within the limits of the hosting. */
async function pool<T, R>(items: T[], width: number, job: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(width, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await job(items[i]); } }));
  return out;
}
const locs = (xml: string) => [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((m) => m[1].replace(/&amp;/g, '&'));
const bare = (h: string) => h.replace(/^www\./, '');
/** Evenly spread, so that a long blog does not push the other sections out. */
export function spread(urls: string[], count: number): string[] {
  const groups = new Map<string, string[]>();
  for (const u of urls) { const part = new URL(u).pathname.split('/').filter(Boolean), g = part.length > 1 ? part[0] : ''; groups.set(g, [...(groups.get(g) ?? []), u]); }
  const lists = [...groups.values()], out: string[] = [];
  for (let i = 0; out.length < count && lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length && out.length < count) out.push(l[i]);
  return out;
}

/** Checks several pages of one website and what only shows up across pages. */
export async function checkWholeSite(address: string, lang: Lang, maxPages = 8): Promise<SiteReport> {
  const t = translator(lang);
  const start = await fetchPage(address);
  const origin = start.url.origin, host = start.url.hostname;
  const other = host.startsWith('www.') ? host.slice(4) : host.split('.').length === 2 ? `www.${host}` : '';
  const [robots, sitemap, twin] = await Promise.all([fetchSiteFile(origin, '/robots.txt'), fetchSiteFile(origin, '/sitemap.xml'), other ? probe(`https://${other}/`) : null]);

  // A sitemap often names the same website with or without www. Both count as this website.
  const here = (urls: string[]) => urls.map((u) => { try { const x = new URL(u); return bare(x.hostname) === bare(host) ? origin + x.pathname + x.search : u; } catch { return u; } });
  let listed = sitemap?.ok ? here(locs(sitemap.text)) : [];
  const declared = /^\s*sitemap:\s*(\S+)/im.exec(robots?.text ?? '')?.slice(1).flatMap((u) => here([u]))[0];
  const sameHost = (u: string) => { try { return new URL(u).origin === origin; } catch { return false; } };
  if (!listed.length && declared && sameHost(declared)) listed = here(locs((await fetchSiteFile(origin, new URL(declared).pathname))?.text ?? ''));
  // A sitemap can list further sitemaps. Two of them are enough to choose pages from.
  if (listed.length && listed.every((u) => /\.xml(\.gz)?$/i.test(key(u)))) listed = (await Promise.all(listed.filter(sameHost).slice(0, 2).map((u) => fetchSiteFile(origin, new URL(u).pathname)))).flatMap((f) => here(locs(f?.text ?? '')));

  const audit = (f: Awaited<ReturnType<typeof fetchPage>>) => auditPage({ ...f, robots, sitemap, noindexHeader: f.headers.get('x-robots-tag'), lang });
  const first = audit(start);
  const seen = new Set([key(start.url.href)]);
  const fresh = (urls: string[]) => urls.filter((u) => { if (!sameHost(u) || isFile(u) || seen.has(key(u))) return false; seen.add(key(u)); return true; });
  const candidates = [...fresh(listed), ...fresh(first.links)];
  const chosen = spread(candidates, maxPages - 1);
  const broken: SiteReport['broken'] = [], redirected: SiteReport['redirected'] = [];
  const from = (u: string) => (first.links.some((l) => key(l) === key(u)) ? start.url.href : t('Sitemap'));
  const more = await pool(chosen, 4, async (u) => {
    try {
      const f = await fetchPage(u);
      if (key(f.url.href) !== key(u)) redirected.push({ url: u, to: f.url.href, from: from(u) });
      return sameHost(f.url.href) ? audit(f) : null;
    } catch (e) {
      const status = Number((e as { vars?: { status?: number } }).vars?.status);
      if (status) broken.push({ url: u, status, from: from(u) });
      return null;
    }
  });
  const unique = new Map([first, ...more.filter((x) => x !== null)].map((a) => [key(a.page.url), a]));
  const audits = [...unique.values()];

  // Links that were not opened as a page are only tested for their status.
  const tested = new Set([...chosen, start.url.href].map(key)), rest = new Map<string, string>();
  for (const a of audits) for (const l of a.links) if (!tested.has(key(l)) && !rest.has(key(l))) rest.set(key(l), a.page.url);
  const address2 = new Map(audits.flatMap((a) => a.links).map((l) => [key(l), l]));
  const toTest = [...rest].slice(0, MAX_LINKS);
  await pool(toTest, 4, async ([k, source]) => {
    const url = address2.get(k)!, r = await probe(url);
    // 401, 403 and 429 usually mean "no robots", not "broken".
    if (r && (r.status === 404 || r.status === 410 || r.status >= 500)) broken.push({ url, status: r.status, from: source });
    else if (r?.to && key(r.to) !== key(url)) redirected.push({ url, to: r.to, from: source });
  });

  const same = (pick: (a: (typeof audits)[number]) => string) => {
    const by = new Map<string, string[]>();
    for (const a of audits) { const v = pick(a); if (v) by.set(v, [...(by.get(v) ?? []), a.page.url]); }
    return [...by].filter(([, urls]) => urls.length > 1).map(([text, urls]) => ({ text, urls }));
  };
  const pages = audits.map(({ page, findings }) => ({
    url: page.url, title: page.title, passed: findings.filter((f) => f.status === 'pass').length, max: findings.length, scores: scoresOf(findings),
    issues: findings.filter((f) => f.status !== 'pass').sort((a, b) => Number(b.status === 'fail') - Number(a.status === 'fail')).map(({ id, label, found, fix, status }) => ({ id, label, found: found.slice(0, 200), fix, status })),
  }));
  const counts = new Map<string, SiteReport['common'][number]>();
  for (const p of pages) for (const i of p.issues) { const c = counts.get(i.id); if (c) c.pages++; else counts.set(i.id, { label: i.label, fix: i.fix, pages: 1 }); }
  const mean = (k: 'seo' | 'accessibility' | 'technical') => Math.round(pages.reduce((s, p) => s + p.scores[k], 0) / pages.length);
  let domain: SiteReport['domain'] = null;
  if (other && twin) {
    const url = `https://${other}/`, leads = twin.to && new URL(twin.to).hostname === host;
    // If both show the website, the canonical decides which address the owner prefers.
    let main = host; try { const c = new URL(first.canonical).hostname; if (bare(c) === bare(host)) main = c; } catch { /* no canonical */ }
    const [status, found]: [Status, string] = leads ? (twin.status === 301 || twin.status === 308 ? ['pass', t('Redirects permanently to {host}.', { host })] : ['warn', t('Redirects to {host}, but only temporarily ({status}).', { host, status: twin.status })])
      : twin.status < 300 ? ['warn', t('The website answers with and without www. Redirect {from} permanently to {host}.', { from: main === host ? other : host, host: main })] : ['warn', t('Answers with status {status}.', { status: twin.status })];
    domain = { url, status, found };
  }
  return {
    site: origin, checkedAt: new Date().toISOString(), scores: { seo: mean('seo'), accessibility: mean('accessibility'), technical: mean('technical') }, sitemapPages: listed.filter(sameHost).length,
    pages, common: [...counts.values()].filter((c) => c.pages > 1).sort((a, b) => b.pages - a.pages).slice(0, 8),
    sameTitle: same((a) => a.page.title), sameDescription: same((a) => a.page.description), broken, redirected: redirected.slice(0, 12), domain, linksTested: toTest.length + chosen.length,
  };
}
