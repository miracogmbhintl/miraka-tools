const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export interface MetaInput { title: string; description: string; url: string; image: string; site: string }

/** Finished tags for the head of a page. Empty entries are left out. */
export const buildMetaTags = (v: MetaInput) => [
  v.title && `<title>${esc(v.title)}</title>`,
  v.description && `<meta name="description" content="${esc(v.description)}">`,
  v.url && `<link rel="canonical" href="${esc(v.url)}">`,
  '<meta property="og:type" content="website">',
  v.site && `<meta property="og:site_name" content="${esc(v.site)}">`,
  v.title && `<meta property="og:title" content="${esc(v.title)}">`,
  v.description && `<meta property="og:description" content="${esc(v.description)}">`,
  v.url && `<meta property="og:url" content="${esc(v.url)}">`,
  v.image && `<meta property="og:image" content="${esc(v.image)}">`,
  `<meta name="twitter:card" content="${v.image ? 'summary_large_image' : 'summary'}">`,
].filter(Boolean).join('\n');
