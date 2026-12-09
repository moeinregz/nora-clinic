// قالب‌بندی ساعت کاری (بدون وابستگی به Node)
export const DAYS_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']; // به ترتیب Date.getDay()
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // هفته‌ی ایرانی: از شنبه
const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

// روزهای پشت‌سرهم یک بازه می‌شوند: «شنبه تا چهارشنبه»
export function hoursLines(h) {
  if (!h || !h.open || !h.close || !h.days?.length) return [];
  const set = new Set(h.days), runs = []; let cur = null;
  for (const d of WEEK_ORDER) {
    if (set.has(d)) { if (cur) cur.push(d); else { cur = [d]; runs.push(cur); } } else cur = null;
  }
  const t = `${fa(h.open)} تا ${fa(h.close)}`;
  return runs.map((r) => (r.length === 1 ? DAYS_FA[r[0]] : r.length === 2 ? `${DAYS_FA[r[0]]} و ${DAYS_FA[r[1]]}` : `${DAYS_FA[r[0]]} تا ${DAYS_FA[r[r.length - 1]]}`) + ' · ' + t);
}
