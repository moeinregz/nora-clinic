'use client';
import { useRef } from 'react';
import { imgProps } from '@/lib/img';

function Smile({ a }) {
  const id = a ? 'ga' : 'gb';
  return (
    <svg viewBox="0 0 400 220" className="sm" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {a ? <><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d4f4ee" /></>
             : <><stop offset="0" stopColor="#eadc9c" /><stop offset="1" stopColor="#bf9f45" /></>}
        </linearGradient>
      </defs>
      <path d="M20 70Q200 -10 380 70Q380 190 200 205Q20 190 20 70Z" fill="#a14258" />
      <path d="M50 85Q200 20 350 85Q340 170 200 185Q60 170 50 85Z" fill="#3b0f1c" />
      {Array.from({ length: 8 }, (_, i) => {
        const t = (i - 3.5) / 3.5, x = 62 + i * 36, y = 62 + t * t * 28;
        return <rect key={i} x={x} y={y} width="34" height={52 + (1 - t * t) * 8} rx="14" fill={`url(#${id})`}
                     transform={`rotate(${t * 7} ${x + 17} ${y})`} />;
      })}
      {!a && [[98, 100], [170, 92], [236, 104], [300, 98]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="9" ry="12" fill="#7a5a14" opacity=".25" />))}
      {a && [[96, 70, 1], [200, 40, 1.3], [304, 70, 1], [150, 160, .8], [262, 158, .8]].map(([x, y, k], i) => (
        <g className="spk-w" key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <path className="spk" style={{ animationDelay: `${i * -0.5}s` }} d="M0-12L3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

// موقعیت دستگیره با متغیر CSS ‎--p‎ (۰ تا ۱۰۰) کنترل می‌شود؛
// اگر تصویر «قبل» و «بعد» از پنل گذاشته شده باشد، همان‌ها نمایش داده می‌شوند؛ وگرنه تصویر گرافیکی
export default function BeforeAfter({ before = '', after = '' }) {
  const box = useRef(null);
  const set = (v) => box.current?.style.setProperty('--p', v);
  const real = !!(before && after);
  return (
    <div className={'ba' + (real ? ' real' : '')} dir="ltr" ref={box} data-ba style={{ '--p': 50 }}>
      <div className="bl">{real ? <img {...imgProps(before, '(max-width:600px) 90vw, 560px')} alt="قبل از درمان" loading="lazy" decoding="async" draggable="false" /> : <Smile a={false} />}</div>
      <div className="bl a">{real ? <img {...imgProps(after, '(max-width:600px) 90vw, 560px')} alt="بعد از درمان" loading="lazy" decoding="async" draggable="false" /> : <Smile a />}</div>
      <span className="tg l">بعد</span><span className="tg r">قبل</span>
      <div className="hn"><i>⇆</i></div>
      <input className="rg" type="range" min="0" max="100" defaultValue="50"
             aria-label="مقایسه قبل و بعد" onInput={(e) => set(e.target.value)} />
    </div>
  );
}
