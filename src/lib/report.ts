import { lang, t } from './i18n';
import type { AnalyzeResponse, Finding } from './audit-types';
import type { Section } from './results';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rows = (items: string[][]) => items.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
const table = (title: string, head: [string, number][], items: string[][]) => items.length
  ? `<section><h2>${esc(t(title))}</h2><table><thead><tr>${head.map(([h, w]) => `<th style="width:${w}%">${esc(t(h))}</th>`).join('')}</tr></thead><tbody>${rows(items)}</tbody></table></section>` : '';

const RESULT = { pass: 'OK', warn: 'Improve', fail: 'Fix' };

/** Printable A4 report in the Miraka layout. All website text is escaped. */
export function buildReport({ page, findings, analysis, checkedAt }: AnalyzeResponse): string {
  const date = new Date(checkedAt).toLocaleDateString(lang === 'de' ? 'de-CH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const order: Finding['status'][] = ['fail', 'warn', 'pass'];
  const sorted = [...findings].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  const passed = findings.filter((f) => f.status === 'pass').length;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(`${t('Website report')} ${new URL(page.url).hostname}`)}</title><style>
@page{size:A4;margin:22mm 18mm}body{margin:0;font:11px/1.55 "Helvetica Neue",Helvetica,Arial,sans-serif;color:#111}@media screen{body{max-width:180mm;margin:12mm auto}}
header{text-align:center;margin-bottom:30px}header img{width:4cm;margin-bottom:16px}h1{font-size:20px;margin:0 0 4px;overflow-wrap:anywhere}header p{margin:0;color:#555}
section{margin-top:26px}h2{font-size:13px;border-bottom:2px solid #000;padding-bottom:4px;margin:0 0 4px;break-after:avoid}table{width:100%;border-collapse:collapse;table-layout:fixed}thead{display:table-header-group}tr{break-inside:avoid}
th,td{text-align:left;vertical-align:top;padding:6px 8px 6px 0;border-bottom:1px solid #ddd;overflow-wrap:anywhere}th{color:#555;font-weight:600}footer{margin-top:20mm;font-size:8.5px;color:#555;break-inside:avoid}footer b{color:#222}
</style></head><body><header><img src="https://cdn.prod.website-files.com/68dc2b9c31cb83ac9f84a1af/68e0480bc44f1d28032afb51_LOGO%20MIRAKA%20%26%20CO%20PLAIN%20TEXT.png" alt="Miraka &amp; Co.">
<h1>${esc(t('Website report'))}: ${esc(new URL(page.url).hostname)}</h1><p>${esc(page.url)}<br>${esc(date)}, ${esc(t('{n} of {max} checks passed.', { n: passed, max: findings.length }))}</p></header>
${analysis ? table('At a glance', [['Topic', 25], ['Assessment', 75]], analysis.snapshot.map((s) => [t(s.label), s.value])) + table('Next moves', [['Action', 28], ['Priority', 12], ['Description', 60]], analysis.nextMoves.map((m) => [m.title, t(m.priority), m.description])) + table('What works', [['Observation', 100]], analysis.strengths.map((s) => [s])) + table('What holds the page back', [['Observation', 100]], analysis.weaknesses.map((s) => [s])) + table('Text suggestions', [['Where', 16], ['Now', 28], ['Suggested', 30], ['Why', 26]], analysis.textSuggestions.map((t) => [t.location, t.currentText, t.suggestedText, t.reason])) : ''}
${table('Measured checks', [['Check', 22], ['Result', 10], ['Found', 36], ['What to do', 32]], sorted.map((f) => [f.label, t(RESULT[f.status]), f.found, f.fix ?? '']))}
<footer><p><b>Miraka &amp; Co GmbH</b>, Elisabethenstrasse 41, CH-4051 Basel, Switzerland, www.miraka.ch, office@miraka.ch</p>
<p><b>${esc(t('Source and limits.'))}</b> ${esc(t('This report covers one public page at the time of the check. Miraka & Co GmbH does not guarantee accuracy, completeness or continued availability of the data.'))}${analysis ? ' ' + esc(t('The assessment, next moves and text suggestions were written by AI and should be reviewed.')) : ''}</p>
<p><b>${esc(t('Use.'))}</b> ${esc(t('Not to be used for unsolicited communication, advertising or direct marketing. Use must comply with GDPR / DSGVO and Swiss data protection law. Responsibility for lawful handling lies with the recipient.'))}</p>
<p><b>${esc(t('Liability.'))}</b> ${esc(t('Miraka & Co GmbH is not liable for damages arising from use or interpretation of this document.'))}</p></footer></body></html>`;
}

/** The same content for the PDF of a request. */
export const reportSections = ({ findings, analysis }: AnalyzeResponse): Section[] => {
  const rank = { fail: 0, warn: 1, pass: 2 };
  return [
    ...(analysis ? [
      { title: t('At a glance'), rows: analysis.snapshot.map((s) => [t(s.label), s.value]) },
      { title: t('Next moves'), rows: analysis.nextMoves.map((m) => [`${m.title} (${t(m.priority)})`, m.description]) },
      { title: t('What holds the page back'), rows: analysis.weaknesses.map((s) => [s, '']) },
      { title: t('What works'), rows: analysis.strengths.map((s) => [s, '']) },
    ] : []),
    { title: t('Measured checks'), rows: [...findings].sort((a, b) => rank[a.status] - rank[b.status]).map((f) => [`${f.label} (${t(RESULT[f.status])})`, [f.found, f.fix].filter(Boolean).join('\n')]) },
    ...(analysis?.textSuggestions.length ? [{ title: t('Text suggestions'), rows: analysis.textSuggestions.map((x) => [x.location, `${t('Now:')} ${x.currentText}\n${t('Suggested:')} ${x.suggestedText}`]) }] : []),
  ] as Section[];
};
