import Link from 'next/link';
import { getDb } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fa, fdate } from '@/lib/format';

export const dynamic = 'force-dynamic';

const RANGES = [[7, '۷ روز'], [30, '۳۰ روز'], [90, '۹۰ روز']];
const num = (n) => fa(new Intl.NumberFormat('en-US').format(n || 0));
const CONTACT = "('call_click','whatsapp_click','sms_click')";
const label = (source, medium) => (!source ? 'نامشخص (نوبت قدیمی)' : source === 'direct' ? 'مستقیم' : source + (medium ? ' / ' + medium : ''));

export default async function TrackingPage({ searchParams }) {
  const sp = await searchParams;
  await requireAuth();
  const days = [7, 30, 90].includes(Number(sp?.days)) ? Number(sp.days) : 30;
  const since = `-${days} days`;
  const db = getDb();

  const ev = Object.fromEntries(
    db.prepare("SELECT type, COUNT(*) AS n, COUNT(DISTINCT vid) AS v FROM events WHERE created_at >= datetime('now', ?) GROUP BY type").all(since).map((r) => [r.type, r])
  );
  const visitors = db.prepare("SELECT COUNT(DISTINCT vid) AS n FROM events WHERE type = 'pageview' AND created_at >= datetime('now', ?)").get(since).n;
  const bk = db.prepare(
    `SELECT COUNT(*) AS total, COALESCE(SUM(status = 'done'), 0) AS attended,
            COALESCE(SUM(CASE WHEN status = 'done' THEN amount END), 0) AS amount
     FROM bookings WHERE status != 'cancelled' AND created_at >= datetime('now', ?)`
  ).get(since);

  // بر اساس منبع
  const bySrc = new Map();
  const slot = (s, m) => {
    const k = `${s}|${m}`;
    if (!bySrc.has(k)) bySrc.set(k, { source: s, medium: m, visitors: 0, contacts: 0, bookings: 0, attended: 0, amount: 0 });
    return bySrc.get(k);
  };
  for (const r of db.prepare(
    `SELECT source, medium, COUNT(DISTINCT vid) AS visitors, COALESCE(SUM(type IN ${CONTACT}), 0) AS contacts
     FROM events WHERE created_at >= datetime('now', ?) GROUP BY source, medium`).all(since)) Object.assign(slot(r.source, r.medium), { visitors: r.visitors, contacts: r.contacts });
  for (const r of db.prepare(
    `SELECT source, medium, COUNT(*) AS bookings, COALESCE(SUM(status = 'done'), 0) AS attended,
            COALESCE(SUM(CASE WHEN status = 'done' THEN amount END), 0) AS amount
     FROM bookings WHERE status != 'cancelled' AND created_at >= datetime('now', ?) GROUP BY source, medium`).all(since)) Object.assign(slot(r.source, r.medium), { bookings: r.bookings, attended: r.attended, amount: r.amount });
  const sources = [...bySrc.values()].sort((a, b) => b.bookings - a.bookings || b.visitors - a.visitors);

  // روزانه (به وقت تهران)
  const byDay = new Map();
  const day = (d) => { if (!byDay.has(d)) byDay.set(d, { d, views: 0, contacts: 0, bookings: 0 }); return byDay.get(d); };
  for (const r of db.prepare(
    `SELECT date(created_at, '+210 minutes') AS d, COALESCE(SUM(type = 'pageview'), 0) AS views, COALESCE(SUM(type IN ${CONTACT}), 0) AS contacts
     FROM events WHERE created_at >= datetime('now', ?) GROUP BY d`).all(since)) Object.assign(day(r.d), { views: r.views, contacts: r.contacts });
  for (const r of db.prepare(
    `SELECT date(created_at, '+210 minutes') AS d, COUNT(*) AS n FROM bookings
     WHERE status != 'cancelled' AND created_at >= datetime('now', ?) GROUP BY d`).all(since)) day(r.d).bookings = r.n;
  const daily = [...byDay.values()].sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 31);

  const pages = db.prepare(
    "SELECT path, COUNT(*) AS n FROM events WHERE type = 'pageview' AND created_at >= datetime('now', ?) GROUP BY path ORDER BY n DESC LIMIT 8"
  ).all(since);

  const g = (t) => ev[t]?.n || 0;
  const cards = [
    ['بازدیدکننده‌ی یکتا', visitors],
    ['بازدید صفحه', g('pageview')],
    ['کلیک روی تماس', g('call_click')],
    ['کلیک روی واتساپ', g('whatsapp_click')],
    ['شروع رزرو', ev.booking_start?.v || 0],
    ['نوبت ثبت‌شده', bk.total],
    ['مراجعه کرده', bk.attended],
    ['جمع مبلغ ثبت‌شده (تومان)', bk.amount],
  ];

  return (
    <>
      <div className="ad-head">
        <h1>آمار و رهگیری</h1>
        <a className="btn o" href={`/api/admin/bookings/export?days=${days}`}>دانلود گزارش نوبت‌ها (CSV)</a>
      </div>

      <div className="ad-filter">
        {RANGES.map(([d, t]) => (
          <Link key={d} href={`/admin/tracking?days=${d}`} className={'btn ' + (d === days ? '' : 'o')}>{t} اخیر</Link>
        ))}
      </div>

      <div className="ad-cards">
        {cards.map(([t, n]) => <div key={t} className="ad-card"><b>{num(n)}</b><span>{t}</span></div>)}
      </div>

      <section className="ad-box" style={{ marginBottom: 16 }}>
        <b>به تفکیک منبع</b>
        <p className="ad-hint" style={{ margin: '6px 0 12px' }}>
          ستون «مراجعه» همان تعداد نوبتی است که منشی با کد پیگیری «مراجعه کرد» زده است؛ تنها ستون قابل‌اتکا برای محاسبه‌ی درصد همین است.
        </p>
        {sources.length === 0 ? <p className="sub">هنوز داده‌ای ثبت نشده است.</p> : (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>منبع</th><th>بازدیدکننده</th><th>کلیک تماس/واتساپ/پیامک</th><th>نوبت</th><th>مراجعه</th><th>جمع مبلغ (تومان)</th></tr></thead>
              <tbody>
                {sources.map((r) => (
                  <tr key={r.source + r.medium}>
                    <td data-l="منبع" dir="ltr" style={{ textAlign: 'right' }}>{label(r.source, r.medium)}</td>
                    <td data-l="بازدیدکننده">{num(r.visitors)}</td>
                    <td data-l="کلیک تماس">{num(r.contacts)}</td>
                    <td data-l="نوبت">{num(r.bookings)}</td>
                    <td data-l="مراجعه">{num(r.attended)}</td>
                    <td data-l="جمع مبلغ">{num(r.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="ad-two">
        <section className="ad-box">
          <b>روزانه</b>
          {daily.length === 0 ? <p className="sub">—</p> : (
            <div className="ad-table-wrap" style={{ marginTop: 10 }}>
              <table className="ad-table">
                <thead><tr><th>روز</th><th>بازدید</th><th>کلیک تماس</th><th>نوبت</th></tr></thead>
                <tbody>
                  {daily.map((r) => (
                    <tr key={r.d}>
                      <td data-l="روز">{fdate(r.d + 'T12:00:00Z', { month: 'long', day: 'numeric' })}</td>
                      <td data-l="بازدید">{num(r.views)}</td>
                      <td data-l="کلیک تماس">{num(r.contacts)}</td>
                      <td data-l="نوبت">{num(r.bookings)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="ad-box">
          <b>پربازدیدترین صفحه‌ها</b>
          {pages.length === 0 ? <p className="sub">—</p> : (
            <ul className="ad-list" style={{ marginTop: 10 }}>
              {pages.map((p) => <li key={p.path}><span dir="ltr">{p.path}</span><span>{num(p.n)}</span></li>)}
            </ul>
          )}
        </section>
      </div>

      <p className="ad-hint" style={{ marginTop: 16 }}>
        «کلیک روی تماس» یعنی بیمار روی شماره زده، نه اینکه حتماً تماس گرفته. تماسی که بیمار با تایپ دستی شماره بگیرد دیده نمی‌شود؛
        بنابراین تأیید نهایی مشتریِ سایت همان «کد پیگیری + مراجعه کرد» (یا شماره‌ی اختصاصی سایت) است.
        اطلاعات رهگیری فقط روی همین سرور ذخیره می‌شود؛ IP، نام یا شماره‌ی بازدیدکننده ثبت نمی‌شود.
      </p>
    </>
  );
}
