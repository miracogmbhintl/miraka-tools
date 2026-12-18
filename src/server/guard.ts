import { UserError } from './fetch-page';

interface RateLimiter { limit(options: { key: string }): Promise<{ success: boolean }> }

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** Only this site's own pages may call the API, and only a few times per minute. */
export async function guard(request: Request, here: URL, locals: App.Locals, bucket: string, message: string) {
  if (request.headers.get('origin') !== here.origin) throw new UserError('Requests from other websites are not allowed.', 403);
  const env = (locals.runtime?.env ?? {}) as unknown as { ANALYZE_LIMITER?: RateLimiter };
  if (env.ANALYZE_LIMITER) {
    const { success } = await env.ANALYZE_LIMITER.limit({ key: `${bucket}:${request.headers.get('cf-connecting-ip') ?? 'unknown'}` });
    if (!success) throw new UserError(message, 429);
  }
}
