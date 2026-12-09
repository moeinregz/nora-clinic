import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import { getClinic } from '@/lib/clinic';
import { hoursLines } from '@/lib/clinicFormat';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, graph, ldString } from '@/lib/jsonld';
import { SERVICES } from '@/lib/servicesContent';
import { social } from '@/lib/seo';
import { imgProps } from '@/lib/img';
import { CLINIC } from '@/lib/config';

export const revalidate = 300;

const TITLE = 'درباره‌ی ما و تیم درمان';

export function generateMetadata() {
  const c = getClinic();
  if (!c.doctor && !c.about) return { title: TITLE, robots: { index: false } };
  const base = siteUrl();
  const desc = `${c.doctor ? `${c.doctor.name}${c.doctor.title ? '، ' + c.doctor.title : ''}؛ ` : ''}آشنایی با ${CLINIC.name} در تجریش، محیط درمان و تیم پزشکی.`.slice(0, 160);
  return { title: TITLE, description: desc, alternates: { canonical: `${base}/about` }, ...social({ base, path: '/about', title: TITLE, description: desc }) };
}

export default function About() {
  const c = getClinic();
  if (!c.doctor && !c.about) notFound();
  const base = siteUrl();
  const hours = hoursLines(c.hours);
  const ld = graph(
    dentistLd({ base, clinic: c, image: '/og-default.webp', services: SERVICES }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: TITLE, path: '/about' }]),
  );
  const d = c.doctor;
  return (
    <SiteShell>
      <article className="abt">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <header className="art-head w">
          <nav className="crumbs" aria-label="مسیر"><Link href="/">خانه</Link> <span>/</span> <span>{TITLE}</span></nav>
          <h1>{TITLE}</h1>
        </header>
        <div className="w abt-body">
          {d && (
            <section className="abt-doc">
              {d.photo && <img className="abt-photo" alt={d.name} width="320" height="400" {...imgProps(d.photo, '(max-width:700px) 80vw, 320px')} />}
              <div>
                <h2>{d.name}</h2>
                {d.title && <p className="abt-title">{d.title}</p>}
                {d.license && <p className="abt-lic">شماره‌ی نظام پزشکی: <span dir="ltr">{d.license}</span></p>}
                {d.bio && d.bio.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </section>
          )}
          {c.about && (
            <section>
              <h2>درباره‌ی {CLINIC.name}</h2>
              {c.about.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
            </section>
          )}
          <section>
            <h2>نشانی و ساعت کاری</h2>
            <p>{CLINIC.address}</p>
            {hours.length > 0 && <ul className="svp-list">{hours.map((h) => <li key={h}>{h}</li>)}</ul>}
            <p><a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="ln">مسیریابی در نقشه</a> · <a href={`tel:${CLINIC.phone}`} className="ln" dir="ltr">{CLINIC.phoneDisplay}</a></p>
          </section>
          <aside className="art-cta">
            <div><h3>برای معاینه و مشاوره نوبت بگیرید</h3><p>نوبت‌دهی آنلاین ۲۴ ساعته.</p></div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>
      </article>
    </SiteShell>
  );
}
