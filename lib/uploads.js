import fs from 'node:fs';
import path from 'node:path';
import { dataDir, getDb } from './db';

export const IMG_RE = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/;
export const VID_RE = /^\/uploads\/[a-f0-9]{24}\.(mp4|webm)$/;
export const EXT_URL = /^https?:\/\/\S+$/i;

// حذف فایل اصلی و نسخه‌های ساخته‌شدهٔ آن
export function removeFiles(filename) {
  const hex = filename.slice(0, 24);
  const dir = path.join(dataDir(), 'uploads');
  for (const f of [filename, `${hex}-480.webp`, `${hex}-960.webp`, `${hex}-480-v2.webp`, `${hex}-960-v2.webp`]) {
    try { fs.unlinkSync(path.join(dir, f)); } catch {}
  }
}

// حذف فایل آپلودشده و ردیف آن در کتابخانه
export function deleteUpload(url) {
  const m = /^\/uploads\/([a-f0-9]{24}\.(?:jpg|png|webp|gif|mp4|webm))$/.exec(String(url || ''));
  if (!m) return;
  removeFiles(m[1]);
  getDb().prepare('DELETE FROM media WHERE filename = ?').run(m[1]);
}
