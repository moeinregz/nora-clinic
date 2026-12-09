import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard } from '@/lib/guard';

export const dynamic = 'force-dynamic';

// تعداد نوبت‌های در انتظار تایید (برای نشانگر کنار منوی پنل)
export async function GET(req) {
  const g = await guard(req); if (g) return g;
  const pending = getDb().prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending'").get().n;
  return NextResponse.json({ pending });
}
