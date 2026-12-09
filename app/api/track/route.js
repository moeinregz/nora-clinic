import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { allowedHosts } from '@/lib/guard';

export const dynamic = 'force-dynamic';

const TYPES = new Set(['pageview', 'call_click', 'whatsapp_click', 'sms_click', 'booking_start', 'booking_submit']);
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http/i;
const clean = (s, n = 40) => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff._\-:/ ]/g, '').trim().slice(0, n);
const done = (status = 204) => new NextResponse(null, { status });

// محدودیت ساده‌ی تعداد درخواست (در حافظه؛ IP ذخیره نمی‌شود)
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 120;
}

// POST /api/track  — شمارش رویدادهای سایت (بازدید، کلیک تماس/واتساپ/پیامک، شروع و ثبت رزرو)
export async function POST(req) {
  const ua = req.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return done();

  const origin = req.headers.get('origin');
  if (origin) {
    try { if (!allowedHosts(req).has(new URL(origin).host.toLowerCase())) return done(403); }
    catch { return done(403); }
  }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'x';
  if (limited(ip)) return done(429);

  let b;
  try { b = await req.json(); } catch { return done(400); }
  const type = String(b.type || '');
  if (!TYPES.has(type)) return done(400);
  const path = String(b.path || '/');
  if (!path.startsWith('/') || path.startsWith('/admin')) return done();

  try {
    const db = getDb();
    if (Math.random() < 0.002) db.prepare("DELETE FROM events WHERE created_at < datetime('now', '-400 days')").run();
    db
      .prepare('INSERT INTO events (type, path, vid, source, medium, campaign) VALUES (?, ?, ?, ?, ?, ?)')
      .run(type, path.slice(0, 200), clean(b.vid, 24), clean(b.source) || 'direct', clean(b.medium), clean(b.campaign));
  } catch (e) {
    console.error(e);
  }
  return done();
}
