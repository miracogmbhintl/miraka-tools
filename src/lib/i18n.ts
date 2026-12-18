/**
 * English is the source language. German texts live in de.ts, keyed by the English text.
 * In the browser the language comes from the address: /de/... is German.
 */
import { de } from './de';

export type Lang = 'en' | 'de';
export const langOf = (pathname: string): Lang => (/^\/de(\/|$)/.test(pathname) ? 'de' : 'en');
export const lang: Lang = typeof window === 'undefined' ? 'en' : langOf(window.location.pathname);

type Vars = Record<string, string | number>;
export const translator = (l: Lang) => (text: string, vars?: Vars): string => {
  const out = (l === 'de' && de[text]) || text;
  return vars ? out.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : out;
};
export const t = translator(lang);

/** Address of a page in the given language. */
export const localHref = (href: string, l: Lang = lang) => (l === 'de' ? (href === '/' ? '/de' : `/de${href}`) : href);
