import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { ToolRequest } from './request';
import type { translator } from './i18n';

const INK = rgb(0.1, 0.1, 0.1), MUTED = rgb(0.37, 0.36, 0.365), LINE = rgb(0.85, 0.85, 0.85), ORANGE = rgb(0.953, 0.439, 0.129);
const W = 595.28, H = 841.89, M = 48, LABEL = 150;

/** The built-in PDF fonts know western European letters only. Others lose their accent instead of breaking the file. */
export function printable(font: Pick<PDFFont, 'getCharacterSet'>) {
  const known = new Set(font.getCharacterSet());
  const ok = (c: string) => known.has(c.codePointAt(0)!);
  return (s: string) => Array.from(s.normalize('NFC').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u00ad\u200b-\u200f\ufeff\ufe0f]/g, ''), (c) => (c === '\n' || ok(c) ? c : Array.from(c.normalize('NFD')).filter(ok).join('') || (/\p{L}|\p{N}/u.test(c) ? '?' : ''))).join('');
}

export async function buildRequestPdf(r: ToolRequest, t: ReturnType<typeof translator>, locale: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const clean = printable(regular);
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' });
  doc.setTitle(`${r.ref} ${clean(r.company)}`); doc.setAuthor('Miraka Tools');
  let page: PDFPage, y = 0;
  const next = () => { page = doc.addPage([W, H]); y = H - M; };
  const room = (h: number) => { if (y - h < M + 24) next(); };

  const wrap = (s: string, font: PDFFont, size: number, max: number): string[] => clean(s).split('\n').flatMap((para) => {
    const out: string[] = []; let row = '';
    for (let word of para.split(' ')) {
      while (font.widthOfTextAtSize(word, size) > max) { // long web addresses
        let n = word.length; while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > max) n--;
        if (row) { out.push(row); row = ''; }
        out.push(word.slice(0, n)); word = word.slice(n);
      }
      const joined = row ? `${row} ${word}` : word;
      if (font.widthOfTextAtSize(joined, size) > max) { out.push(row); row = word; } else row = joined;
    }
    return [...out, row];
  });
  const write = (s: string, { font = regular, size = 10, color = INK, lead = size * 1.42 }: { font?: PDFFont; size?: number; color?: typeof INK; lead?: number } = {}) => {
    for (const l of wrap(s, font, size, W - 2 * M)) { room(lead); y -= lead; page.drawText(l, { x: M, y: y + lead * 0.28, size, font, color }); }
  };
  const heading = (s: string) => { room(70); y -= 16; write(s, { font: bold, size: 12 }); y -= 3; page.drawRectangle({ x: M, y, width: W - 2 * M, height: 1.5, color: INK }); y -= 4; };
  const row = (label: string, value: string) => {
    if (!value && !label) return;
    if (!value) { y -= 3; write(label); y -= 3; return; }
    const left = wrap(label, bold, 9.5, LABEL - 14), right = wrap(value, regular, 10, W - 2 * M - LABEL), lead = 14.2;
    y -= 3;
    for (let i = 0; i < Math.max(left.length, right.length); i++) {
      room(lead); y -= lead;
      if (left[i]) page.drawText(left[i], { x: M, y: y + 4, size: 9.5, font: bold, color: INK });
      if (right[i]) page.drawText(right[i], { x: M + LABEL, y: y + 4, size: 10, font: regular, color: INK });
    }
    y -= 3; page.drawRectangle({ x: M, y, width: W - 2 * M, height: 0.5, color: LINE });
  };

  next();
  page!.drawRectangle({ x: 0, y: H - 10, width: W, height: 10, color: ORANGE });
  write('MIRAKA & CO.', { font: bold, size: 11 }); y -= 18;
  write(r.company || r.name, { font: bold, size: 24, lead: 28 });
  write(`${t('Request {ref}', { ref: r.ref })}, ${date(new Date().toISOString())}`, { color: MUTED }); y -= 4;

  heading(t('Contact'));
  row(t('Company'), r.company); row(t('Name'), r.name); row(t('Email'), r.email);
  if (r.phone) row(t('Phone'), r.phone);
  if (r.website) row(t('Website'), r.website);
  if (r.message) { heading(t('What is it about?')); y -= 3; write(r.message); }
  if (r.results.length) { heading(t('Tools used')); for (const x of r.results) row(x.tool, [x.subject, date(x.at)].filter(Boolean).join('\n')); }

  for (const x of r.results) {
    next();
    write(x.tool, { font: bold, size: 18, lead: 24 });
    write([x.subject, date(x.at)].filter(Boolean).join(', '), { color: MUTED });
    for (const s of x.sections) if (s.rows.length) { heading(s.title); for (const [a, b] of s.rows) row(a, b); }
  }
  if (r.answer) { next(); write(t('Answer from the AI chat'), { font: bold, size: 18, lead: 24 }); y -= 6; write(r.answer); }

  const pages = doc.getPages();
  pages.forEach((p, i) => p.drawText(clean(`${r.ref}   ${i + 1} / ${pages.length}`), { x: M, y: 26, size: 8, font: regular, color: MUTED }));
  return doc.save();
}
