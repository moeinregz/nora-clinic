'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, uploadImage } from './api';
import { toast } from './Toast';
import MediaPicker from './MediaPicker';
import RichEditor from './RichEditor';
import { slugify } from '@/lib/slug';

const pad = (n) => String(n).padStart(2, '0');
const toLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export default function PostEditor({ post, categories = [] }) {
  const router = useRouter();
  const edApi = useRef(null), coverIn = useRef(null);
  const dirty = useRef(false), slugTouched = useRef(!!post);
  const draftKey = `nora-post-draft-${post?.id || 'new'}`;
  const [f, setF] = useState({
    title: post?.title || '', slug: post?.slug || '', excerpt: post?.excerpt || '', category: post?.category || '',
    tags: post?.tags || '', cover: post?.cover || '', status: post?.status || 'draft',
    published_at: toLocal(post?.published_at), seo_title: post?.seo_title || '', seo_desc: post?.seo_desc || '',
  });
  const [busy, setBusy] = useState(false);
  const [words, setWords] = useState(0);
  const [pick, setPick] = useState(false);
  const [restore, setRestore] = useState(null);
  const [edKey, setEdKey] = useState(0);
  const [initial, setInitial] = useState(post?.content || '');
  const started = useRef(false);
  const fRef = useRef(f); fRef.current = f;

  const onText = (t) => {
    setWords(t.trim().split(/\s+/).filter(Boolean).length);
    if (started.current) dirty.current = true;
    started.current = true;
  };

  // ذخیره‌ی خودکار در مرورگر (هر ۲۰ ثانیه اگر تغییری بوده)
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(draftKey) || 'null');
      const base = post?.updated_at ? Date.parse(/Z|T/.test(post.updated_at) ? post.updated_at : post.updated_at.replace(' ', 'T') + 'Z') : 0;
      if (d && d.t > base && d.html && d.html !== (post?.content || '')) setRestore(d);
    } catch {}
    const t = setInterval(() => {
      if (!dirty.current || !edApi.current) return;
      try { localStorage.setItem(draftKey, JSON.stringify({ t: Date.now(), html: edApi.current.getHTML(), f: fRef.current })); } catch {}
    }, 20000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const warn = (e) => { if (dirty.current) { e.preventDefault(); e.returnValue = ''; } };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); dirty.current = true; };
  const setTitle = (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, title: v, slug: slugTouched.current ? x.slug : slugify(v) }));
    dirty.current = true;
  };

  // ---------- ذخیره ----------
  async function save(status) {
    const body = {
      ...f,
      content: edApi.current?.getHTML() || '',
      status: status || f.status,
      published_at: f.published_at ? new Date(f.published_at).toISOString() : '',
    };
    setBusy(true);
    try {
      const r = post
        ? await api(`/api/admin/posts/${post.id}`, { method: 'PUT', body })
        : await api('/api/admin/posts', { method: 'POST', body });
      dirty.current = false;
      try { localStorage.removeItem(draftKey); } catch {}
      toast(r.status === 'published' ? 'مقاله ذخیره و منتشر شد' : 'پیش‌نویس ذخیره شد');
      if (!post) router.replace(`/admin/posts/${r.id}`);
      else { setF((x) => ({ ...x, slug: r.slug, status: r.status })); router.refresh(); }
    } catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }

  async function remove() {
    if (!confirm('این مقاله برای همیشه حذف شود؟')) return;
    try { await api(`/api/admin/posts/${post.id}`, { method: 'DELETE' }); dirty.current = false; router.replace('/admin/posts'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }

  async function coverUpload(files) {
    try { const r = await uploadImage(files[0]); setF((x) => ({ ...x, cover: r.url })); dirty.current = true; }
    catch (e) { toast(e.message, 'err'); }
  }

  const isPub = f.status === 'published';

  return (
    <div className="ad-editor">
      <div className="ad-edit-main">
        <input className="ad-title" placeholder="عنوان مقاله" value={f.title} onChange={setTitle} maxLength={150} aria-label="عنوان مقاله" />

        {restore && (
          <div className="ad-restore">
            <span>نسخه‌ی ذخیره‌نشده‌ای از این مقاله در مرورگر پیدا شد ({new Date(restore.t).toLocaleString('fa-IR')}).</span>
            <button type="button" className="btn o" onClick={() => {
              setInitial(restore.html); if (restore.f) setF((x) => ({ ...x, ...restore.f })); setEdKey((k) => k + 1);
              dirty.current = true; setRestore(null); toast('نسخه‌ی ذخیره‌شده برگردانده شد');
            }}>بازیابی</button>
            <button type="button" className="btn o" onClick={() => { try { localStorage.removeItem(draftKey); } catch {} setRestore(null); }}>نادیده بگیر</button>
          </div>
        )}

        <RichEditor
          key={edKey}
          initial={initial}
          apiRef={edApi}
          onChange={onText}
          onSave={() => save()}
          placeholder="متن مقاله را اینجا بنویسید… (تصویر را می‌توانید به همین‌جا بکشید و رها کنید یا از Word کپی کنید)"
        />
        <p className="ad-hint">
          {words.toLocaleString('fa-IR')} کلمه · حدود {Math.max(1, Math.round(words / 180)).toLocaleString('fa-IR')} دقیقه مطالعه ·
          روی تصویر کلیک کنید تا تراز، اندازه و توضیح آن را تغییر دهید · Ctrl+S ذخیره · Ctrl+Shift+V چسباندن بدون قالب
        </p>

        <label className="ad-l" htmlFor="ex">خلاصه‌ی مقاله (در لیست وبلاگ نمایش داده می‌شود)</label>
        <textarea id="ex" rows={3} maxLength={300} value={f.excerpt} onChange={set('excerpt')} placeholder="اگر خالی بگذارید، از ابتدای متن ساخته می‌شود" />
      </div>

      <aside className="ad-edit-side">
        <div className="ad-box">
          <b>انتشار</b>
          <label className="ad-l" htmlFor="st">وضعیت</label>
          <select id="st" value={f.status} onChange={set('status')}>
            <option value="draft">پیش‌نویس</option>
            <option value="published">منتشر شده</option>
          </select>
          <label className="ad-l" htmlFor="pa">زمان انتشار (اختیاری)</label>
          <input id="pa" type="datetime-local" dir="ltr" value={f.published_at} onChange={set('published_at')} />
          <p className="ad-hint">اگر زمانی در آینده بگذارید، مقاله در همان زمان در سایت دیده می‌شود.</p>
          <div className="ad-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => save('published')}>
              {busy && <i className="spin" aria-hidden="true" />}{isPub && post ? 'به‌روزرسانی' : 'انتشار'}
            </button>
            <button type="button" className="btn o" disabled={busy} onClick={() => save('draft')}>ذخیره پیش‌نویس</button>
          </div>
          {post && (
            <div className="ad-actions">
              <Link className="btn o" href={`/blog/${encodeURIComponent(f.slug)}`} target="_blank">پیش‌نمایش</Link>
              <button type="button" className="btn o ad-danger" onClick={remove}>حذف</button>
            </div>
          )}
        </div>

        <div className="ad-box">
          <b>تصویر شاخص</b>
          {f.cover ? <img className="ad-cover" src={f.cover} alt="" /> : <div className="ad-cover empty">بدون تصویر</div>}
          <div className="ad-actions">
            <input ref={coverIn} type="file" accept="image/*" hidden onChange={(e) => { coverUpload([...e.target.files]); e.target.value = ''; }} />
            <button type="button" className="btn o" onClick={() => coverIn.current.click()}>آپلود</button>
            <button type="button" className="btn o" onClick={() => setPick(true)}>کتابخانه</button>
            {f.cover && <button type="button" className="btn o" onClick={() => { setF((x) => ({ ...x, cover: '' })); dirty.current = true; }}>حذف</button>}
          </div>
        </div>

        <div className="ad-box">
          <b>دسته‌بندی و برچسب</b>
          <label className="ad-l" htmlFor="ct">دسته‌بندی</label>
          <input id="ct" list="cats" value={f.category} onChange={set('category')} maxLength={40} placeholder="مثلاً: ایمپلنت" />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <label className="ad-l" htmlFor="tg">برچسب‌ها (با کاما جدا کنید)</label>
          <input id="tg" value={f.tags} onChange={set('tags')} maxLength={200} placeholder="لمینت, سفیدکردن دندان" />
        </div>

        <div className="ad-box">
          <b>آدرس و سئو</b>
          <label className="ad-l" htmlFor="sl">نشانی مقاله</label>
          <input id="sl" dir="ltr" value={f.slug} onChange={(e) => { slugTouched.current = true; set('slug')(e); }} placeholder="به‌صورت خودکار از عنوان ساخته می‌شود" />
          <p className="ad-hint" dir="ltr">/blog/{f.slug || '…'}</p>
          <label className="ad-l" htmlFor="stt">عنوان سئو (اختیاری)</label>
          <input id="stt" value={f.seo_title} onChange={set('seo_title')} maxLength={70} />
          <label className="ad-l" htmlFor="sd">توضیح متا (اختیاری)</label>
          <textarea id="sd" rows={3} value={f.seo_desc} onChange={set('seo_desc')} maxLength={160} />
        </div>
      </aside>

      {pick && (
        <MediaPicker
          onClose={() => setPick(false)}
          onPick={(url) => { setF((x) => ({ ...x, cover: url })); dirty.current = true; setPick(false); }}
        />
      )}
    </div>
  );
}
