import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import Reels from '@/components/Reels';
import { listReels } from '@/lib/content';
import { siteState } from '@/lib/siteState';
import { getClinic } from '@/lib/clinic';
import { siteUrl } from '@/lib/settings';
import { breadcrumbLd, videoLd, graph, ldString } from '@/lib/jsonld';
import { CLINIC } from '@/lib/config';
import { social } from '@/lib/seo';

export const revalidate = 60;
const TITLE = 'ویدیوها و ریلزهای کلینیک دندانپزشکی نورا';
const DESC = 'ویدیوهای کوتاه از کلینیک دندانپزشکی نورا در تجریش: پشت‌صحنه، نکته‌های روزانه‌ی دندان و آشنایی با درمان‌ها.';

export function generateMetadata() {
  const base = siteUrl(), has = listReels().some((r) => r.video);
  return { title: { absolute: TITLE }, description: DESC, alternates: { canonical: base + '/videos' }, robots: has ? undefined : { index: false, follow: true }, ...social({ base, path: '/videos', title: TITLE, description: DESC }) };
}

export default function Videos() {
  const base = siteUrl(), reels = listReels(), clinic = getClinic();
  const ld = graph(breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'ویدیوها', path: '/videos' }]), ...reels.map((r) => videoLd({ base, reel: r, clinicName: CLINIC.name })));
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'ویدیوها' }]} title="ما را در اینستاگرام ببینید" lead="کوتاه، ساده و بدون ترس؛ از پشت‌صحنه‌ی کلینیک و نکته‌های روزانه‌ی دندان.">
          {clinic.instagram && <p><a className="btn" href={clinic.instagram} target="_blank" rel="noopener noreferrer">دنبال کردن در اینستاگرام</a></p>}
        </PageHead>
        <div className="w svp-body" style={{ maxWidth: 1000 }}><Reels items={reels} /></div>
        <div className="w"><aside className="art-cta"><div><h3>سؤالی دارید؟</h3><p>نوبت معاینه بگیرید یا با کلینیک تماس بگیرید.</p></div><Link className="btn big" href="/booking">دریافت نوبت</Link></aside></div>
        <PageLinks current="/videos" has={siteState()} />
      </article>
    </SiteShell>
  );
}
