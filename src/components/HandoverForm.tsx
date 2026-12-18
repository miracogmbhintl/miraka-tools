import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { baseUrl } from '../lib/base-url';
import { getBrand } from '../lib/brand';
import { handover } from '../lib/handover';
import { lang, t } from '../lib/i18n';
import { onRequest } from '../lib/results';
import { Field, TextField } from './kit';

const EMAIL = 'office@miraka.ch';

export default function HandoverForm({ tool }: { tool: string }) {
  const attached = useSyncExternalStore(handover.subscribe, handover.get);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => onRequest(() => { setOpen(true); box.current?.scrollIntoView({ block: 'center' }); }), []);
  useEffect(() => { if (open) { box.current?.scrollIntoView({ block: 'center' }); box.current?.querySelector('input')?.focus({ preventScroll: true }); } }, [open]);
  const [v, setV] = useState(() => { const b = getBrand(); return { name: b.person, email: b.email, message: '', trap: '' }; });
  const [attach, setAttach] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [byMail, setByMail] = useState(false);
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));
  const attachment = attach && attached ? attached.text : '';

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy'); setError(null);
    try {
      const res = await fetch(`${baseUrl}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, tool, attachment, consent: agreed, lang }) });
      if (res.ok) { setState('sent'); return; }
      const data = (await res.json().catch(() => null)) as { error?: string; unavailable?: boolean } | null;
      setByMail(!!data?.unavailable);
      setError(data?.unavailable ? t('The form cannot send messages right now. Send us an email instead, your text is already filled in.') : data?.error ?? t('Your request could not be sent. Try again in a moment.'));
    } catch { setError(t('No connection to the server. Check your internet connection and try again.')); }
    setState('idle');
  };
  // Mail programs cut off long links, so the attachment is shortened there.
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Miraka Tools: ${tool}`)}&body=${encodeURIComponent([v.message, v.name, attachment.slice(0, 1200)].filter(Boolean).join('\n\n'))}`;

  // Closed until the button beside the tool opens it.
  if (!open) return null;
  return (
    <section className="mk-handover" ref={box}>
      <div>
        <h2>{t('Let Miraka do it for you')}</h2>
        <p>{t('Tell us what you need and we will get back to you.')}</p>
      </div>
      {state === 'sent' ? <p className="mk-sent" role="status">{t('Your request has been sent. We will reply to {email}.', { email: v.email })}</p>
        : (
          <form onSubmit={send}>
            <div className="mk-row"><TextField label={t('Your name')} value={v.name} onChange={set('name')} required maxLength={120} autoComplete="name" /><TextField label={t('Your email')} type="email" value={v.email} onChange={set('email')} required maxLength={200} autoComplete="email" /></div>
            <Field label={t('What do you need?')}>{(id) => <textarea id={id} className="mk-input" value={v.message} onChange={(e) => set('message')(e.target.value)} required maxLength={8000} />}</Field>
            <input className="mk-sr" tabIndex={-1} autoComplete="off" aria-hidden="true" name="company_fax" value={v.trap} onChange={(e) => set('trap')(e.target.value)} />
            {attached && <label className="mk-check"><input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />{attached.label}</label>}
            <label className="mk-check"><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required /><span>{t('Miraka may use these details to answer my request.')} <a className="mk-link" href="https://miraka.ch/legal/datenschutz" target="_blank" rel="noopener">{t('Privacy policy')}</a></span></label>
            {error && <p className="mk-error" role="alert">{error}</p>}
            <div className="mk-actions">
              <button type="submit" className="mk-btn mk-btn-go" disabled={state === 'busy'}>{state === 'busy' ? t('Sending') : t('Send request')}</button>
              {byMail && <a className="mk-btn mk-btn-quiet" href={mailto}>{t('Open email')}</a>}
            </div>
          </form>
        )}
    </section>
  );
}
