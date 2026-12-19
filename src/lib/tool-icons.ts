import { Bot, Gift, Sparkles, Braces, CalendarDays, Car, ClipboardList, Contact, Eye, FileImage, Footprints, Grid3x3, IdCard, Link2, Megaphone, MessageSquareQuote, Palette, Pipette, QrCode, ReceiptText, ScanSearch, Tags, Worm } from 'lucide-react';

/** One icon per tool, shown on the home page and in the header of the tool. */
export const toolIcon: Record<string, typeof Bot> = {
  '/analysis': ScanSearch, '/meta-tags': Eye, '/seo-setup': Bot, '/website-brief': ClipboardList, '/brand-voice': MessageSquareQuote, '/google-ads': Megaphone,
  '/social-planner': CalendarDays, '/offer-helper': Tags, '/image-compressor': FileImage, '/color-picker': Palette, '/image-color-picker': Pipette,
  '/qr-bill': ReceiptText, '/email-signature': Contact, '/qr': QrCode, '/campaign-links': Link2, '/brand-kit': IdCard, '/html': Braces,
  '/tictactoe': Grid3x3, '/snake': Worm, '/run': Footprints, '/courier': Car, '/gifts': Gift, '/midnight': Sparkles,
};
