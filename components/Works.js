'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TOOTH } from '@/lib/config';
import { imgProps } from '@/lib/img';

function Lightbox({ list, index, onClose, onGo }) {
  const w = list[index];
  const ba = useRef(null);
  const hasBA = !!(w.image && w.image_before);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onGo(1);    // در راست‌به‌چپ، چپ = بعدی
      if (e.key === 'ArrowRight') onGo(-1);
    };
    addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; window.__lenis?.start(); removeEventListener('keydown', k); };
  }, [onClose, onGo]);

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={w.title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" className="lb-x" onClick={onClose} aria-label="بستن">✕</button>
      {list.length > 1 && <>
        <button type="button" className="lb-n r" onClick={() => onGo(-1)} aria-label="قبلی">›</button>
        <button type="button" className="lb-n l" onClick={() => onGo(1)} aria-label="بعدی">‹</button>
      </>}
      <div className="lb-box">
        {hasBA ? (
          <div className="wk-ba" dir="ltr" ref={ba} style={{ '--p': 50 }}>
            <img {...imgProps(w.image_before, '(max-width:600px) 92vw, 560px')} alt={`${w.title} — قبل`} />
            <img className="a" {...imgProps(w.image, '(max-width:600px) 92vw, 560px')} alt={`${w.title} — بعد`} />
            <span className="tg l">بعد</span><span className="tg r">قبل</span>
            <div className="hn"><i>⇆</i></div>
            <input className="rg" type="range" min="0" max="100" defaultValue="50" aria-label="مقایسه قبل و بعد"
                   onInput={(e) => ba.current.style.setProperty('--p', e.target.value)} />
          </div>
        ) : (
          <img className="lb-img" alt={w.title} {...imgProps(w.image, '(max-width:600px) 92vw, 560px')} />
        )}
        <div className="lb-cap">
          {w.category && <span className="chip">{w.category}</span>}
          <b>{w.title}</b>
          {w.description && <p>{w.description}</p>}
        </div>
      </div>
    </div>
  );
}

export default function Works({ items, categories }) {
  const [cat, setCat] = useState('');
  const [open, setOpen] = useState(null);
  const list = cat ? items.filter((i) => i.category === cat) : items;
  const go = useCallback((d) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);
  const close = useCallback(() => setOpen(null), []);

  if (!items.length) {
    return (
      <div className="wk-grid">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="wk ph" key={i} aria-hidden="true">
            <svg viewBox="0 0 100 110"><path d={TOOTH} /></svg>
            <span>نمونه‌کار به‌زودی اضافه می‌شود</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {categories.length > 0 && (
        <div className="bl-cats wk-cats">
          <button type="button" className={'chip' + (!cat ? ' on' : '')} onClick={() => setCat('')}>همه</button>
          {categories.map((c) => <button type="button" key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      )}
      <div className="wk-grid">
        {list.map((w, i) => (
          <button type="button" className="wk" key={w.id} onClick={() => setOpen(i)} aria-label={`مشاهده: ${w.title}`}>
            <span className="wk-img">{w.image ? <img alt={w.title} loading="lazy" decoding="async" {...imgProps(w.image, '(max-width:600px) 50vw, 33vw')} /> : <svg viewBox="0 0 100 110" aria-hidden="true"><path d={TOOTH} /></svg>}</span>
            <span className="wk-cap">{w.category && <small>{w.category}</small>}<b>{w.title}</b></span>
            {w.image_before && <span className="wk-badge">قبل / بعد</span>}
          </button>
        ))}
      </div>
      {open !== null && list[open] && <Lightbox list={list} index={open} onClose={close} onGo={go} />}
    </>
  );
}
