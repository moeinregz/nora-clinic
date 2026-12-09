import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { dataDir, getDb } from '@/lib/db';
import { guard, fail } from '@/lib/guard';
import { nowIso } from '@/lib/blog';
import { toWebp } from '@/lib/imageProc';

export const dynamic = 'force-dynamic';

const MAX_IMG = 6 * 1024 * 1024;
const MAX_VID_MB = Number(process.env.MAX_VIDEO_MB) || 80;
const MAX_VID = MAX_VID_MB * 1024 * 1024;

// نوع واقعی فایل از روی بایت‌های ابتدایی تشخیص داده می‌شود (نه نام یا نوعی که مرورگر می‌گوید)
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['image/jpeg', 'jpg'];
  if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') return ['image/png', 'png'];
  if (b.toString('ascii', 0, 4) === 'GIF8') return ['image/gif', 'gif'];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return ['image/webp', 'webp'];
  if (b.toString('ascii', 4, 8) === 'ftyp') return ['video/mp4', 'mp4'];                       // mp4 / mov
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return ['video/webm', 'webm'];
  return null;
}

export async function POST(req) {
  const g = await guard(req); if (g) return g;
  let form; try { form = await req.formData(); } catch { return fail('درخواست نامعتبر'); }
  const file = form.get('file');
  if (!file || typeof file === 'string') return fail('فایلی ارسال نشد');
  if (file.size > MAX_VID) return fail(`حجم فایل نباید بیشتر از ${MAX_VID_MB.toLocaleString('fa-IR')} مگابایت باشد`);

  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind) return fail('فقط تصاویر (JPG، PNG، WebP، GIF) یا ویدیو (MP4، WebM) مجاز است');
  if (kind[0].startsWith('image/') && buf.length > MAX_IMG) return fail('حجم تصویر نباید بیشتر از ۶ مگابایت باشد');

  // تصاویر (به‌جز GIF متحرک) به WebP با حداکثر عرض ۱۶۰۰ تبدیل می‌شوند؛ ویدیوها همان‌طور که هستند ذخیره می‌شوند
  let out = buf, mime = kind[0], ext = kind[1];
  if (mime.startsWith('image/') && mime !== 'image/gif') {
    const w = await toWebp(buf, { width: 1600 });
    if (w) { out = w; mime = 'image/webp'; ext = 'webp'; }
  }
  const filename = crypto.randomBytes(12).toString('hex') + '.' + ext;
  const dir = path.join(dataDir(), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), out);

  const r = getDb().prepare('INSERT INTO media (filename, original, mime, size, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(filename, String(file.name || '').slice(0, 120), mime, out.length, nowIso());
  return NextResponse.json({ id: Number(r.lastInsertRowid), url: '/uploads/' + filename }, { status: 201 });
}
