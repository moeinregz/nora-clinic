import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { dataDir } from '@/lib/db';
import { parseRange } from '@/lib/range';
import { toWebp } from '@/lib/imageProc';

export const dynamic = 'force-dynamic';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm' };
const NAME = /^([a-f0-9]{24})(?:-(480|960)(?:-v2)?)?\.(jpg|png|webp|gif|mp4|webm)$/;
const exists = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
const nf = () => new Response('Not found', { status: 404 });

// نمایش فایل‌های آپلودشده (data/uploads).
// - ویدیوها با Range پخش می‌شوند (جلو/عقب‌کردن و Safari).
// - نسخه‌های کوچک‌شدهٔ WebP هنگام اولین درخواست ساخته می‌شوند؛
//   اگر sharp در دسترس نباشد، همان تصویر اصلی برگردانده می‌شود (لینک هیچ‌وقت نمی‌شکند).
export async function GET(req, ctx) {
  const params = await ctx.params;
  const m = NAME.exec(params.name);
  if (!m) return nf();
  const [, hex, w, ext] = m;
  const dir = path.join(dataDir(), 'uploads');
  let file = path.join(dir, params.name);
  let type = TYPES[ext];
  let cacheControl = 'public, max-age=31536000, immutable';

  if (w) {
    if (ext !== 'webp') return nf();
    if (!exists(file)) {
      const src = ['webp', 'jpg', 'png'].map((e) => path.join(dir, `${hex}.${e}`)).find(exists);
      if (!src) return nf();
      const out = await toWebp(fs.readFileSync(src), { width: Number(w) });
      if (out) {
        const tmp = `${file}.${process.pid}.tmp`;
        fs.writeFileSync(tmp, out); fs.renameSync(tmp, file);   // نوشتن اتمی؛ درخواست هم‌زمان مشکلی نمی‌سازد
      } else {
        file = src;
        type = TYPES[path.extname(src).slice(1)];
        cacheControl = 'public, max-age=60';
      }
    }
  } else if (!exists(file)) return nf();

  const size = fs.statSync(file).size;
  const base = {
    'Content-Type': type,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };
  const range = parseRange(req.headers.get('range'), size);
  if (range === 'bad') return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}` } });
  if (range) {
    const { start, end } = range;
    return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), {
      status: 206, headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(Readable.toWeb(fs.createReadStream(file)), { headers: { ...base, 'Content-Length': String(size) } });
}
