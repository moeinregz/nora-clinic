import { CLINIC } from './config';
import { getSetting } from './settings';
import { DEFAULT_HOURS } from './bookingSchedule';

export function getClinicHours() {
  const days = getSetting('clinic_days').split(',').filter(Boolean).map(Number)
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  const open = getSetting('clinic_open'), close = getSetting('clinic_close');
  return open && close && days.length ? { open, close, days } : DEFAULT_HOURS;
}

// اطلاعات کلینیک = ثابت‌های config + مقدارهایی که مدیر در پنل تنظیم کرده است
export function getClinic() {
  const lat = parseFloat(getSetting('clinic_lat')), lng = parseFloat(getSetting('clinic_lng'));
  const geo = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  const name = getSetting('doctor_name').trim();
  return {
    ...CLINIC,
    instagram: getSetting('instagram_url'),
    about: getSetting('clinic_about').trim(),
    hours: getClinicHours(),
    geo,
    doctor: name ? {
      name, title: getSetting('doctor_title').trim(), license: getSetting('doctor_license').trim(),
      bio: getSetting('doctor_bio').trim(), photo: getSetting('doctor_photo'),
    } : null,
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=' + (geo ? `${geo.lat},${geo.lng}` : encodeURIComponent(CLINIC.mapQuery)),
  };
}
