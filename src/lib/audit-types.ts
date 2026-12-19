export type Status = 'pass' | 'warn' | 'fail';
export interface Finding { id: string; group: 'Search' | 'Sharing' | 'Visitors' | 'Technical'; label: string; status: Status; found: string; fix?: string }
export interface Scores { seo: number; accessibility: number; technical: number }
/** Counts 100 for a passed check, 50 for "improve" and 0 for "fix", separately for the three areas. */
const ACCESS = ['viewport', 'alt', 'lang', 'order', 'labels', 'link-names'];
export function scoresOf(findings: Finding[]): Scores {
  const area = (f: Finding) => (ACCESS.includes(f.id) ? 'accessibility' : f.group === 'Technical' ? 'technical' : 'seo');
  const score = (name: string) => { const own = findings.filter((f) => area(f) === name); return own.length ? Math.round((own.reduce((s, f) => s + (f.status === 'pass' ? 100 : f.status === 'warn' ? 50 : 0), 0)) / own.length) : 0; };
  return { seo: score('seo'), accessibility: score('accessibility'), technical: score('technical') };
}
export interface SiteReport {
  site: string; checkedAt: string; scores: Scores; sitemapPages: number;
  pages: { url: string; title: string; passed: number; max: number; scores: Scores; issues: { id: string; label: string; found: string; fix?: string; status: Status }[] }[];
  common: { label: string; fix?: string; pages: number }[];
  sameTitle: { text: string; urls: string[] }[]; sameDescription: { text: string; urls: string[] }[];
  broken: { url: string; status: number; from: string }[]; redirected: { url: string; to: string; from: string }[];
  domain: { url: string; status: Status; found: string } | null; linksTested: number;
}
export interface PageFacts {
  url: string; title: string; description: string; image: string; siteName: string;
  headings: string[]; words: number; links: number; images: number; responseMs: number; htmlBytes: number;
}
export interface Analysis {
  snapshot: { label: string; value: string }[];
  strengths: string[];
  weaknesses: string[];
  nextMoves: { title: string; priority: 'high' | 'medium' | 'low'; description: string }[];
  textSuggestions: { location: string; currentText: string; suggestedText: string; reason: string }[];
}
export interface AnalyzeResponse { page: PageFacts; findings: Finding[]; analysis: Analysis | null; analysisNote?: string; checkedAt: string }
