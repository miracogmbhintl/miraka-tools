import { translator, type Lang } from './i18n';

/** Single source of truth for every tool: home page, menu, page titles and sitemap all read this list. */
export type Group = 'Websites and search' | 'Prompts for your own AI' | 'Design and images' | 'Everyday office' | 'Take a break';
export interface ToolInfo {
  href: string;
  name: string;
  group: Group;
  summary: string;
  /** Holiday game: stands in its own section while the season lasts. */
  season?: boolean;
  /** A question the AI asks, shown on the card of prompt tools. */
  question?: [string, string];
}

export const tools: ToolInfo[] = [
  { href: '/analysis', name: 'Website Intelligence', group: 'Websites and search', summary: 'Check any public website: what search engines and visitors get, what is missing, and what to fix first.' },
  { href: '/meta-tags', name: 'Search and Social Preview', group: 'Websites and search', summary: 'See how a page looks on Google and when it is shared, then copy the finished meta tags.' },
  { href: '/seo-setup', name: 'SEO Setup Helper', group: 'Prompts for your own AI', summary: 'Your AI asks the right questions, then writes your schema, titles and SEO plan.', question: ['Who are your best customers?', 'Homeowners in Basel'] },
  { href: '/website-brief', name: 'Website Brief Helper', group: 'Prompts for your own AI', summary: 'Your AI interviews you and turns the answers into a complete project brief for your new website.', question: ['What should visitors do first?', 'Book an appointment'] },
  { href: '/brand-voice', name: 'Brand Voice Helper', group: 'Prompts for your own AI', summary: 'Find out how your brand speaks and get a guide you can reuse in every AI chat.', question: ['How should you never sound?', 'Like a brochure'] },
  { href: '/google-ads', name: 'Google Ads Helper', group: 'Prompts for your own AI', summary: 'Plan a small search campaign with keywords, ad texts and a budget you can control.', question: ['What may an inquiry cost?', 'Up to CHF 80'] },
  { href: '/social-planner', name: 'Social Media Planner', group: 'Prompts for your own AI', summary: 'A month of posts from your real work, sized to the time you actually have.', question: ['How many hours a week?', 'Two at most'] },
  { href: '/offer-helper', name: 'Offer and Pricing Helper', group: 'Prompts for your own AI', summary: 'Sharpen what you sell, to whom and at what price, with a calculation you can follow.', question: ['How long does a job take?', 'About six hours'] },
  { href: '/image-compressor', name: 'Image Processor', group: 'Design and images', summary: 'Compress, convert, resize and crop up to 20 images at once. Files never leave your browser.' },
  { href: '/color-picker', name: 'Color Picker', group: 'Design and images', summary: 'Turn one color into a full palette, check its contrast and export it for CSS or Tailwind.' },
  { href: '/image-color-picker', name: 'Image Color Picker', group: 'Design and images', summary: 'Pull the main colors out of any image, or pick an exact pixel.' },
  { href: '/qr-bill', name: 'Swiss QR-Bill', group: 'Everyday office', summary: 'Create the payment part for your invoice with the Swiss QR code, in German, French, Italian or English.' },
  { href: '/email-signature', name: 'Email Signature', group: 'Everyday office', summary: 'One consistent signature for the whole team, ready for Outlook, Gmail and Apple Mail.' },
  { href: '/qr', name: 'QR Code Generator', group: 'Everyday office', summary: 'QR codes for links, Wi-Fi, contacts and email, with your colors and logo. Export as SVG or PNG.' },
  { href: '/campaign-links', name: 'Campaign Links', group: 'Everyday office', summary: 'Build consistent tracking links for every channel in one go, ready for Google Analytics.' },
  { href: '/brand-kit', name: 'Brand Kit', group: 'Everyday office', summary: 'Enter your company details, color and logo once. The other tools fill them in for you.' },
  { href: '/html', name: 'HTML Preview', group: 'Everyday office', summary: 'Write HTML and see it live at phone, tablet and desktop width.' },
  { href: '/gifts', name: 'Gift Catch', group: 'Take a break', season: true, summary: 'Catch parcels with the sledge through four weeks of Advent, and watch out for icicles.' },
  { href: '/midnight', name: 'Midnight on the Rhine', group: 'Take a break', season: true, summary: 'Light every window before the new year. Eight houses to puzzle over.' },
  { href: '/tictactoe', name: 'Tic Tac Toe', group: 'Take a break', summary: 'Play a friend or the computer, from easy to unbeatable.' },
  { href: '/snake', name: 'Snake', group: 'Take a break', summary: 'Arrow keys or swipe. Your best score is saved.' },
  { href: '/run', name: 'Ampersand Run', group: 'Take a break', summary: 'Jump through the work week with the & from Miraka & Co., from Monday to Friday.' },
  { href: '/courier', name: 'City Courier', group: 'Take a break', summary: 'Deliver parcels through the traffic. Five tours, each one faster than the last.' },
];

export const groups: Group[] = ['Websites and search', 'Prompts for your own AI', 'Design and images', 'Everyday office', 'Take a break'];
export const toolByHref = (href: string, lang: Lang = 'en'): ToolInfo => {
  const tool = tools.find((x) => x.href === href)!;
  const t = translator(lang);
  return { ...tool, name: t(tool.name), summary: t(tool.summary) };
};
