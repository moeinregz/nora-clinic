import MediaManager from '@/components/admin/MediaManager';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function MediaPage() {
  await requireAuth();
  const rows = getDb().prepare("SELECT id, filename, original, size FROM media WHERE mime LIKE 'image/%' ORDER BY id DESC LIMIT 300").all();
  return (
    <>
      <div className="ad-head"><h1>تصاویر</h1></div>
      <MediaManager initial={rows.map((r) => ({ ...r, url: '/uploads/' + r.filename }))} />
    </>
  );
}
