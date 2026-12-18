import { useEffect, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import { baseUrl } from '../lib/base-url';
import { celebrate } from '../lib/celebrate';
import { getBrand } from '../lib/brand';
import { store } from '../lib/browser';
import { lang, t } from '../lib/i18n';
import { Booking } from './Booking';
import { Panel, TextField } from './kit';

/** The hidden bonus. It is shared by all games: once found, it stays available in every game. */
export function useBonus() {
  const [found, setFound] = useState(() => store.get('bonus', false));
  const [open, setOpen] = useState(false);
  return { found, open, setOpen, reveal: () => { setFound(true); store.set('bonus', true); setOpen(true); } };
}

const TEXT = {
  code: { button: 'Send me the code', done: 'The code is on its way to {email}.', failed: 'The code cannot be sent automatically right now. Write to us and we will send it to you.', subject: 'My 10% discount code', body: 'I found the hidden bonus in {game}. Please send me my discount code.', note: 'One code per email address. Unless you tick the box, we only use your address to send it.' },
  call: { button: 'Choose a time', done: '', failed: 'Your request cannot be sent automatically right now. Write to us and we will suggest a time.', subject: 'My free consulting call', body: 'I found the hidden bonus in {game}. Please suggest a time for my free consulting call.', note: 'We only use your address to arrange the call. The calendar comes from Calendly.' },
} as const;

function Claim({ kind, game, email, setEmail }: { kind: keyof typeof TEXT; game: string; email: string; setEmail: (v: string) => void }) {
  const [trap, setTrap] = useState('');
  const [contact, setContact] = useState(false);
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [byMail, setByMail] = useState(false);
  const text = TEXT[kind];

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy'); setError(null); setByMail(false);
    try {
      const res = await fetch(`${baseUrl}/api/bonus`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, email, game, contact, trap, lang }) });
      if (res.ok) { setState('sent'); return; }
      const data = (await res.json().catch(() => null)) as { error?: string; unavailable?: boolean } | null;
      setByMail(!!data?.unavailable);
      setError(data?.unavailable ? t(text.failed) : data?.error ?? t('Your request could not be sent. Try again in a moment.'));
    } catch { setError(t('No connection to the server. Check your internet connection and try again.')); }
    setState('idle');
  };
  const mailto = `mailto:office@miraka.ch?subject=${encodeURIComponent(t(text.subject))}&body=${encodeURIComponent(t(text.body, { game: t(game) }))}`;

  if (state === 'sent') return kind === 'call' ? <Booking email={email} topic={t('Hidden bonus from {game}', { game: t(game) })} /> : <p role="status"><strong>{t(text.done, { email })}</strong></p>;
  return (
    <form onSubmit={send}>
      <TextField label={t('Your email')} type="email" value={email} onChange={setEmail} required maxLength={200} autoComplete="email" />
      <input className="mk-sr" tabIndex={-1} autoComplete="off" aria-hidden="true" name="company_fax" value={trap} onChange={(e) => setTrap(e.target.value)} />
      {kind === 'code' && <label className="mk-check"><input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} /><span>{t('Miraka may write to me about my project (optional).')}</span></label>}
      {error && <p className="mk-error" role="alert">{error}</p>}
      <button type="submit" className="mk-btn mk-btn-go" disabled={state === 'busy'}>{state === 'busy' ? t('Sending') : t(text.button)}</button>
      {byMail && <a className="mk-btn mk-btn-quiet" href={mailto}>{t('Open email')}</a>}
      <p className="mk-hint">{t(text.note)} <a className="mk-link" href="https://www.miraka.ch/legal/datenschutz" target="_blank" rel="noopener">{t('Privacy policy')}</a></p>
    </form>
  );
}

export function Bonus({ found, open, setOpen, game }: ReturnType<typeof useBonus> & { game: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(() => getBrand().email);
  useEffect(() => { const el = dialog.current; if (open && el && !el.open) { el.showModal(); celebrate(48); } if (!open) el?.close(); }, [open]);

  return (
    <>
      {found && <Panel title={t('Bonus found')}><p>{t('10% off or a free consulting call.')}</p><button type="button" className="mk-btn" onClick={() => setOpen(true)}>{t('Open bonus')}</button></Panel>}
      <dialog ref={dialog} className="mk-bonus" aria-labelledby="bonus-title" onClose={() => setOpen(false)}>
        <h2 id="bonus-title"><Gift size={26} aria-hidden />{t('You found the hidden bonus')}</h2>
        <div className="mk-bonus-cols">
          <section>
            <h3>{t('10% off your next project')}</h3>
            <Claim kind="code" game={game} email={email} setEmail={setEmail} />
          </section>
          <section>
            <h3>{t('Free consulting call')}</h3>
            <p>{t('20 minutes with Miraka about your website, your brand or your next idea.')}</p>
            <Claim kind="call" game={game} email={email} setEmail={setEmail} />
          </section>
        </div>
        <button type="button" className="mk-btn mk-btn-quiet" onClick={() => setOpen(false)}>{t('Keep playing')}</button>
      </dialog>
    </>
  );
}
