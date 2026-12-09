import { notFound } from 'next/navigation';
import PostEditor from '@/components/admin/PostEditor';
import { requireAuth } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { allCategories } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export default async function EditPost({ params }) {
  const { id } = await params;
  await requireAuth();
  const post = getDb().prepare('SELECT * FROM posts WHERE id = ?').get(Number(id));
  if (!post) notFound();
  return (
    <>
      <div className="ad-head"><h1>ویرایش مقاله</h1></div>
      <PostEditor key={post.id + ':' + post.updated_at} post={post} categories={allCategories()} />
    </>
  );
}
