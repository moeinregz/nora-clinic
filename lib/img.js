// srcset برای تصاویر آپلودشده. نسخه‌های ۴۸۰ و ۹۶۰ هنگام اولین درخواست ساخته می‌شوند
// (و اگر ساخته نشدند، تصویر اصلی برگردانده می‌شود)، پس هیچ‌وقت لینک شکسته نمی‌ماند.
export function imgProps(url, sizes = '100vw') {
  const m = /^(\/uploads\/[a-f0-9]{24})\.(jpg|png|webp)$/.exec(url || '');
  if (!m) return { src: url };
  return { src: url, srcSet: `${m[1]}-480.webp 480w, ${m[1]}-960.webp 960w, ${url} 1600w`, sizes };
}
