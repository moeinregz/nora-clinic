import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildReel, nextSort, MAX_REELS } from '@/lib/content';
import { nowIso } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  const db = getDb();
  if (db.prepare('SELECT COUNT(*) AS n FROM reels').get().n >= MAX_REELS) return fail(`حداکثر ${MAX_REELS} ریلز می‌توانید داشته باشید`);
  let body = {}; try { body = await req.json(); } catch {}
  const { data, error } = buildReel({ title: 'ریلز جدید', ...body });
  if (error) return fail(error);
  const r = db.prepare('INSERT INTO reels (title, video, poster, link, sort, active, created_at) VALUES (@title, @video, @poster, @link, @sort, @active, @now)')
    .run({ ...data, sort: nextSort('reels'), now: nowIso() });
  refreshSite();
  return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
}
