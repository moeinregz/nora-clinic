import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const title = String(b.title || '').trim().slice(0, 60);
  const dur = Number(b.duration_min);
  if (title.length < 2) return fail('نام خدمت را وارد کنید');
  if (!Number.isInteger(dur) || dur < 5 || dur > 480) return fail('مدت زمان باید بین ۵ تا ۴۸۰ دقیقه باشد');
  const r = getDb().prepare('INSERT INTO services (emoji, title, duration_min) VALUES (?, ?, ?)').run('🦷', title, dur);
  refreshSite();
  return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
}
