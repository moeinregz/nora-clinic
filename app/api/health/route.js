import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { storageInfo } from '@/lib/storageInfo';

export const dynamic = 'force-dynamic';

// بررسی سلامت (بدون احراز هویت و بدون افشای مسیرها)
export async function GET() {
  try {
    getDb().prepare('SELECT 1').get();
    const s = storageInfo();
    return NextResponse.json({ ok: true, writable: s.writable, persistentStorage: s.persistent });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
