'use client';
import { useRef, useState } from 'react';
import { api, uploadImage } from './api';
import { toast } from './Toast';
import { fa } from '@/lib/format';

export default function MediaManager({ initial }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);
  const file = useRef(null);

  async function up(files) {
    setBusy(true);
    for (const f of files) {
      try {
        const r = await uploadImage(f);
        setItems((l) => [{ id: r.id, url: r.url, original: f.name, size: f.size }, ...l]);
      } catch (e) { toast(`${f.name}: ${e.message}`, 'err'); }
    }
    setBusy(false);
  }
  async function del(m) {
    if (!confirm('این تصویر حذف شود؟ اگر در مقاله‌ای استفاده شده باشد، آنجا خالی می‌ماند.')) return;
    try { await api(`/api/admin/media/${m.id}`, { method: 'DELETE' }); setItems((l) => l.filter((x) => x.id !== m.id)); toast('حذف شد'); }
    catch (e) { toast(e.message, 'err'); }
  }
  async function copy(url) {
    try { await navigator.clipboard.writeText(location.origin + url); toast('آدرس تصویر کپی شد'); }
    catch { toast(location.origin + url); }
  }

  return (
    <>
      <div className="ad-bar">
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { up([...e.target.files]); e.target.value = ''; }} />
        <button type="button" className="btn" disabled={busy} onClick={() => file.current.click()}>{busy && <i className="spin" aria-hidden="true" />}آپلود تصویر</button>
        <span className="ad-hint">JPG، PNG، WebP یا GIF؛ حداکثر ۶ مگابایت</span>
      </div>
      {items.length === 0 ? <p className="sub">هنوز تصویری آپلود نشده است.</p> : (
        <div className="ad-media-grid big">
          {items.map((m) => (
            <figure key={m.id} className="ad-media-card">
              <img src={m.url} alt={m.original || ''} loading="lazy" />
              <figcaption>
                <span title={m.original}>{m.original || m.url}</span>
                {m.size ? <small>{fa(Math.round(m.size / 1024))} کیلوبایت</small> : null}
                <div><button type="button" onClick={() => copy(m.url)}>کپی آدرس</button><button type="button" className="ad-danger" onClick={() => del(m)}>حذف</button></div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
