import PostEditor from '@/components/admin/PostEditor';
import { requireAuth } from '@/lib/auth';
import { allCategories } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export default async function NewPost() {
  await requireAuth();
  return (
    <>
      <div className="ad-head"><h1>مقاله‌ی جدید</h1></div>
      <PostEditor post={null} categories={allCategories()} />
    </>
  );
}
