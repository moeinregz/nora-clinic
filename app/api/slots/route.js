import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { bookingClock, bookingDateError, bookingTimes } from '@/lib/bookingSchedule';
import { getClinicHours } from '@/lib/clinic';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const date = new URL(req.url).searchParams.get('date') || '';
  const hours = getClinicHours();
  const now = bookingClock();
  const error = bookingDateError(date, hours, now.date);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const times = bookingTimes(hours);
  const rows = getDb()
    .prepare("SELECT time FROM bookings WHERE date = ? AND status != 'cancelled'")
    .all(date);
  const taken = new Set(rows.map((r) => r.time));
  return NextResponse.json({
    times,
    taken: [...taken],
    available: times.filter((t) => !taken.has(t) && (date !== now.date || t > now.time)),
  });
}
