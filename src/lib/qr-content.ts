export type QrKind = 'link' | 'text' | 'wifi' | 'contact' | 'email';
export type QrFields = Record<string, string>;

const wifi = (s = '') => s.replace(/([\\;,:"])/g, '\\$1');
const vcard = (s = '') => s.trim().replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');

/** Text stored in the code. An empty string means "not enough filled in yet". */
export function qrContent(kind: QrKind, f: QrFields): string {
  switch (kind) {
    case 'link': {
      const s = (f.link ?? '').trim();
      return !s ? '' : /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`;
    }
    case 'text': return (f.text ?? '').trim() ? f.text : '';
    case 'wifi': return !f.ssid ? '' : `WIFI:T:${f.password ? 'WPA' : 'nopass'};S:${wifi(f.ssid)};${f.password ? `P:${wifi(f.password)};` : ''};`;
    case 'email': return !f.to?.trim() ? '' : `mailto:${f.to.trim()}${f.subject ? `?subject=${encodeURIComponent(f.subject)}` : ''}`;
    case 'contact': {
      if (!f.first?.trim() && !f.last?.trim() && !f.company?.trim()) return '';
      const name = [f.first, f.last].map((s) => s?.trim()).filter(Boolean).join(' ') || f.company!;
      return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vcard(f.last)};${vcard(f.first)};;;`, `FN:${vcard(name)}`,
        f.company?.trim() && `ORG:${vcard(f.company)}`, f.phone?.trim() && `TEL;TYPE=CELL:${f.phone.trim()}`,
        f.mail?.trim() && `EMAIL:${f.mail.trim()}`, f.site?.trim() && `URL:${f.site.trim()}`, 'END:VCARD'].filter(Boolean).join('\r\n');
    }
  }
}

/** Byte capacity of the largest QR code per error-correction level. */
export const QR_LIMIT = { M: 2331, H: 1273 };
export const byteLength = (s: string) => new TextEncoder().encode(s).length;
