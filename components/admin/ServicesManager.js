'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';

function Row({ s }) {
  const router = useRouter();
  const [v, setV] = useState({ title: s.title, duration_min: s.duration_min, active: !!s.active });
  const [busy, setBusy] = useState(false);
  const changed = v.title !== s.title || Number(v.duration_min) !== s.duration_min || v.active !== !!s.active;
  async function save() {
    setBusy(true);
    try { await api(`/api/admin/services/${s.id}`, { method: 'PUT', body: v }); toast('ذخیره شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }
  return (
    <div className="ad-svc">
      <input value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} aria-label="نام خدمت" />
      <input type="number" min="5" max="480" step="5" value={v.duration_min} onChange={(e) => setV({ ...v, duration_min: e.target.value })} aria-label="مدت (دقیقه)" />
      <label className="ad-check"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} /> فعال</label>
      <button type="button" className="btn" disabled={!changed || busy} onClick={save}>ذخیره</button>
    </div>
  );
}

export default function ServicesManager({ services }) {
  const router = useRouter();
  const [n, setN] = useState({ title: '', duration_min: 30 });
  async function add(e) {
    e.preventDefault();
    try { await api('/api/admin/services', { method: 'POST', body: n }); setN({ title: '', duration_min: 30 }); toast('خدمت اضافه شد'); router.refresh(); }
    catch (x) { toast(x.message, 'err'); }
  }
  return (
    <>
      <div className="ad-svc head"><span>نام خدمت</span><span>مدت (دقیقه)</span><span /><span /></div>
      {services.map((s) => <Row key={s.id + ':' + s.title + s.duration_min + s.active} s={s} />)}
      <form className="ad-svc add" onSubmit={add}>
        <input placeholder="خدمت جدید…" value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} aria-label="نام خدمت جدید" />
        <input type="number" min="5" max="480" step="5" value={n.duration_min} onChange={(e) => setN({ ...n, duration_min: e.target.value })} aria-label="مدت (دقیقه)" />
        <span />
        <button className="btn o" disabled={n.title.trim().length < 2}>افزودن</button>
      </form>
    </>
  );
}
