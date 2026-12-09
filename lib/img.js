// تصاویر آپلودشده در اندازه‌های مناسب و با حجم محدود سرو می‌شوند.
export function imgProps(url, sizes = '100vw') {
  const match = /^(\/uploads\/[a-f0-9]{24})\.(jpg|png|webp)$/.exec(url || '');
  if (!match) return { src: url };
  const [, stem] = match;
  const src = `${stem}-960-v2.webp`;
  return { src, srcSet: `${stem}-480-v2.webp 480w, ${src} 960w`, sizes };
}
