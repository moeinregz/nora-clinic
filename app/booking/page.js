import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import { hoursLines } from '@/lib/clinicFormat';
import BookingForm from '@/components/BookingForm';
import { getDb } from '@/lib/db';
import { BOOKING } from '@/lib/pages';
import { CLINIC } from '@/lib/config';
import { siteState } from '@/lib/siteState';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, faqLd, graph, ldString, clean } from '@/lib/jsonld';
import { SERVICES } from '@/lib/servicesContent';
import { social } from '@/lib/seo';

export const revalidate = 60;
const TITLE = 'نوبت آنلاین دندانپزشک در تجریش';
const DESC = 'نوبت آنلاین کلینیک دندانپزشکی نورا در تجریش: خدمت، روز و ساعت را انتخاب کنید و درخواست را برای منشی در واتساپ بفرستید. ثبت نوبت ۲۴ ساعته.';
const STEPS = [
  ['انتخاب خدمت', 'مشاوره، جرم‌گیری، ایمپلنت، لمینت و ...'],
  ['روز و ساعت', 'ساعت‌های خالی همان لحظه از سیستم خوانده می‌شود'],
  ['مشخصات شما', 'فقط نام و شماره موبایل'],
  ['تایید با واتساپ', 'درخواست را با یک لمس برای منشی بفرستید'],
];

export function generateMetadata() {
  const base = siteUrl();
  return { title: TITLE, description: DESC, alternates: { canonical: base + '/booking' }, ...social({ base, path: '/booking', title: TITLE, description: DESC }) };
}

export default function BookingPage() {
  const base = siteUrl(), clinic = getClinic();
  const services = getDb().prepare('SELECT id, emoji, title, duration_min FROM services WHERE active = 1 ORDER BY id').all();
  const ld = graph(
    dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'نوبت آنلاین', path: '/booking' }]),
    faqLd(BOOKING.faqs),
    clean({ '@type': 'WebPage', '@id': base + '/booking', url: base + '/booking', name: TITLE, inLanguage: 'fa-IR', potentialAction: { '@type': 'ReserveAction', name: 'دریافت نوبت', target: { '@type': 'EntryPoint', urlTemplate: base + '/booking' } } }),
  );
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'نوبت آنلاین' }]} title="نوبت آنلاین کلینیک نورا" lead="نوبت‌گیری در چهار قدم، بدون تماس تلفنی و بدون معطلی. درخواست شما مستقیم برای کلینیک ثبت می‌شود." />
        <div className="w bkg">
          <div>
            <ul className="booking-hours">{hoursLines(clinic.hours).map((h) => <li key={h}>{h}</li>)}</ul>
            <ol className="bs">{STEPS.map(([t, d]) => <li key={t}><div><b>{t}</b><span>{d}</span></div></li>)}</ol>
            <p className="sub">ترجیح می‌دهید تماس بگیرید؟ <a className="ln" href={`tel:${CLINIC.phone}`} dir="ltr">{CLINIC.phoneDisplay}</a></p>
          </div>
          <div id="book"><BookingForm services={services} hours={clinic.hours} /></div>
        </div>
        <div className="w svp-body">
          <section><h2>پرسش‌های رایج درباره‌ی نوبت‌گیری</h2><div className="faqs">{BOOKING.faqs.map((f) => <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>
          <p>پیش از نوبت می‌توانید <Link className="ln" href="/services">خدمات کلینیک</Link> را مرور کنید.</p>
        </div>
        <PageLinks current="/booking" has={siteState()} />
      </article>
    </SiteShell>
  );
}
