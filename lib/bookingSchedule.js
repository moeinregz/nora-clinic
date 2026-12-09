export const CLINIC_TIME_ZONE = 'Asia/Tehran';
export const DEFAULT_HOURS = { open: '10:00', close: '19:00', days: [6, 0, 1, 2, 3, 4] };
export const BOOKING_WINDOW_DAYS = 30;

const DAY_MS = 86400000;
const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TIME_ZONE });
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: CLINIC_TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const pad = (n) => String(n).padStart(2, '0');

export function bookingClock(now = new Date()) {
  return { date: dateFormat.format(now), time: timeFormat.format(now) };
}

export function parseBookingDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function bookingDates(hours, now = new Date()) {
  const { date, time } = bookingClock(now);
  const today = parseBookingDate(date);
  return Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, i) => new Date(+today + i * DAY_MS))
    .filter((d, i) => hours.days.includes(d.getUTCDay()) && (i > 0 || bookingTimes(hours).some((t) => t > time)))
    .map((d) => d.toISOString().slice(0, 10));
}

export function bookingTimes({ open, close }) {
  const minutes = (clock) => {
    const [h, m] = clock.split(':').map(Number);
    return h * 60 + m;
  };
  const times = [];
  for (let t = minutes(open); t + 30 <= minutes(close); t += 30) {
    times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  }
  return times;
}

export function bookingDateError(date, hours, today) {
  const day = parseBookingDate(date);
  if (!day) return 'تاریخ نامعتبر است';
  const difference = (day - parseBookingDate(today)) / DAY_MS;
  if (difference < 0 || difference > BOOKING_WINDOW_DAYS) return 'این تاریخ قابل رزرو نیست';
  if (!hours.days.includes(day.getUTCDay())) return 'کلینیک در این روز پذیرش ندارد';
  return '';
}
