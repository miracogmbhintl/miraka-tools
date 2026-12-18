import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOKING_URL } from '../lib/bonus';
import { t } from '../lib/i18n';

/**
 * Calendly calendar inside the page. `topic` fills the first question of the event, so it shows up in the calendar entry.
 * An active event reports "event_type_viewed". One that is switched off only reports its height, then a note appears instead.
 */
export function Booking({ name = '', email, topic, about = '', reference = '', received = true, onBooked }: { name?: string; email: string; topic: string; about?: string; reference?: string; received?: boolean; onBooked?: () => void }) {
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'booked'>('loading');
  const [height, setHeight] = useState(0);
  const done = useRef(onBooked);
  done.current = onBooked;
  const src = useMemo(() => {
    const u = new URL(BOOKING_URL);
    // a1 and a4: first and fourth question of the event "Free Consultation Call".
    const q = { embed_domain: location.host, embed_type: 'Inline', name, email, a1: topic, a4: about, utm_source: 'miraka-tools', utm_content: reference };
    for (const [k, v] of Object.entries(q)) if (v) u.searchParams.set(k, v);
    return u.href;
  }, []);

  useEffect(() => {
    let timer = setTimeout(() => missing(), 25_000), early = false;
    const missing = () => setState((s) => (s === 'loading' ? 'missing' : s));
    const hear = (e: MessageEvent) => {
      if (e.origin !== 'https://calendly.com') return;
      const { event: what, payload } = (e.data ?? {}) as { event?: unknown; payload?: { height?: unknown } };
      if (what === 'calendly.page_height') {
        const px = parseInt(String(payload?.height), 10);
        if (px > 100) { setHeight(Math.min(px, 2400)); if (!early) { early = true; clearTimeout(timer); timer = setTimeout(missing, 5000); } }
      }
      if (what === 'calendly.event_type_viewed' || what === 'calendly.date_and_time_selected') setState((s) => (s === 'booked' ? s : 'ready'));
      if (what === 'calendly.event_scheduled') { setState('booked'); done.current?.(); done.current = undefined; }
    };
    window.addEventListener('message', hear);
    return () => { window.removeEventListener('message', hear); clearTimeout(timer); };
  }, []);

  return (
    <div className="mk-booking">
      <p role="status">{state === 'booked' ? <strong>{t('Your appointment is booked. Calendly sends you the confirmation by email.')}</strong> : state === 'missing' ? !received ? t('The calendar is not available right now.') : t('The calendar is not available right now. We will write to {email} with a suggested time.', { email }) : state === 'loading' ? t('Loading the calendar') : t('Choose a time that suits you.')}</p>
      <iframe src={src} title={t('Choose a time')} hidden={state === 'missing'} style={state !== 'loading' && height ? { height } : undefined} />
    </div>
  );
}
