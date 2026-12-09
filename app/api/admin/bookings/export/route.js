import { getDb } from '@/lib/db';
import { guard } from '@/lib/guard';

export const dynamic = 'force-dynamic';

const STATUS = { pending: 'در انتظار', confirmed: 'تایید شده', done: 'مراجعه کرد', cancelled: 'لغو شده' };

// جلوگیری از اجرای فرمول در Excel (متن‌هایی که با = + - @ شروع می‌شوند)
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};

// GET /api/admin/bookings/export?days=30  → فایل CSV نوبت‌ها با منبع و مبلغ (برای گزارش ماهانه)
export async function GET(req) {
  const g = await guard(req); if (g) return g;
  const days = Math.min(400, Math.max(1, Number(new URL(req.url).searchParams.get('days')) || 30));
  const rows = getDb().prepare(
    `SELECT b.code, datetime(b.created_at, '+210 minutes') AS created, b.name, b.phone, s.title AS service,
            b.date, b.time, b.status, b.source, b.medium, b.campaign, b.amount
     FROM bookings b JOIN services s ON s.id = b.service_id
     WHERE b.created_at >= datetime('now', ?) ORDER BY b.created_at DESC`
  ).all(`-${days} days`);

  const head = ['کد پیگیری', 'زمان ثبت (تهران)', 'نام', 'موبایل', 'خدمت', 'تاریخ نوبت', 'ساعت', 'وضعیت', 'منبع', 'مدیوم', 'کمپین', 'مبلغ (تومان)'];
  const lines = [head.map(cell).join(',')];
  for (const r of rows) {
    lines.push([r.code, r.created, r.name, r.phone, r.service, r.date, r.time, STATUS[r.status] || r.status,
      r.source || 'نامشخص', r.medium, r.campaign, r.status === 'done' ? (r.amount ?? '') : ''].map(cell).join(','));
  }
  return new Response('\uFEFF' + lines.join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="bookings-${days}d.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
