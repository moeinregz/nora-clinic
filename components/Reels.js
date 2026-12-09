'use client';
import { useEffect, useRef, useState } from 'react';
import { imgProps } from '@/lib/img';
import { TOOTH } from '@/lib/config';

const Play = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;
const Sound = ({ off }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none" />
    {off ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a8 8 0 0 1 0 11" /></>}
  </svg>
);

function Reel({ r, idx }) {
  const box = useRef(null), vid = useRef(null), paused = useRef(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const has = !!r.video;

  // وقتی کادر دیده شد پخش می‌شود (بی‌صدا)؛ وقتی از دید خارج شد متوقف می‌شود. ویدیو فقط همان لحظه بارگذاری می‌شود.
  useEffect(() => {
    if (!has) return;
    const v = vid.current;
    v.muted = true;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio > 0.55) {
        if (!v.getAttribute('src')) v.src = r.video;
        if (!calm && !paused.current) v.play().catch(() => {});
      } else v.pause();
    }, { threshold: [0, 0.55, 1] });
    io.observe(box.current);
    // فقط یک ریلز صدا داشته باشد
    const only = (e) => { if (e.detail !== idx) { v.muted = true; setMuted(true); } };
    window.addEventListener('reel-sound', only);
    return () => { io.disconnect(); window.removeEventListener('reel-sound', only); };
  }, [has, r.video, idx]);

  const toggle = () => {
    const v = vid.current;
    if (!v.getAttribute('src')) v.src = r.video;
    if (v.paused) { paused.current = false; v.play().catch(() => {}); } else { paused.current = true; v.pause(); }
  };
  const sound = (e) => {
    e.stopPropagation();
    const v = vid.current;
    v.muted = !v.muted; setMuted(v.muted);
    if (!v.muted) window.dispatchEvent(new CustomEvent('reel-sound', { detail: idx }));
  };

  return (
    <figure className="rl" ref={box}>
      <div className="rl-frame">
        {has ? (
          <>
            <video ref={vid} poster={imgProps(r.poster || undefined).src} muted loop playsInline preload="none"
                   onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle}
                   aria-label={r.title || 'ویدیوی ریلز'} />
            <button type="button" className="rl-snd" onClick={sound} aria-label={muted ? 'روشن کردن صدا' : 'قطع صدا'}><Sound off={muted} /></button>
            {!playing && <button type="button" className="rl-play" onClick={toggle} aria-label="پخش"><Play /></button>}
          </>
        ) : (
          <div className="rl-ph" aria-hidden="true">
            <svg viewBox="0 0 100 110"><path d={TOOTH} /></svg>
            <span>ویدیو به‌زودی اضافه می‌شود</span>
          </div>
        )}
      </div>
      {has && (r.title || r.link) && (
        <figcaption>
          {r.title && <b>{r.title}</b>}
          {r.link && <a href={r.link} target="_blank" rel="noopener noreferrer">مشاهده در اینستاگرام</a>}
        </figcaption>
      )}
    </figure>
  );
}

export default function Reels({ items }) {
  const list = items.length ? items : [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  return (
    <div className="rl-row">
      {list.map((r, i) => <Reel key={r.id} r={r} idx={i} />)}
    </div>
  );
}
