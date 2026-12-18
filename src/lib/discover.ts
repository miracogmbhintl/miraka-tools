import { store } from './browser';

/** Which tools this visitor has opened. Kept only in this browser and shown on the home page. */
export const seen = () => store.get<string[]>('seen', []);
export const markSeen = (href: string) => { const all = seen(); if (!all.includes(href)) store.set('seen', [...all, href]); };

/** Fills in the progress line and the check marks on the home page. */
export function showProgress(root: ParentNode = document) {
  const box = root.querySelector<HTMLElement>('.mk-discover'), cards = [...root.querySelectorAll<HTMLElement>('[data-tool]')], all = seen();
  if (!box) return;
  for (const c of cards) c.classList.toggle('is-seen', all.includes(c.dataset.tool!));
  const n = cards.filter((c) => all.includes(c.dataset.tool!)).length;
  box.querySelector('strong')!.textContent = n === cards.length ? box.dataset.all! : n ? box.dataset.some!.replace('{n}', String(n)) : box.dataset.none!;
  box.querySelector<HTMLElement>('i')!.style.width = `${(n / cards.length) * 100}%`;
}
