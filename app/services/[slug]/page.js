import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import { SERVICES, getService, SERVICE_NOTE } from '@/lib/servicesContent';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { dentistLd, serviceLd, breadcrumbLd, faqLd, graph, ldString } from '@/lib/jsonld';
import { social } from '@/lib/seo';
import { CLINIC } from '@/lib/config';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  const base = siteUrl();
  return {
    title: s.metaTitle,
    description: s.metaDesc,
    alternates: { canonical: `${base}/services/${s.slug}` },
    ...social({ base, path: `/services/${s.slug}`, title: s.metaTitle, description: s.metaDesc }),
  };
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const clinic = getClinic();
  const base = siteUrl();
  const others = SERVICES.filter((x) => x.slug !== s.slug);
  const ld = graph(
    dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }),
    serviceLd({ base, service: s }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: s.title, path: `/services/${s.slug}` }]),
    faqLd(s.faqs),
  );

  return (
    <SiteShell>
      <article className="svp">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <header className="art-head w">
          <nav className="crumbs" aria-label="مسیر">
            <Link href="/">خانه</Link> <span>/</span> <Link href="/#services">خدمات</Link> <span>/</span> <span>{s.title}</span>
          </nav>
          <h1>{s.h1}</h1>
          <p className="art-lead">{s.intro}</p>
          <div className="svp-cta">
            <Link className="btn big" href="/booking">دریافت نوبت آنلاین</Link>
            <a className="btn o big" href={`tel:${CLINIC.phone}`}>تماس با کلینیک</a>
          </div>
        </header>

        <div className="w svp-body">
          <section>
            <h2>این درمان برای چه مواردی مطرح می‌شود؟</h2>
            <ul className="svp-list">{s.forWho.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>مراحل درمان</h2>
            <ol className="svp-steps">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
          <section>
            <h2>نکته‌های مراقبتی</h2>
            <ul className="svp-list">{s.care.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>پرسش‌های رایج</h2>
            <div className="faqs">
              {s.faqs.map((f) => (
                <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
            </div>
          </section>

          <p className="svp-note">{SERVICE_NOTE}</p>

          <aside className="art-cta">
            <div>
              <h3>برای معاینه و مشاوره نوبت بگیرید</h3>
              <p>کلینیک نورا در تجریش؛ نوبت‌دهی آنلاین ۲۴ ساعته.</p>
            </div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>

        <section className="w svp-rel">
          <h2>سایر خدمات کلینیک</h2>
          <div className="svp-relgrid">
            {others.map((o) => (
              <Link key={o.slug} href={`/services/${o.slug}`} className="svp-relcard"><b>{o.title}</b><span>{o.metaDesc.split('؛')[0]}</span></Link>
            ))}
          </div>
        </section>
      </article>
    </SiteShell>
  );
}
