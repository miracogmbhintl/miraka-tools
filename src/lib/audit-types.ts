export type Status = 'pass' | 'warn' | 'fail';
export interface Finding { id: string; group: 'Search' | 'Sharing' | 'Visitors' | 'Technical'; label: string; status: Status; found: string; fix?: string }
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
