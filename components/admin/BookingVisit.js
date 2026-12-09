'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';

const toEn = (s) =>
  String(s).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,٬،\s]/g, '');

// ثبت «مراجعه کرد» و مبلغ پرداختی (تومان) برای یک نوبت
export default function BookingVisit({ id, attended, amount }) {
  const router = useRouter();
  const [v, setV] = useState(amount != null ? String(amount) : '');
  const [busy, setBusy] = useState(false);

  async function save() {
    const n = toEn(v);
    if (n !== '' && !/^\d{1,11}$/.test(n)) return toast('مبلغ را فقط با عدد (تومان) وارد کنید', 'err');
    setBusy(true);
    try {
      await api(`/api/admin/bookings/${id}`, { method: 'PATCH', body: { attended: true, amount: n === '' ? null : Number(n) } });
      toast(attended ? 'مبلغ ذخیره شد' : 'مراجعه ثبت شد');
      router.refresh();
    } catch (x) { toast(x.message, 'err'); }
    finally { setBusy(false); }
  }

  return (
    <div className="ad-row-actions ad-visit">
      <input inputMode="numeric" dir="ltr" placeholder="مبلغ (تومان)" aria-label="مبلغ پرداختی به تومان"
             value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
      <button type="button" disabled={busy} onClick={save}>{attended ? 'ذخیره‌ی مبلغ' : 'مراجعه کرد ✓'}</button>
    </div>
  );
}
