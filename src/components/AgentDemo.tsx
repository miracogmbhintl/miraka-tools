import { useEffect, useState } from 'react';
import { baseUrl } from '../lib/base-url';
import { t } from '../lib/i18n';
import { Panel } from './kit';

const EXAMPLES = [
  { label: 'Start a round of Snake', name: 'play_game', args: { game: 'snake', move: 'RRR' } },
  { label: 'Check miraka.ch', name: 'check_website', args: { url: 'https://www.miraka.ch' } },
  { label: 'Palette for #F37021', name: 'create_color_palette', args: { color: '#F37021' } },
  { label: 'Links for a campaign', name: 'create_campaign_links', args: { url: 'https://www.miraka.ch', campaign: 'Summer 2027', channels: 'linkedin,print' } },
] as const;

/** Sends the same calls an AI agent sends and shows the answer. */
export default function AgentDemo() {
  const [busy, setBusy] = useState(-1);
  const [out, setOut] = useState('');
  const call = async (i: number) => {
    const { name, args } = EXAMPLES[i];
    setBusy(i);
    try {
      const res = await fetch(`${baseUrl}/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
      const data = (await res.json()) as any;
      setOut(`${name}(${JSON.stringify(args)})\n\n${data.result?.content?.[0]?.text ?? data.error?.message ?? ''}`);
    } catch { setOut(t('No connection to the server. Check your internet connection and try again.')); }
    setBusy(-1);
  };
  useEffect(() => { void call(0); }, []);
  return (
    <Panel title={t('Try it: see what an agent sees')}>
      <div className="mk-actions">{EXAMPLES.map((x, i) => <button key={x.label} type="button" className="mk-btn mk-btn-quiet" disabled={busy >= 0} onClick={() => call(i)}>{busy === i && <span className="mk-busy" aria-hidden />}{t(x.label)}</button>)}</div>
      {out && <pre className="mk-pre" tabIndex={0} aria-live="polite">{out}</pre>}
    </Panel>
  );
}
