// رهگیری منبع بازدیدکننده و شمارش رویدادها (فقط سمت مرورگر؛ هیچ ماژول Node ایمپورت نشود)
// - منبع (utm / ارجاع‌دهنده) تا ۳۰ روز در مرورگر نگه داشته می‌شود تا نوبتِ چند روز بعد هم به همان منبع نسبت داده شود.
// - شناسه‌ی بازدیدکننده تصادفی و ناشناس است (بدون IP، نام یا شماره).

const LS_ATTR = 'nora_attr';
const LS_VID = 'nora_vid';
const WINDOW = 30 * 86400000;

const safe = (fn, d) => { try { return fn(); } catch { return d; } };
const clean = (s, n = 40) => String(s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff._\-:/ ]/g, '').trim().slice(0, n);
const rid = () => {
  const a = new Uint8Array(9);
  (globalThis.crypto || { getRandomValues: (x) => x.map(() => Math.random() * 256) }).getRandomValues(a);
  return Array.from(a, (b) => (b % 36).toString(36)).join('');
};

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|ecosia|baidu)\./;
const SOCIAL = [
  ['instagram', /instagram\.com|l\.instagram\.com/], ['telegram', /(^|\.)t\.me$|telegram\./],
  ['whatsapp', /whatsapp\.com|wa\.me/], ['facebook', /facebook\.com|fb\.com/],
  ['twitter', /(^|\.)(twitter\.com|x\.com|t\.co)$/], ['linkedin', /linkedin\.com|lnkd\.in/],
  ['aparat', /aparat\.com/], ['eitaa', /eitaa\./], ['rubika', /rubika\./], ['bale', /(^|\.)bale\./],
];

export function visitorId() {
  return safe(() => {
    let v = localStorage.getItem(LS_VID);
    if (!v) { v = rid(); localStorage.setItem(LS_VID, v); }
    return v;
  }, '');
}

// منبع همین ورود را از utm یا ارجاع‌دهنده تشخیص می‌دهد؛ ورود مستقیم یا داخلی = null
function detect() {
  const q = new URLSearchParams(location.search);
  const utm = clean(q.get('utm_source'));
  if (utm) return { source: utm, medium: clean(q.get('utm_medium')) || 'link', campaign: clean(q.get('utm_campaign')) };
  let host = '';
  try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {}
  if (!host || host === location.hostname.replace(/^www\./, '')) return null;
  if (SEARCH.test(host)) return { source: host.split('.').slice(-2, -1)[0] || host, medium: 'organic', campaign: '' };
  for (const [name, re] of SOCIAL) if (re.test(host)) return { source: name, medium: 'social', campaign: '' };
  return { source: clean(host), medium: 'referral', campaign: '' };
}

// آخرین منبع غیرمستقیم در ۳۰ روز گذشته را نگه می‌دارد
export function captureAttribution() {
  return safe(() => {
    const now = Date.now();
    const old = safe(() => JSON.parse(localStorage.getItem(LS_ATTR) || 'null'), null);
    const found = detect();
    if (found) {
      const a = { ...found, landing: location.pathname.slice(0, 120), ts: now };
      localStorage.setItem(LS_ATTR, JSON.stringify(a));
      return a;
    }
    if (old && now - old.ts < WINDOW) return old;
    const a = { source: 'direct', medium: '', campaign: '', landing: location.pathname.slice(0, 120), ts: now };
    localStorage.setItem(LS_ATTR, JSON.stringify(a));
    return a;
  }, { source: 'direct', medium: '', campaign: '', landing: '' });
}

export function getAttribution() {
  const a = safe(() => JSON.parse(localStorage.getItem(LS_ATTR) || 'null'), null);
  return a && Date.now() - a.ts < WINDOW ? a : captureAttribution();
}

// برای ارسال همراه فرم رزرو
export function bookingAttribution() {
  const a = getAttribution();
  return { source: a.source, medium: a.medium, campaign: a.campaign, landing: a.landing, vid: visitorId() };
}

export function track(type) {
  if (typeof window === 'undefined' || location.pathname.startsWith('/admin')) return;
  const a = getAttribution();
  const body = JSON.stringify({ type, path: location.pathname, vid: visitorId(), source: a.source, medium: a.medium, campaign: a.campaign });
  safe(() => {
    if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  });
  // گوگل آنالیتیکس (اختیاری؛ فقط اگر GA_ID تنظیم شده باشد)
  safe(() => { if (window.gtag) window.gtag('event', type === 'pageview' ? 'page_view' : type, { page_path: location.pathname }); });
}
