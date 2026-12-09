import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import { CLINIC } from '@/lib/config';
import { getClinic } from '@/lib/clinic';
import { hoursLines } from '@/lib/clinicFormat';
import { siteState } from '@/lib/siteState';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, graph, ldString, clean } from '@/lib/jsonld';
import { SERVICES } from '@/lib/servicesContent';
import { social } from '@/lib/seo';

export const revalidate = 300;
const TITLE = 'آدرس و تلفن کلینیک دندانپزشکی نورا در تجریش';
const DESC = 'نشانی کلینیک دندانپزشکی نورا در تجریش، خیابان دکتر علی شریعتی، شماره‌ی تماس، واتساپ و ساعت کاری. مسیریابی در نقشه و نوبت آنلاین.';

export function generateMetadata() {
  const base = siteUrl();
  return { title: { absolute: TITLE }, description: DESC, alternates: { canonical: base + '/contact' }, ...social({ base, path: '/contact', title: TITLE, description: DESC }) };
}

export default function Contact() {
  const base = siteUrl(), c = getClinic(), hours = hoursLines(c.hours);
  const ld = graph(
    dentistLd({ base, clinic: c, image: '/og-default.webp', services: SERVICES }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'آدرس و تماس', path: '/contact' }]),
    clean({ '@type': 'ContactPage', url: base + '/contact', name: TITLE, inLanguage: 'fa-IR', about: { '@id': base + '/#clinic' } }),
  );
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'آدرس و تماس' }]} title="آدرس و تماس با کلینیک نورا" lead="کلینیک ما در تجریش است. برای نوبت، می‌توانید آنلاین ثبت کنید یا تماس بگیرید." />
        <div className="w svp-body">
          <div className="info">
            <div className="ci"><small>آدرس</small><p>{CLINIC.address}</p><a className="btn o" href={c.mapUrl} target="_blank" rel="noopener noreferrer">مسیریابی در نقشه</a></div>
            <div className="ci">
              <small>تلفن و واتساپ</small>
              <p><a className="ph" href={`tel:${CLINIC.phone}`} dir="ltr">{CLINIC.phoneDisplay}</a></p>
              <a className="btn o" href={`https://wa.me/${CLINIC.phoneIntl}`} target="_blank" rel="noopener noreferrer">پیام در واتساپ</a>
            </div>
          </div>
          {hours.length > 0 && <section><h2>ساعت کاری</h2><ul className="svp-list">{hours.map((h) => <li key={h}>{h}</li>)}</ul></section>}
          {c.instagram && <p>ما را در <a className="ln" href={c.instagram} target="_blank" rel="noopener noreferrer">اینستاگرام</a> دنبال کنید.</p>}
          <aside className="art-cta">
            <div><h3>نوبت آنلاین ۲۴ ساعته</h3><p>بدون معطلی در خط تلفن، روز و ساعت را خودتان انتخاب کنید.</p></div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>
        <PageLinks current="/contact" has={siteState()} />
      </article>
    </SiteShell>
  );
}
