import { getDb } from './db';

export function getSetting(key, def = '') {
  const r = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return r ? r.value : def;
}

export function setSetting(key, value) {
  getDb()
    .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(key, String(value));
}

export function blogMeta() {
  return {
    title: getSetting('blog_title', 'وبلاگ کلینیک نورا'),
    description: getSetting('blog_description', 'مقاله‌هایی درباره‌ی سلامت دهان و دندان، زیبایی لبخند و نکات مراقبتی'),
  };
}

export function siteUrl() {
  const u = getSetting('site_url') || process.env.SITE_URL || 'http://localhost:3000';
  return u.replace(/\/+$/, '');
}
