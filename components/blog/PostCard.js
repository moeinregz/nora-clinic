import Link from 'next/link';
import { fa, fdate } from '@/lib/format';
import { TOOTH } from '@/lib/config';
import { imgProps } from '@/lib/img';

export default function PostCard({ p, big = false }) {
  const href = `/blog/${encodeURIComponent(p.slug)}`;
  return (
    <article className={'pc' + (big ? ' big' : '')}>
      <Link href={href} className="pc-cover" tabIndex={-1}>
        {p.cover ? (
          <img alt={p.title} loading="lazy" decoding="async" {...imgProps(p.cover, big ? '(max-width:900px) 100vw, 55vw' : '(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw')} />
        ) : (
          <span className="pc-ph" aria-hidden="true"><svg viewBox="0 0 100 110"><path d={TOOTH} /></svg></span>
        )}
      </Link>
      <div className="pc-body">
        {p.category && <Link href={`/blog?category=${encodeURIComponent(p.category)}`} className="chip">{p.category}</Link>}
        <h3><Link href={href}>{p.title}</Link></h3>
        <p>{p.excerpt}</p>
        <div className="pc-meta"><span>{fdate(p.published_at)}</span><span>{fa(p.minutes)} دقیقه مطالعه</span></div>
      </div>
    </article>
  );
}
