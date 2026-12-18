import { useState } from 'react';
import { Download, QrCode } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { downloadBlob, store, toWebUrl } from '../lib/browser';
import { campaignUrl, channels, slug } from '../lib/campaign';
import { CopyButton, Panel, Stage, TextField, Workbench } from './kit';

export default function CampaignLinksTool() {
  const [url, setUrl] = useState('');
  const [campaign, setCampaign] = useState('');
  const [content, setContent] = useState('');
  const [picked, setPicked] = useState<string[]>(() => store.get('channels', ['linkedin', 'newsletter', 'print']));
  const [own, setOwn] = useState({ source: '', medium: '' });

  const toggle = (id: string) => setPicked((p) => { const next = p.includes(id) ? p.filter((x) => x !== id) : [...p, id]; store.set('channels', next); return next; });
  const target = toWebUrl(url);
  const all = [...channels.filter((c) => picked.includes(c.id)), ...(slug(own.source) && slug(own.medium) ? [{ id: 'own', name: own.source, ...own }] : [])];
  const links = target && slug(campaign) ? all.map((c) => ({ ...c, href: campaignUrl(target, c, campaign, content) })) : [];
  const cell = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  const csv = ['Channel,Link', ...links.map((l) => [l.name, l.href].map(cell).join(','))].join('\r\n');

  return (
    <Workbench
      controls={
        <>
          <Panel title="Campaign">
            <TextField label="Target page" value={url} onChange={setUrl} placeholder="yourcompany.ch/offer" inputMode="url" autoCapitalize="none" error={url && !target ? 'This is not a complete web address yet.' : null} />
            <TextField label="Campaign name" value={campaign} onChange={setCampaign} placeholder="Summer Sale 2027" hint={campaign && slug(campaign) !== campaign ? `Saved as ${slug(campaign) || '(empty)'}` : 'Use the same name on every channel.'} />
            <TextField label="Version (optional)" value={content} onChange={setContent} placeholder="blue-banner" hint="Tells two ads or buttons in the same campaign apart." />
          </Panel>
          <Panel title="Channels">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
              {channels.map((c) => <label key={c.id} className="mk-check"><input type="checkbox" checked={picked.includes(c.id)} onChange={() => toggle(c.id)} />{c.name}</label>)}
            </div>
            <div className="mk-row"><TextField label="Own source" value={own.source} onChange={(source) => setOwn({ ...own, source })} placeholder="partner-site" /><TextField label="Own medium" value={own.medium} onChange={(medium) => setOwn({ ...own, medium })} placeholder="referral" /></div>
          </Panel>
        </>
      }
    >
      <Stage>
        {links.length ? (
          <ul className="mk-links">{links.map((l) => (
            <li key={l.id}><strong>{l.name}</strong><code>{l.href}</code>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}><CopyButton text={l.href} label="Copy link" className="mk-btn mk-btn-quiet mk-btn-small" /><a className="mk-btn mk-btn-quiet mk-btn-small" href={`${baseUrl}/qr?link=${encodeURIComponent(l.href)}`}><QrCode size={16} />Make QR code</a></div></li>))}
          </ul>
        ) : <div className="mk-qr"><p className="mk-hint">{!target || !slug(campaign) ? 'Enter a target page and a campaign name to create your links' : 'Choose at least one channel'}</p></div>}
      </Stage>
      <div className="mk-actions">
        <CopyButton text={links.map((l) => `${l.name}: ${l.href}`).join('\n')} label="Copy all links" className="mk-btn" />
        <button type="button" className="mk-btn mk-btn-quiet" disabled={!links.length} onClick={() => downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `${slug(campaign)}-links.csv`)}><Download size={18} />Download CSV</button>
      </div>
      <p className="mk-hint">Use these links only outside your own website. Inside it they would overwrite where a visitor really came from.</p>
    </Workbench>
  );
}
