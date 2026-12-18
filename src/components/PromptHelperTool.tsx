import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { getBrand } from '../lib/brand';
import { downloadBlob } from '../lib/browser';
import { buildHelperPrompt, helpers } from '../lib/helper-prompts';
import { openRequest, results } from '../lib/results';
import { tools } from '../lib/tools';
import { lang, t } from '../lib/i18n';
import { chatLanguages } from '../lib/seo-prompt';
import { CopyButton, Field, Panel, Stage, TextField, Workbench } from './kit';

export default function PromptHelperTool({ id }: { id: string }) {
  const helper = helpers[id];
  const [values, setValues] = useState<Record<string, string>>(() => { const b = getBrand(); return Object.fromEntries(helper.fields.map((f) => [f.id, f.from ? b[f.from] : ''])); });
  const [topics, setTopics] = useState(() => helper.topics.filter((x) => x.on).map((x) => x.id));
  const [language, setLanguage] = useState(lang === 'de' ? 'German' : 'English');
  const prompt = topics.length ? buildHelperPrompt(helper, values, topics, language) : '';
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!touched) return;
    const wait = setTimeout(() => results.save(helper.href, { tool: t(tools.find((x) => x.href === helper.href)!.name), subject: values['Business name'] ?? '', sections: [
      { title: t('Your business'), rows: helper.fields.filter((f) => values[f.id]?.trim()).map((f) => [t(f.label), values[f.id]]) },
      { title: t(helper.topicsTitle), rows: helper.topics.filter((x) => topics.includes(x.id)).map((x) => [t(x.name), '']) },
    ] }), 400);
    return () => clearTimeout(wait);
  }, [values, topics, touched]);

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Your business')}>
            <p className="mk-hint">{t('Everything here is optional. Your AI asks for whatever is missing.')}</p>
            {helper.fields.map((f) => <TextField key={f.id} label={t(f.label)} value={values[f.id] ?? ''} placeholder={t(f.placeholder)} onChange={(x) => { setTouched(true); setValues((o) => ({ ...o, [f.id]: x })); }} />)}
            <Field label={t('Your AI should speak')}>{(x) => <select id={x} className="mk-input" value={language} onChange={(e) => setLanguage(e.target.value)}>{chatLanguages.map((o) => <option key={o} value={o}>{t(o)}</option>)}</select>}</Field>
          </Panel>
          <Panel title={t(helper.topicsTitle)}>
            <div style={{ display: 'grid', gap: 12 }}>{helper.topics.map((x) => <label key={x.id} className="mk-check"><input type="checkbox" checked={topics.includes(x.id)} onChange={() => { setTouched(true); setTopics((o) => (o.includes(x.id) ? o.filter((y) => y !== x.id) : [...o, x.id])); }} />{t(x.name)}</label>)}</div>
          </Panel>
        </>
      }
    >
      <PromptIntro />
      <PromptResult prompt={prompt} filename={`${helper.href.slice(1)}-prompt.txt`} onUse={() => setTouched(true)} />
      <p className="mk-hint">{t(helper.after)}</p>
    </Workbench>
  );
}

export function PromptIntro() {
  return (
    <Panel title={t('How it works')}>
      <p>{t('Copy the prompt and paste it into ChatGPT, Claude, Gemini or any other AI chat. It interviews you first, a few questions at a time, and then writes your result.')}</p>
      {lang === 'de' && <p className="mk-hint">{t('The prompt itself is in English.')}</p>}
    </Panel>
  );
}

export function PromptResult({ prompt, filename, onUse }: { prompt: string; filename: string; onUse: () => void }) {
  return (
    <>
      <Stage>{prompt ? <pre className="mk-pre mk-prompt" tabIndex={0} aria-label={t('Your prompt')}>{prompt}</pre> : <div className="mk-qr"><p className="mk-hint">{t('Choose at least one topic to create your prompt')}</p></div>}</Stage>
      <div className="mk-actions" onClick={onUse}>
        <CopyButton text={prompt} label={t('Copy prompt')} className="mk-btn" />
        <button type="button" className="mk-btn mk-btn-quiet" disabled={!prompt} onClick={() => downloadBlob(new Blob([prompt], { type: 'text/plain;charset=utf-8' }), filename)}><Download size={18} />{t('Download as text')}</button>
        <button type="button" className="mk-btn mk-btn-go" onClick={openRequest}>{t('Create a free request')}</button>
      </div>
    </>
  );
}
