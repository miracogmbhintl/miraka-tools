import type { ToolResult } from './results';

export interface ToolRequest {
  ref: string; company: string; name: string; email: string; phone: string; website: string; message: string; answer: string;
  tool: string; results: ToolResult[];
}
export const REF = /^MT-\d{6}-[A-Z2-9]{4}$/;
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Number that connects the email, the PDF and the appointment, for example MT-261218-K7QF. */
export function newRef(now = new Date()): string {
  const rnd = crypto.getRandomValues(new Uint8Array(4));
  return `MT-${now.toISOString().slice(2, 10).replace(/-/g, '')}-${Array.from(rnd, (b) => LETTERS[b % 32]).join('')}`;
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max) : '');
const line = (v: unknown, max: number) => text(v, max).replace(/\s+/g, ' ');
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);

/** Brings anything that arrives from outside into the expected shape and size. */
export function cleanRequest(b: Record<string, unknown>): ToolRequest {
  return {
    ref: line(b.ref, 20), company: line(b.company, 120), name: line(b.name, 120), email: line(b.email, 200), phone: line(b.phone, 40), website: line(b.website, 300),
    message: text(b.message, 6000), answer: text(b.answer, 20_000), tool: line(b.tool, 60),
    results: list(b.results, 10).map((x) => x as Partial<ToolResult> | null).filter((r) => !!r).map((r) => ({
      tool: line(r.tool, 60), subject: line(r.subject, 300), at: Number.isNaN(Date.parse(String(r.at))) ? new Date().toISOString() : new Date(String(r.at)).toISOString(),
      sections: list(r.sections, 14).map((s) => s as { title?: unknown; rows?: unknown } | null).filter((s) => !!s).map((s) => ({
        title: line(s.title, 80), rows: list(s.rows, 40).filter(Array.isArray).map((x) => [line(x[0], 200), text(x[1], 1500)] as [string, string]),
      })),
    })),
  };
}
