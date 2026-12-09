import Link from 'next/link';
import { getDb } from '@/lib/db';
import { nowIso, postState } from '@/lib/blog';
import { requireAuth } from '@/lib/auth';
import { fa, fdate } from '@/lib/format';
import { storageInfo } from '@/lib/storageInfo';
import { getBA } from '@/lib/beforeAfter';

export const dynamic = 'force-dynamic';

const STATE = { published: 'منتشر شده', draft: 'پیش‌نویس', scheduled: 'زمان‌بندی‌شده' };
const BSTATUS = { pending: 'در انتظار', confirmed: 'تایید شده', done: 'انجام شد', cancelled: 'لغو شده' };

export default async function Dashboard() {
  await requireAuth();
  const db = getDb(), now = nowIso();
  const st = storageInfo();
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());

  const p = db.prepare(
    `SELECT COUNT(*) AS n,
            COALESCE(SUM(CASE WHEN status='published' AND published_at <= ? THEN 1 ELSE 0 END),0) AS pub,
            COALESCE(SUM(CASE WHEN status='draft' THEN 1 ELSE 0 END),0) AS dr,
            COALESCE(SUM(views),0) AS v FROM posts`
  ).get(now);
  const bToday = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE date = ? AND status != 'cancelled'").get(today).n;
  const bPending = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'").get().n;
  const upcoming = db.prepare(
    `SELECT b.id, b.name, b.phone, b.date, b.time, b.status, s.title AS service
     FROM bookings b JOIN services s ON s.id = b.service_id
     WHERE b.date >= ? AND b.status != 'cancelled' ORDER BY b.date, b.time LIMIT 6`
  ).all(today);
  const recent = db.prepare('SELECT id, title, status, published_at, views FROM posts ORDER BY updated_at DESC LIMIT 6').all();

  const nWorks = db.prepare('SELECT COUNT(*) AS n FROM works WHERE active = 1').get().n;
  const nVideos = db.prepare("SELECT COUNT(*) AS n FROM reels WHERE active = 1 AND video != ''").get().n;
  const ba = getBA();
  const sections = [
    ['/admin/posts/new', 'مقاله', 'نوشتن مقاله با ویرایشگر کامل (H1 تا H6، عکس، ویدیو، جدول، لینک و…)', `${fa(p.pub)} منتشرشده`],
    ['/admin/works', 'نمونه‌کارها', 'آپلود عکس نمونه‌کار؛ با عکس «قبل» به مقایسه‌ی قبل/بعد تبدیل می‌شود', nWorks ? `${fa(nWorks)} نمونه` : 'خالی — «به‌زودی» نمایش داده می‌شود'],
    ['/admin/before-after', 'قبل و بعد', 'دو عکس قبل و بعد برای بخش «تفاوت یک لبخند» و صفحه‌ی طراحی لبخند', ba.before && ba.after ? 'عکس واقعی گذاشته شده' : 'خالی — تصویر گرافیکی نمایش داده می‌شود'],
    ['/admin/reels', 'ویدیوها', 'آپلود ویدیو (MP4/WebM) برای بخش اینستاگرام صفحه‌ی اصلی و صفحه‌ی ویدیوها', nVideos ? `${fa(nVideos)} ویدیو` : 'خالی — «به‌زودی» نمایش داده می‌شود'],
  ];

  const cards = [
    ['مقاله‌های منتشرشده', p.pub], ['پیش‌نویس‌ها', p.dr], ['کل بازدید مقاله‌ها', p.v],
    ['نوبت‌های امروز', bToday], ['نوبت‌های در انتظار تایید', bPending],
  ];

  return (
    <>
      <div className="ad-head"><h1>داشبورد</h1><Link className="btn" href="/admin/posts/new">نوشتن مقاله‌ی جدید</Link></div>
      {st.risky && (
        <p className="ad-warn" role="alert" style={{ marginBottom: 16 }}>
          هشدار: پوشه‌ی <code dir="ltr">data</code> روی دیسک دائمی نیست؛ با هر استقرار یا ری‌استارت، دیتابیس و عکس‌ها پاک می‌شوند. دیسک را به مسیر <code dir="ltr">data</code> وصل کنید (راهنمای README-LIARA.md).
        </p>
      )}
      <div className="ad-cards">
        {cards.map(([t, n]) => <div key={t} className="ad-card"><b>{fa(n)}</b><span>{t}</span></div>)}
      </div>

      <section className="ad-box" style={{ marginBottom: 16 }}>
        <b>بخش‌های سایت که از پنل پر می‌شوند</b>
        <div className="ad-sections">
          {sections.map(([h, t, d, st]) => (
            <Link key={h} href={h} className="ad-section">
              <b>{t}</b><span>{d}</span><small>{st}</small>
            </Link>
          ))}
        </div>
      </section>

      <div className="ad-two">
        <section className="ad-box">
          <div className="ad-box-head"><b>آخرین مقاله‌ها</b><Link href="/admin/posts">همه</Link></div>
          {recent.length === 0 ? <p className="sub">هنوز مقاله‌ای ننوشته‌اید.</p> : (
            <ul className="ad-list">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/posts/${r.id}`}>{r.title}</Link>
                  <span className={'ad-badge ' + postState({ status: r.status, published_at: r.published_at })}>{STATE[postState({ status: r.status, published_at: r.published_at })]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="ad-box">
          <div className="ad-box-head"><b>نوبت‌های پیش‌رو</b><Link href="/admin/bookings">همه</Link></div>
          {upcoming.length === 0 ? <p className="sub">نوبتی ثبت نشده است.</p> : (
            <ul className="ad-list">
              {upcoming.map((b) => (
                <li key={b.id}>
                  <span><b>{b.name}</b> · {b.service}<br /><small>{fdate(b.date + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' })} · {fa(b.time)}</small></span>
                  <span className={'ad-badge b-' + b.status}>{BSTATUS[b.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
