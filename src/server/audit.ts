import { parse } from 'node-html-parser';
import { translator, type Lang } from '../lib/i18n';
import type { Finding, PageFacts, Status } from '../lib/audit-types';

interface Input { url: URL; html: string; bytes: number; responseMs: number; robots: { ok: boolean; text: string } | null; sitemap: { ok: boolean } | null; noindexHeader: string | null; lang?: Lang }

/** A heading such as "Home" or "M&CO" does not tell anyone what the page offers. */
export const tooGeneral = (h: string) => (h.match(/\p{L}{3,}/gu) ?? []).length < 2 && h.length < 25;

const clean = (s: string | undefined | null) => (s ?? '').replace(/\s+/g, ' ').trim();

/** Measures what is in the page's HTML. Every finding states what was found, nothing is estimated. */
export function auditPage({ url, html, bytes, responseMs, robots, sitemap, noindexHeader, lang = 'en' }: Input) {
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
  const pageLang = clean(root.querySelector('html')?.getAttribute('lang'));
  const viewport = meta('viewport');
  const canonical = clean(rel('canonical')[0]?.getAttribute('href'));
  const robotsMeta = [meta('robots'), noindexHeader ?? ''].join(' ').toLowerCase();
  const jsonLd = root.querySelectorAll('script').filter((s) => (s.getAttribute('type') ?? '').toLowerCase() === 'application/ld+json');
  const types = [...new Set(jsonLd.flatMap((s) => [...s.text.matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map((m) => m[1])))];
  const broken = jsonLd.filter((s) => { try { JSON.parse(s.text); return false; } catch { return true; } }).length;
  const levels = root.querySelectorAll('h1, h2, h3, h4, h5, h6').filter((h) => clean(h.text)).map((h) => ({ n: Number(h.tagName[1]), text: clean(h.text) }));
  const skipped = levels.find((h, i) => i > 0 && h.n > levels[i - 1].n + 1);
  const labelled = new Set(root.querySelectorAll('label').map((l) => l.getAttribute('for')).filter(Boolean));
  const named = (n: ReturnType<typeof root.querySelectorAll>[number]) => !!(clean(n.getAttribute('aria-label')) || n.getAttribute('aria-labelledby') || clean(n.getAttribute('title')));
  const fields = root.querySelectorAll('input, select, textarea').filter((f) => !/^(hidden|submit|button|reset|image)$/i.test(f.getAttribute('type') ?? ''));
  const unlabelled = fields.filter((f) => !named(f) && !labelled.has(f.getAttribute('id') ?? '') && !f.closest('label')).length;
  const nameless = links.filter((a) => a.getAttribute('href') !== undefined && a.getAttribute('aria-hidden') !== 'true' && !named(a) && !clean(a.text) && !a.querySelectorAll('img').some((i) => clean(i.getAttribute('alt'))) && !a.querySelector('svg title') && !a.querySelector('[aria-label]')).length;
  const insecure = url.protocol === 'https:' ? root.querySelectorAll('img, script, iframe').filter((n) => /^http:\/\//i.test(n.getAttribute('src') ?? '')).length : 0;
  root.querySelectorAll('script, style, noscript, template, svg').forEach((n) => n.remove());
  const paragraphs = root.querySelectorAll('p, li').map((p) => clean(p.text)).filter((t) => t.length > 30).slice(0, 25);
  const words = (clean((root.querySelector('body') ?? root).structuredText).match(/[\p{L}\p{N}]+/gu) ?? []).length;
  const contact = [hrefs.some((h) => h.startsWith('mailto:')) && 'email link', hrefs.some((h) => h.startsWith('tel:')) && 'phone link', root.querySelectorAll('form').some((f) => f.querySelector('textarea, input[type=email]')) && 'form', hrefs.some((h) => /contact|kontakt|contatt/i.test(h)) && 'contact page link'].filter(Boolean);
  const isRoot = url.pathname === '/';

  const t = translator(lang);
  const findings: Finding[] = [];
  const add = (group: Finding['group'], id: string, label: string, status: Status, found: string, fix?: string) => findings.push({ group, id, label: t(label), status, found, ...(status === 'pass' || !fix ? {} : { fix: t(fix) }) });
  const chars = (s: string) => t('"{text}" ({n} characters)', { text: s, n: s.length });
  const noindex = /noindex|none\b/.test(robotsMeta);

  add('Search', 'index', 'Allowed in search results', noindex ? 'fail' : 'pass', noindex ? t('The page tells search engines not to list it (noindex).') : t('No block found.'), 'Remove the noindex setting if this page should be found on Google.');
  add('Search', 'title', 'Page title', !title ? 'fail' : title.length < 15 || title.length > 65 ? 'warn' : 'pass', title ? chars(title) : t('There is no page title.'), !title ? 'Add a title that names the company and what it offers.' : title.length > 65 ? 'Shorten it to about 60 characters, otherwise Google cuts it off.' : 'Say what the company offers, and where if that matters.');
  add('Search', 'description', 'Meta description', !description ? 'fail' : description.length < 70 || description.length > 165 ? 'warn' : 'pass', description ? chars(description) : t('There is no meta description.'), !description ? 'Write one or two sentences that give people a reason to click.' : description.length > 165 ? 'Shorten it to about 155 characters.' : 'Use the space: 120 to 155 characters work well.');
  const general = h1.filter(Boolean).length === 1 && tooGeneral(h1.find(Boolean)!);
  add('Search', 'h1', 'Main heading', general ? 'warn' : h1.filter(Boolean).length === 1 ? 'pass' : h1.length ? 'warn' : 'fail', h1.length === 0 ? t('There is no H1 heading.') : h1.length === 1 ? (h1[0] ? `"${h1[0]}"` : t('The H1 heading has no text.')) : t('{n} H1 headings on one page.', { n: h1.length }), general ? 'This heading is very general. Say what you offer, and where if that matters.' : 'Use exactly one H1 that says what the page is about.');
  const elsewhere = !!canonical && absolute(canonical).split(/[?#]/)[0].replace(/\/$/, '') !== `${url.origin}${url.pathname}`.replace(/\/$/, '');
  const plain = (u: string) => u.split(/[?#]/)[0].replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const sameButWww = elsewhere && plain(absolute(canonical)) === plain(url.href);
  add('Search', 'canonical', 'Preferred address (canonical)', canonical && !elsewhere ? 'pass' : 'warn', canonical ? absolute(canonical) : t('Not set.'), elsewhere && sameButWww ? 'It names the address with or without www, but this page answers at the other one. Redirect this address permanently to the preferred one.' : elsewhere ? 'It points to another address. That is only right if this page is a copy. Check it.' : 'Set a canonical link so that duplicate addresses count as one page.');
  if (sitemap) {
    const listed = /^\s*sitemap:/im.test(robots?.text ?? '');
    add('Search', 'sitemap', 'Sitemap', sitemap.ok || listed ? 'pass' : 'warn', sitemap.ok ? t('sitemap.xml found.') : listed ? t('Listed in robots.txt.') : t('No sitemap.xml found.'), 'Publish a sitemap and submit it in Google Search Console.');
  }
  add('Search', 'schema', 'Structured data', broken ? 'fail' : types.length ? 'pass' : 'warn', broken ? t('Blocks with a syntax error: {n}. Search engines ignore them.', { n: broken }) : types.length ? t('Found: {list}', { list: types.slice(0, 6).join(', ') }) : t('None found.'), broken ? 'Correct the code and test it with the Schema Markup Validator.' : isRoot ? 'Add Organization or LocalBusiness data with name, address and logo.' : 'Add the matching type, for example Service, Product or Article.');

  add('Sharing', 'og-text', 'Title and text when shared', ogTitle && ogDescription ? 'pass' : 'warn', ogTitle && ogDescription ? `"${ogTitle}"` : t('Missing: {list}', { list: [!ogTitle && 'og:title', !ogDescription && 'og:description'].filter(Boolean).join(', ') }), 'Add the missing tags so that LinkedIn and WhatsApp show the text you want.');
  add('Sharing', 'og-image', 'Image when shared', ogImage ? 'pass' : 'fail', ogImage ? absolute(ogImage) : t('No preview image set.'), 'Add an image of 1200 by 630 pixels as og:image.');

  add('Sharing', 'og-site', 'Site name when shared', meta('og:site_name') ? 'pass' : 'warn', meta('og:site_name') || t('Not set.'), 'Add og:site_name with the name of the company.');

  add('Visitors', 'viewport', 'Set up for phones', /width\s*=\s*device-width/i.test(viewport) ? 'pass' : 'fail', viewport || t('No viewport setting found.'), 'Add the viewport tag, otherwise phones show a shrunken desktop page.');
  add('Visitors', 'contact', 'Ways to get in touch', contact.length ? 'pass' : 'warn', contact.length ? t('Found: {list}', { list: contact.map((c) => t(c as string)).join(', ') }) : t('No email, phone, form or contact link found on this page.'), 'Put at least one contact option on the page itself.');
  add('Visitors', 'alt', 'Image descriptions', noAlt === 0 ? 'pass' : noAlt > imgs.length / 3 ? 'fail' : 'warn', imgs.length === 0 ? t('No images in the HTML.') : noAlt ? t('Images without alt text: {n} of {max}.', { n: noAlt, max: imgs.length }) : t('All images covered ({n}).', { n: imgs.length }), 'Describe each meaningful image in its alt text. Give decorative ones an empty alt.');
  add('Visitors', 'lang', 'Page language', pageLang ? 'pass' : 'warn', pageLang ? t('Declared as "{lang}".', { lang: pageLang }) : t('No language declared.'), 'Set the lang attribute so that screen readers and translators work correctly.');
  add('Visitors', 'order', 'Order of headings', skipped ? 'warn' : 'pass', skipped ? t('A level is skipped before "{text}".', { text: skipped.text.slice(0, 80) }) : t('No level is skipped.'), 'Use H2 below H1 and H3 below H2. Screen readers use this order like a table of contents.');
  if (fields.length) add('Visitors', 'labels', 'Labels in forms', unlabelled ? 'warn' : 'pass', unlabelled ? t('Fields without a label: {n} of {max}.', { n: unlabelled, max: fields.length }) : t('All fields labelled ({n}).', { n: fields.length }), 'Give every field a label. A placeholder disappears while typing.');
  add('Visitors', 'link-names', 'Names of links', nameless ? 'warn' : 'pass', nameless ? t('Links without a name: {n}.', { n: nameless }) : t('All links can be read aloud.'), 'Add a text or an aria-label, for example for icons of social networks.');
  add('Visitors', 'words', 'Readable text', words >= 150 ? 'pass' : 'warn', t('Words in the HTML: {n}.', { n: words }), words < 20 ? 'The text probably loads through JavaScript. Make sure the important content is already in the HTML.' : 'Explain the offer in more detail.');

  const https = url.protocol === 'https:';
  add('Technical', 'https', 'Secure connection', https ? 'pass' : 'fail', https ? t('The page opens with HTTPS.') : t('The page opens without encryption.'), 'Set up a certificate and redirect every HTTP address to HTTPS.');
  if (insecure) add('Technical', 'mixed', 'Insecure content', 'warn', t('Files loaded over plain HTTP: {n}.', { n: insecure }), 'Change these addresses to HTTPS. Browsers may block them.');
  add('Technical', 'speed', 'Server response', responseMs < 1200 ? 'pass' : responseMs < 3000 ? 'warn' : 'fail', t('First answer after {s} seconds, redirects included (single measurement).', { s: (responseMs / 1000).toFixed(1) }), 'Check hosting, caching and the number of redirects.');
  add('Technical', 'size', 'HTML size', bytes < 500_000 ? 'pass' : 'warn', t('{n} KB of HTML.', { n: Math.round(bytes / 1024) }), 'Large HTML slows down the first view. Move embedded data and styles out.');
  const icon = rel('icon').length > 0;
  add('Technical', 'icon', 'Browser icon', icon ? 'pass' : 'warn', icon ? t('Set.') : t('No icon declared in the page.'), 'Add a favicon so that tabs and bookmarks are recognizable.');

  const page: PageFacts = { url: url.href, title, description: description || ogDescription, image: /^https?:/.test(absolute(ogImage)) && ogImage ? absolute(ogImage) : '', siteName: meta('og:site_name'), headings, words, links: links.length, images: imgs.length, responseMs, htmlBytes: bytes };
  return { page, findings, paragraphs, canonical: canonical ? absolute(canonical) : '', links: [...new Set(hrefs.map((h) => absolute(h).split('#')[0]).filter((h) => h.startsWith(`${url.origin}/`)))] };
}
