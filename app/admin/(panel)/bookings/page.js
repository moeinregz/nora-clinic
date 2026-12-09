import { getDb } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fa, fdate } from '@/lib/format';
import { getClinicHours } from '@/lib/clinic';
import { bookingTimes } from '@/lib/bookingSchedule';
import BookingActions from '@/components/admin/BookingActions';
import BookingVisit from '@/components/admin/BookingVisit';

export const dynamic = 'force-dynamic';

const esc = (s) => s.replace(/[\\%_]/g, (c) => '\\' + c);
const money = (n) => fa(new Intl.NumberFormat('en-US').format(n));
const src = (b) => (!b.source ? '—' : b.source === 'direct' ? 'مستقیم' : b.source + (b.medium ? ' / ' + b.medium : ''));
const COLS = 'b.id, b.code, b.date, b.time, b.name, b.phone, b.note, b.status, b.source, b.medium, b.amount, s.title AS service';

function Row({ b, times, today }) {
  return (
    <tr>
      <td data-l="بیمار">
        <b>{b.name}</b><br />
        <a href={`tel:${b.phone}`} dir="ltr">{fa(b.phone)}</a> · <a href={`https://wa.me/98${b.phone.slice(1)}`} target="_blank" rel="noopener noreferrer">واتساپ</a>
        {b.note && <><br /><small className="ad-note">{b.note}</small></>}
      </td>
      <td data-l="خدمت">{b.service}</td>
      <td data-l="زمان">{fdate(b.date + 'T12:00:00Z', { weekday: 'long', day: 'numeric', month: 'long' })}<br />{fa(b.time)}</td>
      <td data-l="کد / منبع"><b dir="ltr">{b.code}</b><br /><small className="ad-note" dir="ltr">{src(b)}</small></td>
      <td data-l="وضعیت"><BookingActions id={b.id} status={b.status} date={b.date} time={b.time} times={times} today={today} /></td>
      <td data-l="مراجعه و مبلغ">
        {b.status === 'cancelled' ? '—' : <BookingVisit id={b.id} attended={b.status === 'done'} amount={b.status === 'done' ? b.amount : null} />}
      </td>
    </tr>
  );
}

export default async function BookingsPage({ searchParams }) {
  const sp = await searchParams;
  await requireAuth();
  const db = getDb();
  const times = bookingTimes(getClinicHours());
  const status = ['pending', 'confirmed', 'done', 'cancelled'].includes(sp?.status) ? sp.status : '';
  const when = ['upcoming', 'past'].includes(sp?.when) ? sp.when : '';
  const q = String(sp?.q || '').trim().slice(0, 40);
  const code = String(sp?.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date());

  const found = code
    ? db.prepare(`SELECT ${COLS} FROM bookings b JOIN services s ON s.id = b.service_id WHERE b.code = ?`).get(code)
    : null;

  const where = ['1=1'], args = [];
  if (status) { where.push('b.status = ?'); args.push(status); }
  if (when === 'upcoming') { where.push('b.date >= ?'); args.push(today); }
  if (when === 'past') { where.push('b.date < ?'); args.push(today); }
  if (q) { where.push("(b.name LIKE ? ESCAPE '\\' OR b.phone LIKE ? ESCAPE '\\' OR b.code LIKE ? ESCAPE '\\')"); args.push(`%${esc(q)}%`, `%${esc(q)}%`, `%${esc(q)}%`); }

  const rows = db.prepare(
    `SELECT ${COLS}
     FROM bookings b JOIN services s ON s.id = b.service_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${when === 'past' ? 'b.date DESC, b.time DESC' : 'b.date ASC, b.time ASC'} LIMIT 300`
  ).all(...args);

  return (
    <>
      <div className="ad-head"><h1>نوبت‌ها <small>({fa(rows.length)})</small></h1></div>

      <section className="ad-box ad-lookup" style={{ marginBottom: 16 }}>
        <b>ثبت مراجعه با کد پیگیری</b>
        <form method="get" className="ad-filter" style={{ marginTop: 10, marginBottom: 0 }}>
          <input name="code" defaultValue={code} dir="ltr" placeholder="کدی که بیمار می‌گوید، مثلاً B7K2M9" aria-label="کد پیگیری" autoComplete="off" />
          <button className="btn">پیدا کن</button>
        </form>
        {code && !found && <p className="err" role="alert" style={{ marginTop: 10 }}>نوبتی با کد «{code}» پیدا نشد. کد را دوباره بررسی کنید.</p>}
        {found && (
          <div className="ad-table-wrap" style={{ marginTop: 12 }}>
            <table className="ad-table"><tbody><Row b={found} times={times} today={today} /></tbody></table>
          </div>
        )}
      </section>

      <form className="ad-filter" method="get">
        <input name="q" defaultValue={q} placeholder="نام، موبایل یا کد پیگیری…" aria-label="جستجو" />
        <select name="status" defaultValue={status} aria-label="وضعیت">
          <option value="">همه‌ی وضعیت‌ها</option>
          <option value="pending">در انتظار تایید</option>
          <option value="confirmed">تایید شده</option>
          <option value="done">انجام شد</option>
          <option value="cancelled">لغو شده</option>
        </select>
        <select name="when" defaultValue={when} aria-label="زمان">
          <option value="">همه‌ی زمان‌ها</option>
          <option value="upcoming">امروز و آینده</option>
          <option value="past">گذشته</option>
        </select>
        <button className="btn o">اعمال</button>
      </form>

      {rows.length === 0 ? <p className="sub">نوبتی پیدا نشد.</p> : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead><tr><th>بیمار</th><th>خدمت</th><th>زمان</th><th>کد / منبع</th><th>وضعیت</th><th>مراجعه و مبلغ (تومان)</th></tr></thead>
            <tbody>{rows.map((b) => <Row key={b.id} b={b} times={times} today={today} />)}</tbody>
          </table>
        </div>
      )}
      <p className="ad-hint">
        وقتی بیمار آمد و کد را گفت، آن را در کادر بالا پیدا کنید و «مراجعه کرد» را بزنید (مبلغ اختیاری است). همین ثبت‌ها مبنای گزارش «آمار و رهگیری» است.
        «لغو و آزادسازی» زمان را برای رزرو دوباره باز می‌کند. با «تغییر زمان»، کد پیگیری و مشخصات مراجعه‌کننده حفظ می‌شود.
        «مستقیم» یعنی بیمار بدون ارجاع‌دهنده (آدرس مستقیم یا ذخیره‌شده) آمده؛ «—» یعنی نوبت قدیمی که پیش از رهگیری ثبت شده است.
      </p>
    </>
  );
}
