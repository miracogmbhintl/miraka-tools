import { useEffect, useRef, useState } from 'react';
import { baseUrl } from '../lib/base-url';
import { extractPalette, hexToRgb, rgbToHex, rgbToHsl } from '../lib/color';
import { CopyButton, DropZone, Panel, Stage, Workbench } from './kit';
import { localHref, t } from '../lib/i18n';

export default function ImageColorPickerTool() {
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [palette, setPalette] = useState<{ hex: string; share: number }[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const load = async ([file]: File[]) => {
    if (!file) return;
    setError(null);
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 120 / Math.max(bmp.width, bmp.height));
      const small = document.createElement('canvas');
      small.width = Math.max(1, Math.round(bmp.width * k));
      small.height = Math.max(1, Math.round(bmp.height * k));
      const ctx = small.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(bmp, 0, 0, small.width, small.height);
      const colors = extractPalette(ctx.getImageData(0, 0, small.width, small.height).data);
      setPalette(colors); setPicked(colors[0]?.hex ?? null); setImage(bmp);
    } catch { setError(t('This file could not be read as an image. Use JPG, PNG, WebP or GIF.')); }
  };

  useEffect(() => {
    const el = canvas.current;
    if (!el || !image) return;
    const k = Math.min(1, 1600 / Math.max(image.width, image.height));
    el.width = Math.max(1, Math.round(image.width * k));
    el.height = Math.max(1, Math.round(image.height * k));
    el.getContext('2d', { willReadFrequently: true })!.drawImage(image, 0, 0, el.width, el.height);
  }, [image]);

  const at = (e: React.PointerEvent<HTMLCanvasElement>): string | null => {
    const el = e.currentTarget, box = el.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * el.width), y = Math.floor(((e.clientY - box.top) / box.height) * el.height);
    if (x < 0 || y < 0 || x >= el.width || y >= el.height) return null;
    const [r, g, b, a] = el.getContext('2d', { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
    return a === 0 ? null : rgbToHex({ r, g, b });
  };

  if (!image) return <><Stage><DropZone onFiles={load} title={t('Drop an image here or click to choose')} note={t('It stays in your browser')} /></Stage>{error && <p className="mk-error" role="alert" style={{ marginTop: 12 }}>{error}</p>}</>;

  const rgb = picked ? hexToRgb(picked) : null, hsl = rgb && rgbToHsl(rgb);
  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Main colors')} action={<CopyButton text={palette.map((c) => c.hex).join('\n')} label={t('Copy all')} className="mk-btn mk-btn-quiet mk-btn-small" />}>
            <ul className="mk-palette">{palette.map((c) => (
              <li key={c.hex}><i style={{ background: c.hex }} /><div><b className="mk-code">{c.hex}</b><p className="mk-hint">{c.share < 0.01 ? t('under 1% of the image') : t('{share}% of the image', { share: Math.round(c.share * 100) })}</p></div><button type="button" className="mk-btn mk-btn-quiet mk-btn-small" onClick={() => setPicked(c.hex)}>{t('Select')}</button></li>))}
            </ul>
          </Panel>
          {picked && rgb && hsl && (
            <Panel title={t('Selected color')}>
              <div style={{ height: 72, borderRadius: 10, background: hover ?? picked, border: '1px solid rgb(0 0 0 / 0.15)' }} />
              <ul className="mk-list">{[picked, `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`].map((v) => (
                <li key={v} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '6px 0' }}><span className="mk-code">{v}</span><CopyButton text={v} className="mk-btn mk-btn-quiet mk-btn-small" /></li>))}
              </ul>
              <a className="mk-btn" href={`${baseUrl}${localHref('/color-picker')}?c=${picked.slice(1)}`}>{t('Build a palette from this color')}</a>
            </Panel>
          )}
          <DropZone compact onFiles={load} title={t('Use another image')} note={t('Drop it here or click')} />
          {error && <p className="mk-error" role="alert">{error}</p>}
        </>
      }
    >
      <Stage><canvas ref={canvas} className="mk-canvas mk-checker" aria-label={t('Your image. Click to pick a color.')} onPointerDown={(e) => { const c = at(e); if (c) setPicked(c); }} onPointerMove={(e) => { const c = at(e); setHover(c); if (e.buttons && c) setPicked(c); }} onPointerLeave={() => setHover(null)} /></Stage>
      <p className="mk-hint">{t('Click or drag on the image to pick an exact color.')}</p>
    </Workbench>
  );
}
