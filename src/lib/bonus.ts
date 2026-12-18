/**
 * Booking page for the free call, for example 'https://calendly.com/mirakaandco/beratung'.
 * Empty: visitors leave their email address instead and Miraka suggests a time.
 * (The link used on miraka.ch, calendly.com/mirakaandco/20min, no longer exists at Calendly.)
 */
export const BOOKING_URL: string = '';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // without I, O, 0 and 1

/** The same email address always gets the same code, so nobody can collect several. The code cannot be guessed without the secret. */
export async function discountCode(email: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sum = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`bonus:${email.trim().toLowerCase()}`)));
  return 'MIRAKA10-' + Array.from(sum.slice(0, 8), (b) => LETTERS[b % 32]).join('');
}
