import { getClinicHours } from '@/lib/clinic';
import SettingsForm from '@/components/admin/SettingsForm';
import { requireAuth } from '@/lib/auth';
import { getSetting, blogMeta } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  await requireAuth();
  const m = blogMeta();
  const g = (k) => getSetting(k);
  const hours = getClinicHours();
  return (
    <>
      <div className="ad-head"><h1>تنظیمات</h1></div>
      <p><a className="btn o" href="/api/admin/backup">دانلود نسخه‌ی پشتیبان دیتابیس</a></p>
      <SettingsForm initial={{
        blog_title: m.title, blog_description: m.description, site_url: g('site_url'), instagram_url: g('instagram_url'),
        clinic_open: hours.open, clinic_close: hours.close, clinic_days: hours.days,
        clinic_lat: g('clinic_lat'), clinic_lng: g('clinic_lng'), clinic_about: g('clinic_about'),
        doctor_name: g('doctor_name'), doctor_title: g('doctor_title'), doctor_license: g('doctor_license'),
        doctor_bio: g('doctor_bio'), doctor_photo: g('doctor_photo'),
      }} />
    </>
  );
}
