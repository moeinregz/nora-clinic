import BeforeAfterManager from '@/components/admin/BeforeAfterManager';
import { requireAuth } from '@/lib/auth';
import { getBA } from '@/lib/beforeAfter';

export const dynamic = 'force-dynamic';

export default async function BeforeAfterPage() {
  await requireAuth();
  return (
    <>
      <div className="ad-head"><h1>قبل و بعد</h1></div>
      <p className="sub" style={{ marginBottom: 18 }}>
        این مقایسه در بخش «تفاوت یک لبخند را ببینید» صفحه‌ی اصلی و صفحه‌ی «طراحی لبخند» نمایش داده می‌شود.
        برای گذاشتن چند نمونه‌ی قبل/بعد، از بخش «نمونه‌کارها» استفاده کنید (هر نمونه‌کار می‌تواند تصویر قبل و بعد داشته باشد).
      </p>
      <BeforeAfterManager initial={getBA()} />
    </>
  );
}
