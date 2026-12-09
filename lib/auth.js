import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSetting, setSetting } from './settings';

export const COOKIE = 'nora_admin';
const WEEK = 7 * 24 * 3600;

const b64 = (b) => Buffer.from(b).toString('base64url');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

function secret() {
  if (process.env.ADMIN_SECRET) return process.env.ADMIN_SECRET;
  let s = getSetting('secret');
  if (!s) { s = crypto.randomBytes(32).toString('hex'); setSetting('secret', s); }
  return s;
}

// ---------- رمز عبور ----------
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return `scrypt:${salt}:${h}`;
}

export function passwordConfigured() {
  return !!(getSetting('admin_pw') || process.env.ADMIN_PASSWORD);
}

export function verifyPassword(pw) {
  const stored = getSetting('admin_pw');
  if (stored) {
    const [, salt, h] = stored.split(':');
    const x = crypto.scryptSync(String(pw), salt, 64);
    const y = Buffer.from(h, 'hex');
    return x.length === y.length && crypto.timingSafeEqual(x, y);
  }
  const env = process.env.ADMIN_PASSWORD;
  if (!env) return false;
  return crypto.timingSafeEqual(sha(pw), sha(env));
}

// ---------- نشست (کوکی امضا‌شده) ----------
const sign = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('base64url');

export function createToken() {
  const payload = b64(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + WEEK, v: getSetting('pw_version', '0') }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const good = sign(payload);
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const { exp, v } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return exp > Date.now() / 1000 && v === getSetting('pw_version', '0');
  } catch { return false; }
}

export const cookieOptions = () => ({
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: WEEK,
});

export async function isAuthed() {
  try { return verifyToken((await cookies()).get(COOKIE)?.value); } catch { return false; }
}

export async function requireAuth() {
  if (!(await isAuthed())) redirect('/admin/login');
}

// ---------- محدودیت تلاش ورود ----------
export function tooManyAttempts(ip, fail = false) {
  const m = (globalThis.__loginTries ||= new Map());
  const now = Date.now(), win = 10 * 60 * 1000;
  const arr = (m.get(ip) || []).filter((t) => now - t < win);
  if (fail) arr.push(now);
  m.set(ip, arr);
  return arr.length >= 6;
}
