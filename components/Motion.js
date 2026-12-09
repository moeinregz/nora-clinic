'use client';
import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const q = (s, r = document) => [...r.querySelectorAll(s)];

// شکستن متن به کلمه (نه حرف؛ حروف فارسی به‌هم می‌چسبند)
function splitWords(el, cls) {
  if (el.dataset.sp) return;
  el.dataset.sp = '1';
  const nodes = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach((n) => {
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((p) => {
      if (!p.trim()) { f.append(p); return; }
      const o = document.createElement('span'); o.className = cls;
      const i = document.createElement('span'); i.textContent = p;
      o.append(i); f.append(o);
    });
    n.replaceWith(f);
  });
}

export default function Motion() {
  useEffect(() => {
    const H = document.documentElement;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { H.classList.remove('motion'); return; }

    ScrollTrigger.config({ ignoreMobileResize: true });
    q('[data-split]').forEach((el) => splitWords(el, 'sw'));

    // ---------- اسکرول نرم ----------
    const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), touchMultiplier: 1.4 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const cleanups = [];
    const ease3 = (t) => 1 - Math.pow(1 - t, 3);

    const rail = q('.rail')[0], railT = q('.rail-t')[0], railSkip = q('.rail-skip')[0];
    let activePin = null;

    // «ریل راهنما»: وقتی صفحه روی یک بخش قفل است، درصد پیشرفت و دکمه‌ی «رد شدن» نشان می‌دهد
    const watch = (pin, label) => ScrollTrigger.create({
      start: () => pin.start, end: () => pin.end,
      onToggle: (s) => {
        if (s.isActive) { activePin = pin; railT.textContent = label; rail.classList.add('on'); }
        else if (activePin === pin) { activePin = null; rail.classList.remove('on'); }
      },
      onUpdate: (s) => { if (activePin === pin) rail.style.setProperty('--rp', s.progress.toFixed(3)); },
    });
    const onSkip = () => { if (activePin) lenis.scrollTo(activePin.end + 6, { duration: 1.3, easing: ease3 }); };
    railSkip.addEventListener('click', onSkip);
    cleanups.push(() => railSkip.removeEventListener('click', onSkip));

    // ورود نرم به بخش‌های قفل‌شونده: قبل از قفل شدن، کم‌کم بزرگ و پررنگ می‌شوند
    const enter = (sel) => {
      const el = q(sel)[0];
      if (!el) return;
      gsap.fromTo(el, { scale: 0.95, opacity: 0.25 }, {
        scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'top top', scrub: true },
      });
    };
    const splitIn = (el, trig) => {
      const w = q('.sw>span', el);
      gsap.set(w, { yPercent: 115 });
      gsap.to(w, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: trig, start: trig === el ? 'top 88%' : 'top 60%', once: true } });
    };

    const ctx = gsap.context(() => {
      const hd = q('.hd')[0], bar = q('.sbar')[0];

      lenis.on('scroll', (l) => {
        if (bar) bar.style.transform = `scaleX(${l.progress || 0})`;
        hd?.classList.toggle('sc', l.scroll > 12);
        if (l.direction === 1 && l.scroll > 500) hd?.classList.add('up');
        else if (l.direction === -1) hd?.classList.remove('up');
      });
      // ================= ۵) طراحی لبخند =================
      const sm = q('.sm')[0];
      if (sm) {
        const ba = q('[data-ba]', sm)[0], inp = q('input', ba)[0], o = { p: 6 };
        splitIn(q('h2', sm)[0], sm);
        enter('.sm-in');
        ba.style.setProperty('--p', 6); inp.value = 6;
        gsap.set(ba, { scale: 0.88 });
        const mm = gsap.matchMedia();
        mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, (c) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: sm, start: 'top top', end: '+=' + (c.conditions.desk ? 130 : 95) + '%', pin: true, scrub: true, anticipatePin: 1 },
          });
          tl.to(ba, { scale: 1, duration: 0.25, ease: 'power2.out' }, 0)
            .fromTo(o, { p: 6 }, {
              p: 94, duration: 1, ease: 'none',
              onUpdate: () => { ba.style.setProperty('--p', o.p.toFixed(1)); inp.value = o.p; },
            }, 0.1);
          const w = watch(tl.scrollTrigger, 'طراحی لبخند');
          return () => w.kill();
        });
        cleanups.push(() => mm.revert());
      }

      // ================= بقیه‌ی تیترها و محتوا (بعد از قفل‌ها ساخته می‌شوند تا موقعیتشان درست محاسبه شود) =================
      q('[data-split]').forEach((el) => { if (!el.closest('.sm')) splitIn(el, el); });
      q('[data-fade]').forEach((el) => {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: +el.dataset.fade || 0, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      });

      // ================= ۶) فرم نوبت =================
      const book = q('#book')[0];
      if (book) {
        gsap.fromTo(book,
          { clipPath: 'inset(14% 12% 14% 12% round 48px)', y: 60 },
          { clipPath: 'inset(0% 0% 0% 0% round 24px)', y: 0, duration: 1.3, ease: 'expo.out', clearProps: 'clipPath',
            scrollTrigger: { trigger: book, start: 'top 85%', once: true } });
      }

      // ================= ۷) فوتر =================
      const fl = q('.ftbig .fl');
      if (fl.length) {
        gsap.fromTo(fl, { yPercent: 105 }, {
          yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09,
          scrollTrigger: { trigger: '.ftbig', start: 'top 96%', once: true },
        });
      }

    });

    // ---------- لینک‌های درون‌صفحه‌ای ----------
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"], a[href="/"]');
      if (!a || e.defaultPrevented) return;
      const id = a.getAttribute('href');
      e.preventDefault();
      if (id === '#' || id === '/') lenis.scrollTo(0, { duration: 1.6 });
      else { const t = document.querySelector(id); if (t) lenis.scrollTo(t, { offset: -64, duration: 1.8 }); }
    };
    document.addEventListener('click', onClick);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    addEventListener('load', onLoad);

    return () => {
      removeEventListener('load', onLoad);
      document.removeEventListener('click', onClick);
      cleanups.forEach((f) => f());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return (
    <>
      <div className="sbar" aria-hidden="true" />
      <div className="rail" role="group" aria-label="پیشرفت این بخش">
        <svg viewBox="0 0 36 36" className="rail-ring" aria-hidden="true">
          <circle cx="18" cy="18" r="15" />
          <circle className="rail-v" cx="18" cy="18" r="15" pathLength="1" />
        </svg>
        <span className="rail-t" />
        <button type="button" className="rail-skip">رد شدن</button>
      </div>
    </>
  );
}
