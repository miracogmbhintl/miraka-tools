import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, X } from 'lucide-react';
import { getBrand } from '../lib/brand';
import { downloadBlob, queryParam } from '../lib/browser';
import { contrast } from '../lib/color';
import { byteLength, QR_LIMIT, qrContent, type QrFields, type QrKind } from '../lib/qr-content';
import { ColorField, DropZone, Field, Panel, Segmented, Stage, TextField, Workbench } from './kit';
import { t } from '../lib/i18n';

export default function QRCodeTool() {
  const [kind, setKind] = useState<QrKind>('link');
  const [fields, setFields] = useState<QrFields>(() => {
    const b = getBrand(), [first = '', ...last] = b.person.split(' ');
    return { link: queryParam('link') ?? (b.website || 'https://miraka.ch'), first, last: last.join(' '), company: b.name, phone: b.phone, mail: b.email, site: b.website, to: b.email };
  });
  const [fg, setFg] = useState(() => { const c = getBrand().color; return c && contrast(c, '#FFFFFF') >= 4.5 ? c : '#1A1A1A'; });
  const [bg, setBg] = useState('#FFFFFF');
  const [transparent, setTransparent] = useState(false);
  const [logo, setLogo] = useState<{ src: string; ratio: number } | null>(null);
  const [size, setSize] = useState('1024');
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const set = (key: string) => (v: string) => setFields((f) => ({ ...f, [key]: v }));
  const text = (key: string, label: string, extra: object = {}) => <TextField label={label} value={fields[key] ?? ''} onChange={set(key)} {...extra} />;

  const content = qrContent(kind, fields);
  const level = logo ? 'H' : 'M';
  const tooLong = byteLength(content) > QR_LIMIT[level];
  const ready = content !== '' && !tooLong;
  const ratio = contrast(fg, bg);
  const inverted = contrast(fg, '#FFFFFF') < contrast(bg, '#FFFFFF');

  const addLogo = async ([file]: File[]) => {
    setError(null);
    if (!file) return;
    const src = await new Promise<string>((done) => { const r = new FileReader(); r.onload = () => done(r.result as string); r.readAsDataURL(file); });
    const img = new Image();
    img.onload = () => setLogo({ src, ratio: (img.naturalWidth || 1) / (img.naturalHeight || 1) });
    img.onerror = () => setError(t('This logo could not be read. Use a PNG, JPG or SVG file.'));
    img.src = src;
  };

  // Logo from the brand kit
  useEffect(() => {
    const src = getBrand().logo;
    if (!src) return;
    const img = new Image();
    img.onload = () => setLogo((l) => l ?? { src, ratio: (img.naturalWidth || 1) / (img.naturalHeight || 1) });
    img.src = src;
  }, []);

  const svgText = () => {
    const svg = box.current!.querySelector('svg')!.cloneNode(true) as SVGElement;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    return new XMLSerializer().serializeToString(svg);
  };

  const savePng = () => {
    setError(null);
    const px = Number(size);
    const url = URL.createObjectURL(new Blob([svgText()], { type: 'image/svg+xml' }));
    const img = new Image();
    const failed = () => { URL.revokeObjectURL(url); setError(t('The PNG could not be created. Try the SVG download.')); };
    img.onerror = failed;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = px;
      canvas.getContext('2d')!.drawImage(img, 0, 0, px, px);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? downloadBlob(b, 'miraka-qr.png') : failed()), 'image/png');
    };
    img.src = url;
  };

  const logoBox = logo && { width: logo.ratio >= 1 ? 58 : 58 * logo.ratio, height: logo.ratio >= 1 ? 58 / logo.ratio : 58 };

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Content')}>
            <Segmented label={t('Type of content')} value={kind} onChange={setKind} options={[{ value: 'link', label: t('Link') }, { value: 'text', label: t('Text') }, { value: 'wifi', label: t('Wi-Fi') }, { value: 'contact', label: t('Contact') }, { value: 'email', label: t('Email') }]} />
            {kind === 'link' && text('link', t('Web address'), { inputMode: 'url', autoCapitalize: 'none' })}
            {kind === 'text' && <Field label={t('Text')}>{(id) => <textarea id={id} className="mk-input" value={fields.text ?? ''} onChange={(e) => set('text')(e.target.value)} />}</Field>}
            {kind === 'wifi' && <>{text('ssid', t('Network name'))}{text('password', t('Password'), { hint: t('Leave empty for an open network. The password stays in your browser and is readable to anyone who scans the code.'), autoComplete: 'off' })}</>}
            {kind === 'contact' && <><div className="mk-row">{text('first', t('First name'))}{text('last', t('Last name'))}</div>{text('company', t('Company'))}{text('phone', t('Phone'), { type: 'tel', placeholder: '+41 61 000 00 00' })}{text('mail', t('Email'), { type: 'email' })}{text('site', t('Website'), { inputMode: 'url' })}</>}
            {kind === 'email' && <>{text('to', t('Send to'), { type: 'email' })}{text('subject', t('Subject'))}</>}
            {tooLong && <p className="mk-error" role="alert">{logo ? t('This is too much content for one QR code. Shorten it or remove the logo.') : t('This is too much content for one QR code. Shorten it.')}</p>}
          </Panel>
          <Panel title={t('Look')}>
            <div className="mk-row"><ColorField label={t('Code')} value={fg} onChange={setFg} /><ColorField label={t('Background')} value={bg} onChange={(c) => { setBg(c); setTransparent(false); }} /></div>
            <label className="mk-check"><input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />{t('Transparent background')}</label>
            {logo
              ? <button type="button" className="mk-btn mk-btn-quiet" onClick={() => setLogo(null)}><X size={16} />{t('Remove logo')}</button>
              : <DropZone compact onFiles={addLogo} title={t('Add a logo')} note={t('It sits in the middle of the code')} />}
          </Panel>
        </>
      }
    >
      <Stage>
        <div ref={box} className={`mk-qr${transparent ? ' mk-checker' : ''}`} style={transparent ? undefined : { background: bg }}>
          {ready ? (
            <QRCodeSVG
              value={content} size={320} level={level} marginSize={4} fgColor={fg} bgColor={transparent ? 'transparent' : bg} title={t('QR code')}
              imageSettings={logo && logoBox ? { src: logo.src, ...logoBox, excavate: true } : undefined}
            />
          ) : <p className="mk-hint">{tooLong ? t('Too much content') : t('Fill in the fields to create your code')}</p>}
        </div>
      </Stage>
      {ready && (ratio < 3 || inverted) && <p className="mk-notice">{ratio < 3 ? t('The two colors are too similar. Many phones will not be able to scan this code.') : t('Light code on a dark background: some scanner apps cannot read this. Test it before you print.')}</p>}
      <Panel title={t('Download')}>
        <Field label={t('Size')}>{(id) => <select id={id} className="mk-input" value={size} onChange={(e) => setSize(e.target.value)}><option value="512">{t('512 px, for screens')}</option><option value="1024">{t('1024 px, for documents')}</option><option value="2048">{t('2048 px, for print')}</option></select>}</Field>
        <div className="mk-actions">
          <button type="button" className="mk-btn" disabled={!ready} onClick={savePng}><Download size={18} />{t('Download PNG')}</button>
          <button type="button" className="mk-btn mk-btn-quiet" disabled={!ready} onClick={() => downloadBlob(new Blob([svgText()], { type: 'image/svg+xml' }), 'miraka-qr.svg')}><Download size={18} />{t('Download SVG')}</button>
        </div>
        {error && <p className="mk-error" role="alert">{error}</p>}
      </Panel>
    </Workbench>
  );
}
