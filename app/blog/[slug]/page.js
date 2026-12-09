import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostCard from '@/components/blog/PostCard';
import { getDb } from '@/lib/db';
import { getPost, relatedPosts } from '@/lib/blog';
import { isAuthed } from '@/lib/auth';
import { siteUrl } from '@/lib/settings';
import { getClinic } from '@/lib/clinic';
import { fa, fdate } from '@/lib/format';
import { CLINIC } from '@/lib/config';
import { abs, breadcrumbLd, graph, ldString, clean } from '@/lib/jsonld';
import { social } from '@/lib/seo';
import { imgProps } from '@/lib/img';

export const dynamic = 'force-dynamic';

const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

export async function generateMetadata({ params }) {
  const { slug: rawSlug } = await params;
  const post = getPost(decode(rawSlug));
  if (!post) return { title: 'مقاله پیدا نشد', robots: { index: false } };
  const base = siteUrl();
  const path = `/blog/${encodeURIComponent(post.slug)}`;
  const title = post.seo_title || post.title;
  const description = post.seo_desc || post.excerpt;
  return {
    title, description,
    alternates: { canonical: base + path },
    ...social({ base, path, title, description, image: post.cover, type: 'article', extra: { publishedTime: post.published_at, modifiedTime: post.updated_at } }),
  };
}

export default async function PostPage({ params }) {
  const { slug: rawSlug } = await params;
  const slug = decode(rawSlug);
  const authed = await isAuthed();
  const post = getPost(slug, { includeDraft: authed });
  if (!post) notFound();

  const live = post.status === 'published' && post.published_at && post.published_at <= new Date().toISOString();
  if (live && !authed) getDb().prepare('UPDATE posts SET views = views + 1 WHERE id = ?').run(post.id);

  const related = relatedPosts(post, 3);
  const clinic = getClinic();
  const base = siteUrl();
  const url = `${base}/blog/${encodeURIComponent(post.slug)}`;
  const tags = post.tags ? post.tags.split(',').filter(Boolean) : [];
  const author = clinic.doctor
    ? { '@type': 'Person', name: clinic.doctor.name, jobTitle: clinic.doctor.title || undefined, url: base + '/about' }
    : { '@type': 'Organization', name: CLINIC.name };
  const ld = graph(
    clean({
      '@type': 'BlogPosting', headline: post.title, description: post.seo_desc || post.excerpt,
      datePublished: post.published_at, dateModified: post.updated_at, inLanguage: 'fa-IR', mainEntityOfPage: url,
      image: abs(base, post.cover) ? [abs(base, post.cover)] : [base + '/og-default.webp'],
      author, publisher: { '@type': 'Organization', name: CLINIC.name, logo: { '@type': 'ImageObject', url: base + '/icon-512.png' } },
      keywords: tags.join(', ') || undefined, articleSection: post.category || undefined,
    }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: 'وبلاگ', path: '/blog' }, { name: post.title, path: `/blog/${encodeURIComponent(post.slug)}` }]),
  );
  const msg = encodeURIComponent(`${post.title}\n${url}`);

  return (
    <article className="art">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
      {!live && (
        <div className="art-draft">
          این مقاله {post.status === 'published' ? 'هنوز زمان انتشارش نرسیده' : 'پیش‌نویس است'} و فقط شما (مدیر) آن را می‌بینید.
          {' '}<Link href={`/admin/posts/${post.id}`}>ویرایش</Link>
        </div>
      )}
      <header className="art-head w">
        <nav className="crumbs" aria-label="مسیر">
          <Link href="/">خانه</Link> <span>/</span> <Link href="/blog">وبلاگ</Link>
          {post.category && <> <span>/</span> <Link href={`/blog?category=${encodeURIComponent(post.category)}`}>{post.category}</Link></>}
        </nav>
        <h1>{post.title}</h1>
        {post.excerpt && <p className="art-lead">{post.excerpt}</p>}
        <div className="pc-meta">
          {clinic.doctor && <span>نویسنده: <Link href="/about">{clinic.doctor.name}</Link></span>}
          <span>{fdate(post.published_at || post.created_at)}</span><span>{fa(post.minutes)} دقیقه مطالعه</span>{live && <span>{fa(post.views)} بازدید</span>}
        </div>
      </header>

      {post.cover && (
        <div className="art-cover w">
          <img alt={post.title} width="1200" height="675" fetchPriority="high" decoding="async" {...imgProps(post.cover, '(max-width:1000px) 100vw, 980px')} />
        </div>
      )}

      <div className="w art-body">
        <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />

        {tags.length > 0 && <div className="art-tags">{tags.map((t) => <span key={t} className="chip">#{t}</span>)}</div>}

        <div className="art-share">
          <b>اشتراک‌گذاری:</b>
          <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer">تلگرام</a>
          <a href={`https://wa.me/?text=${msg}`} target="_blank" rel="noopener noreferrer">واتساپ</a>
        </div>

        <aside className="art-cta">
          <div>
            <h3>برای معاینه و مشاوره نوبت بگیرید</h3>
            <p>نوبت‌دهی آنلاین ۲۴ ساعته، بدون معطلی در خط تلفن.</p>
          </div>
          <Link className="btn big" href="/booking">دریافت نوبت</Link>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="w art-rel">
          <h2>مقاله‌های مرتبط</h2>
          <div className="bgrid">{related.map((p) => <PostCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </article>
  );
}
