import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import { WHY, PLEDGES } from '@/lib/pages';
import { SERVICES } from '@/lib/servicesContent';
import { siteState } from '@/lib/siteState';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, graph, ldString } from '@/lib/jsonld';
import { social } from '@/lib/seo';

export const revalidate = 300;
const TITLE = 'چرا کلینیک دندانپزشکی نورا؟ مسیر درمان قدم‌به‌قدم';
const DESC = 'مسیر درمان در کلینیک نورا، تجریش: معاینه و مشاوره، برنامه‌ی درمان شفاف، درمان در آرامش و ارتباط بعد از درمان. با تعهد ما به شفافیت و آرامش شما آشنا شوید.';

export function generateMetadata() {
  const base = siteUrl();
  return { title: { absolute: TITLE }, description: DESC, alternates: { canonical: base + '/why-us' }, ...social({ base, path: '/why-us', title: TITLE, description: DESC }) };
}

export default function WhyUs() {
  const base = siteUrl(), clinic = getClinic();
  const ld = graph(dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }), breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'چرا نورا', path: '/why-us' }]));
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'چرا نورا' }]} title="چرا کلینیک دندانپزشکی نورا؟" lead="می‌خواهیم درمان برای شما روشن، آرام و قابل‌پیش‌بینی باشد. مسیر کار ما از اولین معاینه تا نوبت بعدی این است." />
        <div className="w svp-body">
          <section>
            <h2>مسیر درمان در پنج قدم</h2>
            <ol className="svp-steps">{WHY.map(([t, d]) => <li key={t}><div><b>{t}</b><p>{d}</p></div></li>)}</ol>
          </section>
          <section>
            <h2>تعهد ما به شما</h2>
            <ul className="svp-list">{PLEDGES.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>درمان‌هایی که انجام می‌دهیم</h2>
            <ul className="svp-list">{SERVICES.map((s) => <li key={s.slug}><Link className="ln" href={`/services/${s.slug}`}>{s.title}</Link></li>)}</ul>
            {clinic.doctor && <p>با <Link className="ln" href="/about">{clinic.doctor.name}</Link> و تیم درمان بیشتر آشنا شوید.</p>}
          </section>
          <aside className="art-cta">
            <div><h3>اولین قدم: یک نوبت معاینه</h3><p>نوبت‌دهی آنلاین ۲۴ ساعته، بدون معطلی در خط تلفن.</p></div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>
        <PageLinks current="/why-us" has={siteState()} />
      </article>
    </SiteShell>
  );
}
