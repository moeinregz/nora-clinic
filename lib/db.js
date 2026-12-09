import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { BOOKABLE_SERVICES } from './config';

export function dataDir() {
  return process.env.DATABASE_DIR || path.join(process.cwd(), 'data');
}

// نسخه‌ی ساختار دیتابیس؛ با تغییر ساختار این عدد را زیاد کنید
const SCHEMA_VERSION = 2;

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// در بیلد چند worker همزمان دیتابیس را باز می‌کنند؛ اگر قفل بود کمی صبر می‌کنیم و دوباره تلاش می‌کنیم
function retryBusy(fn) {
  const t0 = Date.now();
  for (;;) {
    try { return fn(); } catch (e) {
      const busy = /^SQLITE_(BUSY|LOCKED)/.test(String(e.code));
      if (!busy || Date.now() - t0 > 90000) throw e;
      sleep(150 + Math.random() * 350);
    }
  }
}

// ساخت جدول‌ها، مهاجرت ستون‌ها و پرکردن اولیه؛ همه در یک تراکنش قفل‌دار و تکرارپذیر
function setup(db) {
  if (db.pragma('user_version', { simple: true }) >= SCHEMA_VERSION) return; // worker دیگری قبلاً انجام داده

  db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      emoji        TEXT    NOT NULL,
      title        TEXT    NOT NULL,
      duration_min INTEGER NOT NULL,
      active       INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      code       TEXT    NOT NULL UNIQUE,
      service_id INTEGER NOT NULL REFERENCES services(id),
      date       TEXT    NOT NULL,            -- YYYY-MM-DD (میلادی)
      time       TEXT    NOT NULL,            -- HH:MM
      name       TEXT    NOT NULL,
      phone      TEXT    NOT NULL,
      note       TEXT    NOT NULL DEFAULT '',
      status     TEXT    NOT NULL DEFAULT 'pending', -- pending | confirmed | cancelled
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- جلوگیری از رزرو دوباره‌ی یک ساعت (نوبت لغوشده آزاد حساب می‌شود)
    CREATE UNIQUE INDEX IF NOT EXISTS uq_slot
      ON bookings(date, time) WHERE status != 'cancelled';
    CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date);

    -- وبلاگ
    CREATE TABLE IF NOT EXISTS posts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      slug         TEXT    NOT NULL UNIQUE,
      title        TEXT    NOT NULL,
      excerpt      TEXT    NOT NULL DEFAULT '',
      content      TEXT    NOT NULL DEFAULT '',
      cover        TEXT    NOT NULL DEFAULT '',
      category     TEXT    NOT NULL DEFAULT '',
      tags         TEXT    NOT NULL DEFAULT '',
      status       TEXT    NOT NULL DEFAULT 'draft',   -- draft | published
      seo_title    TEXT    NOT NULL DEFAULT '',
      seo_desc     TEXT    NOT NULL DEFAULT '',
      views        INTEGER NOT NULL DEFAULT 0,
      published_at TEXT,                                -- ISO (UTC)
      created_at   TEXT    NOT NULL,
      updated_at   TEXT    NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_posts_pub ON posts(status, published_at);

    -- کتابخانه‌ی تصاویر
    CREATE TABLE IF NOT EXISTS media (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      filename   TEXT    NOT NULL UNIQUE,
      original   TEXT    NOT NULL DEFAULT '',
      mime       TEXT    NOT NULL,
      size       INTEGER NOT NULL,
      created_at TEXT    NOT NULL
    );

    -- ریلز اینستاگرام (فیلم‌های صفحه‌ی اصلی)
    CREATE TABLE IF NOT EXISTS reels (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT    NOT NULL DEFAULT '',
      video      TEXT    NOT NULL DEFAULT '',   -- /uploads/xxxx.mp4
      poster     TEXT    NOT NULL DEFAULT '',   -- کاور (تصویر)
      link       TEXT    NOT NULL DEFAULT '',   -- لینک ریلز در اینستاگرام
      sort       INTEGER NOT NULL DEFAULT 0,
      active     INTEGER NOT NULL DEFAULT 1,
      created_at TEXT    NOT NULL
    );

    -- نمونه‌کارها
    CREATE TABLE IF NOT EXISTS works (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT    NOT NULL,
      category     TEXT    NOT NULL DEFAULT '',
      description  TEXT    NOT NULL DEFAULT '',
      image        TEXT    NOT NULL DEFAULT '',  -- تصویر اصلی (یا «بعد»)
      image_before TEXT    NOT NULL DEFAULT '',  -- تصویر «قبل» (اختیاری)
      sort         INTEGER NOT NULL DEFAULT 0,
      active       INTEGER NOT NULL DEFAULT 1,
      created_at   TEXT    NOT NULL
    );

    -- رویدادهای رهگیری سایت (بازدید، کلیک تماس/واتساپ، شروع و ثبت رزرو) — بدون IP و اطلاعات شخصی
    CREATE TABLE IF NOT EXISTS events (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      type       TEXT    NOT NULL,
      path       TEXT    NOT NULL DEFAULT '',
      vid        TEXT    NOT NULL DEFAULT '',   -- شناسه‌ی ناشناس بازدیدکننده (تصادفی، فقط در مرورگر خودش)
      source     TEXT    NOT NULL DEFAULT 'direct',
      medium     TEXT    NOT NULL DEFAULT '',
      campaign   TEXT    NOT NULL DEFAULT '',
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_events_time ON events(created_at, type);

    -- تنظیمات (رمز پنل، عنوان وبلاگ، ...)
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // ستون‌های رهگیری منبع و مبلغ برای نوبت‌ها (روی دیتابیس‌های قدیمی هم اضافه می‌شود)
  const have = new Set(db.prepare('PRAGMA table_info(bookings)').all().map((c) => c.name));
  for (const [name, def] of [
    ['source', "TEXT NOT NULL DEFAULT ''"],   // خالی = نوبت قدیمی (قبل از رهگیری)
    ['medium', "TEXT NOT NULL DEFAULT ''"],
    ['campaign', "TEXT NOT NULL DEFAULT ''"],
    ['landing', "TEXT NOT NULL DEFAULT ''"],
    ['vid', "TEXT NOT NULL DEFAULT ''"],
    ['amount', 'INTEGER'],                     // مبلغ پرداختی (تومان)، توسط منشی ثبت می‌شود
  ]) {
    if (have.has(name)) continue;
    try { db.exec(`ALTER TABLE bookings ADD COLUMN ${name} ${def}`); }
    catch (e) { if (!/duplicate column name/i.test(e.message)) throw e; } // worker دیگری همزمان اضافه‌اش کرد
  }
  db.prepare("DELETE FROM events WHERE created_at < datetime('now', '-400 days')").run();

  // پرکردن اولیه‌ی خدمات (داخل همین تراکنش قفل‌دار، پس worker دیگری دوباره پر نمی‌کند)
  if (db.prepare('SELECT COUNT(*) AS n FROM services').get().n === 0) {
    const ins = db.prepare('INSERT INTO services (emoji, title, duration_min) VALUES (?, ?, ?)');
    for (const sv of BOOKABLE_SERVICES) ins.run(...sv);
  }

  db.pragma(`user_version = ${SCHEMA_VERSION}`);
}

function init() {
  const dir = dataDir();
  fs.mkdirSync(dir, { recursive: true });

  const db = new Database(path.join(dir, 'clinic.db'), { timeout: 15000 });
  db.pragma('busy_timeout = 15000');
  retryBusy(() => db.pragma(`journal_mode = ${['WAL', 'DELETE', 'TRUNCATE'].includes(process.env.SQLITE_JOURNAL_MODE) ? process.env.SQLITE_JOURNAL_MODE : 'WAL'}`));
  db.pragma('foreign_keys = ON');

  // مسیر سریع: اگر ساختار به‌روز است هیچ قفل نوشتنی گرفته نمی‌شود
  if (db.pragma('user_version', { simple: true }) < SCHEMA_VERSION) {
    retryBusy(() => db.transaction(() => setup(db)).immediate());
  }
  return db;
}


// در حالت dev از ساخته‌شدن چندباره‌ی اتصال جلوگیری می‌کنیم
export function getDb() {
  if (!globalThis.__clinicDb) globalThis.__clinicDb = init();
  return globalThis.__clinicDb;
}
