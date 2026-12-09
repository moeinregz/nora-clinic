'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';
import ImageField from './ImageField';
import BeforeAfter from '../BeforeAfter';

export default function BeforeAfterManager({ initial }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function save(next = v) {
    setBusy(true);
    try { await api('/api/admin/before-after', { method: 'PUT', body: next }); toast('ذخیره شد'); router.refresh(); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  }

  return (
    <div className="ad-two">
      <div className="ad-box">
        <ImageField label="تصویر «قبل» از درمان" value={v.before} onChange={(u) => setV({ ...v, before: u })} />
        <ImageField label="تصویر «بعد» از درمان" value={v.after} onChange={(u) => setV({ ...v, after: u })} />
        <p className="ad-hint">برای نتیجه‌ی بهتر، هر دو عکس هم‌اندازه و از یک زاویه باشند (افقی، حدود ۴۰۰×۲۳۰ یا ۱۶۰۰×۹۲۰).</p>
        <label className="ad-l" htmlFor="bac">توضیح زیر تصویر (اختیاری)</label>
        <input id="bac" maxLength={160} value={v.caption} onChange={(e) => setV({ ...v, caption: e.target.value })} placeholder="مثلاً: لمینت سرامیکی، ۶ دندان جلو" />
        <div className="ad-actions">
          <button type="button" className="btn" disabled={busy} onClick={() => save()}>ذخیره</button>
          {(initial.before || initial.after) && (
            <button type="button" className="btn o ad-danger" disabled={busy}
              onClick={() => { if (confirm('تصاویر برداشته شود و تصویر گرافیکی پیش‌فرض نمایش داده شود؟')) { const n = { before: '', after: '', caption: '' }; setV(n); save(n); } }}>
              برگشت به تصویر گرافیکی
            </button>
          )}
        </div>
      </div>
      <div className="ad-box">
        <b>پیش‌نمایش</b>
        <BeforeAfter before={v.before && v.after ? v.before : ''} after={v.before && v.after ? v.after : ''} />
        <p className="ad-hint">
          {v.before && v.after ? 'دستگیره را بکشید تا مقایسه را ببینید.' : 'تا وقتی هر دو تصویر را نگذارید، در سایت تصویر گرافیکی نمونه نمایش داده می‌شود.'}
        </p>
      </div>
    </div>
  );
}
