import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, CircleX, FileText } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { queryParam, store, toWebUrl } from '../lib/browser';
import { celebrate } from '../lib/celebrate';
import { openRequest, results } from '../lib/results';
import { buildReport, reportSections } from '../lib/report';
import { scoresOf, type AnalyzeResponse, type Finding, type SiteReport as SiteData, type Status } from '../lib/audit-types';
import { ScoreBars, SiteReport, siteSections } from './SiteReport';
import { CopyButton, Panel, Segmented, Stage } from './kit';
import { lang, localHref, t } from '../lib/i18n';

const GROUPS: Finding['group'][] = ['Search', 'Sharing', 'Visitors', 'Technical'];
const ORDER = { fail: 0, warn: 1, pass: 2 };
const ICON = {
  pass: <CircleCheck size={22} color="#166534" aria-label={t('OK')} />,
  warn: <CircleAlert size={22} color="#b45309" aria-label={t('Improve')} />,
  fail: <CircleX size={22} color="#b91c1c" aria-label={t('Fix')} />,
};

export default function WebsiteIntelligenceTool() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(() => (queryParam('url') || !results.get()['/analysis'] ? null : store.get<AnalyzeResponse | null>('last-check', null)));
  const [whole, setWhole] = useState(() => queryParam('site') === '1');
  const [site, setSite] = useState<SiteData | null>(null);
  const run = useRef(0);

  const check = async (input: string, all = whole) => {
    const target = toWebUrl(input);
    if (!target) { setError(t('Enter a web address, for example miraka.ch')); return; }
    const id = ++run.current;
    setBusy(true); setError(null); setResult(null); setSite(null);
    try {
      const res = await fetch(`${baseUrl}/api/${all ? 'check-site' : 'analyze-website'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: target.href, lang }) });
      const data = (await res.json().catch(() => null)) as (AnalyzeResponse & { error?: string }) | null;
      const name = t('Website Intelligence');
      if (id !== run.current) return;
      if (!res.ok || !data) setError(data?.error ?? t('The check failed. Try again in a moment.'));
      else if (all) { const d = data as unknown as SiteData; setSite(d); results.save('/analysis', { tool: name, subject: d.site, sections: siteSections(d) }); }
      else { setResult(data); store.set('last-check', data); results.save('/analysis', { tool: name, subject: data.page.url, sections: reportSections(data) }); }
    } catch {
      if (id === run.current) setError(t('No connection to the server. Check your internet connection and try again.'));
    }
    if (id === run.current) setBusy(false);
  };

  useEffect(() => {
    const given = queryParam('url');
    if (given) { setUrl(given); void check(given); } else if (result) setUrl(result.page.url);
  }, []);

  const openReport = () => {
    if (!result) return;
    const win = window.open('', '_blank');
    if (!win) { setError(t('Your browser blocked the report window. Allow pop-ups for this page and try again.')); return; }
    win.document.write(buildReport(result));
    win.document.close();
    const logo = win.document.querySelector('img');
    const print = () => win.print();
    if (!logo || logo.complete) setTimeout(print, 200);
    else { logo.onload = print; logo.onerror = print; }
  };

  return (
    <>
      <form className="mk-urlform is-start" onSubmit={(e) => { e.preventDefault(); void check(url); }}>
        <label className="mk-sr" htmlFor="site-url">{t('Website address')}</label>
        <input id="site-url" className="mk-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t('yourcompany.ch')} inputMode="url" autoCapitalize="none" autoComplete="url" aria-invalid={!!error} />
        <button className="mk-btn mk-btn-go" type="submit" disabled={busy}>{busy && <span className="mk-busy" aria-hidden />}{busy ? t('Checking') : t('Check website')}</button>
      </form>
      <div className="mk-scope"><Segmented label={t('What should be checked?')} value={whole ? 'site' : 'page'} onChange={(v) => setWhole(v === 'site')} options={[{ value: 'page', label: t('One page, with AI assessment') }, { value: 'site', label: t('Whole website') }]} /></div>
      <div aria-live="polite" style={{ marginTop: 10 }}>
        {error && <p className="mk-error">{error}</p>}
        {busy && <p className="mk-hint">{whole ? t('Opening up to eight pages and testing the links. This can take half a minute.') : t('Reading the page and running the checks. With the written assessment this can take up to a minute.')}</p>}
      </div>
      {!result && !site && !busy && <Sample />}
      {site && <SiteReport data={site} />}
      {result && <Report data={result} onPrint={openReport} />}
    </>
  );
}

/** The score counts up once. Passing more than 80% earns some confetti. */
function ScoreRing({ passed, max }: { passed: number; max: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(passed); return; }
    let n = 0;
    const timer = setInterval(() => { n++; setShown(Math.min(n, passed)); if (n >= passed) { clearInterval(timer); if (passed / max > 0.8) celebrate(); } }, 70);
    return () => clearInterval(timer);
  }, [passed, max]);
  return (
    <svg className="mk-ring" viewBox="0 0 100 100" role="img" aria-label={t('{n} of {max} checks passed.', { n: passed, max })}>
      <circle cx="50" cy="50" r="43" /><circle cx="50" cy="50" r="43" pathLength={max} strokeDasharray={`${shown} ${max}`} style={{ opacity: shown ? 1 : 0 }} />
      <text x="50" y="52">{shown}</text><text x="50" y="70" className="is-small">/ {max}</text>
    </svg>
  );
}

const SAMPLE: [string, Status][] = [['Image when shared', 'fail'], ['Structured data', 'warn'], ['Image descriptions', 'warn'], ['Page title', 'pass'], ['Set up for phones', 'pass'], ['Secure connection', 'pass']];

/** Shows before the first check what the result will look like. Clearly marked as an example. */
function Sample() {
  return (
    <Stage className="mk-verdict mk-sample">
      <p className="mk-hint">{t('Example: this is what your result will look like')}</p>
      <div className="mk-verdict-top"><ScoreRing passed={17} max={22} /><div><h2>{t('yourcompany.ch')}</h2><p style={{ fontSize: 16, marginTop: 8 }}>{t('{n} of {max} checks passed.', { n: 17, max: 22 })} {t('Start with: {name}.', { name: t('Image when shared') })}</p></div></div>
      <div className="mk-tally" aria-hidden>{Array.from({ length: 22 }, (_, i) => <i key={i} className={i < 17 ? 'pass' : i < 21 ? 'warn' : 'fail'} />)}</div>
      <ul>{SAMPLE.map(([name, status]) => <li key={name}>{ICON[status]}<span>{t(name)}</span></li>)}</ul>
    </Stage>
  );
}

function Report({ data, onPrint }: { data: AnalyzeResponse; onPrint: () => void }) {
  const { page, findings, analysis, analysisNote } = data;
  const sorted = [...findings].sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const passed = findings.filter((f) => f.status === 'pass').length;
  return (
    <div className="mk-report">
      <Stage className="mk-verdict">
        <div className="mk-verdict-top"><ScoreRing passed={passed} max={findings.length} /><div>
          <h2>{new URL(page.url).hostname.replace(/^www\./, '')}</h2>
          <p className="mk-hint">{t('Checked on {date}. Saved in this browser.', { date: new Date(data.checkedAt).toLocaleString(lang === 'de' ? 'de-CH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) })}</p>
          <p style={{ fontSize: 18, marginTop: 8 }}>{t('{n} of {max} checks passed.', { n: passed, max: findings.length })}{' '}{passed === findings.length ? t('Nothing to fix.') : t('Start with: {name}.', { name: sorted[0].label })}</p>
        </div></div>
        <ScoreBars scores={scoresOf(findings)} />
        <div className="mk-tally" aria-hidden>{[...sorted].reverse().map((f) => <i key={f.id} className={f.status} />)}</div>
        <div className="mk-actions" style={{ justifyContent: 'flex-start' }}>
          <button type="button" className="mk-btn mk-btn-go" style={{ flex: '0 1 auto' }} onClick={openRequest}>{t('Create a free request')}</button>
          <button type="button" className="mk-btn" style={{ flex: '0 1 auto' }} onClick={onPrint}><FileText size={18} />{t('Save report as PDF')}</button>
          <a className="mk-btn mk-btn-quiet" style={{ flex: '0 1 auto' }} href={`${baseUrl}${localHref('/seo-setup')}?url=${encodeURIComponent(page.url)}`}>{t('Fix it with your own AI')}</a>
        </div>
      </Stage>

      {analysisNote && <p className="mk-notice">{analysisNote}</p>}

      {analysis && (
        <>
          <div className="mk-report-cols">
            <Panel title={t('At a glance')}><dl className="mk-facts">{analysis.snapshot.map((s) => [<dt key={s.label}>{t(s.label)}</dt>, <dd key={s.label + 'v'}>{s.value}</dd>])}</dl></Panel>
            <Panel title={t('Next moves')}><ul className="mk-list">{analysis.nextMoves.map((m) => <li key={m.title}><strong>{m.title}</strong><p>{m.description}</p><p className="mk-hint">{t('Priority:')}{' '}{t(m.priority)}</p></li>)}</ul></Panel>
            <Panel title={t('What works')}><ul className="mk-list">{analysis.strengths.map((s) => <li key={s}>{s}</li>)}</ul></Panel>
            <Panel title={t('What holds the page back')}><ul className="mk-list">{analysis.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul></Panel>
          </div>
          {analysis.textSuggestions.length > 0 && (
            <Panel title={t('Text suggestions')}>
              <ul className="mk-list">{analysis.textSuggestions.map((x) => (
                <li key={x.location + x.suggestedText} style={{ display: 'grid', gap: 6 }}>
                  <strong>{x.location}</strong><p className="mk-hint">{t('Now:')}{' '}{x.currentText}</p><p>{t('Suggested:')}{' '}{x.suggestedText}</p><p className="mk-hint">{x.reason}</p>
                  <div><CopyButton text={x.suggestedText} label={t('Copy suggestion')} className="mk-btn mk-btn-quiet mk-btn-small" /></div>
                </li>))}
              </ul>
            </Panel>
          )}
          <p className="mk-hint">{t('This assessment was written by AI from the text of one page. Review it before you act on it.')}</p>
        </>
      )}

      <div className="mk-report-cols">
        {GROUPS.map((g) => (
          <Panel key={g} title={t(g)}>
            <ul className="mk-list">{sorted.filter((f) => f.group === g).map((f) => (
              <li key={f.id} className="mk-finding">{ICON[f.status]}<div><strong>{f.label}</strong><p className="mk-hint">{f.found}</p>{f.fix && <p>{f.fix}</p>}</div></li>))}
            </ul>
            {g === 'Sharing' && <a className="mk-link" href={`${baseUrl}${localHref('/meta-tags')}?url=${encodeURIComponent(page.url)}`}>{t('Preview and fix these tags')}</a>}
          </Panel>
        ))}
      </div>
    </div>
  );
}
