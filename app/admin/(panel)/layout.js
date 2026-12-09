import AdminNav from '@/components/admin/AdminNav';
import ToastHost from '@/components/admin/Toast';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  await requireAuth();
  return (
    <div className="ad-shell">
      <AdminNav />
      <div className="ad-main">{children}</div>
      <ToastHost />
    </div>
  );
}
