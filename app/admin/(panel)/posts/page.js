import Link from 'next/link';
import { getDb } from '@/lib/db';
import { nowIso, postState } from '@/lib/blog';
import { requireAuth } from '@/lib/auth';
import { fa, fdate } from '@/lib/format';
import PostActions from '@/components/admin/PostActions';

export const dynamic = 'force-dynamic';

const STATE = { published: 'منتشر شده', draft: 'پیش‌نویس', scheduled: 'زمان‌بندی‌شده' };
const esc = (s) => s.replace(/[\\%_]/g, (c) => '\\' + c);

export default async function PostsPage({ searchParams }) {
  const sp = await searchParams;
  await requireAuth();
  const q = String(sp?.q || '').trim().slice(0, 60);
  const status = ['published', 'draft', 'scheduled'].includes(sp?.status) ? searchParams.status : '';
  const page = Math.max(1, parseInt(sp?.page) || 1);
  const per = 20, now = nowIso();

  const where = ['1=1'], args = [];
  if (q) { where.push("title LIKE ? ESCAPE '\\'"); args.push(`%${esc(q)}%`); }
  if (status === 'draft') where.push("status = 'draft'");
  if (status === 'published') { where.push("status = 'published' AND published_at <= ?"); args.push(now); }
  if (status === 'scheduled') { where.push("status = 'published' AND published_at > ?"); args.push(now); }
  const W = where.join(' AND ');

  const db = getDb();
  const total = db.prepare(`SELECT COUNT(*) AS n FROM posts WHERE ${W}`).get(...args).n;
  const rows = db.prepare(
    `SELECT id, slug, title, category, status, published_at, updated_at, views FROM posts WHERE ${W}
     ORDER BY updated_at DESC LIMIT ? OFFSET ?`
  ).all(...args, per, (page - 1) * per);
  const pages = Math.max(1, Math.ceil(total / per));
  const href = (pg) => `/admin/posts?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(pg) })}`;

  return (
    <>
      <div className="ad-head"><h1>مقاله‌ها <small>({fa(total)})</small></h1><Link className="btn" href="/admin/posts/new">مقاله‌ی جدید</Link></div>
      <form className="ad-filter" method="get">
        <input name="q" defaultValue={q} placeholder="جستجو در عنوان…" aria-label="جستجو" />
        <select name="status" defaultValue={status} aria-label="وضعیت">
          <option value="">همه‌ی وضعیت‌ها</option>
          <option value="published">منتشر شده</option>
          <option value="draft">پیش‌نویس</option>
          <option value="scheduled">زمان‌بندی‌شده</option>
        </select>
        <button className="btn o">اعمال</button>
      </form>

      {rows.length === 0 ? <p className="sub">مقاله‌ای پیدا نشد.</p> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>عنوان</th><th>دسته</th><th>وضعیت</th><th>تاریخ</th><th>بازدید</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => {
                const st = postState(r);
                return (
                  <tr key={r.id}>
                    <td data-l="عنوان"><Link href={`/admin/posts/${r.id}`}><b>{r.title}</b></Link></td>
                    <td data-l="دسته">{r.category || '—'}</td>
                    <td data-l="وضعیت"><span className={'ad-badge ' + st}>{STATE[st]}</span></td>
                    <td data-l="تاریخ">{fdate(r.published_at || r.updated_at)}</td>
                    <td data-l="بازدید">{fa(r.views)}</td>
                    <td><PostActions id={r.id} slug={r.slug} status={r.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="pager">
          {page > 1 && <Link className="btn o" href={href(page - 1)}>قبلی</Link>}
          <span>صفحه‌ی {fa(page)} از {fa(pages)}</span>
          {page < pages && <Link className="btn o" href={href(page + 1)}>بعدی</Link>}
        </nav>
      )}
    </>
  );
}
