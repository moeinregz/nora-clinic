'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';
import ImageField from './ImageField';

function WorkCard({ w, first, last, cats }) {
  const router = useRouter();
  const [v, setV] = useState({ title: w.title, category: w.category, description: w.description, image: w.image, image_before: w.image_before, active: !!w.active });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function save() {
    setBusy(true);
    try { await api(`/api/admin/works/${w.id}`, { method: 'PUT', body: v }); toast('ذخیره شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }
  async function move(dir) {
    try { await api(`/api/admin/works/${w.id}`, { method: 'PATCH', body: { dir } }); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }
  async function del() {
    if (!confirm('این نمونه‌کار حذف شود؟')) return;
    try { await api(`/api/admin/works/${w.id}`, { method: 'DELETE' }); toast('حذف شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }

  return (
    <div className="ad-box">
      <ImageField label={v.image_before ? 'تصویر «بعد»' : 'تصویر اصلی'} value={v.image} onChange={(u) => setV({ ...v, image: u })} />
      <ImageField label="تصویر «قبل» (اختیاری؛ اگر بگذارید، مقایسه‌ی قبل/بعد ساخته می‌شود)" value={v.image_before} onChange={(u) => setV({ ...v, image_before: u })} />
      <label className="ad-l">عنوان</label>
      <input value={v.title} maxLength={80} onChange={set('title')} />
      <label className="ad-l">دسته‌بندی</label>
      <input list="work-cats" value={v.category} maxLength={40} onChange={set('category')} placeholder="مثلاً: لمینت" />
      <datalist id="work-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
      <label className="ad-l">توضیح کوتاه (اختیاری)</label>
      <textarea rows={2} maxLength={300} value={v.description} onChange={set('description')} />
      <label className="ad-check"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /> نمایش در سایت</label>
      <div className="ad-actions">
        <button type="button" className="btn" disabled={busy} onClick={save}>ذخیره</button>
        <button type="button" className="btn o" disabled={first} onClick={() => move('up')} title="جلوتر">→</button>
        <button type="button" className="btn o" disabled={last} onClick={() => move('down')} title="عقب‌تر">←</button>
        <button type="button" className="btn o ad-danger" onClick={del}>حذف</button>
      </div>
    </div>
  );
}

export default function WorksManager({ works, cats }) {
  const router = useRouter();
  async function add() {
    try { await api('/api/admin/works', { method: 'POST', body: {} }); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
  }
  return (
    <>
      <div className="ad-bar">
        <button type="button" className="btn" onClick={add}>افزودن نمونه‌کار</button>
        <span className="ad-hint">{works.length.toLocaleString('fa-IR')} نمونه‌کار</span>
      </div>
      {works.length === 0 ? <p className="sub">هنوز نمونه‌کاری اضافه نشده است. تا آن موقع، در سایت شش کادر «به‌زودی» نمایش داده می‌شود.</p> : (
        <div className="ad-grid3">
          {works.map((w, i) => <WorkCard key={w.id} w={w} first={i === 0} last={i === works.length - 1} cats={cats} />)}
        </div>
      )}
    </>
  );
}
