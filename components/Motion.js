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
      q('[data-split]').forEach((el) => splitIn(el, el));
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
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return <div className="sbar" aria-hidden="true" />;
}
