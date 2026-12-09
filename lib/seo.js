import { abs } from './jsonld';

export const SITE_NAME = 'کلینیک نورا';
export const SITE_TITLE = 'دندانپزشکی نورا تجریش | کلینیک دندانپزشکی نورا — ایمپلنت، لمینت و ارتودنسی';
export const SITE_DESC = 'دندانپزشکی نورا در تجریش، تهران؛ ایمپلنت، لمینت و طراحی لبخند، ارتودنسی، جرم‌گیری و بلیچینگ، ترمیم و عصب‌کشی. نوبت‌دهی آنلاین ۲۴ ساعته.';
export const OG_IMAGE = '/og-default.webp';

// Open Graph + Twitter یکپارچه (Next آبجکت openGraph فرزند را به‌طور کامل جایگزین می‌کند، پس همه‌جا از همین استفاده شود)
export function social({ base, path = '/', title, description, image, type = 'website', extra = {} }) {
  const img = abs(base, image) || base + OG_IMAGE;
  const dims = image ? {} : { width: 1200, height: 630, alt: 'کلینیک نورا — دندانپزشکی تجریش' };
  return {
    openGraph: { type, url: base + path, siteName: SITE_NAME, locale: 'fa_IR', title, description, images: [{ url: img, ...dims }], ...extra },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  };
}
