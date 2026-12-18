/**
 * Calendly event "Free Consultation Call (20 Minutes)". It has to be switched on in Calendly.
 * While it is off, the forms still send the request and say that Miraka will suggest a time.
 */
export const BOOKING_URL = 'https://calendly.com/mirakaandco/20min';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // without I, O, 0 and 1

/** The same email address always gets the same code, so nobody can collect several. The code cannot be guessed without the secret. */
export async function discountCode(email: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sum = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`bonus:${email.trim().toLowerCase()}`)));
  return 'MIRAKA10-' + Array.from(sum.slice(0, 8), (b) => LETTERS[b % 32]).join('');
}
