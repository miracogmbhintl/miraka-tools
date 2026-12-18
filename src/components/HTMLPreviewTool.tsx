import { useEffect, useRef, useState } from 'react';
import CodeEditor from '@uiw/react-textarea-code-editor';
import { Download, RotateCcw } from 'lucide-react';
import { downloadBlob, store } from '../lib/browser';
import { CopyButton, Panel, Segmented, Stage, Workbench } from './kit';
import { t } from '../lib/i18n';

const START = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      padding: 2rem;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <h1>Hello, World!</h1>
  <p>Edit the HTML to see live preview.</p>
</body>
</html>`;

type Width = '390' | '768' | '1280' | 'full';

export default function HTMLPreviewTool() {
  const [code, setCode] = useState(() => store.get('html', START));
  const [shown, setShown] = useState(code);
  const [width, setWidth] = useState<Width>('full');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const t = setTimeout(() => { setShown(code); store.set('html', code); }, 350);
    return () => clearTimeout(t);
  }, [code]);

  // Links would replace the preview, so open them in a new tab. In-page anchors keep working.
  const onLoad = () => {
    const doc = frame.current?.contentDocument;
    doc?.addEventListener('click', (e) => {
      const a = (e.target as Element | null)?.closest?.('a');
      const href = a?.getAttribute('href');
      if (!a || !href) return;
      e.preventDefault();
      if (href.startsWith('#')) { if (href.length > 1) doc.getElementById(decodeURIComponent(href.slice(1)))?.scrollIntoView(); }
      else if (/^https?:/i.test(href)) window.open(href, '_blank', 'noopener');
    });
  };

  const savePng = async () => {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    setBusy(true); setError(null);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(doc.documentElement, { useCORS: true, backgroundColor: '#FFFFFF', windowWidth: doc.documentElement.clientWidth, height: doc.documentElement.scrollHeight });
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      if (!blob) throw new Error('empty');
      downloadBlob(blob, 'preview.png');
    } catch { setError(t('The image could not be created. Images from other websites or very new CSS colors such as oklch() can cause this.')); }
    setBusy(false);
  };

  return (
    <Workbench
      wide
      controls={
        <Panel title={t('HTML')} action={<div style={{ display: 'flex', gap: 8 }}><CopyButton text={code} className="mk-btn mk-btn-quiet mk-btn-small" /><button type="button" className="mk-btn mk-btn-quiet mk-btn-small" onClick={() => { if (code === START || confirm('Replace your HTML with the starting example?')) setCode(START); }}><RotateCcw size={15} />{t('Start over')}</button></div>}>
          <div className="mk-editor"><CodeEditor value={code} language="html" aria-label={t('HTML code')} onChange={(e) => setCode(e.target.value)} padding={16} data-color-mode="light" style={{ fontSize: 13, lineHeight: 1.6, fontFamily: 'var(--mk-code)', backgroundColor: '#fff', minHeight: '100%' }} /></div>
          <p className="mk-hint">{t('Your last version is saved in this browser.')}</p>
          <div className="mk-actions">
            <button type="button" className="mk-btn" onClick={() => downloadBlob(new Blob([code], { type: 'text/html;charset=utf-8' }), 'index.html')}><Download size={18} />{t('Download HTML')}</button>
            <button type="button" className="mk-btn mk-btn-quiet" disabled={busy} onClick={savePng}><Download size={18} />{busy ? t('Creating PNG') : t('Download PNG')}</button>
          </div>
          {error && <p className="mk-error" role="alert">{error}</p>}
        </Panel>
      }
    >
      <Segmented label={t('Preview width')} value={width} onChange={setWidth} options={[{ value: '390', label: t('Phone') }, { value: '768', label: t('Tablet') }, { value: '1280', label: t('Desktop') }, { value: 'full', label: t('Fill') }]} />
      <Stage><div className="mk-preview-wrap"><iframe ref={frame} title={t('Live preview')} srcDoc={shown} onLoad={onLoad} style={{ width: width === 'full' ? '100%' : `${width}px` }} /></div></Stage>
    </Workbench>
  );
}
