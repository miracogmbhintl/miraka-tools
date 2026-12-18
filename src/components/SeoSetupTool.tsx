import { useEffect, useState } from 'react';
import { getBrand } from '../lib/brand';
import { baseUrl } from '../lib/base-url';
import { queryParam, toWebUrl } from '../lib/browser';
import type { AnalyzeResponse } from '../lib/audit-types';
import { buildSeoPrompt, chatLanguages, platforms, seoTasks } from '../lib/seo-prompt';
import { results } from '../lib/results';
import { Field, Panel, TextField, Workbench } from './kit';
import { PromptIntro, PromptResult } from './PromptHelperTool';
import { lang, t } from '../lib/i18n';

export default function SeoSetupTool() {
  const [v, setV] = useState(() => { const b = getBrand(); return { url: b.website, business: b.name, offer: b.offer, area: b.area, platform: platforms[0], language: lang === 'de' ? 'German' : 'English' }; });
  const [tasks, setTasks] = useState(['schema', 'meta', 'keywords', 'technical']);
  const [checked, setChecked] = useState<AnalyzeResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (x: string) => { setTouched(true); setV((o) => ({ ...o, [k]: x })); };

  const load = async (input: string) => {
    const target = toWebUrl(input);
    if (!target) { setError(t('Enter a web address, for example miraka.ch')); return; }
    setBusy(true); setError(null); setChecked(null);
    try {
      const res = await fetch(`${baseUrl}/api/analyze-website`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: target.href, ai: false, lang }) });
      const data = (await res.json()) as AnalyzeResponse & { error?: string };
      if (!res.ok) setError(data.error ?? t('The page could not be checked.'));
      else { setChecked(data); setV((o) => ({ ...o, url: data.page.url, business: o.business || data.page.siteName })); }
    } catch { setError(t('The page could not be checked. You can still fill in the fields yourself.')); }
    setBusy(false);
  };
  useEffect(() => { const u = queryParam('url'); if (u) { set('url')(u); void load(u); } }, []);

  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!touched && !checked) return;
    const wait = setTimeout(() => results.save('/seo-setup', { tool: t('SEO Setup Helper'), subject: v.business || v.url, sections: [
      { title: t('Your business'), rows: ([[t('Business name'), v.business], [t('Website'), v.url], [t('What you offer'), v.offer], [t('Area you serve'), v.area], [t('Website system'), t(v.platform)]] as [string, string][]).filter(([, x]) => x) },
      { title: t('What you need help with'), rows: seoTasks.filter((x) => tasks.includes(x.id)).map((x) => [t(x.name), '']) },
      { title: t('Measured checks'), rows: (checked?.findings ?? []).filter((f) => f.status !== 'pass').map((f) => [f.label, [f.found, f.fix].filter(Boolean).join('\n')]) },
    ] }), 400);
    return () => clearTimeout(wait);
  }, [v, tasks, checked, touched]);

  const toggle = (id: string) => { setTouched(true); setTasks((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])); };
  const prompt = tasks.length ? buildSeoPrompt({ ...v, tasks, page: checked?.page, findings: checked?.findings }) : '';
  const open = checked?.findings.filter((f) => f.status !== 'pass').length ?? 0;
  const select = (k: 'platform' | 'language', label: string, options: string[]) => (
    <Field label={label}>{(id) => <select id={id} className="mk-input" value={v[k]} onChange={(e) => set(k)(e.target.value)}>{options.map((o) => <option key={o} value={o}>{t(o)}</option>)}</select>}</Field>
  );

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Your business')}>
            <p className="mk-hint">{t('Everything here is optional. Your AI asks for whatever is missing.')}</p>
            <form onSubmit={(e) => { e.preventDefault(); void load(v.url); }} style={{ display: 'grid', gap: 10 }}>
              <TextField label={t('Website')} value={v.url} onChange={(x) => { set('url')(x); setChecked(null); }} placeholder={t('yourcompany.ch')} inputMode="url" autoCapitalize="none" error={error} />
              <button type="submit" className="mk-btn mk-btn-quiet" disabled={busy || !v.url.trim()}>{busy && <span className="mk-busy" aria-hidden />}{busy ? t('Checking') : t('Check website and add the results')}</button>
              {checked && <p className="mk-notice" role="status">{t('Results added to the prompt.')}{' '}{open === 0 ? t('No problems found on this page.') : t('Points to improve on this page: {n}.', { n: open })}</p>}
            </form>
            <TextField label={t('Business name')} value={v.business} onChange={set('business')} />
            <TextField label={t('What you offer')} value={v.offer} onChange={set('offer')} placeholder={t('Roof repair and solar panels')} />
            <TextField label={t('Area you serve')} value={v.area} onChange={set('area')} placeholder={t('Basel and surroundings')} />
            <div className="mk-row">{select('platform', t('Website system'), platforms)}{select('language', t('Your AI should speak'), chatLanguages)}</div>
          </Panel>
          <Panel title={t('What you need help with')}>
            <div style={{ display: 'grid', gap: 12 }}>{seoTasks.map((x) => <label key={x.id} className="mk-check"><input type="checkbox" checked={tasks.includes(x.id)} onChange={() => toggle(x.id)} />{t(x.name)}</label>)}</div>
          </Panel>
        </>
      }
    >
      <PromptIntro />
      <PromptResult prompt={prompt} filename="seo-setup-prompt.txt" onUse={() => setTouched(true)} />
      <p className="mk-hint">{t('Check what your AI writes before you publish it, above all names, prices and addresses.')}</p>
    </Workbench>
  );
}
