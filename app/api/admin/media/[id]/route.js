import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { removeFiles } from '@/lib/uploads';
import { guard, fail } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function DELETE(req, ctx) {
  const params = await ctx.params;
  const g = await guard(req); if (g) return g;
  const db = getDb();
  const m = db.prepare('SELECT id, filename FROM media WHERE id = ?').get(Number(params.id));
  if (!m) return fail('تصویر پیدا نشد', 404);
  removeFiles(m.filename);
  db.prepare('DELETE FROM media WHERE id = ?').run(m.id);
  return NextResponse.json({ ok: true });
}
