'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';

export default function PostActions({ id, slug, status }) {
  const router = useRouter();
  const run = async (fn, msg) => {
    try { await fn(); toast(msg); router.refresh(); } catch (e) { toast(e.message, 'err'); }
  };
  return (
    <div className="ad-row-actions">
      <Link href={`/admin/posts/${id}`}>ویرایش</Link>
      <Link href={`/blog/${encodeURIComponent(slug)}`} target="_blank">مشاهده</Link>
      <button type="button" onClick={() => run(() => api(`/api/admin/posts/${id}`, { method: 'PATCH', body: { status: status === 'published' ? 'draft' : 'published' } }), status === 'published' ? 'به پیش‌نویس برگشت' : 'منتشر شد')}>
        {status === 'published' ? 'لغو انتشار' : 'انتشار'}
      </button>
      <button type="button" className="ad-danger" onClick={() => confirm('این مقاله حذف شود؟') && run(() => api(`/api/admin/posts/${id}`, { method: 'DELETE' }), 'حذف شد')}>حذف</button>
    </div>
  );
}
