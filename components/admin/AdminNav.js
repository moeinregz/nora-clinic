'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';
import { fa } from '@/lib/format';

const LINKS = [
  ['/admin', 'داشبورد'],
  ['/admin/posts', 'مقاله‌ها'],
  ['/admin/posts/new', 'مقاله‌ی جدید'],
  ['/admin/works', 'نمونه‌کارها'],
  ['/admin/before-after', 'قبل و بعد'],
  ['/admin/reels', 'ویدیوها (ریلز)'],
  ['/admin/media', 'تصاویر'],
  ['/admin/bookings', 'نوبت‌ها'],
  ['/admin/tracking', 'آمار و رهگیری'],
  ['/admin/services', 'خدمات'],
  ['/admin/settings', 'تنظیمات'],
];

export default function AdminNav() {
  const path = usePathname();
  const router = useRouter();
  const on = (h) => (h === '/admin' ? path === h : h === '/admin/posts' ? path === h || (path.startsWith(h + '/') && path !== '/admin/posts/new') : path === h || path.startsWith(h + '/'));
  const [pending, setPending] = useState(0);
  const prev = useRef(null);
  const title = useRef('');

  // هر ۳۰ ثانیه (و وقتی به تب برمی‌گردید) تعداد نوبت‌های در انتظار را می‌خواند؛
  // اگر نوبت جدیدی آمده بود، پیام می‌دهد و صفحه را به‌روز می‌کند
  useEffect(() => {
    title.current = document.title.replace(/^\(\d+\)\s*/, '');
    let off = false;
    const check = async () => {
      try {
        const { pending: n } = await api('/api/admin/bookings/summary');
        if (off) return;
        if (prev.current !== null && n > prev.current) { toast(`${fa(n - prev.current)} نوبت جدید ثبت شد`); router.refresh(); }
        prev.current = n; setPending(n);
      } catch {}
    };
    check();
    const t = setInterval(check, 30000);
    const vis = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', vis);
    return () => { off = true; clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, [router]);

  useEffect(() => { document.title = (pending ? `(${pending}) ` : '') + title.current; }, [pending, path]);

  const out = async () => { await api('/api/admin/logout', { method: 'POST' }).catch(() => {}); router.replace('/admin/login'); };
  return (
    <aside className="ad-side">
      <div className="ad-brand"><b>پنل مدیریت</b><small>کلینیک نورا</small></div>
      <nav>
        {LINKS.map(([h, t]) => (
          <Link key={h} href={h} className={on(h) ? 'on' : ''}>
            {t}
            {h === '/admin/bookings' && pending > 0 && <b className="ad-count" aria-label={`${pending} نوبت در انتظار تایید`}>{fa(pending)}</b>}
          </Link>
        ))}
      </nav>
      <div className="ad-side-foot">
        <Link href="/" target="_blank">مشاهده‌ی سایت</Link>
        <Link href="/blog" target="_blank">مشاهده‌ی وبلاگ</Link>
        <button type="button" onClick={out}>خروج</button>
      </div>
    </aside>
  );
}
