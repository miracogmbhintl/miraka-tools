/** The result of the current tool, offered as an attachment in the request form below it. */
export interface Handover { label: string; text: string }
let current: Handover | null = null;
const listeners = new Set<() => void>();
export const handover = {
  get: () => current,
  set(next: Handover | null) { current = next; listeners.forEach((f) => f()); },
  subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; },
};
