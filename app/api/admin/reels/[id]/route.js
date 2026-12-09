import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildReel, moveRow } from '@/lib/content';
import { deleteUpload } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

const find = (id) => getDb().prepare('SELECT * FROM reels WHERE id = ?').get(Number(id));

export async function PUT(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  const cur = find(params.id); if (!cur) return fail('ریلز پیدا نشد', 404);
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const { data, error } = buildReel(body);
  if (error) return fail(error);
  getDb().prepare('UPDATE reels SET title=@title, video=@video, poster=@poster, link=@link, active=@active WHERE id=@id').run({ ...data, id: cur.id });
  if (cur.video && cur.video !== data.video) deleteUpload(cur.video); // ویدیوی قبلی دیگر لازم نیست
  refreshSite();
  return NextResponse.json({ ok: true });
}

// جابه‌جایی ترتیب: { dir: 'up' | 'down' }
export async function PATCH(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  let body = {}; try { body = await req.json(); } catch {}
  if (!['up', 'down'].includes(body.dir)) return fail('درخواست نامعتبر');
  if (!moveRow('reels', params.id, body.dir)) return fail('ریلز پیدا نشد', 404);
  refreshSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  const cur = find(params.id);
  if (cur) { getDb().prepare('DELETE FROM reels WHERE id = ?').run(cur.id); deleteUpload(cur.video); }
  refreshSite();
  return NextResponse.json({ ok: true });
}
