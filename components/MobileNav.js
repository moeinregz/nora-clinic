'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CLINIC } from '@/lib/config';

const LINKS = [
  ['خدمات', '#services'],
  ['چرا نورا', '#why'],
  ['طراحی لبخند', '#smile'],
  ['نمونه‌کارها', '#works'],
  ['ریلز', '#reels'],
  ['مراحل نوبت‌گیری', '#steps'],
  ['وبلاگ', '/blog'],
  ['آدرس و تماس', '#contact'],
];

export default function MobileNav({ links = LINKS }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const k = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', k); };
  }, [open]);

  const go = (e, href) => {
    if (href.startsWith('/')) return; // صفحه‌ی دیگر؛ پیمایش عادی لینک
    e.preventDefault();
    setOpen(false);
    document.body.style.overflow = '';
    setTimeout(() => {
      const t = document.querySelector(href);
      if (window.__lenis && t) window.__lenis.scrollTo(t, { offset: -64, duration: 1.6 });
      else t?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const burger = (cls, label) => (
    <button className={'burger' + cls} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
      <i /><i /><i />
    </button>
  );

  return (
    <>
      {burger('', 'باز کردن منو')}
      {mounted && createPortal(
        <div className={'mnav' + (open ? ' open' : '')} aria-hidden={!open}>
          <div className="mtop">
            <span className="mbrand"><b>{CLINIC.brand}</b><small>{CLINIC.tagline}</small></span>
            {burger(' open', 'بستن منو')}
          </div>
          <nav className="mlinks">
            {links.map(([t, h], i) => (
              <a key={h} href={h} style={{ '--i': i }} onClick={(e) => go(e, h)}>{t}</a>
            ))}
          </nav>
          <div className="mact" style={{ '--i': links.length }}>
            <a className="btn o" href={`tel:${CLINIC.phone}`}>تماس</a>
            <a className="btn o" href={`https://wa.me/${CLINIC.phoneIntl}`} target="_blank" rel="noopener noreferrer">واتساپ</a>
            <a className="btn big" href="#book" onClick={(e) => go(e, '#book')}>دریافت نوبت آنلاین</a>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
