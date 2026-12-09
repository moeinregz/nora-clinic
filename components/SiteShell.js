import Link from 'next/link';
import FooterCredit from '@/components/FooterCredit';
import { CLINIC, TOOTH } from '@/lib/config';
import { getClinic } from '@/lib/clinic';
import { hoursLines } from '@/lib/clinicFormat';
import { SERVICES } from '@/lib/servicesContent';
import { LANDINGS, landingPath } from '@/lib/landingContent';
import { visibleNav, visibleAll } from '@/lib/pages';
import { siteState } from '@/lib/siteState';

// پوشه‌ی مشترک صفحه‌های داخلی (وبلاگ، خدمات، ...): هدر با منوی کامل، منوی موبایل بدون JS، و فوتر لینک‌دار
export default function SiteShell({ children }) {
  const clinic = getClinic();
  const hours = hoursLines(clinic.hours);
  const state = siteState();
  const nav = visibleNav(state);
  return (
    <div className="bl">
      <a className="skip" href="#main">رفتن به محتوای اصلی</a>
      <header className="bh">
        <div className="w bh-in">
          <Link href="/" className="logo" aria-label={`${CLINIC.name} — صفحه‌ی اصلی`}>
            <i className="mk"><svg viewBox="0 0 100 110" aria-hidden="true"><path d={TOOTH} /></svg></i>
            <span><b>{CLINIC.brand}</b><small>{CLINIC.tagline}</small></span>
          </Link>
          <nav aria-label="منوی اصلی" className="bh-nav">
            {nav.map((p) => <Link key={p.path} href={p.path}>{p.label}</Link>)}
            <Link className="btn" href="/booking">دریافت نوبت</Link>
          </nav>
          <details className="bh-m">
            <summary aria-label="منو"><i /><i /><i /></summary>
            <div className="bh-mp">
              {nav.map((p) => <Link key={p.path} href={p.path}>{p.label}</Link>)}
              {clinic.doctor && <Link href="/about">درباره‌ی ما</Link>}
              <Link className="btn" href="/booking">دریافت نوبت</Link>
            </div>
          </details>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="bf">
        <div className="w bf-cols">
          <div>
            <b>خدمات</b>
            <ul>{SERVICES.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}</ul>
          </div>
          <div>
            <b>صفحه‌های سایت</b>
            <ul>
              {visibleAll(state).map((p) => <li key={p.path}><Link href={p.path}>{p.title}</Link></li>)}
              {LANDINGS.map((l) => <li key={l.slug}><Link href={landingPath(l)}>{l.title}</Link></li>)}
              {clinic.doctor && <li><Link href="/about">درباره‌ی ما و تیم درمان</Link></li>}
              <li><a href="/rss.xml">RSS</a></li>
            </ul>
          </div>
          <div>
            <b>تماس</b>
            <ul>
              <li><a href={`tel:${CLINIC.phone}`} dir="ltr">{CLINIC.phoneDisplay}</a></li>
              <li>{CLINIC.address}</li>
              {hours.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        </div>
        <p className="bf-copy">© {CLINIC.name} · {CLINIC.tagline}، تهران</p>
        <FooterCredit />
      </footer>
    </div>
  );
}
