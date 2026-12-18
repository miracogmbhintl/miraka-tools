import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { emptyBrand, getBrand, type Brand } from '../lib/brand';
import { store } from '../lib/browser';
import { localHref, t } from '../lib/i18n';
import { ColorField, DropZone, Panel, Stage, TextField, Workbench } from './kit';

async function shrinkLogo(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || 400, h = img.naturalHeight || 400, k = Math.min(1, 400 / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}

export default function BrandKitTool() {
  const [b, setB] = useState<Brand>(getBrand);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const set = (k: keyof Brand) => (x: string) => { setB((o) => ({ ...o, [k]: x })); setSaved(false); };
  const f = (k: keyof Brand, label: string, extra: object = {}) => <TextField label={label} value={b[k]} onChange={set(k)} {...extra} />;

  useEffect(() => {
    const id = setTimeout(() => {
      store.set('brand', b);
      const ok = JSON.stringify(getBrand()) === JSON.stringify(b);
      setSaved(ok);
      setError(ok ? null : t('This browser does not allow saving. Check whether you are in a private window.'));
    }, 400);
    return () => clearTimeout(id);
  }, [b]);

  const addLogo = async ([file]: File[]) => {
    if (!file) return;
    try { set('logo')(await shrinkLogo(file)); } catch { setError(t('This logo could not be read. Use a PNG, JPG or SVG file.')); }
  };
  const uses: [string, string][] = [['/qr', 'QR Code Generator'], ['/qr-bill', 'Swiss QR-Bill'], ['/email-signature', 'Email Signature'], ['/color-picker', 'Color Picker'], ['/seo-setup', 'SEO Setup Helper'], ['/website-brief', 'Website Brief Helper']];

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Company')}>{f('name', t('Company name'))}{f('offer', t('What you offer'), { placeholder: t('Roof repair and solar panels') })}{f('area', t('Area you serve'), { placeholder: t('Basel and surroundings') })}{f('website', t('Website'), { inputMode: 'url' })}</Panel>
          <Panel title={t('Contact')}><div className="mk-row">{f('person', t('Contact person'))}{f('role', t('Position'))}</div><div className="mk-row">{f('phone', t('Phone'), { type: 'tel' })}{f('email', t('Email'), { type: 'email' })}</div><div className="mk-row mk-row-wide">{f('street', t('Street'))}{f('number', t('No.'))}</div><div className="mk-row">{f('zip', t('Postcode'))}{f('city', t('Town'))}{f('country', t('Country'), { maxLength: 2 })}</div></Panel>
          <Panel title={t('Bank account')}>{f('iban', 'IBAN', { hint: t('Only needed for QR-bills.'), spellCheck: false })}</Panel>
          <Panel title={t('Look')}>
            <ColorField label={t('Main color')} value={b.color || '#F37021'} onChange={set('color')} />
            {b.logo ? <button type="button" className="mk-btn mk-btn-quiet" onClick={() => set('logo')('')}><X size={16} />{t('Remove logo')}</button> : <DropZone compact onFiles={addLogo} title={t('Add your logo')} note={t('Used in QR codes')} />}
            {f('logoUrl', t('Logo address'), { inputMode: 'url', placeholder: 'https://yourcompany.ch/logo.png', hint: t('Used in email signatures.') })}
          </Panel>
        </>
      }
    >
      <Stage>
        <div className="mk-brandcard" style={{ borderTopColor: b.color || '#F37021' }}>
          {b.logo && <img src={b.logo} alt={t('Your logo')} />}
          <h2>{b.name || t('Your company')}</h2>
          <p>{[b.person, b.role].filter(Boolean).join(', ')}</p>
          <p>{[`${b.street} ${b.number}`.trim(), `${b.zip} ${b.city}`.trim()].filter(Boolean).join(', ')}</p>
          <p>{[b.phone, b.email, b.website].filter(Boolean).join('  ')}</p>
        </div>
      </Stage>
      <p className="mk-hint" role="status">{error ? <span className="mk-error">{error}</span> : saved ? t('Saved in this browser. Nothing is sent to us.') : t('Saving')}</p>
      <Panel title={t('Filled in for you here')}><ul className="mk-list">{uses.map(([href, name]) => <li key={href}><a className="mk-link" href={`${baseUrl}${localHref(href)}`}>{t(name)}</a></li>)}</ul></Panel>
      <div className="mk-actions"><button type="button" className="mk-btn mk-btn-quiet" onClick={() => { if (confirm(t('Delete your brand kit from this browser?'))) setB(emptyBrand); }}>{t('Delete everything')}</button></div>
    </Workbench>
  );
}
