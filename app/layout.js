import './globals.css';
import { Vazirmatn, Montserrat } from 'next/font/google';
import { siteUrl } from '@/lib/settings';
import Tracker from '@/components/Tracker';
import { SITE_TITLE, SITE_DESC, SITE_NAME, social } from '@/lib/seo';

const vazir = Vazirmatn({ subsets: ['arabic', 'latin'], variable: '--font', display: 'swap' });
const en = Montserrat({ subsets: ['latin'], weight: ['800'], variable: '--font-en', display: 'swap' });

export function generateMetadata() {
  let base = siteUrl();
  try { new URL(base); } catch { base = 'http://localhost:3000'; }
  return {
    metadataBase: new URL(base),
    title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
    description: SITE_DESC,
    applicationName: SITE_NAME,
    alternates: { types: { 'application/rss+xml': `${base}/rss.xml` } },
    formatDetection: { telephone: true },
    // تأیید مالکیت در Google Search Console (روش «تگ HTML»): مقدار را در متغیر محیطی GOOGLE_SITE_VERIFICATION بگذارید
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
    ...social({ base, title: SITE_TITLE, description: SITE_DESC }),
  };
}

export const viewport = {
  themeColor: '#205E8C',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const BOOT =
  "var d=document.documentElement;d.classList.add('js');" +
  "if(!matchMedia('(prefers-reduced-motion:reduce)').matches)d.classList.add('motion');" +
  "try{if(sessionStorage.getItem('nora-seen')==='1')d.classList.add('seen')}catch(e){}" +
  "if(location.pathname==='/'){if('scrollRestoration' in history)history.scrollRestoration='manual';" +
  "scrollTo({top:0,left:0,behavior:'instant'})}";

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} ${en.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body>{children}<Tracker gaId={process.env.GA_ID || ''} /></body>
    </html>
  );
}
