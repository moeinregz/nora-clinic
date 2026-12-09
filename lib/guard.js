import { NextResponse } from 'next/server';
import { isAuthed } from './auth';
import { siteUrl } from './settings';

export const fail = (error, status = 400) => NextResponse.json({ error }, { status });

// هاست‌های مجاز برای هدر Origin: Host، X-Forwarded-Host (پشت reverse proxy مثل لیارا) و هاست «آدرس سایت».
// مرورگر نمی‌تواند در درخواست بین‌سایتی هدر X-Forwarded-Host بگذارد (preflight می‌خواهد)، پس این امن است.
export function allowedHosts(req) {
  const set = new Set();
  const add = (h) => { if (h) set.add(String(h).split(',')[0].trim().toLowerCase()); };
  add(req.headers.get('host'));
  add(req.headers.get('x-forwarded-host'));
  try { add(new URL(siteUrl()).host); } catch {}
  return set;
}

// بررسی ورود + جلوگیری از درخواست‌های بین‌سایتی برای متدهای تغییردهنده
export async function guard(req) {
  if (!(await isAuthed())) return fail('برای این کار باید وارد پنل شوید', 401);
  if (req.method !== 'GET') {
    const origin = req.headers.get('origin');
    if (origin) {
      try { if (!allowedHosts(req).has(new URL(origin).host.toLowerCase())) return fail('درخواست نامعتبر', 403); }
      catch { return fail('درخواست نامعتبر', 403); }
    }
  }
  return null;
}
