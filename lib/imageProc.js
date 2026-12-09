// پردازش تصویر با sharp. اگر sharp نصب نباشد null برمی‌گردد و بقیه‌ی کد با فایل اصلی ادامه می‌دهد.
let cached;
export async function loadSharp() {
  if (cached !== undefined) return cached;
  try { cached = (await import('sharp')).default; } catch { cached = null; }
  return cached;
}

// تبدیل به WebP با عرض حداکثر `width` (بدون بزرگ‌کردن)، چرخش بر اساس EXIF و حذف متادیتا (از جمله GPS)
export async function toWebp(buf, { width, quality = 82 }) {
  const sharp = await loadSharp();
  if (!sharp) return null;
  try {
    return await sharp(buf, { failOn: 'none', limitInputPixels: 80e6 }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
  } catch { return null; }
}
