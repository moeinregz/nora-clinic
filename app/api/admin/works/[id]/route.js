import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildWork, moveRow } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function PUT(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const { data, error } = buildWork(body);
  if (error) return fail(error);
  const r = getDb().prepare(
    'UPDATE works SET title=@title, category=@category, description=@description, image=@image, image_before=@image_before, active=@active WHERE id=@id'
  ).run({ ...data, id: Number(params.id) });
  if (!r.changes) return fail('نمونه‌کار پیدا نشد', 404);
  refreshSite();
  return NextResponse.json({ ok: true });
}

export async function PATCH(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  let body = {}; try { body = await req.json(); } catch {}
  if (!['up', 'down'].includes(body.dir)) return fail('درخواست نامعتبر');
  if (!moveRow('works', params.id, body.dir)) return fail('نمونه‌کار پیدا نشد', 404);
  refreshSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  getDb().prepare('DELETE FROM works WHERE id = ?').run(Number(params.id));
  refreshSite();
  return NextResponse.json({ ok: true });
}
