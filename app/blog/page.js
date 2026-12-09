import Link from 'next/link';
import PostCard from '@/components/blog/PostCard';
import { listPublished, publishedCategories } from '@/lib/blog';
import { blogMeta, siteUrl } from '@/lib/settings';
import { fa } from '@/lib/format';
import { social } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const query = await searchParams;
  const m = blogMeta(), base = siteUrl();
  const page = Math.max(1, parseInt(query?.page) || 1);
  const category = String(query?.category || '').slice(0, 40);
  const q = String(query?.q || '').trim();
  const sp = new URLSearchParams();
  if (category) sp.set('category', category);
  if (page > 1) sp.set('page', String(page));
  const qs = sp.toString();
  const title = (category ? `${category} | ` : '') + m.title + (page > 1 ? ` — صفحه‌ی ${fa(page)}` : '');
  return {
    title: { absolute: title },
    description: m.description,
    // هر صفحه‌ی دسته‌بندی/صفحه‌بندی canonical خودش را دارد؛ نتایج جستجوی داخلی ایندکس نمی‌شوند
    alternates: { canonical: `${base}/blog${qs ? '?' + qs : ''}` },
    robots: q ? { index: false, follow: true } : undefined,
    ...social({ base, path: '/blog', title: m.title, description: m.description }),
  };
}

export default async function BlogIndex({ searchParams }) {
  const query = await searchParams;
  const page = Math.max(1, parseInt(query?.page) || 1);
  const category = String(query?.category || '').slice(0, 40);
  const q = String(query?.q || '').trim().slice(0, 60);
  const { rows, total, pages } = listPublished({ page, per: 9, category, q });
  const cats = publishedCategories();
  const meta = blogMeta();

  const href = (o = {}) => {
    const v = { category, q, page, ...o };
    const sp = new URLSearchParams();
    if (v.category) sp.set('category', v.category);
    if (v.q) sp.set('q', v.q);
    if (v.page > 1) sp.set('page', String(v.page));
    const s = sp.toString();
    return '/blog' + (s ? '?' + s : '');
  };

  const featured = page === 1 && !category && !q ? rows[0] : null;
  const rest = featured ? rows.slice(1) : rows;

  return (
    <>
      <section className="bl-hero">
        <div className="w">
          <h1>{meta.title}</h1>
          <p className="sub">{meta.description}</p>
          <form action="/blog" method="get" className="bl-search" role="search">
            <input name="q" defaultValue={q} placeholder="جستجو در مقاله‌ها…" aria-label="جستجو" />
            {category && <input type="hidden" name="category" value={category} />}
            <button className="btn" type="submit">جستجو</button>
          </form>
          {cats.length > 0 && (
            <div className="bl-cats">
              <Link href="/blog" className={'chip' + (!category ? ' on' : '')}>همه</Link>
              {cats.map((c) => (
                <Link key={c.category} href={href({ category: c.category, page: 1 })} className={'chip' + (category === c.category ? ' on' : '')}>
                  {c.category} <small>{fa(c.n)}</small>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="w bl-list">
        {total === 0 ? (
          <div className="bl-empty">
            <h2>{q || category ? 'مقاله‌ای با این مشخصات پیدا نشد' : 'هنوز مقاله‌ای منتشر نشده است'}</h2>
            {(q || category) && <Link className="btn o" href="/blog">نمایش همه‌ی مقاله‌ها</Link>}
          </div>
        ) : (
          <>
            {(q || category) && <p className="sub" style={{ marginBottom: 20 }}>{fa(total)} مقاله پیدا شد</p>}
            {featured && <PostCard p={featured} big />}
            <div className="bgrid">{rest.map((p) => <PostCard key={p.id} p={p} />)}</div>
            {pages > 1 && (
              <nav className="pager" aria-label="صفحه‌بندی">
                {page > 1 && <Link className="btn o" href={href({ page: page - 1 })}>قبلی</Link>}
                <span>صفحه‌ی {fa(page)} از {fa(pages)}</span>
                {page < pages && <Link className="btn o" href={href({ page: page + 1 })}>بعدی</Link>}
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
