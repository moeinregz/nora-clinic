// توابع قالب‌بندی مشترک (بدون وابستگی به Node)
export const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

export const toDate = (s) => {
  if (!s) return null;
  const d = new Date(/T|Z/.test(s) ? s : String(s).replace(' ', 'T') + 'Z');
  return Number.isNaN(d.getTime()) ? null : d;
};

export function fdate(s, opt = { year: 'numeric', month: 'long', day: 'numeric' }) {
  const d = toDate(s);
  return d ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', ...opt }).format(d) : '';
}

export const textOf = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

export const readingMinutes = (html) =>
  Math.max(1, Math.round(textOf(html).split(/\s+/).filter(Boolean).length / 180));
