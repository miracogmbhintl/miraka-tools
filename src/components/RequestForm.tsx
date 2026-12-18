import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { FileText } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { celebrate } from '../lib/celebrate';
import { getBrand } from '../lib/brand';
import { downloadBlob } from '../lib/browser';
import { lang, t } from '../lib/i18n';
import { cleanRequest, newRef } from '../lib/request';
import { onRequest, results } from '../lib/results';
import { Booking } from './Booking';
import { Field, TextField } from './kit';

/** Free request: the saved results become a PDF, then the visitor chooses a time for the call. */
export default function RequestForm({ tool, href, prompt = false }: { tool: string; href: string; prompt?: boolean }) {
  const saved = useSyncExternalStore(results.subscribe, results.get);
  const [open, setOpen] = useState(false);
  const [off, setOff] = useState<string[]>([]);
  const [v, setV] = useState(() => { const b = getBrand(); return { company: b.name, name: b.person, email: b.email, phone: b.phone, website: b.website, message: '', answer: '', trap: '' }; });
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'unsent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const ref = useRef('');
  const box = useRef<HTMLElement>(null);
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));
  const entries = Object.entries(saved).sort(([a], [b]) => Number(b === href) - Number(a === href));

  const show = () => {
    // The website and company of a saved result are a good first suggestion.
    const all = Object.values(results.get());
    const find = (...labels: string[]) => all.flatMap((r) => r.sections).flatMap((s) => s.rows).find(([a, b]) => b && labels.includes(a))?.[1] ?? '';
    setV((o) => ({ ...o, company: o.company || find(t('Business name')), website: o.website || results.get()['/analysis']?.subject || results.get()['/meta-tags']?.subject || find(t('Website')) }));
    setOpen(true);
    box.current?.scrollIntoView({ block: 'start' });
  };
  useEffect(() => onRequest(show), []);

  useEffect(() => { if (open) { box.current?.scrollIntoView({ block: 'start' }); box.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true }); } }, [open]);

  const payload = () => ({ ...v, ref: (ref.current ||= newRef()), tool, results: entries.filter(([h]) => !off.includes(h)).map(([, r]) => r) });
  const post = (extra: object) => fetch(`${baseUrl}/api/request`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload(), consent: agreed, lang, ...extra }) });
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy'); setError(null);
    try {
      const res = await post({});
      if (res.ok) { setState('sent'); celebrate(); return; }
      const data = (await res.json().catch(() => null)) as { error?: string; unavailable?: boolean } | null;
      if (data?.unavailable || (!data && res.status >= 500)) { setState('unsent'); return; }
      setError(data?.error ?? t('Your request could not be sent. Try again in a moment.'));
    } catch { setError(t('No connection to the server. Check your internet connection and try again.')); }
    setState('idle');
  };
  const save = async () => {
    const r = cleanRequest(payload());
    try {
      const { buildRequestPdf } = await import('../lib/request-pdf');
      downloadBlob(new Blob([(await buildRequestPdf(r, t, lang === 'de' ? 'de-CH' : 'en-GB')) as BlobPart], { type: 'application/pdf' }), `${lang === 'de' ? 'Anfrage' : 'Request'}-${r.ref}.pdf`);
    } catch { setError(t('The PDF could not be created. Reload the page and try again.')); }
  };
  const pdfButton = <button type="button" className="mk-btn mk-btn-quiet" style={{ flex: '0 1 auto' }} onClick={save}><FileText size={18} />{t('Save request as PDF')}</button>;
  const finished = state === 'sent' || state === 'unsent';
  const mailto = `mailto:office@miraka.ch?subject=${encodeURIComponent(`${t('Request {ref}', { ref: ref.current })}: ${v.company}`)}&body=${encodeURIComponent([v.message, v.name, v.company, v.website].filter(Boolean).join('\n'))}`;

  // Closed until a button next to the result opens it, so the page offers the request only once.
  if (!open) return null;
  return (
    <section className="mk-handover" id="request" ref={box}>
      <div>
        <h2>{finished ? t('Now choose a time') : t('Create a free request')}</h2>
        {!finished && <p>{entries.length ? t('Send us your result and choose a time for a free 20-minute call. We prepare with your details, so we can start straight away.') : t('Tell us briefly what it is about and choose a time for a free 20-minute call.')}</p>}
      </div>
      {finished ? (
        <>
          {state === 'sent' ? <p className="mk-sent" role="status">{t('Request {ref} has been sent with your PDF.', { ref: ref.current })}</p>
            : <p className="mk-sent" role="alert">{t('The request could not be sent automatically. Save the PDF and send it to us by email. You can still choose a time.')}</p>}
          <div className="mk-actions" style={{ justifyContent: 'flex-start' }}>{pdfButton}{state === 'unsent' && <a className="mk-btn" href={mailto}>{t('Open email')}</a>}</div>
          {error && <p className="mk-error" role="alert">{error}</p>}
          <Booking received={state === 'sent'} name={v.name} email={v.email} reference={ref.current} topic={`${t('Request {ref}', { ref: ref.current })}: ${entries.filter(([h]) => !off.includes(h)).map(([, r]) => r.tool).join(', ') || tool}`} about={[v.company, v.website].filter(Boolean).join(', ')} onBooked={() => { if (state === 'sent') void post({ booked: true }).catch(() => {}); }} />
        </>
      ) : (
        <form onSubmit={send}>
          <div className="mk-row"><TextField label={t('Company')} value={v.company} onChange={set('company')} required maxLength={120} autoComplete="organization" /><TextField label={t('Your name')} value={v.name} onChange={set('name')} required maxLength={120} autoComplete="name" /></div>
          <div className="mk-row"><TextField label={t('Your email')} type="email" value={v.email} onChange={set('email')} required maxLength={200} autoComplete="email" /><TextField label={t('Phone (optional)')} type="tel" value={v.phone} onChange={set('phone')} maxLength={40} autoComplete="tel" /></div>
          <TextField label={t('Website (optional)')} value={v.website} onChange={set('website')} maxLength={300} inputMode="url" autoCapitalize="none" />
          <Field label={t('What is it about? (optional)')}>{(id) => <textarea id={id} className="mk-input" value={v.message} onChange={(e) => set('message')(e.target.value)} maxLength={6000} />}</Field>
          {prompt && <Field label={t('Answer from your AI chat (optional)')} hint={t('Paste what your AI wrote. It goes into the PDF.')}>{(id) => <textarea id={id} className="mk-input" value={v.answer} onChange={(e) => set('answer')(e.target.value)} maxLength={20000} />}</Field>}
          <fieldset className="mk-attached">
            <legend>{t('In the PDF')}</legend>
            {entries.length ? entries.map(([h, r]) => <label key={h} className="mk-check"><input type="checkbox" checked={!off.includes(h)} onChange={() => setOff((o) => (o.includes(h) ? o.filter((x) => x !== h) : [...o, h]))} /><span>{r.tool}{r.subject && `: ${r.subject}`}</span></label>) : <p>{t('No results saved yet. Your details are enough for a request.')}</p>}
            {entries.length > 0 && <p className="mk-hint">{t('Your results are stored only in this browser until you send the request.')} <button type="button" className="mk-link" onClick={results.clear}>{t('Delete saved results')}</button></p>}
          </fieldset>
          <input className="mk-sr" tabIndex={-1} autoComplete="off" aria-hidden="true" name="company_fax" value={v.trap} onChange={(e) => set('trap')(e.target.value)} />
          <label className="mk-check"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required /><span>{t('Miraka may use these details for my request. The calendar in the next step comes from Calendly and receives my name, email, company and website.')} <a className="mk-link" href="https://www.miraka.ch/legal/datenschutz" target="_blank" rel="noopener">{t('Privacy policy')}</a></span></label>
          {error && <p className="mk-error" role="alert">{error}</p>}
          <div className="mk-actions" style={{ justifyContent: 'flex-start' }}><button type="submit" className="mk-btn mk-btn-go" disabled={state === 'busy'}>{state === 'busy' ? t('Sending') : t('Send request and choose a time')}</button>{pdfButton}</div>
        </form>
      )}
    </section>
  );
}
