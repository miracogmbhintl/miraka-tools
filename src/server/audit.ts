import { parse } from 'node-html-parser';
import type { Finding, PageFacts, Status } from '../lib/audit-types';

interface Input { url: URL; html: string; bytes: number; responseMs: number; robots: { ok: boolean; text: string } | null; sitemap: { ok: boolean } | null; noindexHeader: string | null }

const clean = (s: string | undefined | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Measures what is in the page's HTML. Every finding states what was found, nothing is estimated. */
export function auditPage({ url, html, bytes, responseMs, robots, sitemap, noindexHeader }: Input) {
  const root = parse(html, { comment: false, blockTextElements: { script: true, style: true, noscript: false } });
  const meta = (key: string) => clean(root.querySelectorAll('meta').find((m) => (m.getAttribute('name') ?? m.getAttribute('property') ?? '').toLowerCase() === key)?.getAttribute('content'));
  const rel = (name: string) => root.querySelectorAll('link').filter((l) => (l.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes(name));
  const absolute = (href: string) => { try { return new URL(href, url).href; } catch { return ''; } };

  const title = clean(root.querySelector('head title')?.text ?? root.querySelector('title')?.text);
  const description = meta('description');
  const ogTitle = meta('og:title'), ogDescription = meta('og:description'), ogImage = meta('og:image');
  const h1 = root.querySelectorAll('h1').map((h) => clean(h.text));
  const headings = root.querySelectorAll('h1, h2, h3').map((h) => clean(h.text)).filter(Boolean).slice(0, 25);
  const imgs = root.querySelectorAll('img');
  const noAlt = imgs.filter((i) => i.getAttribute('alt') === undefined && i.getAttribute('role') !== 'presentation' && i.getAttribute('aria-hidden') !== 'true').length;
  const links = root.querySelectorAll('a');
  const hrefs = links.map((a) => a.getAttribute('href') ?? '');
  const lang = clean(root.querySelector('html')?.getAttribute('lang'));
  const viewport = meta('viewport');
  const canonical = clean(rel('canonical')[0]?.getAttribute('href'));
  const robotsMeta = [meta('robots'), noindexHeader ?? ''].join(' ').toLowerCase();
  const jsonLd = root.querySelectorAll('script').filter((s) => (s.getAttribute('type') ?? '').toLowerCase() === 'application/ld+json');
  const types = [...new Set(jsonLd.flatMap((s) => [...s.text.matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map((m) => m[1])))];
  const insecure = url.protocol === 'https:' ? root.querySelectorAll('img, script, iframe').filter((n) => /^http:\/\//i.test(n.getAttribute('src') ?? '')).length : 0;
  root.querySelectorAll('script, style, noscript, template, svg').forEach((n) => n.remove());
  const paragraphs = root.querySelectorAll('p, li').map((p) => clean(p.text)).filter((t) => t.length > 30).slice(0, 25);
  const words = (clean((root.querySelector('body') ?? root).structuredText).match(/[\p{L}\p{N}]+/gu) ?? []).length;
  const contact = [hrefs.some((h) => h.startsWith('mailto:')) && 'email link', hrefs.some((h) => h.startsWith('tel:')) && 'phone link', root.querySelectorAll('form').some((f) => f.querySelector('textarea, input[type=email]')) && 'form', hrefs.some((h) => /contact|kontakt|contatt/i.test(h)) && 'contact page link'].filter(Boolean);
  const isRoot = url.pathname === '/';

  const findings: Finding[] = [];
  const add = (group: Finding['group'], id: string, label: string, status: Status, found: string, fix?: string) => findings.push({ group, id, label, status, found, ...(status === 'pass' ? {} : { fix }) });

  add('Search', 'index', 'Allowed in search results', /noindex|none\b/.test(robotsMeta) ? 'fail' : 'pass', /noindex|none\b/.test(robotsMeta) ? 'The page tells search engines not to list it (noindex).' : 'No block found.', 'Remove the noindex setting if this page should be found on Google.');
  add('Search', 'title', 'Page title', !title ? 'fail' : title.length < 15 || title.length > 65 ? 'warn' : 'pass', title ? `"${title}" (${title.length} characters)` : 'There is no page title.', !title ? 'Add a title that names the company and what it offers.' : title.length > 65 ? 'Shorten it to about 60 characters, otherwise Google cuts it off.' : 'Say what the company offers, and where if that matters.');
  add('Search', 'description', 'Meta description', !description ? 'fail' : description.length < 70 || description.length > 165 ? 'warn' : 'pass', description ? `"${description}" (${description.length} characters)` : 'There is no meta description.', !description ? 'Write one or two sentences that give people a reason to click.' : description.length > 165 ? 'Shorten it to about 155 characters.' : 'Use the space: 120 to 155 characters work well.');
  add('Search', 'h1', 'Main heading', h1.filter(Boolean).length === 1 ? 'pass' : h1.length ? 'warn' : 'fail', h1.length === 0 ? 'There is no H1 heading.' : h1.length === 1 ? (h1[0] ? `"${h1[0]}"` : 'The H1 heading has no text.') : `${h1.length} H1 headings on one page.`, 'Use exactly one H1 that says what the page is about.');
  add('Search', 'canonical', 'Preferred address (canonical)', canonical ? 'pass' : 'warn', canonical ? absolute(canonical) : 'Not set.', 'Set a canonical link so that duplicate addresses count as one page.');
  if (sitemap) {
    const listed = /^\s*sitemap:/im.test(robots?.text ?? '');
    add('Search', 'sitemap', 'Sitemap', sitemap.ok || listed ? 'pass' : 'warn', sitemap.ok ? 'sitemap.xml found.' : listed ? 'Listed in robots.txt.' : 'No sitemap.xml found.', 'Publish a sitemap and submit it in Google Search Console.');
  }
  add('Search', 'schema', 'Structured data', types.length ? 'pass' : 'warn', types.length ? `Found: ${types.slice(0, 6).join(', ')}` : 'None found.', isRoot ? 'Add Organization or LocalBusiness data with name, address and logo.' : 'Add the matching type, for example Service, Product or Article.');

  add('Sharing', 'og-text', 'Title and text when shared', ogTitle && ogDescription ? 'pass' : 'warn', ogTitle && ogDescription ? `"${ogTitle}"` : `Missing: ${[!ogTitle && 'og:title', !ogDescription && 'og:description'].filter(Boolean).join(', ')}`, 'Add the missing tags so that LinkedIn and WhatsApp show the text you want.');
  add('Sharing', 'og-image', 'Image when shared', ogImage ? 'pass' : 'fail', ogImage ? absolute(ogImage) : 'No preview image set.', 'Add an image of 1200 by 630 pixels as og:image.');

  add('Visitors', 'viewport', 'Set up for phones', /width\s*=\s*device-width/i.test(viewport) ? 'pass' : 'fail', viewport || 'No viewport setting found.', 'Add the viewport tag, otherwise phones show a shrunken desktop page.');
  add('Visitors', 'contact', 'Ways to get in touch', contact.length ? 'pass' : 'warn', contact.length ? `Found: ${contact.join(', ')}` : 'No email, phone, form or contact link found on this page.', 'Put at least one contact option on the page itself.');
  add('Visitors', 'alt', 'Image descriptions', noAlt === 0 ? 'pass' : noAlt > imgs.length / 3 ? 'fail' : 'warn', imgs.length === 0 ? 'No images in the HTML.' : noAlt ? `${noAlt} of ${plural(imgs.length, 'image')} without alt text.` : `All ${plural(imgs.length, 'image')} covered.`, 'Describe each meaningful image in its alt text. Give decorative ones an empty alt.');
  add('Visitors', 'lang', 'Page language', lang ? 'pass' : 'warn', lang ? `Declared as "${lang}".` : 'No language declared.', 'Set the lang attribute so that screen readers and translators work correctly.');
  add('Visitors', 'words', 'Readable text', words >= 150 ? 'pass' : 'warn', `${plural(words, 'word')} in the HTML.`, words < 20 ? 'The text probably loads through JavaScript. Make sure the important content is already in the HTML.' : 'Explain the offer in more detail.');

  add('Technical', 'https', 'Secure connection', url.protocol === 'https:' ? 'pass' : 'fail', url.protocol === 'https:' ? 'The page opens with HTTPS.' : 'The page opens without encryption.', 'Set up a certificate and redirect every HTTP address to HTTPS.');
  if (insecure) add('Technical', 'mixed', 'Insecure content', 'warn', `${plural(insecure, 'file')} loaded over plain HTTP.`, 'Change these addresses to HTTPS. Browsers may block them.');
  add('Technical', 'speed', 'Server response', responseMs < 1200 ? 'pass' : responseMs < 3000 ? 'warn' : 'fail', `First answer after ${(responseMs / 1000).toFixed(1)} seconds, redirects included (single measurement).`, 'Check hosting, caching and the number of redirects.');
  add('Technical', 'size', 'HTML size', bytes < 500_000 ? 'pass' : 'warn', `${Math.round(bytes / 1024)} KB of HTML.`, 'Large HTML slows down the first view. Move embedded data and styles out.');
  add('Technical', 'icon', 'Browser icon', rel('icon').length ? 'pass' : 'warn', rel('icon').length ? 'Set.' : 'No icon declared in the page.', 'Add a favicon so that tabs and bookmarks are recognizable.');

  const page: PageFacts = { url: url.href, title, description: description || ogDescription, image: /^https?:/.test(absolute(ogImage)) && ogImage ? absolute(ogImage) : '', siteName: meta('og:site_name'), headings, words, links: links.length, images: imgs.length, responseMs, htmlBytes: bytes };
  return { page, findings, paragraphs };
}
