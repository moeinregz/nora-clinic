// تجزیه‌ی هدر Range برای پخش ویدیو (جلو/عقب‌کردن). خروجی: null | 'bad' | {start,end}
export function parseRange(header, size) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim());
  if (!m || (m[1] === '' && m[2] === '')) return 'bad';
  let start, end;
  if (m[1] === '') {                         // bytes=-500  → ۵۰۰ بایت آخر
    const n = parseInt(m[2], 10);
    if (!n) return 'bad';
    start = Math.max(0, size - n); end = size - 1;
  } else {
    start = parseInt(m[1], 10);
    end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
  }
  if (start > end || start >= size) return 'bad';
  return { start, end };
}
