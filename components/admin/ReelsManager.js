'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, uploadWithProgress } from './api';
import { toast } from './Toast';
import ImageField from './ImageField';

function ReelCard({ r, first, last }) {
  const router = useRouter();
  const fileIn = useRef(null);
  const [v, setV] = useState({ title: r.title, link: r.link, poster: r.poster, video: r.video, active: !!r.active });
  const [pct, setPct] = useState(null);
  const [busy, setBusy] = useState(false);

  async function save(next = v, quiet = false) {
    setBusy(true);
    try { await api(`/api/admin/reels/${r.id}`, { method: 'PUT', body: next }); if (!quiet) toast('ذخیره شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }
  async function upVideo(f) {
    if (!f) return;
    setPct(0);
    try {
      const res = await uploadWithProgress(f, setPct);
      const next = { ...v, video: res.url };
      setV(next);
      await save(next, true);
      toast('ویدیو آپلود و ذخیره شد');
    } catch (e) { toast(e.message, 'err'); }
    setPct(null);
  }
  async function move(dir) {
    try { await api(`/api/admin/reels/${r.id}`, { method: 'PATCH', body: { dir } }); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }
  async function del() {
    if (!confirm('این ریلز (و فایل ویدیوی آن) حذف شود؟')) return;
    try { await api(`/api/admin/reels/${r.id}`, { method: 'DELETE' }); toast('حذف شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }

  return (
    <div className="ad-box ad-reel">
      <div className="ad-reel-vid">
        {v.video
          ? <video src={v.video} poster={v.poster || undefined} controls muted playsInline preload="metadata" />
          : <div className="ad-cover empty tall">ویدیویی آپلود نشده</div>}
      </div>
      <input ref={fileIn} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => { upVideo(e.target.files[0]); e.target.value = ''; }} />
      <div className="ad-actions">
        <button type="button" className="btn" disabled={pct !== null} onClick={() => fileIn.current.click()}>
          {pct !== null ? `در حال آپلود… ${pct.toLocaleString('fa-IR')}٪` : v.video ? 'تعویض ویدیو' : 'آپلود ویدیو'}
        </button>
        {v.video && pct === null && <button type="button" className="btn o" onClick={() => { const n = { ...v, video: '' }; setV(n); save(n); }}>حذف ویدیو</button>}
      </div>
      {pct !== null && <div className="ad-progress"><i style={{ width: pct + '%' }} /></div>}
      <p className="ad-hint">MP4 یا WebM، حداکثر ۸۰ مگابایت. بهتر است ویدیو عمودی (۹:۱۶) و کوتاه باشد.</p>

      <label className="ad-l">عنوان (اختیاری)</label>
      <input value={v.title} maxLength={80} onChange={(e) => setV({ ...v, title: e.target.value })} />
      <label className="ad-l">لینک ریلز در اینستاگرام (اختیاری)</label>
      <input dir="ltr" placeholder="https://www.instagram.com/reel/…" value={v.link} onChange={(e) => setV({ ...v, link: e.target.value })} />
      <ImageField label="کاور (اختیاری؛ تا شروع ویدیو نمایش داده می‌شود)" value={v.poster} onChange={(u) => setV({ ...v, poster: u })} />
      <label className="ad-check"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /> نمایش در سایت</label>

      <div className="ad-actions">
        <button type="button" className="btn" disabled={busy} onClick={() => save()}>ذخیره</button>
        <button type="button" className="btn o" disabled={first} onClick={() => move('up')} title="جلوتر">→</button>
        <button type="button" className="btn o" disabled={last} onClick={() => move('down')} title="عقب‌تر">←</button>
        <button type="button" className="btn o ad-danger" onClick={del}>حذف</button>
      </div>
    </div>
  );
}

export default function ReelsManager({ reels, max }) {
  const router = useRouter();
  async function add() {
    try { await api('/api/admin/reels', { method: 'POST', body: {} }); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }
  return (
    <>
      <div className="ad-bar">
        <button type="button" className="btn" disabled={reels.length >= max} onClick={add}>افزودن ریلز</button>
        <span className="ad-hint">{reels.length.toLocaleString('fa-IR')} از {max.toLocaleString('fa-IR')} ریلز</span>
      </div>
      {reels.length === 0 ? <p className="sub">هنوز ریلزی اضافه نشده است. تا آن موقع، در سایت سه کادر «به‌زودی» نمایش داده می‌شود.</p> : (
        <div className="ad-grid3">
          {reels.map((r, i) => <ReelCard key={r.id} r={r} first={i === 0} last={i === reels.length - 1} />)}
        </div>
      )}
    </>
  );
}
