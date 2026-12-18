/** Results of the tools, kept in this browser so that a request can include them. Nothing is sent until the visitor sends a request. */
import { store } from './browser';

export interface Section { title: string; rows: [string, string][] }
export interface ToolResult { tool: string; at: string; subject: string; sections: Section[] }
type Saved = Record<string, ToolResult>;

const KEEP_DAYS = 30;
const listeners = new Set<() => void>();
const read = (): Saved => {
  const all = store.get<Saved>('results', {});
  const oldest = Date.now() - KEEP_DAYS * 864e5;
  return Object.fromEntries(Object.entries(all).filter(([, r]) => Array.isArray(r?.sections) && Date.parse(r.at) > oldest));
};
let current: Saved | null = null;
const write = (next: Saved) => { current = next; store.set('results', next); listeners.forEach((f) => f()); };

export const results = {
  get: (): Saved => (current ??= read()),
  save(href: string, r: Omit<ToolResult, 'at'> | null) {
    const { [href]: _, ...rest } = results.get();
    write(r ? { ...rest, [href]: { ...r, at: new Date().toISOString() } } : rest);
  },
  clear: () => { store.set('last-check', null); write({}); },
  subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; },
};

/** The buttons inside the tools and beside them open the request form. A click before the form has loaded is remembered. */
let early = false;
export const openRequest = () => { early = true; window.dispatchEvent(new Event('mk:request')); };
export const onRequest = (open: () => void) => {
  const go = () => { early = false; open(); };
  window.addEventListener('mk:request', go);
  if (early) go();
  return () => window.removeEventListener('mk:request', go);
};
