import { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { downloadBlob, formatBytes } from '../lib/browser';
import { DropZone, Field, Panel, Segmented, Stage, TextField, Workbench } from './kit';
import { t } from '../lib/i18n';

type Format = 'jpg' | 'png' | 'webp';
type Mode = 'none' | 'fit' | 'crop' | 'stretch';
interface Item { id: string; file: File; thumb: string; out: Blob | null; width: number; height: number; error: string | null }

const MAX = 20;
const MIME: Record<Format, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const PRESETS = [['1200x630', 'Link preview'], ['1080x1080', 'Instagram post'], ['1080x1920', 'Story'], ['1200x627', 'LinkedIn'], ['1920x1080', 'Full HD']];

async function convert(file: File, format: Format, quality: number, mode: Mode, w: number, h: number) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error(t('Not a readable image')); });
  let [sx, sy, sw, sh] = [0, 0, bmp.width, bmp.height];
  let [width, height] = [bmp.width, bmp.height];
  if (mode === 'fit') {
    const k = Math.min(1, w / sw, h / sh); // never enlarges
    width = sw * k; height = sh * k;
  } else if (mode !== 'none') {
    width = w; height = h;
    if (mode === 'crop') {
      const k = Math.max(w / sw, h / sh);
      const [cw, ch] = [w / k, h / k];
      sx = (sw - cw) / 2; sy = (sh - ch) / 2; sw = cw; sh = ch;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  if (format === 'jpg') { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, MIME[format], quality / 100));
  if (!blob) throw new Error(t('Image is too large for this browser'));
  if (blob.type !== MIME[format]) throw new Error(t('This browser cannot save {format}', { format: format.toUpperCase() }));
  return { blob, width: canvas.width, height: canvas.height };
}

export default function ImageCompressorTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [format, setFormat] = useState<Format>('webp');
  const [quality, setQuality] = useState(80);
  const [mode, setMode] = useState<Mode>('none');
  const [w, setW] = useState('1920');
  const [h, setH] = useState('1080');
  const [note, setNote] = useState<string | null>(null);
  const run = useRef(0);
  const thumbs = useRef(new Set<string>());

  const side = (v: string) => Math.min(8000, Math.max(1, Math.round(Number(v)) || 0));
  const validSize = mode === 'none' || (Number(w) >= 1 && Number(h) >= 1);
  const ids = items.map((i) => i.id).join();

  // Any change of files or settings redoes the work, so results always match what is selected.
  useEffect(() => {
    const id = ++run.current;
    if (!items.length || !validSize) return;
    setItems((all) => all.map((i) => ({ ...i, out: null, error: null })));
    const queue = items.map(({ id: key, file }) => ({ key, file }));
    const timer = setTimeout(async () => {
      for (const { key, file } of queue) {
        let patch: Partial<Item>;
        try { const r = await convert(file, format, quality, mode, side(w), side(h)); patch = { out: r.blob, width: r.width, height: r.height }; }
        catch (e) { patch = { error: e instanceof Error ? e.message : t('Failed') }; }
        if (id !== run.current) return;
        setItems((all) => all.map((i) => (i.id === key ? { ...i, ...patch } : i)));
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [ids, format, quality, mode, w, h]);

  useEffect(() => () => { run.current++; thumbs.current.forEach((t) => URL.revokeObjectURL(t)); }, []);

  const add = (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'));
    const room = MAX - items.length;
    setNote(images.length > room ? t('Only {max} images at a time. {n} left out.', { max: MAX, n: images.length - room }) : images.length < files.length ? t('{n} file(s) skipped because they are not images.', { n: files.length - images.length }) : null);
    setItems((all) => [...all, ...images.slice(0, room).map((file) => { const thumb = URL.createObjectURL(file); thumbs.current.add(thumb); return { id: crypto.randomUUID(), file, thumb, out: null, width: 0, height: 0, error: null }; })]);
  };
  const drop = (gone: Item[]) => {
    gone.forEach((i) => { URL.revokeObjectURL(i.thumb); thumbs.current.delete(i.thumb); });
    setItems((all) => all.filter((i) => !gone.includes(i)));
  };

  const done = items.filter((i) => i.out);
  const working = items.some((i) => !i.out && !i.error) && validSize;
  const nameOf = (i: Item) => `${i.file.name.replace(/\.[^.]+$/, '')}.${format}`;
  const saveAll = async () => {
    if (done.length === 1) return downloadBlob(done[0].out!, nameOf(done[0]));
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip(), used = new Set<string>();
    for (const i of done) {
      let name = nameOf(i);
      for (let n = 2; used.has(name.toLowerCase()); n++) name = nameOf(i).replace(/(\.[^.]+)$/, `-${n}$1`);
      used.add(name.toLowerCase());
      zip.file(name, i.out!);
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'miraka-images.zip');
  };

  if (!items.length) return <><Stage><DropZone multiple onFiles={add} title={t('Drop images here or click to choose')} note={t('JPG, PNG, WebP or GIF, up to {max} at once', { max: MAX })} /></Stage>{note && <p className="mk-error" role="alert" style={{ marginTop: 12 }}>{note}</p>}</>;

  const before = done.reduce((s, i) => s + i.file.size, 0), after = done.reduce((s, i) => s + i.out!.size, 0);
  const change = before ? Math.round((1 - after / before) * 100) : 0;

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Format')}>
            <Segmented label={t('Format')} value={format} onChange={setFormat} options={[{ value: 'webp', label: t('WebP') }, { value: 'jpg', label: t('JPG') }, { value: 'png', label: t('PNG') }]} />
            {format === 'png'
              ? <p className="mk-hint">{t('PNG keeps every detail, so there is no quality setting. Photos become much larger.')}</p>
              : <Field label={t('Quality: {n}%', { n: quality })} hint={t('75 to 85 suits most websites.')}>{(id) => <input id={id} type="range" min="10" max="100" step="5" className="mk-range" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />}</Field>}
          </Panel>
          <Panel title={t('Size')}>
            <Field label={t('Resize')}>{(id) => <select id={id} className="mk-input" value={mode} onChange={(e) => setMode(e.target.value as Mode)}><option value="none">{t('Keep original size')}</option><option value="fit">{t('Fit inside, keep proportions')}</option><option value="crop">{t('Fill and crop to exact size')}</option><option value="stretch">{t('Stretch to exact size')}</option></select>}</Field>
            {mode !== 'none' && (
              <>
                <div className="mk-row"><TextField label={t('Width in px')} type="number" min={1} max={8000} value={w} onChange={setW} /><TextField label={t('Height in px')} type="number" min={1} max={8000} value={h} onChange={setH} /></div>
                <Field label={t('Common sizes')}>{(id) => <select id={id} className="mk-input" value={PRESETS.some(([v]) => v === `${w}x${h}`) ? `${w}x${h}` : ''} onChange={(e) => { const [a, b] = e.target.value.split('x'); if (b) { setW(a); setH(b); } }}><option value="">{t('Own size')}</option>{PRESETS.map(([v, n]) => <option key={v} value={v}>{t(n)} ({v.replace('x', ' x ')})</option>)}</select>}</Field>
              </>
            )}
            <p className="mk-hint">{t('Location and camera data are removed from every image.')}</p>
          </Panel>
          <DropZone compact multiple onFiles={add} title={t('Add more images')} note={t('{n} of {max}', { n: items.length, max: MAX })} />
          {note && <p className="mk-error" role="alert">{note}</p>}
        </>
      }
    >
      <Stage>
        <div className="mk-total" aria-live="polite">
          <strong>{working ? t('Working') : !validSize ? t('Enter a size') : change >= 0 ? t('{n}% smaller', { n: change }) : t('{n}% larger', { n: -change })}</strong>
          {!working && done.length > 0 && <span>{t('{before} before, {after} now', { before: formatBytes(before), after: formatBytes(after) })}</span>}
        </div>
        <ul className="mk-files">{items.map((i) => (
          <li key={i.id}>
            <img src={i.thumb} alt="" />
            <div><b>{i.file.name}</b>{i.error ? <span className="mk-error">{i.error}</span> : i.out ? <span>{t('{a} to {b}', { a: formatBytes(i.file.size), b: formatBytes(i.out.size) })}, {i.width} x {i.height} px</span> : <span className="mk-hint">{t('Waiting')}</span>}</div>
            <div>
              <button type="button" className="mk-icon" disabled={!i.out} aria-label={`${t('Download')}: ${i.file.name}`} onClick={() => downloadBlob(i.out!, nameOf(i))}><Download size={20} /></button>
              <button type="button" className="mk-icon" aria-label={`${t('Remove')}: ${i.file.name}`} onClick={() => drop([i])}><X size={20} /></button>
            </div>
          </li>))}
        </ul>
      </Stage>
      {!working && change < 0 && done.length > 0 && <p className="mk-notice">{t('The result is larger than the original. Choose WebP, lower the quality or reduce the size.')}</p>}
      <div className="mk-actions">
        <button type="button" className="mk-btn" disabled={working || !done.length} onClick={saveAll}><Download size={18} />{done.length > 1 ? t('Download all {n} as ZIP', { n: done.length }) : t('Download image')}</button>
        <button type="button" className="mk-btn mk-btn-quiet" onClick={() => drop(items)}>{t('Remove all')}</button>
      </div>
    </Workbench>
  );
}
