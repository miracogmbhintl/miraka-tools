import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { downloadBlob, queryParam, toWebUrl } from '../lib/browser';
import type { AnalyzeResponse } from '../lib/audit-types';
import { buildSeoPrompt, chatLanguages, platforms, seoTasks } from '../lib/seo-prompt';
import { CopyButton, Field, Panel, Stage, TextField, Workbench } from './kit';

export default function SeoSetupTool() {
  const [v, setV] = useState({ url: '', business: '', offer: '', area: '', platform: platforms[0], language: 'English' });
  const [tasks, setTasks] = useState(['schema', 'meta', 'keywords', 'technical']);
  const [checked, setChecked] = useState<AnalyzeResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));

  const load = async (input: string) => {
    const target = toWebUrl(input);
    if (!target) { setError('Enter a web address, for example miraka.ch'); return; }
    setBusy(true); setError(null); setChecked(null);
    try {
      const res = await fetch(`${baseUrl}/api/analyze-website`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: target.href, ai: false }) });
      const data = (await res.json()) as AnalyzeResponse & { error?: string };
      if (!res.ok) setError(data.error ?? 'The page could not be checked.');
      else { setChecked(data); setV((o) => ({ ...o, url: data.page.url, business: o.business || data.page.siteName })); }
    } catch { setError('The page could not be checked. You can still fill in the fields yourself.'); }
    setBusy(false);
  };
  useEffect(() => { const u = queryParam('url'); if (u) { set('url')(u); void load(u); } }, []);

  const toggle = (id: string) => setTasks((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  const prompt = tasks.length ? buildSeoPrompt({ ...v, tasks, page: checked?.page, findings: checked?.findings }) : '';
  const open = checked?.findings.filter((f) => f.status !== 'pass').length ?? 0;
  const select = (k: 'platform' | 'language', label: string, options: string[]) => (
    <Field label={label}>{(id) => <select id={id} className="mk-input" value={v[k]} onChange={(e) => set(k)(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>}</Field>
  );

  return (
    <Workbench
      controls={
        <>
          <Panel title="Your business">
            <p className="mk-hint">Everything here is optional. Your AI asks for whatever is missing.</p>
            <form onSubmit={(e) => { e.preventDefault(); void load(v.url); }} style={{ display: 'grid', gap: 10 }}>
              <TextField label="Website" value={v.url} onChange={(x) => { set('url')(x); setChecked(null); }} placeholder="yourcompany.ch" inputMode="url" autoCapitalize="none" error={error} />
              <button type="submit" className="mk-btn mk-btn-quiet" disabled={busy || !v.url.trim()}>{busy && <span className="mk-busy" aria-hidden />}{busy ? 'Checking' : 'Check website and add the results'}</button>
              {checked && <p className="mk-notice" role="status">Results added to the prompt. {open === 0 ? 'No problems found on this page.' : `${open} ${open === 1 ? 'point' : 'points'} to improve on this page.`}</p>}
            </form>
            <TextField label="Business name" value={v.business} onChange={set('business')} />
            <TextField label="What you offer" value={v.offer} onChange={set('offer')} placeholder="Roof repair and solar panels" />
            <TextField label="Area you serve" value={v.area} onChange={set('area')} placeholder="Basel and surroundings" />
            <div className="mk-row">{select('platform', 'Website system', platforms)}{select('language', 'Your AI should speak', chatLanguages)}</div>
          </Panel>
          <Panel title="What you need help with">
            <div style={{ display: 'grid', gap: 12 }}>{seoTasks.map((t) => <label key={t.id} className="mk-check"><input type="checkbox" checked={tasks.includes(t.id)} onChange={() => toggle(t.id)} />{t.name}</label>)}</div>
          </Panel>
        </>
      }
    >
      <Panel title="How it works">
        <p>Copy the prompt and paste it into ChatGPT, Claude, Gemini or any other AI chat. It interviews you first, a few questions at a time, and then writes your texts and code.</p>
      </Panel>
      <Stage>{prompt ? <pre className="mk-pre mk-prompt" tabIndex={0} aria-label="Your prompt">{prompt}</pre> : <div className="mk-qr"><p className="mk-hint">Choose at least one topic to create your prompt</p></div>}</Stage>
      <div className="mk-actions">
        <CopyButton text={prompt} label="Copy prompt" className="mk-btn" />
        <button type="button" className="mk-btn mk-btn-quiet" disabled={!prompt} onClick={() => downloadBlob(new Blob([prompt], { type: 'text/plain;charset=utf-8' }), 'seo-setup-prompt.txt')}><Download size={18} />Download as text</button>
      </div>
      <p className="mk-hint">Check what your AI writes before you publish it, above all names, prices and addresses.</p>
    </Workbench>
  );
}
