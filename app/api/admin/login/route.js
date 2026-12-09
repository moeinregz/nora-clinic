import { NextResponse } from 'next/server';
import { COOKIE, cookieOptions, createToken, passwordConfigured, tooManyAttempts, verifyPassword } from '@/lib/auth';
import { fail } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!passwordConfigured()) return fail('رمز پنل هنوز تنظیم نشده است (ADMIN_PASSWORD در فایل .env)', 500);
  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  if (tooManyAttempts(ip)) return fail('تلاش‌های ناموفق زیاد بود. چند دقیقه بعد دوباره امتحان کنید.', 429);

  let body = {};
  try { body = await req.json(); } catch {}
  if (!verifyPassword(String(body.password || ''))) {
    tooManyAttempts(ip, true);
    await new Promise((r) => setTimeout(r, 600));
    return fail('رمز عبور اشتباه است', 401);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions());
  return res;
}
