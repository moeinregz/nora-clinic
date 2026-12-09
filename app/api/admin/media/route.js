import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { guard } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const g = await guard(req); if (g) return g;
  const kind = new URL(req.url).searchParams.get('type') === 'video' ? 'video/%' : 'image/%';
  const rows = getDb().prepare('SELECT id, filename, original, size, created_at FROM media WHERE mime LIKE ? ORDER BY id DESC LIMIT 300').all(kind);
  return NextResponse.json({ items: rows.map((r) => ({ ...r, url: '/uploads/' + r.filename })) });
}
