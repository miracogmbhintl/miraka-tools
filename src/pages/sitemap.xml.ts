import type { APIRoute } from 'astro';
import { tools } from '../lib/tools';

export const GET: APIRoute = ({ url }) => {
  const entries = ['/', ...tools.map((t) => t.href)].map((p) => `<url><loc>${new URL(p, url.origin).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
