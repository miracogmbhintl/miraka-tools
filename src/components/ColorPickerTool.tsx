import { useEffect, useState } from 'react';
import { getBrand } from '../lib/brand';
import { queryParam } from '../lib/browser';
import { buildScale, contrast, harmonies, hexToOklch, hexToRgb, normalizeHex, rgbToHsl } from '../lib/color';
import { ColorField, CopyButton, Field, Panel, Segmented, Stage, TextField, Workbench } from './kit';
import { t } from '../lib/i18n';

type Format = 'css' | 'tailwind' | 'json';

export default function ColorPickerTool() {
  const [color, setColor] = useState(() => normalizeHex(queryParam('c') ?? '') ?? normalizeHex(getBrand().color) ?? '#F37021');
  const [against, setAgainst] = useState('#FFFFFF');
  const [name, setName] = useState('brand');
  const [format, setFormat] = useState<Format>('css');

  // The address always holds the current color, so it can be bookmarked or shared.
  useEffect(() => {
    const t = setTimeout(() => history.replaceState(null, '', `?c=${color.slice(1)}`), 250);
    return () => clearTimeout(t);
  }, [color]);

  const rgb = hexToRgb(color), hsl = rgbToHsl(rgb), lch = hexToOklch(color);
  const scale = buildScale(color);
  const readable = (hex: string) => (contrast(hex, '#1A1A1A') >= contrast(hex, '#FFFFFF') ? '#1A1A1A' : '#FFFFFF');
  const ratio = contrast(color, against);
  const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';
  const code = format === 'css' ? `:root {\n${scale.map((s) => `  --${key}-${s.step}: ${s.hex};`).join('\n')}\n}`
    : format === 'tailwind' ? `@theme {\n${scale.map((s) => `  --color-${key}-${s.step}: ${s.hex};`).join('\n')}\n}`
    : JSON.stringify({ [key]: Object.fromEntries(scale.map((s) => [s.step, s.hex])) }, null, 2);
  const values = [
    ['HEX', color],
    ['RGB', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`],
    ['HSL', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
    ['OKLCH', `oklch(${(lch.l * 100).toFixed(1)}% ${lch.c.toFixed(3)} ${lch.h.toFixed(1)})`],
  ];

  return (
    <Workbench
      controls={
        <>
          <Panel><ColorField label={t('Color')} value={color} onChange={setColor} open /></Panel>
          <Panel title={t('Values')}>
            <ul className="mk-list">{values.map(([label, v]) => (
              <li key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}><b style={{ width: 58 }}>{label}</b><span className="mk-code" style={{ flex: 1, minWidth: 0 }}>{v}</span><CopyButton text={v} className="mk-btn mk-btn-quiet mk-btn-small" /></li>))}
            </ul>
          </Panel>
          <Panel title={t('Contrast')}>
            <ColorField label={t('Compare with')} value={against} onChange={setAgainst} />
            <div style={{ background: against, color, padding: 18, borderRadius: 10, border: '1px solid #dadada' }}><b style={{ fontSize: 24 }}>{t('Large headline')}</b><p>{t('Normal text in your color.')}</p></div>
            <p><b>{t('{ratio} to 1.', { ratio: (Math.floor(ratio * 100) / 100).toFixed(2) })}</b> {ratio >= 4.5 ? t('Good for all text (WCAG AA).') : ratio >= 3 ? t('Only for large headlines and icons (WCAG AA).') : t('Too weak for text and icons.')}</p>
          </Panel>
        </>
      }
    >
      <Stage>
        <div className="mk-hero-swatch" style={{ background: color, color: readable(color) }}><span>{color}</span></div>
        <div className="mk-scale">{scale.map((s) => (
          <button key={s.step} type="button" className={s.base ? 'mk-scale-base' : ''} style={{ background: s.hex, color: readable(s.hex) }} onClick={() => setColor(s.hex)} aria-label={t('Use {color}', { color: `${s.hex} (${s.step})` })}>{s.step}<span>{s.hex.slice(1)}</span></button>))}
        </div>
      </Stage>
      <Panel title={t('Matching colors')}>
        {harmonies(color).map((h) => (
          <div key={h.name} className="mk-field"><span style={{ fontWeight: 600, fontSize: 14 }}>{t(h.name)}</span>
            <div className="mk-harmony">{h.colors.map((c, i) => <button key={i} type="button" style={{ background: c }} title={c} aria-label={t('Use {color}', { color: c })} onClick={() => setColor(c)} />)}</div></div>))}
      </Panel>
      <Panel title={t('Export palette')} action={<CopyButton text={code} label={t('Copy code')} className="mk-btn mk-btn-small" />}>
        <TextField label={t('Name')} value={name} onChange={setName} />
        <Field label={t('Format')}>{() => <Segmented label={t('Format')} value={format} onChange={setFormat} options={[{ value: 'css', label: t('CSS') }, { value: 'tailwind', label: t('Tailwind 4') }, { value: 'json', label: t('JSON') }]} />}</Field>
        <pre className="mk-pre" tabIndex={0}>{code}</pre>
      </Panel>
    </Workbench>
  );
}
