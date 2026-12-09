import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildPost } from '@/lib/postInput';
import { nowIso } from '@/lib/blog';

export const dynamic = 'force-dynamic';

const find = (id) => getDb().prepare('SELECT id, status, published_at FROM posts WHERE id = ?').get(Number(id));

// ویرایش کامل مقاله
export async function PUT(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  const cur = find(params.id); if (!cur) return fail('مقاله پیدا نشد', 404);
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const { data, error } = buildPost(body, cur.id);
  if (error) return fail(error);
  getDb().prepare(
    `UPDATE posts SET slug=@slug, title=@title, excerpt=@excerpt, content=@content, cover=@cover, category=@category,
       tags=@tags, status=@status, seo_title=@seo_title, seo_desc=@seo_desc, published_at=@published_at, updated_at=@now
     WHERE id=@id`
  ).run({ ...data, id: cur.id, now: nowIso() });
  refreshSite();
  return NextResponse.json({ id: cur.id, slug: data.slug, status: data.status });
}

// تغییر سریع وضعیت (انتشار / پیش‌نویس)
export async function PATCH(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  const cur = find(params.id); if (!cur) return fail('مقاله پیدا نشد', 404);
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const status = body.status === 'published' ? 'published' : 'draft';
  const at = status === 'published' ? cur.published_at || nowIso() : cur.published_at;
  getDb().prepare('UPDATE posts SET status = ?, published_at = ?, updated_at = ? WHERE id = ?').run(status, at, nowIso(), cur.id);
  refreshSite();
  return NextResponse.json({ ok: true, status });
}

export async function DELETE(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  getDb().prepare('DELETE FROM posts WHERE id = ?').run(Number(params.id));
  refreshSite();
  return NextResponse.json({ ok: true });
}
