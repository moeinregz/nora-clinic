import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import BeforeAfter from '@/components/BeforeAfter';
import { getBA } from '@/lib/beforeAfter';
import { SMILE } from '@/lib/pages';
import { SERVICES, SERVICE_NOTE } from '@/lib/servicesContent';
import { siteState } from '@/lib/siteState';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, faqLd, graph, ldString } from '@/lib/jsonld';
import { social } from '@/lib/seo';

export const revalidate = 300;
const TITLE = 'طراحی لبخند در تجریش — لمینت، سفیدکردن و ارتودنسی';
const DESC = 'طراحی لبخند در کلینیک نورا، تجریش: بررسی رنگ، شکل و ردیف دندان‌ها و انتخاب درمان مناسب (سفیدکردن، لمینت، ارتودنسی یا روکش) با معاینه‌ی دقیق.';

export function generateMetadata() {
  const base = siteUrl();
  return { title: { absolute: TITLE }, description: DESC, alternates: { canonical: base + '/smile-design' }, ...social({ base, path: '/smile-design', title: TITLE, description: DESC }) };
}

export default function SmileDesign() {
  const base = siteUrl(), clinic = getClinic();
  const ba = getBA(), baReal = !!(ba.before && ba.after);
  const ld = graph(dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }), breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'طراحی لبخند', path: '/smile-design' }]), faqLd(SMILE.faqs));
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'طراحی لبخند' }]} title="طراحی لبخند در تجریش" lead={SMILE.intro} />
        <div className="w svp-body">
          <section>
            <h2>دستگیره را بکشید</h2>
            <BeforeAfter before={ba.before} after={ba.after} />
            <p>{baReal ? (ba.caption || 'نتیجه‌ی درمان یکی از مراجعان کلینیک.') : 'تصویر گرافیکی نمونه، نه نتیجه‌ی بیمار.'}</p>
          </section>
          <section><h2>چه چیزهایی بررسی می‌شود؟</h2><ul className="svp-list">{SMILE.factors.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section><h2>مراحل طراحی لبخند</h2><ol className="svp-steps">{SMILE.steps.map((x) => <li key={x}>{x}</li>)}</ol></section>
          <section>
            <h2>گزینه‌های درمان</h2>
            <div className="svp-relgrid">{SMILE.options.map(([slug, t, d]) => <Link key={slug} href={`/services/${slug}`} className="svp-relcard"><b>{t}</b><span>{d}</span></Link>)}</div>
          </section>
          <section><h2>پرسش‌های رایج</h2><div className="faqs">{SMILE.faqs.map((f) => <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>
          <p className="svp-note">{SERVICE_NOTE}</p>
          <aside className="art-cta">
            <div><h3>مشاوره‌ی طراحی لبخند</h3><p>با یک نوبت معاینه شروع کنید.</p></div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>
        <PageLinks current="/smile-design" has={siteState()} />
      </article>
    </SiteShell>
  );
}
