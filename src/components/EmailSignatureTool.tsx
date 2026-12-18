import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { getBrand } from '../lib/brand';
import { downloadBlob } from '../lib/browser';
import { t } from '../lib/i18n';
import { buildSignature, type SignatureInput } from '../lib/signature';
import { ColorField, CopyButton, Field, Panel, Segmented, Stage, TextField, Workbench } from './kit';

export default function EmailSignatureTool() {
  const [v, setV] = useState<SignatureInput>(() => {
    const b = getBrand();
    return { person: b.person, role: b.role, company: b.name, street: `${b.street} ${b.number}`.trim(), place: `${b.zip} ${b.city}`.trim(), phone: b.phone, mobile: '', email: b.email, website: b.website, logoUrl: b.logoUrl, color: b.color || '#F37021', note: '', layout: 'side' };
  });
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const set = (k: keyof SignatureInput) => (x: string) => setV((o) => ({ ...o, [k]: x }));
  const field = (k: keyof SignatureInput, label: string, extra: object = {}) => <TextField label={label} value={v[k]} onChange={set(k)} {...extra} />;
  const { html, text } = buildSignature(v);
  const ready = !!(v.person.trim() || v.company.trim());

  const copy = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      setState('done');
    } catch { setState('failed'); }
    setTimeout(() => setState('idle'), 2500);
  };

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Person')}>{field('person', t('Name'))}{field('role', t('Position'))}<div className="mk-row">{field('phone', t('Phone'), { type: 'tel' })}{field('mobile', t('Mobile'), { type: 'tel' })}</div>{field('email', t('Email'), { type: 'email' })}</Panel>
          <Panel title={t('Company')}>{field('company', t('Company'))}<div className="mk-row">{field('street', t('Street and number'))}{field('place', t('Postcode and town'))}</div>{field('website', t('Website'), { inputMode: 'url' })}{field('logoUrl', t('Logo address'), { inputMode: 'url', placeholder: 'https://yourcompany.ch/logo.png', hint: t('The logo must be online, because email programs block embedded images.') })}</Panel>
          <Panel title={t('Look')}>
            <Segmented label={t('Layout')} value={v.layout} onChange={(layout) => setV((o) => ({ ...o, layout }))} options={[{ value: 'side', label: t('Logo beside') }, { value: 'stacked', label: t('Logo below') }]} />
            <ColorField label={t('Line color')} value={v.color} onChange={set('color')} />
            <Field label={t('Small print (optional)')}>{(id) => <textarea id={id} className="mk-input" style={{ minHeight: 72 }} value={v.note} onChange={(e) => set('note')(e.target.value)} />}</Field>
          </Panel>
        </>
      }
    >
      <Stage>{ready ? <div className="mk-signature" dangerouslySetInnerHTML={{ __html: html }} /> : <div className="mk-qr"><p className="mk-hint">{t('Enter a name or company to see the signature')}</p></div>}</Stage>
      <div className="mk-actions">
        <button type="button" className="mk-btn" disabled={!ready} onClick={copy} aria-live="polite">{state === 'done' ? <Check size={18} /> : <Copy size={18} />}{state === 'done' ? t('Copied') : state === 'failed' ? t('Copy blocked') : t('Copy signature')}</button>
        <CopyButton text={ready ? html : ''} label={t('Copy HTML')} />
        <button type="button" className="mk-btn mk-btn-quiet" disabled={!ready} onClick={() => downloadBlob(new Blob([`<!doctype html><meta charset="utf-8">${html}`], { type: 'text/html' }), 'signature.html')}><Download size={18} />{t('Download HTML')}</button>
      </div>
      <Panel title={t('How to add it')}>
        <ul className="mk-list">
          <li><strong>Outlook</strong><p>{t('Open the signature settings, create a new signature and paste.')}</p></li>
          <li><strong>Gmail</strong><p>{t('Open all settings, go to the signature section, create a new one and paste. Save at the bottom of the page.')}</p></li>
          <li><strong>Apple Mail</strong><p>{t('Open the settings, go to signatures and paste. Switch off the option that always matches your default font.')}</p></li>
        </ul>
        <p className="mk-hint">{t('Send yourself a test email and look at it on your phone too.')}</p>
      </Panel>
    </Workbench>
  );
}
