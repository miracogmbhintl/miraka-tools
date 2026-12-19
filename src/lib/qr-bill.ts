import { calculateQRReferenceChecksum, calculateSCORReferenceChecksum, isIBANValid, isQRIBAN, isQRReferenceValid, isSCORReferenceValid } from 'swissqrbill/utils';
import type { Data } from 'swissqrbill/types';

export interface Party { name: string; street: string; number: string; zip: string; city: string; country: string }
export interface BillInput { iban: string; creditor: Party; debtor: Party; currency: 'CHF' | 'EUR'; amount: string; reference: string; message: string }
export type BillErrors = Partial<Record<'iban' | 'creditor' | 'debtor' | 'amount' | 'reference' | 'message', string>>;

const strip = (s: string) => s.replace(/\s+/g, '').toUpperCase();
const filled = (p: Party) => [p.name, p.street, p.number, p.zip, p.city].some((v) => v.trim());
const complete = (p: Party) => !!(p.name.trim() && p.zip.trim() && p.city.trim() && /^[A-Z]{2}$/i.test(p.country.trim()));
const tooLong = (p: Party) => p.name.length > 70 || p.street.length > 70 || p.number.length > 16 || p.zip.length > 16 || p.city.length > 35;
const party = (p: Party) => ({ name: p.name.trim(), address: p.street.trim(), buildingNumber: p.number.trim() || undefined, zip: p.zip.trim(), city: p.city.trim(), country: p.country.trim().toUpperCase() });

/** The library draws every dot of the code as its own element. One path looks the same and is about 15 times smaller. */
export function compactBill(svg: string): string {
  const dot = /<rect x="([\d.]+)mm" y="([\d.]+)mm" width="([\d.]+)mm" height="\3mm" fill="black" \/>/g;
  const dots = [...svg.matchAll(dot)];
  if (dots.length < 200) return svg;
  // The black square behind the Swiss cross is larger than a dot and has to stay.
  const size = Number(dots[0][3]), count = Math.round(46 / size), rows: boolean[][] = Array.from({ length: count }, () => []);
  for (const [, x, y, w] of dots) if (w === dots[0][3]) rows[Math.round(Number(y) / size)][Math.round(Number(x) / size)] = true;
  let d = '';
  rows.forEach((row, y) => { for (let x = 0; x < count; x++) if (row[x]) { const from = x; while (row[x + 1]) x++; d += `M${from} ${y}h${x - from + 1}v1H${from}z`; } });
  let first = true;
  return svg.replace(dot, (all, _x, _y, w) => { if (w !== dots[0][3]) return all; if (!first) return ''; first = false; return `<svg x="0" y="0" width="46mm" height="46mm" viewBox="0 0 ${count} ${count}"><path d="${d}" fill="black" shape-rendering="crispEdges" /></svg>`; });
}

/** "1'234.50", "1234,5" and "1234" are all fine. Returns null when it is not an amount. */
export function parseAmount(input: string): number | null {
  const s = input.replace(/['’\s]/g, '').replace(',', '.');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  return Number(s);
}

/** Turns an invoice number into the reference type that fits the account, or accepts a finished reference. */
export function makeReference(iban: string, input: string): string | null {
  const ref = strip(input);
  if (!ref) return '';
  if (isQRIBAN(iban)) {
    if (!/^\d{1,27}$/.test(ref)) return null;
    if (ref.length === 27) return isQRReferenceValid(ref) ? ref : null;
    const base = ref.padStart(26, '0');
    return base + calculateQRReferenceChecksum(base);
  }
  if (/^RF\d{2}/.test(ref)) return isSCORReferenceValid(ref) ? ref : null;
  return /^[A-Z0-9]{1,21}$/.test(ref) ? `RF${calculateSCORReferenceChecksum(ref)}${ref}` : null;
}

/** Follows the Swiss Implementation Guidelines QR-bill: structured addresses only, no QR-IBAN for euros. */
export function checkBill(b: BillInput): { data: Data | null; errors: BillErrors } {
  const errors: BillErrors = {};
  const iban = strip(b.iban);
  const ibanOk = /^(CH|LI)/.test(iban) && isIBANValid(iban);
  if (!ibanOk) errors.iban = iban ? 'This is not a valid Swiss or Liechtenstein IBAN.' : 'Enter the IBAN that should receive the money.';
  else if (isQRIBAN(iban) && b.currency === 'EUR') errors.iban = 'Bills in euros need a normal IBAN, not a QR-IBAN.';
  if (!complete(b.creditor)) errors.creditor = 'Name, postcode, town and country are required.';
  else if (tooLong(b.creditor)) errors.creditor = 'One of these entries is too long for a QR-bill.';
  if (filled(b.debtor) && !complete(b.debtor)) errors.debtor = 'Complete name, postcode, town and country, or leave all fields empty.';
  else if (tooLong(b.debtor)) errors.debtor = 'One of these entries is too long for a QR-bill.';
  const amount = b.amount.trim() ? parseAmount(b.amount) : undefined;
  if (amount === null || amount === 0) errors.amount = 'Enter an amount such as 150.00, or leave it empty.';
  let reference = '';
  if (ibanOk) {
    const r = makeReference(iban, b.reference);
    if (r === null) errors.reference = isQRIBAN(iban) ? 'With a QR-IBAN, use up to 26 digits or a complete 27-digit reference.' : 'Use up to 21 letters and digits, or a valid reference that starts with RF.';
    else if (!r && isQRIBAN(iban)) errors.reference = 'A QR-IBAN always needs a reference. Enter your invoice number, digits only.';
    else reference = r;
  }
  if (b.message.length > 140) errors.message = 'At most 140 characters.';
  if (Object.keys(errors).length) return { data: null, errors };
  return {
    errors,
    data: {
      currency: b.currency, amount: amount ?? undefined, reference: reference || undefined, message: b.message.trim() || undefined,
      creditor: { account: iban, ...party(b.creditor) }, debtor: filled(b.debtor) ? party(b.debtor) : undefined,
    },
  };
}
