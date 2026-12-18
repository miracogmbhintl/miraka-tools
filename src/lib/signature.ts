export interface SignatureInput { person: string; role: string; company: string; street: string; place: string; phone: string; mobile: string; email: string; website: string; logoUrl: string; color: string; note: string; layout: 'side' | 'stacked' }

const esc = (s: string) => s.trim().replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const http = (s: string) => { try { const u = new URL(/^https?:\/\//i.test(s.trim()) ? s.trim() : `https://${s.trim()}`); return u.hostname.includes('.') ? u.href : ''; } catch { return ''; } };

/** Tables and inline styles only: Outlook and Gmail ignore most other HTML. */
export function buildSignature(v: SignatureInput): { html: string; text: string } {
  const font = 'font-family:Arial,Helvetica,sans-serif;';
  const a = (href: string, label: string) => `<a href="${esc(href)}" style="color:#1a1a1a;text-decoration:none">${esc(label)}</a>`;
  const site = v.website.trim() && http(v.website);
  const rows = [
    v.person.trim() && `<b style="font-size:16px">${esc(v.person)}</b>`,
    v.role.trim() && esc(v.role),
    v.company.trim() && `<b>${esc(v.company)}</b>`,
    [v.street, v.place].map((s) => s.trim()).filter(Boolean).map(esc).join(', '),
    [v.phone, v.mobile].map((s) => s.trim()).filter(Boolean).map((p) => a(`tel:${p.replace(/[^\d+]/g, '')}`, p)).join(' &nbsp; '),
    [v.email.trim() && a(`mailto:${v.email.trim()}`, v.email), site && a(site, v.website.trim().replace(/^https?:\/\//, '').replace(/\/$/, ''))].filter(Boolean).join(' &nbsp; '),
  ].filter(Boolean);
  const logoSrc = v.logoUrl.trim() && http(v.logoUrl);
  const logo = logoSrc ? `<img src="${esc(logoSrc)}" alt="${esc(v.company || 'Logo')}" width="110" style="display:block;width:110px;height:auto;border:0">` : '';
  const body = `<td style="${font}font-size:14px;line-height:1.5;color:#1a1a1a;${v.layout === 'side' ? `border-left:3px solid ${esc(v.color)};padding-left:16px` : `border-top:3px solid ${esc(v.color)};padding-top:12px`}">${rows.join('<br>')}</td>`;
  const main = v.layout === 'side' ? `<tr>${logo ? `<td style="padding-right:16px;vertical-align:middle">${logo}</td>` : ''}${body}</tr>` : `<tr>${body}</tr>${logo ? `<tr><td style="padding-top:12px">${logo}</td></tr>` : ''}`;
  const note = v.note.trim() ? `<tr><td colspan="2" style="${font}font-size:11px;line-height:1.4;color:#5f5c5d;padding-top:12px">${esc(v.note)}</td></tr>` : '';
  const text = [v.person, v.role, v.company, [v.street, v.place].filter((s) => s.trim()).join(', '), [v.phone, v.mobile].filter((s) => s.trim()).join('  '), v.email, v.website, v.note].map((s) => s.trim()).filter(Boolean).join('\n');
  return { html: `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${main}${note}</table>`, text };
}
