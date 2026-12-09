import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function PUT(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const title = String(b.title || '').trim().slice(0, 60);
  const dur = Number(b.duration_min);
  if (title.length < 2) return fail('نام خدمت را وارد کنید');
  if (!Number.isInteger(dur) || dur < 5 || dur > 480) return fail('مدت زمان باید بین ۵ تا ۴۸۰ دقیقه باشد');
  const r = getDb().prepare('UPDATE services SET title = ?, duration_min = ?, active = ? WHERE id = ?')
    .run(title, dur, b.active ? 1 : 0, Number(params.id));
  if (!r.changes) return fail('خدمت پیدا نشد', 404);
  refreshSite();
  return NextResponse.json({ ok: true });
}
