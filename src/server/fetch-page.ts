/** Error whose message is safe and useful to show to the visitor. */
export class UserError extends Error {
  readonly status: number;
  readonly vars?: Record<string, string | number>;
  constructor(message: string, status = 400, vars?: Record<string, string | number>) { super(message); this.status = status; this.vars = vars; }
}

const MAX_BYTES = 2_500_000;
const USER_AGENT = 'Mozilla/5.0 (compatible; MirakaBot/1.0; +https://miraka.ch)';

/** Only public web hosts on standard ports. Blocks IP addresses and internal names. */
export function assertPublicUrl(input: string): URL {
  let url: URL;
  try { url = new URL(input); } catch { throw new UserError('That is not a valid web address. Example: https://miraka.ch'); }
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  const blocked = !host.includes('.') || host.startsWith('[') || /^[\d.]+$/.test(host)
    || /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|example|invalid|onion|arpa)$/.test(host)
    || /(^|\.)(nip\.io|sslip\.io|localtest\.me)$/.test(host);
  if (!/^https?:$/.test(url.protocol) || blocked || (url.port && !['80', '443'].includes(url.port)) || url.username || url.password) {
    throw new UserError('Only public websites can be checked. Example: https://miraka.ch');
  }
  return url;
}

async function readLimited(res: Response): Promise<{ text: string; bytes: number }> {
  if (!res.body) return { text: '', bytes: 0 };
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length;
  }
  if (bytes >= MAX_BYTES) await reader.cancel();
  const all = new Uint8Array(bytes);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.length; }
  const charset = /charset=["']?([\w-]+)/i.exec(res.headers.get('content-type') ?? '')?.[1]
    ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder('latin1').decode(all.slice(0, 2048)))?.[1] ?? 'utf-8';
  let decoder: TextDecoder;
  try { decoder = new TextDecoder(charset); } catch { decoder = new TextDecoder(); }
  return { text: decoder.decode(all), bytes };
}

/** Follows redirects by hand so that every hop is checked again. */
export async function fetchPage(input: string) {
  let url = assertPublicUrl(input);
  const started = Date.now();
  const signal = AbortSignal.timeout(12_000);
  for (let hop = 0; hop < 6; hop++) {
    let res: Response;
    try {
      res = await fetch(url, { redirect: 'manual', signal, headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' } });
    } catch (e) {
      const slow = e instanceof Error && e.name === 'TimeoutError';
      throw new UserError(slow ? '{host} took longer than 12 seconds to answer.' : '{host} could not be reached. Check the spelling of the address.', 502, { host: url.hostname });
    }
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) { await res.body?.cancel(); url = assertPublicUrl(new URL(location, url).href); continue; }
    const responseMs = Date.now() - started;
    if (!res.ok) { await res.body?.cancel(); throw new UserError('{host} answered with error {status}. The site may block automated visits.', 502, { host: url.hostname, status: res.status }); }
    if (!/html/i.test(res.headers.get('content-type') ?? 'text/html')) { await res.body?.cancel(); throw new UserError('That address is a file, not a web page.', 422); }
    try {
      const { text, bytes } = await readLimited(res);
      return { url, html: text, bytes, responseMs, headers: res.headers };
    } catch { throw new UserError('{host} stopped answering while the page was loading.', 502, { host: url.hostname }); }
  }
  throw new UserError('That address redirects too many times.', 502);
}

/** Status of an address without following redirects. null means it could not be determined. */
export async function probe(address: string): Promise<{ status: number; to: string } | null> {
  try {
    const url = assertPublicUrl(address);
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(6_000), headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,*/*' } });
    await res.body?.cancel();
    const location = res.headers.get('location');
    return { status: res.status, to: location ? new URL(location, url).href : '' };
  } catch { return null; }
}

/** Does /robots.txt or /sitemap.xml exist? null means it could not be determined. */
export async function fetchSiteFile(origin: string, path: string): Promise<{ ok: boolean; text: string } | null> {
  try {
    const res = await fetch(assertPublicUrl(new URL(path, origin).href), { redirect: 'manual', signal: AbortSignal.timeout(5_000), headers: { 'User-Agent': USER_AGENT } });
    if (!res.ok) { await res.body?.cancel(); return res.status === 404 || res.status === 410 ? { ok: false, text: '' } : null; }
    const { text } = await readLimited(res);
    // Many sites answer every address with their HTML home page.
    return { ok: !/^\s*<(!doctype html|html)/i.test(text), text };
  } catch { return null; }
}
