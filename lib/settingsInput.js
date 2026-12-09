import { IMG_RE, EXT_URL } from './uploads';

const t = (v, n) => String(v ?? '').trim().slice(0, n);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// اعتبارسنجی تنظیمات پنل؛ خروجی: { data } (کلید → مقدار رشته‌ای) یا { error }
export function buildSettings(b) {
  const site = t(b.site_url, 200);
  if (site && !/^https?:\/\/[^\s/]+\S*$/i.test(site)) return { error: 'آدرس سایت باید با http:// یا https:// شروع شود' };
  const ig = t(b.instagram_url, 200);
  if (ig && !/^https:\/\/(www\.)?instagram\.com\/\S*$/i.test(ig)) return { error: 'لینک اینستاگرام باید با https://www.instagram.com/ شروع شود' };

  const open = t(b.clinic_open, 5), close = t(b.clinic_close, 5);
  const days = Array.isArray(b.clinic_days) ? [...new Set(b.clinic_days.map(Number))].filter((n) => Number.isInteger(n) && n >= 0 && n <= 6) : [];
  if ((open && !TIME.test(open)) || (close && !TIME.test(close))) return { error: 'ساعت کاری را به‌صورت ۰۹:۰۰ وارد کنید' };
  if (open && close) {
    const minutes = (clock) => {
      const [h, m] = clock.split(':').map(Number);
      return h * 60 + m;
    };
    if (minutes(close) - minutes(open) < 30) return { error: 'ساعت پایان باید حداقل ۳۰ دقیقه بعد از ساعت شروع باشد' };
  }
  if ((open || close || days.length) && !(open && close && days.length)) return { error: 'برای ثبت ساعت کاری، ساعت شروع، ساعت پایان و حداقل یک روز را کامل کنید' };

  let lat = t(b.clinic_lat, 20), lng = t(b.clinic_lng, 20);
  if (lat || lng) {
    const la = Number(lat), lo = Number(lng);
    if (!lat || !lng || !Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) return { error: 'مختصات نامعتبر است (مثال: عرض 35.8040 و طول 51.4290)' };
    lat = String(la); lng = String(lo);
  }
  const photo = t(b.doctor_photo, 300);
  if (photo && !IMG_RE.test(photo) && !EXT_URL.test(photo)) return { error: 'آدرس عکس پزشک معتبر نیست' };

  return {
    data: {
      blog_title: t(b.blog_title, 80), blog_description: t(b.blog_description, 200),
      site_url: site.replace(/\/+$/, ''), instagram_url: ig,
      clinic_open: open, clinic_close: close, clinic_days: days.join(','), clinic_lat: lat, clinic_lng: lng,
      clinic_about: t(b.clinic_about, 1500),
      doctor_name: t(b.doctor_name, 80), doctor_title: t(b.doctor_title, 100), doctor_license: t(b.doctor_license, 40),
      doctor_bio: t(b.doctor_bio, 1500), doctor_photo: photo,
    },
  };
}
