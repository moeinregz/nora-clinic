'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureAttribution, track } from '@/lib/attribution';

// بازدید صفحه + کلیک روی تماس، واتساپ و پیامک در کل سایت (بدون نیاز به تغییر تک‌تک دکمه‌ها)
export default function Tracker({ gaId }) {
  const path = usePathname();

  useEffect(() => {
    if (!gaId || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { send_page_view: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s);
  }, [gaId]);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a) return;
      const h = (a.getAttribute('href') || '').toLowerCase();
      if (h.startsWith('tel:')) track('call_click');
      else if (h.startsWith('sms:')) track('sms_click');
      else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)/.test(h)) track('whatsapp_click');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (path.startsWith('/admin')) return;
    captureAttribution();
    track('pageview');
  }, [path]);

  return null;
}
