import type { Lang } from '../lib/i18n';
import { auditPage } from './audit';
import { fetchPage, fetchSiteFile } from './fetch-page';

/** Loads a public page with its robots.txt and sitemap and measures it. No AI involved. */
export async function checkSite(address: string, lang: Lang) {
  const fetched = await fetchPage(address);
  const [robots, sitemap] = await Promise.all([fetchSiteFile(fetched.url.origin, '/robots.txt'), fetchSiteFile(fetched.url.origin, '/sitemap.xml')]);
  return auditPage({ ...fetched, robots, sitemap, noindexHeader: fetched.headers.get('x-robots-tag'), lang });
}
