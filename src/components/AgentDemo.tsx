import { useEffect, useState } from 'react';
import { baseUrl } from '../lib/base-url';
import { t } from '../lib/i18n';
import { Panel } from './kit';

const EXAMPLES = [
  { label: 'QR code', ask: 'Create a QR code for miraka.ch.', name: 'create_qr_code', args: { kind: 'link', content: 'https://miraka.ch' } },
  { label: 'Swiss QR-bill', ask: 'Create a QR-bill over CHF 150 for invoice 2027014 of Muster AG in Basel.', name: 'create_swiss_qr_bill', args: { iban: 'CH93 0076 2011 6238 5295 7', creditor_name: 'Muster AG', creditor_zip: '4051', creditor_city: 'Basel', amount: '150.00', reference: '2027014', language: 'EN' } },
  { label: 'Check a page', ask: 'Check the page miraka.ch.', name: 'check_website', args: { url: 'https://miraka.ch' } },
  { label: 'Check a whole website', ask: 'Check the whole website miraka.ch and name the most important fixes.', name: 'check_whole_website', args: { url: 'https://miraka.ch' } },
  { label: 'Play a game', ask: 'Play tic tac toe and take the centre field.', name: 'play_game', args: { game: 'tic_tac_toe', move: '5' } },
] as const;

/** Sends the same calls an AI agent sends and shows the answer. Drawings are shown as a picture. */
export default function AgentDemo() {
  const [busy, setBusy] = useState(-1);
  const [shown, setShown] = useState(-1);
  const [out, setOut] = useState('');
  const call = async (i: number) => {
    const { name, args } = EXAMPLES[i];
    setBusy(i);
    try {
      const res = await fetch(`${baseUrl}/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
      const data = (await res.json()) as any;
      setOut(data.result?.content?.[0]?.text ?? data.error?.message ?? '');
    } catch { setOut(t('No connection to the server. Check your internet connection and try again.')); }
    setShown(i); setBusy(-1);
  };
  useEffect(() => { void call(0); }, []);
  const at = out.indexOf('<svg'), text = (at < 0 ? out : out.slice(0, at)).trim(), x = EXAMPLES[shown];
  return (
    <Panel title={t('Try it: see what an agent sees')}>
      <div className="mk-actions">{EXAMPLES.map((e, i) => <button key={e.label} type="button" className="mk-btn mk-btn-quiet" aria-pressed={shown === i} disabled={busy >= 0} onClick={() => call(i)}>{busy === i && <span className="mk-busy" aria-hidden />}{t(e.label)}</button>)}</div>
      {x && <div className="mk-demo" aria-live="polite">
        <p className="mk-demo-ask">{t(x.ask)}</p>
        <p className="mk-hint">{t('The agent calls:')} <code>{x.name}</code></p>
        {at >= 0 && <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(out.slice(at))}`} alt={t('Result as a picture')} />}
        {text && <pre className="mk-pre" tabIndex={0}>{text}</pre>}
      </div>}
    </Panel>
  );
}
