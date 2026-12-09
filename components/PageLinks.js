import Link from 'next/link';
import { NAV, EXTRA } from '@/lib/pages';

// بلوک «صفحه‌های دیگر» برای لینک‌سازی داخلی؛ صفحه‌ی جاری و صفحه‌های خالی (نمونه‌کار/ویدیو بدون محتوا) نمایش داده نمی‌شوند
export default function PageLinks({ current, has = {}, title = 'بیشتر بدانید' }) {
  const items = [...NAV, ...EXTRA].filter((p) => p.path !== current && (!p.optional || has[p.optional]));
  return (
    <section className="w svp-rel" aria-label={title}>
      <h2>{title}</h2>
      <div className="svp-relgrid">
        {items.map((p) => <Link key={p.path} href={p.path} className="svp-relcard"><b>{p.title}</b><span>{p.desc}</span></Link>)}
      </div>
    </section>
  );
}
