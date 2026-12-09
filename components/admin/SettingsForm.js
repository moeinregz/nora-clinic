'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';
import { toast } from './Toast';
import ImageField from './ImageField';
import { DAYS_FA, WEEK_ORDER } from '@/lib/clinicFormat';

export default function SettingsForm({ initial }) {
  const router = useRouter();
  const [v, setV] = useState({ ...initial, current_password: '', new_password: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }));
  const toggleDay = (d) => setV((x) => ({ ...x, clinic_days: x.clinic_days.includes(d) ? x.clinic_days.filter((n) => n !== d) : [...x.clinic_days, d] }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/admin/settings', { method: 'PUT', body: v });
      toast(v.new_password ? 'تنظیمات و رمز جدید ذخیره شد' : 'تنظیمات ذخیره شد');
      setV((x) => ({ ...x, current_password: '', new_password: '' }));
      router.refresh();
    } catch (x) { toast(x.message, 'err'); }
    setBusy(false);
  }

  return (
    <form className="ad-form" onSubmit={save}>
      <div className="ad-box">
        <b>سایت و شبکه‌های اجتماعی</b>
        <label className="ad-l" htmlFor="su">آدرس کامل سایت (برای سئو، نقشه‌ی سایت و RSS)</label>
        <input id="su" dir="ltr" placeholder="https://example.com" value={v.site_url} onChange={set('site_url')} />
        <label className="ad-l" htmlFor="ig">لینک صفحه‌ی اینستاگرام</label>
        <input id="ig" dir="ltr" placeholder="https://www.instagram.com/your_page" value={v.instagram_url} onChange={set('instagram_url')} />
      </div>

      <div className="ad-box">
        <b>روزها و ساعت‌های نوبت‌گیری</b>
        <p className="ad-hint">این برنامه ساعت‌های قابل رزرو را تعیین می‌کند و در سایت نمایش داده می‌شود. هر نوبت در یکی از بازه‌های ۳۰ دقیقه‌ای شروع می‌شود.</p>
        <div className="ad-days">
          {WEEK_ORDER.map((d) => (
            <label key={d} className="ad-check"><input type="checkbox" checked={v.clinic_days.includes(d)} onChange={() => toggleDay(d)} /> {DAYS_FA[d]}</label>
          ))}
        </div>
        <div className="ad-two2">
          <div><label className="ad-l" htmlFor="co">ساعت شروع</label><input id="co" type="time" dir="ltr" value={v.clinic_open} onChange={set('clinic_open')} /></div>
          <div><label className="ad-l" htmlFor="cc">ساعت پایان</label><input id="cc" type="time" dir="ltr" value={v.clinic_close} onChange={set('clinic_close')} /></div>
        </div>
        <div className="ad-two2">
          <div><label className="ad-l" htmlFor="la">عرض جغرافیایی</label><input id="la" dir="ltr" placeholder="35.8040" value={v.clinic_lat} onChange={set('clinic_lat')} /></div>
          <div><label className="ad-l" htmlFor="ln">طول جغرافیایی</label><input id="ln" dir="ltr" placeholder="51.4290" value={v.clinic_lng} onChange={set('clinic_lng')} /></div>
        </div>
        <p className="ad-hint">مختصات را از Google Maps بگیرید: روی محل کلینیک راست‌کلیک کنید و عدد بالای منو را کپی کنید.</p>
      </div>

      <div className="ad-box">
        <b>درباره‌ی کلینیک و پزشک (صفحه‌ی «درباره‌ی ما»)</b>
        <p className="ad-hint">برای محتوای پزشکی، معرفی پزشک (نام، تخصص، سابقه) هم به اعتماد کاربر و هم به رتبه‌ی سایت کمک می‌کند. با پر شدن نام پزشک، صفحه‌ی /about فعال می‌شود.</p>
        <label className="ad-l" htmlFor="dn">نام پزشک</label>
        <input id="dn" value={v.doctor_name} maxLength={80} onChange={set('doctor_name')} placeholder="دکتر …" />
        <label className="ad-l" htmlFor="dt">عنوان / تخصص</label>
        <input id="dt" value={v.doctor_title} maxLength={100} onChange={set('doctor_title')} placeholder="مثلاً: دندانپزشک عمومی" />
        <label className="ad-l" htmlFor="dl">شماره‌ی نظام پزشکی (اختیاری؛ در صفحه نمایش داده می‌شود)</label>
        <input id="dl" dir="ltr" value={v.doctor_license} maxLength={40} onChange={set('doctor_license')} />
        <ImageField label="عکس پزشک" value={v.doctor_photo} onChange={(u) => setV((x) => ({ ...x, doctor_photo: u }))} />
        <label className="ad-l" htmlFor="db">معرفی پزشک (تحصیلات، سابقه، حوزه‌ی کاری)</label>
        <textarea id="db" rows={5} maxLength={1500} value={v.doctor_bio} onChange={set('doctor_bio')} />
        <label className="ad-l" htmlFor="ca">درباره‌ی کلینیک</label>
        <textarea id="ca" rows={4} maxLength={1500} value={v.clinic_about} onChange={set('clinic_about')} />
      </div>

      <div className="ad-box">
        <b>وبلاگ</b>
        <label className="ad-l" htmlFor="bt">عنوان وبلاگ</label>
        <input id="bt" value={v.blog_title} onChange={set('blog_title')} maxLength={80} />
        <label className="ad-l" htmlFor="bd">توضیح وبلاگ</label>
        <textarea id="bd" rows={3} value={v.blog_description} onChange={set('blog_description')} maxLength={200} />
      </div>

      <div className="ad-box">
        <b>تغییر رمز پنل</b>
        <p className="ad-hint">اگر نمی‌خواهید رمز را عوض کنید، این دو فیلد را خالی بگذارید. بعد از تغییر رمز، سایر دستگاه‌ها از پنل خارج می‌شوند.</p>
        <label className="ad-l" htmlFor="cp">رمز فعلی</label>
        <input id="cp" type="password" dir="ltr" autoComplete="current-password" value={v.current_password} onChange={set('current_password')} />
        <label className="ad-l" htmlFor="np">رمز جدید (حداقل ۸ کاراکتر)</label>
        <input id="np" type="password" dir="ltr" autoComplete="new-password" value={v.new_password} onChange={set('new_password')} />
      </div>
      <button className="btn big" disabled={busy}>{busy && <i className="spin" aria-hidden="true" />}ذخیره‌ی تنظیمات</button>
    </form>
  );
}
