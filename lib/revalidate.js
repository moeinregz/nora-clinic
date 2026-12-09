import { revalidatePath } from 'next/cache';

// بعد از هر تغییر در پنل، صفحه‌های کش‌شده (صفحه‌ی اصلی، خدمات، ...) فوراً تازه می‌شوند
export function refreshSite() {
  try { revalidatePath('/', 'layout'); } catch {}
}
