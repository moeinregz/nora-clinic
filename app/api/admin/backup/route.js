import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDb } from '@/lib/db';
import { guard } from '@/lib/guard';

export const dynamic = 'force-dynamic';

// دانلود یک نسخه‌ی سازگار از دیتابیس (VACUUM INTO). عکس‌ها و ویدیوها در data/uploads هستند و جدا پشتیبان‌گیری می‌شوند.
export async function GET(req) {
  const g = await guard(req); if (g) return g;
  const tmp = path.join(os.tmpdir(), `nora-${crypto.randomBytes(8).toString('hex')}.db`);
  try {
    getDb().exec(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`);
    const buf = fs.readFileSync(tmp);
    const day = new Date().toISOString().slice(0, 10);
    return new Response(buf, { headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="nora-backup-${day}.db"`,
      'Cache-Control': 'no-store',
    } });
  } catch {
    return new Response('خطا در ساخت نسخه‌ی پشتیبان', { status: 500 });
  } finally { try { fs.unlinkSync(tmp); } catch {} }
}
