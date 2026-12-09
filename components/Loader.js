'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { CLINIC, TOOTH } from '@/lib/config';

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

// لودر سینمایی: دندان با درصد پر می‌شود، منتظر فونت و صحنه‌ی سه‌بعدی می‌ماند،
// بعد پرده‌ی دو‌تکه باز می‌شود و رویداد «nora:intro» برای شروع صحنه‌ی اول ارسال می‌شود.
export default function Loader() {
  const root = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const fire = () => {
      window.__noraIntro = true;
      window.dispatchEvent(new Event('nora:intro'));
    };
    let seen = false;
    try { seen = sessionStorage.getItem('nora-seen') === '1'; } catch {}
    if (seen || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      document.documentElement.classList.add('ready');
      setGone(true); fire(); return;
    }

    let dead = false;
    document.body.style.overflow = 'hidden';
    const el = root.current;
    const st = { v: 0 };
    const num = el.querySelector('.ld-n');
    const rect = el.querySelector('.ld-clip');
    const line = el.querySelector('.ld-ln i');
    const render = () => {
      num.textContent = fa(Math.round(st.v));
      rect.setAttribute('y', String(110 - 1.1 * st.v));
      line.style.transform = `scaleX(${st.v / 100})`;
    };

    const ctx = gsap.context(() => {
      gsap.from('.ld-c > *', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' });
      gsap.to(st, { v: 88, duration: 0.9, ease: 'power2.out', onUpdate: render });

      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      Promise.all([wait(900), Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(1500)])]).then(() => {
        if (dead) return;
        gsap.to(st, {
          v: 100, duration: 0.3, ease: 'power1.inOut', overwrite: true, onUpdate: render,
          onComplete: () => {
            if (dead) return;
            const tl = gsap.timeline({
              onComplete: () => {
                document.body.style.overflow = '';
                try { sessionStorage.setItem('nora-seen', '1'); } catch {}
                setGone(true);
              },
            });
            tl.to('.ld-c', { y: -40, opacity: 0, duration: 0.35, ease: 'power2.in' })
              .to('.ld-a', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '>-0.05')
              .to('.ld-b', { yPercent: 100, duration: 0.8, ease: 'expo.inOut' }, '<')
              .add(fire, '<+0.25');
          },
        });
      });
    }, el);

    return () => { dead = true; ctx.revert(); document.body.style.overflow = ''; };
  }, []);

  if (gone) return null;
  return (
    <div className="ld" ref={root} aria-hidden="true">
      <div className="ld-a" /><div className="ld-b" />
      <div className="ld-c">
        <svg viewBox="0 0 100 110" className="ld-svg">
          <defs><clipPath id="ldc"><rect className="ld-clip" x="0" y="110" width="100" height="110" /></clipPath></defs>
          <path d={TOOTH} fill="#5EEAD4" clipPath="url(#ldc)" />
          <path d={TOOTH} fill="none" stroke="#5EEAD4" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
        <b className="ld-n">۰</b>
        <span className="ld-w">{CLINIC.brand}</span>
        <div className="ld-ln"><i /></div>
      </div>
    </div>
  );
}
