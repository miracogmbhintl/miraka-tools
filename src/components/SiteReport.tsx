import type { Scores, SiteReport as Data } from '../lib/audit-types';
import { lang, t } from '../lib/i18n';
import { openRequest, type Section } from '../lib/results';
import { Panel, Stage } from './kit';

const path = (u: string) => { try { const x = new URL(u); return x.pathname === '/' ? t('Home page') : decodeURI(x.pathname); } catch { return u; } };
const LABELS: [keyof Scores, string][] = [['seo', 'Search and sharing'], ['accessibility', 'Accessibility'], ['technical', 'Technology']];

/** Three separate scores from 0 to 100. */
export function ScoreBars({ scores }: { scores: Scores }) {
  return <dl className="mk-scores">{LABELS.map(([k, name]) => <div key={k}><dt>{t(name)}</dt><dd><b>{scores[k]}</b><i aria-hidden="true"><span style={{ width: `${scores[k]}%` }} /></i></dd></div>)}</dl>;
}

export function SiteReport({ data }: { data: Data }) {
  const clean = !data.broken.length && !data.redirected.length;
  const A = ({ url }: { url: string }) => <a className="mk-link" href={url} target="_blank" rel="noopener nofollow">{path(url)}</a>;
  return (
    <div className="mk-report">
      <Stage className="mk-verdict">
        <h2>{new URL(data.site).hostname.replace(/^www\./, '')}</h2>
        <p className="mk-hint">{t('{n} pages checked, {m} links tested, {k} addresses in the sitemap.', { n: data.pages.length, m: data.linksTested, k: data.sitemapPages })} {new Date(data.checkedAt).toLocaleString(lang === 'de' ? 'de-CH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
        <ScoreBars scores={data.scores} />
        <div className="mk-actions" style={{ justifyContent: 'flex-start' }}><button type="button" className="mk-btn mk-btn-go" style={{ flex: '0 1 auto' }} onClick={openRequest}>{t('Create a free request')}</button></div>
      </Stage>
      <div className="mk-report-cols">
        <Panel title={t('What comes up on several pages')}>
          {data.common.length ? <ul className="mk-list">{data.common.map((c) => <li key={c.label}><strong>{c.label}</strong><p className="mk-hint">{t('On {n} of {max} pages', { n: c.pages, max: data.pages.length })}</p>{c.fix && <p>{c.fix}</p>}</li>)}</ul> : <p>{t('No problem repeats.')}</p>}
        </Panel>
        <Panel title={t('Links and addresses')}>
          <ul className="mk-list">
            {data.broken.map((b) => <li key={b.url}><strong>{t('Broken link ({status})', { status: b.status })}</strong><p className="mk-break">{b.url}</p><p className="mk-hint mk-break">{t('Linked from: {page}', { page: path(b.from) })}</p></li>)}
            {data.redirected.map((b) => <li key={b.url}><strong>{t('Link leads through a redirect')}</strong><p className="mk-hint mk-break">{b.url} → {b.to}</p></li>)}
            {clean && <li>{t('No broken links among those tested.')}</li>}
            {data.domain && <li><strong>{new URL(data.domain.url).hostname}</strong><p>{data.domain.found}</p></li>}
          </ul>
        </Panel>
        {(data.sameTitle.length > 0 || data.sameDescription.length > 0) && (
          <Panel title={t('Same text on several pages')}>
            <ul className="mk-list">{[...data.sameTitle.map((x) => ({ ...x, kind: 'Title' })), ...data.sameDescription.map((x) => ({ ...x, kind: 'Description' }))].map((x) => <li key={x.kind + x.text}><strong>{t(x.kind)}</strong><p>"{x.text}"</p><p className="mk-hint mk-break">{x.urls.map(path).join(', ')}</p></li>)}</ul>
          </Panel>
        )}
      </div>
      <Panel title={t('Page by page')}>
        <div className="mk-pages">{data.pages.map((p) => (
          <details key={p.url}>
            <summary><strong>{path(p.url)}</strong><span>{t('{n} of {max}', { n: p.passed, max: p.max })}</span></summary>
            <p className="mk-hint">{p.title} <A url={p.url} /></p>
            <ul className="mk-list">{p.issues.length ? p.issues.map((i) => <li key={i.id}><strong>{i.label}</strong><p className="mk-hint mk-break">{i.found}</p>{i.fix && <p>{i.fix}</p>}</li>) : <li>{t('Nothing to fix.')}</li>}</ul>
          </details>
        ))}</div>
      </Panel>
    </div>
  );
}

export const siteSections = (d: Data): Section[] => [
  { title: t('Scores'), rows: LABELS.map(([k, n]) => [t(n), `${d.scores[k]} / 100`]) },
  { title: t('What comes up on several pages'), rows: d.common.map((c) => [c.label, `${t('On {n} of {max} pages', { n: c.pages, max: d.pages.length })}. ${c.fix ?? ''}`]) },
  { title: t('Links and addresses'), rows: [...d.broken.map((b) => [t('Broken link ({status})', { status: b.status }), b.url] as [string, string]), ...(d.domain ? [[new URL(d.domain.url).hostname, d.domain.found] as [string, string]] : [])] },
  { title: t('Page by page'), rows: d.pages.map((p) => [path(p.url), [t('{n} of {max}', { n: p.passed, max: p.max }), ...p.issues.map((i) => i.label)].join(', ')]) },
].filter((s) => s.rows.length) as Section[];
