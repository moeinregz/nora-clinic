import { getDb } from './db';
import { IMG_RE, VID_RE, EXT_URL } from './uploads';

const s = (v, n) => String(v ?? '').trim().slice(0, n);
const flag = (v) => (v === false || v === 0 || v === '0' ? 0 : 1);
const TABLES = new Set(['reels', 'works']);

export const MAX_REELS = 6;

// ---------- خواندن (برای صفحه‌ی اصلی و پنل) ----------
export function listReels({ all = false } = {}) {
  return getDb().prepare(`SELECT * FROM reels ${all ? '' : 'WHERE active = 1'} ORDER BY sort, id`).all();
}
export function listWorks({ all = false } = {}) {
  return getDb().prepare(`SELECT * FROM works ${all ? '' : 'WHERE active = 1'} ORDER BY sort, id`).all();
}
export function workCategories() {
  return getDb().prepare("SELECT DISTINCT category FROM works WHERE active = 1 AND category != '' ORDER BY category").all().map((r) => r.category);
}
export function allWorkCategories() {
  return getDb().prepare("SELECT DISTINCT category FROM works WHERE category != '' ORDER BY category").all().map((r) => r.category);
}

// ---------- اعتبارسنجی ----------
export function buildReel(b) {
  const video = s(b.video, 200), poster = s(b.poster, 300), link = s(b.link, 300);
  if (video && !VID_RE.test(video)) return { error: 'آدرس ویدیو معتبر نیست' };
  if (poster && !IMG_RE.test(poster) && !EXT_URL.test(poster)) return { error: 'آدرس کاور معتبر نیست' };
  if (link && !/^https:\/\/(www\.)?instagram\.com\/\S*$/i.test(link)) return { error: 'لینک باید مربوط به اینستاگرام باشد (https://www.instagram.com/…)' };
  return { data: { title: s(b.title, 80), video, poster, link, active: flag(b.active) } };
}

export function buildWork(b) {
  const title = s(b.title, 80);
  if (title.length < 2) return { error: 'عنوان نمونه‌کار را وارد کنید' };
  const image = s(b.image, 300), image_before = s(b.image_before, 300);
  for (const u of [image, image_before]) {
    if (u && !IMG_RE.test(u) && !EXT_URL.test(u)) return { error: 'آدرس تصویر معتبر نیست' };
  }
  return { data: { title, category: s(b.category, 40), description: s(b.description, 300), image, image_before, active: flag(b.active) } };
}

// ---------- ترتیب ----------
export function nextSort(table) {
  if (!TABLES.has(table)) throw new Error('bad table');
  return getDb().prepare(`SELECT COALESCE(MAX(sort), 0) + 1 AS n FROM ${table}`).get().n;
}

// جابه‌جایی یک ردیف به بالا/پایین؛ ترتیب همه‌ی ردیف‌ها دوباره عددگذاری می‌شود
export function moveRow(table, id, dir) {
  if (!TABLES.has(table)) throw new Error('bad table');
  const db = getDb();
  const ids = db.prepare(`SELECT id FROM ${table} ORDER BY sort, id`).all().map((r) => r.id);
  const i = ids.indexOf(Number(id));
  if (i < 0) return false;
  const j = dir === 'up' ? i - 1 : i + 1;
  if (j >= 0 && j < ids.length) [ids[i], ids[j]] = [ids[j], ids[i]];
  const up = db.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
  db.transaction(() => ids.forEach((x, k) => up.run(k + 1, x)))();
  return true;
}
