import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { saveBA } from '@/lib/beforeAfter';
import { refreshSite } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function PUT(req) {
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return fail('درخواست نامعتبر'); }
  const err = saveBA(b);
  if (err) return fail(err);
  refreshSite();
  return NextResponse.json({ ok: true });
}
