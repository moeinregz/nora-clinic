import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildPost } from '@/lib/postInput';
import { nowIso } from '@/lib/blog';

export const dynamic = 'force-dynamic';

// جستجوی مقاله‌ها برای لینک‌سازی داخلی در ویرایشگر
export async function GET(req) {
  const g = await guard(req); if (g) return g;
  const q = String(new URL(req.url).searchParams.get('q') || '').trim().slice(0, 60);
  const like = '%' + q.replace(/[\\%_]/g, (c) => '\\' + c) + '%';
  const rows = getDb().prepare(
    "SELECT id, title, slug, status FROM posts WHERE title LIKE ? ESCAPE '\\' ORDER BY updated_at DESC LIMIT 8"
  ).all(like);
  return NextResponse.json({ items: rows });
}

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  let body; try { body = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const { data, error } = buildPost(body);
  if (error) return fail(error);
  const now = nowIso();
  const r = getDb().prepare(
    `INSERT INTO posts (slug, title, excerpt, content, cover, category, tags, status, seo_title, seo_desc, published_at, created_at, updated_at)
     VALUES (@slug, @title, @excerpt, @content, @cover, @category, @tags, @status, @seo_title, @seo_desc, @published_at, @now, @now)`
  ).run({ ...data, now });
  refreshSite();
  return NextResponse.json({ id: Number(r.lastInsertRowid), slug: data.slug, status: data.status }, { status: 201 });
}
