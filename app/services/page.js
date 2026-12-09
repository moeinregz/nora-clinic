import Link from 'next/link';
import ServiceCards from '@/components/ServiceCards';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import { SERVICES, SERVICE_NOTE } from '@/lib/servicesContent';
import { siteState } from '@/lib/siteState';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, graph, ldString, clean } from '@/lib/jsonld';
import { social } from '@/lib/seo';

export const revalidate = 300;
const TITLE = 'خدمات دندانپزشکی در تجریش — ایمپلنت، لمینت، ارتودنسی';
const DESC = 'خدمات کلینیک دندانپزشکی نورا در تجریش: لمینت و طراحی لبخند، ایمپلنت، جرم‌گیری و بلیچینگ، ترمیم و عصب‌کشی، ارتودنسی، روکش و پروتز. اطلاعات هر درمان و نوبت آنلاین.';

export function generateMetadata() {
  const base = siteUrl();
  return { title: { absolute: TITLE }, description: DESC, alternates: { canonical: base + '/services' }, ...social({ base, path: '/services', title: TITLE, description: DESC }) };
}

export default function ServicesPage() {
  const base = siteUrl(), clinic = getClinic();
  const ld = graph(
    dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'خدمات', path: '/services' }]),
    clean({ '@type': 'ItemList', itemListElement: SERVICES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: `${base}/services/${s.slug}` })) }),
  );
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'خدمات' }]} title="خدمات دندانپزشکی در تجریش" lead="از جرم‌گیری روزمره تا ایمپلنت و طراحی لبخند؛ برای هر درمان، مراحل، نکته‌های مراقبتی و پرسش‌های رایج را در صفحه‌ی همان خدمت بخوانید." />
        <div className="w svp-body">
          <ServiceCards />
          <p className="svp-note">{SERVICE_NOTE}</p>
          <aside className="art-cta">
            <div><h3>مطمئن نیستید کدام درمان مناسب شماست؟</h3><p>با نوبت معاینه شروع کنید؛ دندانپزشک گزینه‌ها را توضیح می‌دهد.</p></div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>
        <PageLinks current="/services" has={siteState()} />
      </article>
    </SiteShell>
  );
}
