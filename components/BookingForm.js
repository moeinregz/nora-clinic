'use client';

import { useEffect, useRef, useState } from 'react';
import { CLINIC } from '@/lib/config';
import { bookingDates, CLINIC_TIME_ZONE } from '@/lib/bookingSchedule';
import { bookingAttribution, track } from '@/lib/attribution';

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const toEn = (s) => s.replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
const jf = (date, options) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  ...options, timeZone: CLINIC_TIME_ZONE,
}).format(new Date(date + 'T12:00:00Z'));

export default function BookingForm({ services, hours }) {
  const [days, setDays] = useState([]);
  const [step, setStep] = useState(0);
  const [sv, setSv] = useState(null);
  const [day, setDay] = useState(null);
  const [tm, setTm] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', note: '' });
  const [slots, setSlots] = useState(null);
  const [retry, setRetry] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const first = useRef(true);
  const started = useRef(false);

  // روزها فقط روی کلاینت ساخته می‌شوند (جلوگیری از hydration mismatch)
  useEffect(() => setDays(bookingDates(hours)), [hours]);

  // اسکرول نرم هنگام تغییر مرحله (نه در اولین رندر)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = document.getElementById('book');
    if (!el) return;
    el.querySelector('[data-booking-heading]')?.focus({ preventScroll: true });
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -86 });
    else el.scrollIntoView({ block: 'start' });
  }, [step]);

  const selectedDate = days[day];
  useEffect(() => {
    if (step !== 1 || !selectedDate) return;
    const controller = new AbortController();
    fetch(`/api/slots?date=${selectedDate}`, { cache: 'no-store', signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        if (!controller.signal.aborted) setSlots({ date: selectedDate, ...data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setSlots({ date: selectedDate, error: error instanceof TypeError ? 'ارتباط با سرور برقرار نشد.' : error.message });
      });
    return () => controller.abort();
  }, [selectedDate, retry, step]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function next() {
    setErr('');
    if (step === 1 && !slots?.available?.includes(tm)) return;
    if (step === 2) {
      const phone = toEn(form.phone.trim());
      if (form.name.trim().length < 3) return setErr('لطفاً نام خود را وارد کنید');
      if (!/^09\d{9}$/.test(phone)) return setErr('شماره موبایل معتبر نیست (مثال: 09123456789)');
    }
    if (step === 3) return submit();
    setStep((s) => s + 1);
  }

  function back() {
    setErr('');
    setStep((s) => s - 1);
  }

  async function submit() {
    setBusy(true);
    setErr('');
    try {
      const date = selectedDate;
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: services[sv].id,
          date,
          time: tm,
          name: form.name.trim(),
          phone: toEn(form.phone.trim()),
          note: form.note.trim(),
          attrib: bookingAttribution(),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setSlots(null);
        setTm(null);
        setStep(1);
        setErr(j.error);
        return;
      }
      if (!res.ok) return setErr(j.error || 'خطایی رخ داد، دوباره تلاش کنید');
      setDone({
        code: j.code,
        name: form.name.trim(),
        service: services[sv].title,
        dateLabel: jf(days[day], { weekday: 'long', day: 'numeric', month: 'long' }),
        time: tm,
      });
      track('booking_submit');
      setStep(4);
    } catch {
      setErr('ارتباط با سرور برقرار نشد');
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setStep(0); setSv(null); setDay(null); setTm(null);
    setForm((f) => ({ ...f, note: '' }));
    setDone(null); setErr('');
  }

  // ---------- مرحله‌ی آخر ----------
  if (step === 4 && done) {
    const msg =
      `سلام، درخواست نوبت:\nنام: ${done.name}\nخدمت: ${done.service}\n` +
      `تاریخ: ${done.dateLabel}\nساعت: ${fa(done.time)}\nکد پیگیری: ${done.code}`;
    return (
      <div className="ok">
        <div className="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
        <h2 data-booking-heading tabIndex={-1}>نوبت شما ثبت شد</h2>
        <p className="sub">
          {done.name} عزیز، نوبت {done.service} در <b>{done.dateLabel}</b> ساعت <b>{fa(done.time)}</b>
        </p>
        <div className="sum booking-code">
          <span>کد پیگیری</span>
          <div className="code">{done.code}</div>
        </div>
        <p className="sub" style={{ marginTop: 12 }}>
          هنگام مراجعه، <b>کد پیگیری</b> را به منشی کلینیک بگویید (آن را یادداشت یا اسکرین‌شات کنید).
        </p>
        <p className="sub" style={{ marginTop: 16 }}>
          برای قطعی‌شدن، درخواست را با یک لمس برای منشی کلینیک بفرستید:
        </p>
        <div className="booking-actions">
          <a className="btn" target="_blank" rel="noopener noreferrer"
             href={`https://wa.me/${CLINIC.phoneIntl}?text=${encodeURIComponent(msg)}`}>
            ارسال از طریق واتساپ
          </a>
          <a className="btn o" href={`sms:${CLINIC.phone}?&body=${encodeURIComponent(msg)}`}>پیامک</a>
          <a className="btn o" href={`tel:${CLINIC.phone}`}>تماس با کلینیک</a>
        </div>
        <p style={{ marginTop: 20 }}>
          <a href="#" onClick={(e) => { e.preventDefault(); reset(); }}
             style={{ color: 'var(--pr)', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 5 }}>
            ثبت نوبت جدید
          </a>
        </p>
      </div>
    );
  }

  const canNext = [sv !== null, slots?.date === selectedDate && slots?.available?.includes(tm), true, true][step];

  return (
    <>
      <div className="steps">
        {[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}
      </div>

      <div key={step} className="stepin">
      {step === 0 && (
        <>
          <b className="lbl" data-booking-heading tabIndex={-1}>۱. نوع خدمت را انتخاب کنید</b>
          <div className="opts">
            {services.map((s, i) => (
              <button key={s.id} className={`opt ${sv === i ? 'sel' : ''}`}
                      onClick={() => { setSv(i); if (!started.current) { started.current = true; track('booking_start'); } }}>
                {s.title}
                <small>{fa(s.duration_min)} دقیقه</small>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <b className="lbl" data-booking-heading tabIndex={-1}>۲. روز مراجعه</b>
          <div className="days">
            {days.map((d, i) => (
              <button key={d} className={`opt ${day === i ? 'sel' : ''}`}
                      onClick={() => { if (day !== i) setSlots(null); setDay(i); setTm(null); setErr(''); }}>
                <small>{jf(d, { weekday: 'short' })}</small>
                <b>{jf(d, { day: 'numeric' })}</b>
                <small>{jf(d, { month: 'short' })}</small>
              </button>
            ))}
          </div>
          {day !== null && (
            <>
              <b className="lbl">ساعت مراجعه</b>
              {slots?.date !== selectedDate ? <p role="status">در حال دریافت ساعت‌ها…</p> : slots.error ? (
                <div><p role="alert">{slots.error}</p><button className="btn o" onClick={() => { setSlots(null); setRetry((n) => n + 1); }}>تلاش دوباره</button></div>
              ) : (
                <>
                  {!slots.available.length && <p role="status">برای این روز ساعت آزادی باقی نمانده است.</p>}
                  <div className="opts time-options">
                    {slots.times.map((t) => (
                      <button key={t} className={`opt ${tm === t ? 'sel' : ''}`}
                              disabled={!slots.available.includes(t)} onClick={() => setTm(t)}>
                        {fa(t)}{slots.taken.includes(t) && <small>رزرو شده</small>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {step === 2 && (
        <>
          <b className="lbl" data-booking-heading tabIndex={-1}>۳. مشخصات شما</b>
          <div className="row">
            <div><input aria-label="نام و نام خانوادگی" autoComplete="name" maxLength={80} placeholder="نام و نام خانوادگی" value={form.name} onChange={set('name')} /></div>
            <div>
              <input type="tel" aria-label="شماره موبایل" autoComplete="tel-national" inputMode="tel" dir="ltr" style={{ textAlign: 'right' }}
                     placeholder="شماره موبایل (09xxxxxxxxx)" value={form.phone} onChange={set('phone')} />
            </div>
          </div>
          <textarea aria-label="توضیحات یا مشکل شما (اختیاری)" maxLength={500} rows={3} placeholder="توضیحات یا مشکل شما (اختیاری)" value={form.note} onChange={set('note')} />
        </>
      )}

      {step === 3 && (
        <>
          <b className="lbl" data-booking-heading tabIndex={-1}>۴. بررسی و تایید نهایی</b>
          <div className="sum">
            <div><span>بیمار</span><b>{form.name.trim()}</b></div>
            <div><span>موبایل</span><b dir="ltr">{fa(toEn(form.phone.trim()))}</b></div>
            <div><span>خدمت</span><b>{services[sv].title}</b></div>
            <div><span>تاریخ</span><b>{jf(days[day], { weekday: 'long', day: 'numeric', month: 'long' })}</b></div>
            <div><span>ساعت</span><b>{fa(tm)}</b></div>
          </div>
        </>
      )}

      </div>

      <p className="err" role="alert">{err}</p>

      <div className="nav">
        {step > 0 && <button className="btn o" disabled={busy} onClick={back}>قبلی</button>}
        <button className="btn" disabled={!canNext || busy} onClick={next}>
          {busy && <i className="spin" aria-hidden="true" />}
          {step === 3 ? (busy ? 'در حال ثبت…' : 'تایید و ثبت نوبت') : 'ادامه'}
        </button>
      </div>
    </>
  );
}
