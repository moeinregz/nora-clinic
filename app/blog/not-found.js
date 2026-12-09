import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="w bl-empty">
      <h1>این مقاله پیدا نشد</h1>
      <p className="sub">ممکن است آدرس تغییر کرده یا مقاله هنوز منتشر نشده باشد.</p>
      <Link className="btn" href="/blog">بازگشت به وبلاگ</Link>
    </section>
  );
}
