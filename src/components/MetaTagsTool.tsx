import { useEffect, useState } from 'react';
import { baseUrl } from '../lib/base-url';
import { queryParam, toWebUrl } from '../lib/browser';
import type { AnalyzeResponse } from '../lib/audit-types';
import { openRequest, results } from '../lib/results';
import { CopyButton, Field, Panel, Stage, TextField, Workbench } from './kit';
import { lang, t } from '../lib/i18n';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let ctx: CanvasRenderingContext2D | null = null;
function cut(text: string, font: string, max: number): { text: string; over: boolean } {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = font;
  if (ctx.measureText(text).width <= max) return { text, over: false };
  const words = text.split(' ');
  while (words.length > 1 && ctx.measureText(words.join(' ') + ' ...').width > max) words.pop();
  return { text: words.join(' ') + ' ...', over: true };
}

export default function MetaTagsTool() {
  const [v, setV] = useState({ url: 'https://miraka.ch', title: '', description: '', image: '', site: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [badImage, setBadImage] = useState('');
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));

  const load = async (input: string) => {
    const target = toWebUrl(input);
    if (!target) { setError(t('Enter a web address, for example miraka.ch')); return; }
    setBusy(true); setError(null);
    try {
      const res = await fetch(`${baseUrl}/api/analyze-website`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: target.href, ai: false, lang }) });
      const data = (await res.json()) as AnalyzeResponse & { error?: string };
      if (!res.ok) setError(data.error ?? t('The page could not be loaded.'));
      else setV({ url: data.page.url, title: data.page.title, description: data.page.description, image: data.page.image, site: data.page.siteName });
    } catch { setError(t('The page could not be loaded. Try again in a moment.')); }
    setBusy(false);
  };
  useEffect(() => { const u = queryParam('url'); if (u) { set('url')(u); void load(u); } }, []);

  const url = toWebUrl(v.url);
  const image = toWebUrl(v.image)?.href ?? '';
  const host = url?.hostname.replace(/^www\./, '') ?? 'yourcompany.ch';
  const title = cut(v.title || t('Your page title'), '20px Arial', 580);
  const desc = cut(v.description || t('Your description appears here. Say what people get on this page and why it is worth a click.'), '14px Arial', 920);
  const crumbs = url ? [url.hostname, ...url.pathname.split('/').filter(Boolean)].join(' › ') : host;

  const tags = [
    v.title && `<title>${esc(v.title)}</title>`,
    v.description && `<meta name="description" content="${esc(v.description)}">`,
    url && `<link rel="canonical" href="${esc(url.href)}">`,
    '<meta property="og:type" content="website">',
    v.site && `<meta property="og:site_name" content="${esc(v.site)}">`,
    v.title && `<meta property="og:title" content="${esc(v.title)}">`,
    v.description && `<meta property="og:description" content="${esc(v.description)}">`,
    url && `<meta property="og:url" content="${esc(url.href)}">`,
    image && `<meta property="og:image" content="${esc(image)}">`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
  ].filter(Boolean).join('\n');

  useEffect(() => {
    if (!v.title && !v.description) return;
    const wait = setTimeout(() => results.save('/meta-tags', { tool: t('Search and Social Preview'), subject: url?.href ?? '', sections: [
      { title: t('Meta tags'), rows: [[t('Title'), v.title], [t('Description'), v.description], [t('Image address'), v.image], [t('Site name'), v.site]].map(([a, b]) => [a, b || t('empty')]) },
      { title: t('On Google'), rows: [[t('Title'), title.over ? t('{n} characters. Google will probably cut this off.', { n: v.title.length }) : t('OK')], [t('Description'), desc.over ? t('{n} characters. Google will probably cut this off.', { n: v.description.length }) : t('OK')]] },
    ] }), 500);
    return () => clearTimeout(wait);
  }, [v]);

  return (
    <Workbench
      controls={
        <Panel title={t('Page')}>
          <form onSubmit={(e) => { e.preventDefault(); void load(v.url); }} style={{ display: 'grid', gap: 10 }}>
            <TextField label={t('Web address')} value={v.url} onChange={set('url')} inputMode="url" autoCapitalize="none" error={error} />
            <button type="submit" className="mk-btn mk-btn-quiet" disabled={busy}>{busy && <span className="mk-busy" aria-hidden />}{busy ? t('Loading') : t('Load current tags from this page')}</button>
          </form>
          <TextField label={t('Title')} value={v.title} onChange={set('title')} hint={title.over ? t('{n} characters. Google will probably cut this off.', { n: v.title.length }) : t('{n} characters. Up to about 60 fit.', { n: v.title.length })} />
          <Field label={t('Description')} hint={desc.over ? t('{n} characters. Google will probably cut this off.', { n: v.description.length }) : t('{n} characters. 120 to 155 work well.', { n: v.description.length })}>{(id) => <textarea id={id} className="mk-input" value={v.description} onChange={(e) => set('description')(e.target.value)} />}</Field>
          <TextField label={t('Image address')} value={v.image} onChange={set('image')} placeholder="https://yourcompany.ch/preview.jpg" inputMode="url" error={v.image && !image ? t('Use a full address that starts with https://') : null} hint={t('1200 by 630 pixels')} />
          <TextField label={t('Site name')} value={v.site} onChange={set('site')} />
        </Panel>
      }
    >
      <Panel title={t('On Google')}><Stage className="mk-google"><small>{crumbs}</small><b>{title.text}</b><span>{desc.text}</span></Stage></Panel>
      <Panel title={t('When shared')}>
        <Stage className="mk-social">
          {image && badImage !== image ? <img src={image} alt={t('Preview')} referrerPolicy="no-referrer" onError={() => setBadImage(image)} /> : <div className="mk-social-empty">{badImage && badImage === image ? t('This image could not be loaded') : t('No image set')}</div>}
          <div><b>{v.title || t('Your page title')}</b><span className="mk-hint">{host}</span></div>
        </Stage>
        <p className="mk-hint">{t('Each platform crops and shortens a little differently.')}</p>
      </Panel>
      <Panel title={t('Meta tags')} action={<CopyButton text={tags} label={t('Copy tags')} className="mk-btn mk-btn-small" />}>
        <pre className="mk-pre" tabIndex={0}>{tags}</pre><p className="mk-hint">{t('Paste them into the head of your page.')}</p>
      </Panel>
      <div><button type="button" className="mk-btn mk-btn-go" onClick={openRequest}>{t('Create a free request')}</button></div>
    </Workbench>
  );
}
