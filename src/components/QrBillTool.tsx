import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { SwissQRBill } from 'swissqrbill/svg';
import { getBrand } from '../lib/brand';
import { downloadBlob } from '../lib/browser';
import { lang, t } from '../lib/i18n';
import { checkBill, type Party } from '../lib/qr-bill';
import { Field, Panel, Segmented, Stage, TextField, Workbench } from './kit';

type Language = 'DE' | 'FR' | 'IT' | 'EN';
// Official wording for the line above the payment part.
const SEPARATE: Record<Language, string> = { DE: 'Vor der Einzahlung abzutrennen', FR: 'A détacher avant le versement', IT: 'Da staccare prima del versamento', EN: 'Separate before paying in' };

export default function QrBillTool() {
  const [iban, setIban] = useState(() => getBrand().iban);
  const [creditor, setCreditor] = useState<Party>(() => { const b = getBrand(); return { name: b.name, street: b.street, number: b.number, zip: b.zip, city: b.city, country: b.country || 'CH' }; });
  const [debtor, setDebtor] = useState<Party>({ name: '', street: '', number: '', zip: '', city: '', country: 'CH' });
  const [currency, setCurrency] = useState<'CHF' | 'EUR'>('CHF');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState<Language>(lang === 'de' ? 'DE' : 'EN');
  const [error, setError] = useState<string | null>(null);

  const { svg, errors } = useMemo(() => {
    const { data, errors } = checkBill({ iban, creditor, debtor, currency, amount, reference, message });
    if (!data) return { svg: '', errors };
    try { const el = new SwissQRBill(data, { language, fontName: 'Arial' }).element;
      // 210 by 105 mm at 96 dpi, so that the preview scales instead of being cut off.
      if (!el.hasAttribute('viewBox')) el.setAttribute('viewBox', `0 0 ${(210 * 96) / 25.4} ${(105 * 96) / 25.4}`);
      return { svg: el.outerHTML, errors };
    }
    catch (e) { return { svg: '', errors: { ...errors, creditor: e instanceof Error ? e.message : t('These entries do not work for a QR-bill.') } }; }
  }, [iban, creditor, debtor, currency, amount, reference, message, language]);

  // Printed at the bottom of an A4 page in original size, as the guidelines require.
  const print = () => {
    const win = window.open('', '_blank');
    if (!win) { setError(t('Your browser blocked the print window. Allow pop-ups for this page and try again.')); return; }
    win.document.write(`<!doctype html><meta charset="utf-8"><title>QR-bill</title><style>@page{size:A4;margin:0}html,body{margin:0}main{width:210mm;height:296.5mm;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden}p{margin:0 0 1mm;text-align:center;font:7pt Arial,Helvetica,sans-serif}hr{margin:0;border:0;border-top:0.2mm dashed #000}svg{width:210mm;height:105mm;display:block;outline:0}</style><main><p>${SEPARATE[language]}</p><hr>${svg}</main>`);
    win.document.close();
    setTimeout(() => win.print(), 300);
  };

  const partyFields = (p: Party, set: (p: Party) => void) => {
    const f = (k: keyof Party, label: string, extra: object = {}) => <TextField label={label} value={p[k]} onChange={(x) => set({ ...p, [k]: x })} {...extra} />;
    return (
      <>
        {f('name', t('Name or company'), { maxLength: 70 })}
        <div className="mk-row mk-row-wide">{f('street', t('Street'), { maxLength: 70 })}{f('number', t('No.'), { maxLength: 16 })}</div>
        <div className="mk-row">{f('zip', t('Postcode'), { maxLength: 16 })}{f('city', t('Town'), { maxLength: 35 })}{f('country', t('Country'), { maxLength: 2, placeholder: 'CH' })}</div>
      </>
    );
  };
  const ok = !!svg;

  return (
    <Workbench
      controls={
        <>
          <Panel title={t('Who receives the money')}>
            <TextField label="IBAN" value={iban} onChange={setIban} placeholder="CH93 0076 2011 6238 5295 7" autoCapitalize="characters" spellCheck={false} error={iban && errors.iban ? t(errors.iban) : null} hint={t('An IBAN or a QR-IBAN from your bank.')} />
            {partyFields(creditor, setCreditor)}
            {creditor.name && errors.creditor && <p className="mk-error" role="alert">{t(errors.creditor)}</p>}
          </Panel>
          <Panel title={t('Payment')}>
            <div className="mk-row"><TextField label={t('Amount')} value={amount} onChange={setAmount} inputMode="decimal" placeholder="150.00" error={errors.amount ? t(errors.amount) : null} hint={t('Leave empty to let the payer fill it in.')} />
              <Field label={t('Currency')}>{() => <Segmented label={t('Currency')} value={currency} onChange={setCurrency} options={[{ value: 'CHF', label: 'CHF' }, { value: 'EUR', label: 'EUR' }]} />}</Field></div>
            <TextField label={t('Invoice number')} value={reference} onChange={setReference} error={iban && errors.reference ? t(errors.reference) : null} hint={t('We turn it into a payment reference with a check digit.')} />
            <TextField label={t('Message')} value={message} onChange={setMessage} maxLength={140} placeholder={t('Invoice 2027-014')} error={errors.message ? t(errors.message) : null} />
          </Panel>
          <Panel title={t('Who pays (optional)')}>{partyFields(debtor, setDebtor)}{errors.debtor && <p className="mk-error" role="alert">{t(errors.debtor)}</p>}</Panel>
        </>
      }
    >
      <Stage>{ok ? <div className="mk-bill" role="img" aria-label={t('Preview of the QR-bill')} dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="mk-qr"><p className="mk-hint">{t('Fill in IBAN, name, postcode and town to see your QR-bill')}</p></div>}</Stage>
      <Panel title={t('Download')}>
        <Field label={t('Language on the payment slip')}>{() => <Segmented label={t('Language on the payment slip')} value={language} onChange={setLanguage} options={[{ value: 'DE', label: 'Deutsch' }, { value: 'FR', label: 'Français' }, { value: 'IT', label: 'Italiano' }, { value: 'EN', label: 'English' }]} />}</Field>
        <div className="mk-actions">
          <button type="button" className="mk-btn" disabled={!ok} onClick={print}><Printer size={18} />{t('Print or save as PDF')}</button>
          <button type="button" className="mk-btn mk-btn-quiet" disabled={!ok} onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'qr-bill.svg')}><Download size={18} />{t('Download SVG')}</button>
        </div>
        {error && <p className="mk-error" role="alert">{error}</p>}
        <p className="mk-hint">{t('Print at 100%, without fitting to the page. If you send the bill on paper, use paper with a perforated payment part.')}</p>
      </Panel>
      <p className="mk-notice">{t('Before you send the first bill, scan it with your banking app and check account, amount and reference. Everything you enter stays in your browser.')}</p>
    </Workbench>
  );
}
