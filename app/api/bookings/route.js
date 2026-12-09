import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { bookingClock, bookingDateError, bookingTimes } from '@/lib/bookingSchedule';
import { getClinicHours } from '@/lib/clinic';

export const dynamic = 'force-dynamic';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

const toEnDigits = (s) =>
  String(s)
    .replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
    .replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));

const cleanAttr = (s, n = 40) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff._\-:/ ]/g, '').trim().slice(0, n);

function newCode() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'B' + [...crypto.randomBytes(5)].map((x) => A[x % A.length]).join('');
}

// POST /api/bookings
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return fail('درخواست نامعتبر است');
  }

  if (!body || typeof body !== 'object') return fail('درخواست نامعتبر است');

  const name = String(body.name || '').trim();
  const phone = toEnDigits(String(body.phone || '').trim());
  const note = String(body.note || '').trim().slice(0, 500);
  const date = String(body.date || '');
  const time = String(body.time || '');
  const serviceId = Number(body.serviceId);
  const at = body.attrib && typeof body.attrib === 'object' ? body.attrib : {};
  const attr = {
    source: cleanAttr(at.source) || 'direct',
    medium: cleanAttr(at.medium),
    campaign: cleanAttr(at.campaign),
    landing: cleanAttr(at.landing, 120),
    vid: cleanAttr(at.vid, 24),
  };

  if (name.length < 3 || name.length > 80) return fail('لطفاً نام خود را وارد کنید');
  if (!/^09\d{9}$/.test(phone)) return fail('شماره موبایل معتبر نیست (مثال: 09123456789)');
  const hours = getClinicHours();
  const now = bookingClock();
  const dateError = bookingDateError(date, hours, now.date);
  if (dateError) return fail(dateError);
  if (!bookingTimes(hours).includes(time)) return fail('ساعت انتخاب‌شده معتبر نیست');
  if (date === now.date && time <= now.time) return fail('این ساعت گذشته است. ساعت دیگری انتخاب کنید.', 409);

  const db = getDb();
  const service = db
    .prepare('SELECT id, title FROM services WHERE id = ? AND active = 1')
    .get(serviceId);
  if (!service) return fail('خدمت انتخاب‌شده معتبر نیست');

  const insert = db.prepare(
    `INSERT INTO bookings (code, service_id, date, time, name, phone, note, source, medium, campaign, landing, vid)
     VALUES (@code, @service_id, @date, @time, @name, @phone, @note, @source, @medium, @campaign, @landing, @vid)`
  );

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = newCode();
    try {
      insert.run({ code, service_id: service.id, date, time, name, phone, note, ...attr });
      return NextResponse.json({ code, service: service.title, date, time }, { status: 201 });
    } catch (e) {
      if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        if (String(e.message).includes('bookings.code')) continue; // برخورد کد پیگیری، دوباره تلاش
        return fail('این ساعت همین الان توسط فرد دیگری رزرو شد. لطفاً ساعت دیگری انتخاب کنید.', 409);
      }
      console.error(e);
      return fail('خطای سرور', 500);
    }
  }
  return fail('خطای سرور', 500);
}

// GET /api/bookings  (Authorization: Bearer <ADMIN_TOKEN>)  -> لیست نوبت‌ها
export async function GET(req) {
  const token = process.env.ADMIN_TOKEN;
  const auth = req.headers.get('authorization') || '';
  if (!token || auth !== `Bearer ${token}`) return fail('دسترسی غیرمجاز', 401);

  const rows = getDb()
    .prepare(
      `SELECT b.code, b.date, b.time, b.name, b.phone, b.note, b.status, b.created_at,
              b.source, b.medium, b.campaign, b.amount,
              s.title AS service
       FROM bookings b JOIN services s ON s.id = b.service_id
       ORDER BY b.date DESC, b.time DESC LIMIT 500`
    )
    .all();
  return NextResponse.json({ bookings: rows });
}
