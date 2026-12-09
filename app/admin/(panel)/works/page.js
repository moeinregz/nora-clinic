import WorksManager from '@/components/admin/WorksManager';
import { requireAuth } from '@/lib/auth';
import { listWorks, allWorkCategories } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function WorksPage() {
  await requireAuth();
  return (
    <>
      <div className="ad-head"><h1>نمونه‌کارها</h1></div>
      <p className="sub">هر نمونه‌کار یک تصویر دارد؛ اگر تصویر «قبل» را هم بگذارید، در سایت به‌صورت مقایسه‌ی قبل/بعد با دستگیره‌ی کشویی نمایش داده می‌شود.</p>
      <WorksManager works={listWorks({ all: true })} cats={allWorkCategories()} />
    </>
  );
}
