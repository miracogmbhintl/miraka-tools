/** Single source of truth for every tool: home page, menu, page titles and sitemap all read this list. */
export interface ToolInfo {
  href: string;
  name: string;
  category: string;
  summary: string;
  game?: boolean;
}

export const tools: ToolInfo[] = [
  { href: '/analysis', name: 'Website Intelligence', category: 'Websites', summary: 'Check any public website: what search engines and visitors get, what is missing, and what to fix first.' },
  { href: '/qr', name: 'QR Code Generator', category: 'Generators', summary: 'QR codes for links, Wi-Fi, contacts and email, with your colors and logo. Export as SVG or PNG.' },
  { href: '/seo-setup', name: 'SEO Setup Helper', category: 'Websites', summary: 'Get a ready-made prompt for your own AI. It asks you the right questions, then writes your schema, titles and SEO plan.' },
  { href: '/image-compressor', name: 'Image Processor', category: 'Images', summary: 'Compress, convert, resize and crop up to 20 images at once. Files never leave your browser.' },
  { href: '/color-picker', name: 'Color Picker', category: 'Colors', summary: 'Turn one color into a full palette, check its contrast and export it for CSS or Tailwind.' },
  { href: '/image-color-picker', name: 'Image Color Picker', category: 'Colors', summary: 'Pull the main colors out of any image, or pick an exact pixel.' },
  { href: '/meta-tags', name: 'Search and Social Preview', category: 'Websites', summary: 'See how a page looks on Google and when it is shared, then copy the finished meta tags.' },
  { href: '/campaign-links', name: 'Campaign Links', category: 'Generators', summary: 'Build consistent tracking links for every channel in one go, ready for Google Analytics.' },
  { href: '/html', name: 'HTML Preview', category: 'Development', summary: 'Write HTML and see it live at phone, tablet and desktop width.' },
  { href: '/tictactoe', name: 'Tic Tac Toe', category: 'Games', summary: 'Play a friend or the computer.', game: true },
  { href: '/snake', name: 'Snake', category: 'Games', summary: 'Arrow keys or swipe. Your best score is saved.', game: true },
];

export const toolByHref = (href: string) => tools.find((t) => t.href === href)!;
