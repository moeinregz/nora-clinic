import { getSetting, setSetting } from './settings';
import { IMG_RE, EXT_URL } from './uploads';

// مقایسه‌ی قبل/بعد صفحه‌ی اصلی و صفحه‌ی طراحی لبخند (از پنل: /admin/before-after)
export function getBA() {
  return {
    before: getSetting('ba_before'),
    after: getSetting('ba_after'),
    caption: getSetting('ba_caption'),
  };
}

export function saveBA(b) {
  const before = String(b.before ?? '').trim().slice(0, 300);
  const after = String(b.after ?? '').trim().slice(0, 300);
  for (const u of [before, after]) if (u && !IMG_RE.test(u) && !EXT_URL.test(u)) return 'آدرس تصویر معتبر نیست';
  if (!!before !== !!after) return 'هر دو تصویر «قبل» و «بعد» را بگذارید (یا هر دو را خالی کنید)';
  setSetting('ba_before', before);
  setSetting('ba_after', after);
  setSetting('ba_caption', String(b.caption ?? '').trim().slice(0, 160));
  return null;
}
