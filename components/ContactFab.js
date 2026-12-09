'use client';
import { useEffect, useState } from 'react';
import { CLINIC } from '@/lib/config';

const Phone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>
);

export default function ContactFab() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(false);
    const c = (e) => !e.target.closest?.('.fab') && setOpen(false);
    addEventListener('keydown', k); addEventListener('pointerdown', c);
    return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', c); };
  }, []);
  return (
    <div className={'fab' + (open ? ' open' : '')}>
      <div className="fab-menu" onClick={() => setOpen(false)}>
        <a href={`tel:${CLINIC.phone}`}>تماس تلفنی</a>
        <a href={`https://wa.me/${CLINIC.phoneIntl}`} target="_blank" rel="noopener noreferrer">واتساپ</a>
        <a href="#book">دریافت نوبت</a>
      </div>
      <button className="fab-btn" aria-expanded={open} aria-label="راه‌های ارتباط" onClick={() => setOpen(!open)}>
        {open ? <span>بستن</span> : <><Phone /><span>تماس با نورا</span></>}
      </button>
    </div>
  );
}
