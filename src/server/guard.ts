import { UserError } from './fetch-page';

interface RateLimiter { limit(options: { key: string }): Promise<{ success: boolean }> }

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const recent = new Map<string, number>();

/**
 * Counter for Cloudflare Pages, which has no rate limit binding. Counts in memory and in the cache of the data center,
 * so the limit holds per region. It slows abuse down; a rule in the Cloudflare dashboard would be stricter.
 */
export async function countRequest(key: string, max = 10, now = Date.now()): Promise<boolean> {
  const minute = Math.floor(now / 60_000), id = `${key}:${minute}`;
  for (const k of recent.keys()) if (!k.endsWith(`:${minute}`)) recent.delete(k);
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const address = `https://tools.miraka.ch/__limit/${encodeURIComponent(id)}`;
  const shared = Number(await cache?.match(address).then((r) => r?.text()).catch(() => 0)) || 0;
  const count = Math.max(shared, recent.get(id) ?? 0) + 1;
  recent.set(id, count);
  await cache?.put(address, new Response(String(count), { headers: { 'Cache-Control': 'max-age=60' } })).catch(() => {});
  return count <= max;
}

/** Only this site's own pages may call the API, and only a few times per minute. */
export async function guard(request: Request, here: URL, locals: App.Locals, bucket: string, message: string, max = 10) {
  if (request.headers.get('origin') !== here.origin) throw new UserError('Requests from other websites are not allowed.', 403);
  const env = (locals.runtime?.env ?? {}) as unknown as { ANALYZE_LIMITER?: RateLimiter };
  const key = `${bucket}:${request.headers.get('cf-connecting-ip') ?? 'unknown'}`;
  const ok = env.ANALYZE_LIMITER ? (await env.ANALYZE_LIMITER.limit({ key })).success : await countRequest(key, max);
  if (!ok) throw new UserError(message, 429);
}

/** Agents often share one address (the servers of their provider), so they get more room than a single visitor. */
export const agentLimit = (request: Request) => (tool: string) =>
  countRequest(`${LIMITS[tool] ? `agent-${tool}` : 'agent'}:${request.headers.get('cf-connecting-ip') ?? 'unknown'}`, LIMITS[tool] ?? 240);
// Tools that visit other websites get less.
const LIMITS: Record<string, number> = { check_website: 30, check_whole_website: 8 };
