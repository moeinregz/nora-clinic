import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import { SERVICES } from '@/lib/servicesContent';

export const metadata = { title: 'صفحه پیدا نشد', robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <section className="w bl-empty">
        <h1>صفحه‌ی مورد نظر پیدا نشد</h1>
        <p className="sub">ممکن است آدرس تغییر کرده باشد. از لینک‌های زیر ادامه دهید.</p>
        <div className="nf-links">
          <Link className="btn" href="/">صفحه‌ی اصلی</Link>
          <Link className="btn o" href="/blog">وبلاگ</Link>
          {SERVICES.slice(0, 3).map((s) => <Link key={s.slug} className="btn o" href={`/services/${s.slug}`}>{s.title}</Link>)}
        </div>
      </section>
    </SiteShell>
  );
}
