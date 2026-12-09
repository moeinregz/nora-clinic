import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import PageHead from '@/components/PageHead';
import PageLinks from '@/components/PageLinks';
import Works from '@/components/Works';
import { listWorks, workCategories } from '@/lib/content';
import { siteState } from '@/lib/siteState';
import { siteUrl } from '@/lib/settings';
import { breadcrumbLd, graph, ldString, abs, clean } from '@/lib/jsonld';
import { social } from '@/lib/seo';

export const revalidate = 60;
const TITLE = 'نمونه‌کارهای دندانپزشکی و طراحی لبخند';
const DESC = 'نمونه‌هایی از درمان‌های انجام‌شده در کلینیک نورا، تجریش؛ لمینت، ایمپلنت، ارتودنسی و روکش، با مقایسه‌ی قبل و بعد.';

export function generateMetadata() {
  const base = siteUrl(), has = listWorks().length > 0;
  return { title: TITLE, description: DESC, alternates: { canonical: base + '/portfolio' }, robots: has ? undefined : { index: false, follow: true }, ...social({ base, path: '/portfolio', title: TITLE, description: DESC }) };
}

export default function Portfolio() {
  const base = siteUrl(), works = listWorks();
  const ld = graph(
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'نمونه‌کارها', path: '/portfolio' }]),
    works.length ? clean({ '@type': 'ImageGallery', name: TITLE, url: base + '/portfolio', image: works.filter((w) => w.image).map((w) => ({ '@type': 'ImageObject', contentUrl: abs(base, w.image), name: w.title, caption: w.description || w.title })) }) : undefined,
  );
  return (
    <SiteShell>
      <article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <PageHead crumbs={[{ label: 'نمونه‌کارها' }]} title="نمونه‌کارهای ما" lead="گوشه‌ای از درمان‌هایی که انجام داده‌ایم. روی هر نمونه بزنید تا بزرگ‌تر ببینید؛ نمونه‌هایی که «قبل / بعد» دارند با دستگیره‌ی کشویی مقایسه می‌شوند." />
        <div className="w bl-list"><Works items={works} categories={workCategories()} /></div>
        <div className="w"><aside className="art-cta"><div><h3>می‌خواهید نتیجه‌ی مشابهی داشته باشید؟</h3><p>نتیجه‌ی هر درمان به شرایط دهان هر فرد بستگی دارد؛ با نوبت معاینه شروع کنید.</p></div><Link className="btn big" href="/booking">دریافت نوبت</Link></aside></div>
        <PageLinks current="/portfolio" has={siteState()} />
      </article>
    </SiteShell>
  );
}
