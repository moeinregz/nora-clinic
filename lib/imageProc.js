let cached;
export async function loadSharp() {
  if (cached !== undefined) return cached;
  try { cached = (await import('sharp')).default; } catch { cached = null; }
  return cached;
}

const WEBP_MAX_BYTES = 80_000;

// تصاویر کوچک با کیفیت بالا حفظ می‌شوند. برای تصاویر بزرگ، ابتدا کیفیت
// و سپس ابعاد کاهش می‌یابد تا فایل از سقف حجم عبور نکند.
export async function toWebp(buf, { width }) {
  const sharp = await loadSharp();
  if (!sharp) return null;
  try {
    const source = sharp(buf, { failOn: 'none', limitInputPixels: 80e6 }).rotate();
    for (let edge = width; edge >= 32; edge = Math.floor(edge * 0.72)) {
      for (const quality of [86, 74, 62, 50]) {
        const out = await source.clone()
          .resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true })
          .webp({ quality }).toBuffer();
        if (out.length <= WEBP_MAX_BYTES) return out;
      }
    }
  } catch {
    return null;
  }
  return null;
}
