import ReelsManager from '@/components/admin/ReelsManager';
import { requireAuth } from '@/lib/auth';
import { listReels, MAX_REELS } from '@/lib/content';

export const dynamic = 'force-dynamic';

export default async function ReelsPage() {
  await requireAuth();
  return (
    <>
      <div className="ad-head"><h1>ریلز اینستاگرام</h1></div>
      <p className="sub">ویدیوهای این بخش در صفحه‌ی اصلی نمایش داده می‌شوند. ویدیو را مستقیم آپلود کنید (فایل ریلز را از گالری یا از اینستاگرام ذخیره کنید) و در صورت دلخواه لینک اینستاگرامش را هم بگذارید.</p>
      <ReelsManager reels={listReels({ all: true })} max={MAX_REELS} />
    </>
  );
}
