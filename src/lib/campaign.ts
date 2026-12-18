export interface Channel { id: string; name: string; source: string; medium: string }

// Mediums follow the names Google Analytics 4 uses to sort traffic into its default channels.
export const channels: Channel[] = [
  { id: 'linkedin', name: 'LinkedIn post', source: 'linkedin', medium: 'social' },
  { id: 'instagram', name: 'Instagram', source: 'instagram', medium: 'social' },
  { id: 'facebook', name: 'Facebook post', source: 'facebook', medium: 'social' },
  { id: 'newsletter', name: 'Newsletter', source: 'newsletter', medium: 'email' },
  { id: 'google-ads', name: 'Google Ads', source: 'google', medium: 'cpc' },
  { id: 'meta-ads', name: 'Meta ads', source: 'facebook', medium: 'paid_social' },
  { id: 'linkedin-ads', name: 'LinkedIn ads', source: 'linkedin', medium: 'paid_social' },
  { id: 'whatsapp', name: 'WhatsApp', source: 'whatsapp', medium: 'social' },
  { id: 'print', name: 'Flyer or poster', source: 'print', medium: 'qr' },
  { id: 'signature', name: 'Email signature', source: 'signature', medium: 'email' },
];

/** Analytics treats "Summer Sale" and "summer-sale" as two campaigns, so every value gets one spelling. */
export const slug = (s: string) => s.trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_.]+/g, '-').replace(/^-+|-+$/g, '');

export function campaignUrl(base: URL, c: Pick<Channel, 'source' | 'medium'>, campaign: string, content = ''): string {
  const u = new URL(base.href);
  const values: Record<string, string> = { utm_source: slug(c.source), utm_medium: slug(c.medium), utm_campaign: slug(campaign), utm_content: slug(content) };
  for (const [k, v] of Object.entries(values)) if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
  return u.href;
}
