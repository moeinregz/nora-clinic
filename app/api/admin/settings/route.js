import { NextResponse } from 'next/server';
import { guard, fail } from '@/lib/guard';
import { hashPassword, verifyPassword, createToken, COOKIE, cookieOptions } from '@/lib/auth';
import { getSetting, setSetting } from '@/lib/settings';
import { buildSettings } from '@/lib/settingsInput';
import { refreshSite } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function PUT(req) {
  const g = await guard(req); if (g) return g;
  let b; try { b = await req.json(); } catch { return fail('درخواست نامعتبر'); }

  const { data, error } = buildSettings(b);
  if (error) return fail(error);
  if (b.new_password) {
    if (String(b.new_password).length < 8) return fail('رمز جدید حداقل ۸ کاراکتر باشد');
    if (!verifyPassword(String(b.current_password || ''))) return fail('رمز فعلی اشتباه است', 403);
  }

  for (const [k, v] of Object.entries(data)) setSetting(k, v);
  const res = NextResponse.json({ ok: true });
  if (b.new_password) {
    setSetting('admin_pw', hashPassword(String(b.new_password)));
    setSetting('pw_version', String(Number(getSetting('pw_version', '0')) + 1)); // بقیه‌ی نشست‌ها باطل می‌شوند
    res.cookies.set(COOKIE, createToken(), cookieOptions());
  }
  refreshSite();
  return res;
}
