import ServicesManager from '@/components/admin/ServicesManager';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  await requireAuth();
  const services = getDb().prepare('SELECT id, title, duration_min, active FROM services ORDER BY id').all();
  return (
    <>
      <div className="ad-head"><h1>خدمات قابل رزرو</h1></div>
      <p className="sub">این فهرست همان خدماتی است که در فرم نوبت‌دهی سایت نمایش داده می‌شود. خدمت غیرفعال از فرم حذف می‌شود، ولی نوبت‌های قبلی‌اش می‌ماند.</p>
      <ServicesManager services={services} />
    </>
  );
}
