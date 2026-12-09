'use client';
import { useEffect, useRef, useState } from 'react';
import { api, uploadImage, uploadWithProgress } from './api';
import { toast } from './Toast';

// پنجره‌ی انتخاب تصویر یا ویدیو از کتابخانه (با امکان آپلود فایل جدید)
export default function MediaPicker({ onPick, onClose, kind = 'image' }) {
  const video = kind === 'video';
  const [items, setItems] = useState(null);
  const [pct, setPct] = useState(null);
  const file = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    api('/api/admin/media' + (video ? '?type=video' : '')).then((j) => setItems(j.items)).catch((e) => { toast(e.message, 'err'); setItems([]); });
    const k = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close.current(); } };
    addEventListener('keydown', k, true);
    return () => removeEventListener('keydown', k, true);
  }, [video]);

  async function up(files) {
    setPct(0);
    try {
      for (const f of files) {
        const r = video ? await uploadWithProgress(f, setPct) : await uploadImage(f);
        setItems((l) => [{ id: r.id, url: r.url, original: f.name }, ...(l || [])]);
      }
    } catch (e) { toast(e.message, 'err'); }
    setPct(null);
  }

  const label = video ? 'ویدیو' : 'تصویر';
  return (
    <div className="ad-modal" role="dialog" aria-modal="true" aria-label={`انتخاب ${label}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ad-modal-box">
        <div className="ad-modal-head">
          <b>انتخاب {label}</b>
          <div>
            <input ref={file} type="file" accept={video ? 'video/mp4,video/webm,video/quicktime' : 'image/*'} multiple={!video} hidden
              onChange={(e) => { up([...e.target.files]); e.target.value = ''; }} />
            <button type="button" className="btn o" disabled={pct !== null} onClick={() => file.current.click()}>
              {pct !== null ? `در حال آپلود… ${video ? pct.toLocaleString('fa-IR') + '٪' : ''}` : `آپلود ${label} جدید`}
            </button>
            <button type="button" className="btn o" onClick={onClose}>بستن</button>
          </div>
        </div>
        {items === null ? <p className="sub">در حال بارگذاری…</p> : items.length === 0 ? <p className="sub">هنوز {label}ی آپلود نشده است.</p> : (
          <div className="ad-media-grid">
            {items.map((m) => (
              <button type="button" key={m.id} className="ad-media-item" onClick={() => onPick(m.url)} title={m.original}>
                {video ? <video src={m.url} muted preload="metadata" /> : <img src={m.url} alt={m.original || ''} loading="lazy" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
