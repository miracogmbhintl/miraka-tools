import type { APIRoute } from 'astro';
import { localHref } from '../lib/i18n';
import { articles } from '../lib/articles';
import { tools } from '../lib/tools';

export const GET: APIRoute = ({ url }) => {
  const abs = (p: string) => new URL(p, url.origin).href;
  const entries = ['/', '/agents', '/guides', ...articles.map((a) => `/guides/${a.slug}`), ...tools.map((x) => x.href)].flatMap((p) => {
    const links = (['en', 'de'] as const).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(localHref(p, l))}"/>`).join('');
    return (['en', 'de'] as const).map((l) => `<url><loc>${abs(localHref(p, l))}</loc>${links}</url>`);
  }).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
