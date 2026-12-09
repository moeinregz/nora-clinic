'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';

const fa = (time) => time.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);

export default function BookingActions({ id, status, date, time, times, today }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [busy, setBusy] = useState(false);

  async function update(body, message) {
    setBusy(true);
    try {
      await api(`/api/admin/bookings/${id}`, { method: 'PATCH', body });
      toast(message);
      setEditing(false);
      router.refresh();
    } catch (error) {
      toast(error.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    if (!confirm('این نوبت برای همیشه حذف شود؟')) return;
    setBusy(true);
    try {
      await api(`/api/admin/bookings/${id}`, { method: 'DELETE' });
      toast('حذف شد');
      router.refresh();
    } catch (error) {
      toast(error.message, 'err');
    } finally {
      setBusy(false);
    }
  }

  function startEditing() {
    setNewDate(date >= today ? date : today);
    setNewTime(times.includes(time) ? time : '');
    setEditing(true);
  }

  return (
    <div className="ad-row-actions">
      <select value={status} disabled={busy} onChange={(e) => {
        if (e.target.value === 'cancelled' && !confirm('نوبت لغو و ساعت برای رزرو دوباره آزاد شود؟')) return;
        update({ status: e.target.value }, 'وضعیت تغییر کرد');
      }} aria-label="وضعیت نوبت" className={'st-' + status}>
        <option value="pending">در انتظار تایید</option>
        <option value="confirmed">تایید شده</option>
        <option value="done">انجام شد</option>
        <option value="cancelled">لغو شده</option>
      </select>
      {status !== 'cancelled' && (
        <>
          <button type="button" className="ad-danger" disabled={busy} onClick={() => {
            if (confirm('نوبت لغو و ساعت برای رزرو دوباره آزاد شود؟')) {
              update({ status: 'cancelled' }, 'نوبت لغو شد و ساعت آزاد شد');
            }
          }}>لغو و آزادسازی</button>
          {!editing && <button type="button" className="btn o" disabled={busy} onClick={startEditing}>تغییر زمان</button>}
        </>
      )}
      <button type="button" className="ad-danger" disabled={busy} onClick={del}>حذف</button>
      {editing && (
        <form className="ad-booking-edit" onSubmit={(e) => {
          e.preventDefault();
          update({ date: newDate, time: newTime }, 'زمان نوبت تغییر کرد');
        }}>
          <label>روز جدید (میلادی)<input type="date" dir="ltr" min={today} required value={newDate} onChange={(e) => setNewDate(e.target.value)} /></label>
          <label>ساعت جدید
            <select required value={newTime} onChange={(e) => setNewTime(e.target.value)}>
              <option value="">انتخاب ساعت</option>
              {times.map((t) => <option value={t} key={t}>{fa(t)}</option>)}
            </select>
          </label>
          <button className="btn" disabled={busy}>ذخیرهٔ زمان</button>
          <button type="button" className="btn o" disabled={busy} onClick={() => setEditing(false)}>انصراف</button>
        </form>
      )}
    </div>
  );
}
