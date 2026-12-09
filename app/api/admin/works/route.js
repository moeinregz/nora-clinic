import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { refreshSite } from '@/lib/revalidate';
import { buildWork, nextSort } from '@/lib/content';
import { nowIso } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  let body = {}; try { body = await req.json(); } catch {}
  const { data, error } = buildWork({ title: 'نمونه‌کار جدید', ...body });
  if (error) return fail(error);
  const r = getDb().prepare(
    'INSERT INTO works (title, category, description, image, image_before, sort, active, created_at) VALUES (@title, @category, @description, @image, @image_before, @sort, @active, @now)'
  ).run({ ...data, sort: nextSort('works'), now: nowIso() });
  refreshSite();
  return NextResponse.json({ id: Number(r.lastInsertRowid) }, { status: 201 });
}
