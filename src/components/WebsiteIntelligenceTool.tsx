import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, CircleX, FileText } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { queryParam, toWebUrl } from '../lib/browser';
import { buildReport } from '../lib/report';
import type { AnalyzeResponse, Finding } from '../lib/audit-types';
import { CopyButton, Panel, Stage } from './kit';

const GROUPS: Finding['group'][] = ['Search', 'Sharing', 'Visitors', 'Technical'];
const ORDER = { fail: 0, warn: 1, pass: 2 };
const ICON = {
  pass: <CircleCheck size={22} color="#13795B" aria-label="OK" />,
  warn: <CircleAlert size={22} color="#B34700" aria-label="Improve" />,
  fail: <CircleX size={22} color="#B3263F" aria-label="Fix" />,
};

export default function WebsiteIntelligenceTool() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const run = useRef(0);

  const check = async (input: string) => {
    const target = toWebUrl(input);
    if (!target) { setError('Enter a web address, for example miraka.ch'); return; }
    const id = ++run.current;
    setBusy(true); setError(null); setResult(null);
    try {
      const res = await fetch(`${baseUrl}/api/analyze-website`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: target.href }) });
      const data = (await res.json().catch(() => null)) as (AnalyzeResponse & { error?: string }) | null;
      if (id !== run.current) return;
      if (!res.ok || !data) setError(data?.error ?? 'The check failed. Try again in a moment.');
      else setResult(data);
    } catch {
      if (id === run.current) setError('No connection to the server. Check your internet connection and try again.');
    }
    if (id === run.current) setBusy(false);
  };

  useEffect(() => {
    const given = queryParam('url');
    if (given) { setUrl(given); void check(given); }
  }, []);

  const openReport = () => {
    if (!result) return;
    const win = window.open('', '_blank');
    if (!win) { setError('Your browser blocked the report window. Allow pop-ups for this page and try again.'); return; }
    win.document.write(buildReport(result));
    win.document.close();
    const logo = win.document.querySelector('img');
    const print = () => win.print();
    if (!logo || logo.complete) setTimeout(print, 200);
    else { logo.onload = print; logo.onerror = print; }
  };

  return (
    <>
      <form className="mk-urlform" onSubmit={(e) => { e.preventDefault(); void check(url); }}>
        <label className="mk-sr" htmlFor="site-url">Website address</label>
        <input id="site-url" className="mk-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourcompany.ch" inputMode="url" autoCapitalize="none" autoComplete="url" aria-invalid={!!error} />
        <button className="mk-btn" type="submit" disabled={busy}>{busy && <span className="mk-busy" aria-hidden />}{busy ? 'Checking' : 'Check website'}</button>
      </form>
      <div aria-live="polite" style={{ marginTop: 10 }}>
        {error && <p className="mk-error">{error}</p>}
        {busy && <p className="mk-hint">Reading the page and running the checks. With the written assessment this can take up to a minute.</p>}
      </div>
      {result && <Report data={result} onPrint={openReport} />}
    </>
  );
}

function Report({ data, onPrint }: { data: AnalyzeResponse; onPrint: () => void }) {
  const { page, findings, analysis, analysisNote } = data;
  const sorted = [...findings].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const passed = findings.filter((f) => f.status === 'pass').length;
  return (
    <div className="mk-report">
      <Stage className="mk-verdict">
        <div>
          <h2>{new URL(page.url).hostname.replace(/^www\./, '')}</h2>
          <p style={{ fontSize: 18, marginTop: 8 }}>{passed} of {findings.length} checks passed. {passed === findings.length ? 'Nothing to fix.' : `Start with: ${sorted[0].label.toLowerCase()}.`}</p>
        </div>
        <div className="mk-tally" aria-hidden>{[...sorted].reverse().map((f) => <i key={f.id} className={f.status} />)}</div>
        <div className="mk-actions" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="mk-btn" style={{ flex: '0 1 auto' }} onClick={onPrint}><FileText size={18} />Save report as PDF</button>
          <a className="mk-btn mk-btn-quiet" style={{ flex: '0 1 auto' }} href={`${baseUrl}/seo-setup?url=${encodeURIComponent(page.url)}`}>Fix it with your own AI</a>
          <a className="mk-btn mk-btn-quiet" style={{ flex: '0 1 auto' }} href="https://miraka.ch/contact" target="_blank" rel="noopener">Ask Miraka for a review</a>
        </div>
      </Stage>

      {analysisNote && <p className="mk-notice">{analysisNote}</p>}

      {analysis && (
        <>
          <div className="mk-report-cols">
            <Panel title="At a glance"><dl className="mk-facts">{analysis.snapshot.map((s) => [<dt key={s.label}>{s.label}</dt>, <dd key={s.label + 'v'}>{s.value}</dd>])}</dl></Panel>
            <Panel title="Next moves"><ul className="mk-list">{analysis.nextMoves.map((m) => <li key={m.title}><strong>{m.title}</strong><p>{m.description}</p><p className="mk-hint">Priority: {m.priority}</p></li>)}</ul></Panel>
            <Panel title="What works"><ul className="mk-list">{analysis.strengths.map((s) => <li key={s}>{s}</li>)}</ul></Panel>
            <Panel title="What holds the page back"><ul className="mk-list">{analysis.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul></Panel>
          </div>
          {analysis.textSuggestions.length > 0 && (
            <Panel title="Text suggestions">
              <ul className="mk-list">{analysis.textSuggestions.map((t) => (
                <li key={t.location + t.suggestedText} style={{ display: 'grid', gap: 6 }}>
                  <strong>{t.location}</strong><p className="mk-hint">Now: {t.currentText}</p><p>Suggested: {t.suggestedText}</p><p className="mk-hint">{t.reason}</p>
                  <div><CopyButton text={t.suggestedText} label="Copy suggestion" className="mk-btn mk-btn-quiet mk-btn-small" /></div>
                </li>))}
              </ul>
            </Panel>
          )}
          <p className="mk-hint">This assessment was written by AI from the text of one page. Review it before you act on it.</p>
        </>
      )}

      <div className="mk-report-cols">
        {GROUPS.map((g) => (
          <Panel key={g} title={g}>
            <ul className="mk-list">{sorted.filter((f) => f.group === g).map((f) => (
              <li key={f.id} className="mk-finding">{ICON[f.status]}<div><strong>{f.label}</strong><p className="mk-hint">{f.found}</p>{f.fix && <p>{f.fix}</p>}</div></li>))}
            </ul>
            {g === 'Sharing' && <a className="mk-link" href={`${baseUrl}/meta-tags?url=${encodeURIComponent(page.url)}`}>Preview and fix these tags</a>}
          </Panel>
        ))}
      </div>
    </div>
  );
}
