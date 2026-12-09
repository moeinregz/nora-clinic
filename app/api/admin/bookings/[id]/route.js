import { NextResponse } from 'next/server';
import { bookingClock, bookingDateError, bookingTimes } from '@/lib/bookingSchedule';
import { getClinicHours } from '@/lib/clinic';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';

export const dynamic = 'force-dynamic';

const STATUSES = ['pending', 'confirmed', 'done', 'cancelled'];

// تغییر وضعیت و/یا ثبت مراجعه و مبلغ. { status } یا { attended: true, amount }
// «مراجعه کرد» = وضعیت «انجام شد»؛ مبلغ به تومان است و اختیاری.
export async function PATCH(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }

  if (!body || typeof body !== 'object') return fail('درخواست نامعتبر');

  const sets = [], args = [];
  if (body.attended === true) {
    sets.push("status = 'done'");
  } else if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) return fail('وضعیت نامعتبر است');
    sets.push('status = ?'); args.push(body.status);
  }
  if (body.date !== undefined || body.time !== undefined) {
    const { date, time } = body;
    if (typeof date !== 'string' || typeof time !== 'string') return fail('روز و ساعت جدید را انتخاب کنید');
    const hours = getClinicHours();
    const now = bookingClock();
    const error = bookingDateError(date, hours, now.date);
    if (error) return fail(error);
    if (!bookingTimes(hours).includes(time) || (date === now.date && time <= now.time)) {
      return fail('ساعت انتخاب‌شده قابل رزرو نیست');
    }
    sets.push('date = ?', 'time = ?');
    args.push(date, time);
  }
  if ('amount' in body) {
    const amount = body.amount === null || body.amount === '' ? null : Number(body.amount);
    if (amount !== null && (!Number.isInteger(amount) || amount < 0 || amount > 1e11)) return fail('مبلغ نامعتبر است');
    sets.push('amount = ?'); args.push(amount);
  }
  if (!sets.length) return fail('چیزی برای تغییر نیست');

  try {
    const r = getDb().prepare(`UPDATE bookings SET ${sets.join(', ')} WHERE id = ?`).run(...args, Number(params.id));
    if (!r.changes) return fail('نوبت پیدا نشد', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') return fail('این ساعت در همین روز برای نوبت دیگری رزرو شده است', 409);
    return fail('خطای سرور', 500);
  }
}

export async function DELETE(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  getDb().prepare('DELETE FROM bookings WHERE id = ?').run(Number(params.id));
  return NextResponse.json({ ok: true });
}
