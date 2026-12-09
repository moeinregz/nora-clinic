'use client';
import { useRef, useState } from 'react';
import { uploadImage } from './api';
import { toast } from './Toast';
import MediaPicker from './MediaPicker';

// فیلد انتخاب تصویر: آپلود، انتخاب از کتابخانه، حذف
export default function ImageField({ label, value, onChange }) {
  const file = useRef(null);
  const [pick, setPick] = useState(false);
  const [busy, setBusy] = useState(false);

  async function up(files) {
    if (!files[0]) return;
    setBusy(true);
    try { const r = await uploadImage(files[0]); onChange(r.url); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }

  return (
    <div className="ad-imgf">
      <span className="ad-l">{label}</span>
      {value ? <img className="ad-cover" src={value} alt="" /> : <div className="ad-cover empty">بدون تصویر</div>}
      <div className="ad-actions">
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { up([...e.target.files]); e.target.value = ''; }} />
        <button type="button" className="btn o" disabled={busy} onClick={() => file.current.click()}>{busy ? 'در حال آپلود…' : 'آپلود'}</button>
        <button type="button" className="btn o" onClick={() => setPick(true)}>کتابخانه</button>
        {value && <button type="button" className="btn o" onClick={() => onChange('')}>حذف</button>}
      </div>
      {pick && <MediaPicker onClose={() => setPick(false)} onPick={(u) => { onChange(u); setPick(false); }} />}
    </div>
  );
}
