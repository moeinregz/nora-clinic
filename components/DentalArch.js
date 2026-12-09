// قوس دندانیِ شبیه‌ساز درمان (SVG خالص). انیمیشن‌ها در Motion.js با GSAP اجرا می‌شوند.
const CREAM = ['#E9DFBE', '#EDE4C6', '#E4D8AE', '#ECE3C4', '#E8DDB6'];
const WS = [44, 46, 48, 48, 58, 58, 48, 48, 46, 44];
const HS = [66, 70, 86, 80, 92, 92, 80, 86, 70, 66];
const f = (dx) => 135 - Math.pow(dx / 250, 2) * 50;            // خط لثه (U شکل)
const fp = (dx) => (-2 * dx * 50) / (250 * 250);               // شیب

const n1 = (v) => +v.toFixed(1);
const tp = (w, h) =>
  `M${n1(-w * 0.36)} 0Q0 -8 ${n1(w * 0.36)} 0C${n1(w * 0.5)} ${n1(h * 0.3)} ${n1(w * 0.52)} ${n1(h * 0.7)} ${n1(w * 0.46)} ${n1(h * 0.9)}` +
  `Q${n1(w * 0.42)} ${h} ${n1(w * 0.3)} ${h}L${n1(-w * 0.3)} ${h}Q${n1(-w * 0.42)} ${h} ${n1(-w * 0.46)} ${n1(h * 0.9)}` +
  `C${n1(-w * 0.52)} ${n1(h * 0.7)} ${n1(-w * 0.5)} ${n1(h * 0.3)} ${n1(-w * 0.36)} 0Z`;
const gloss = (w, h) =>
  `M${n1(-w * 0.28)} ${n1(h * 0.12)}Q${n1(-w * 0.32)} ${n1(h * 0.5)} ${n1(-w * 0.2)} ${n1(h * 0.8)}L${n1(-w * 0.08)} ${n1(h * 0.8)}Q${n1(-w * 0.16)} ${n1(h * 0.5)} ${n1(-w * 0.14)} ${n1(h * 0.15)}Z`;

function layout() {
  const gap = 3, total = WS.reduce((a, b) => a + b, 0) + gap * 9;
  let x = -total / 2;
  return WS.map((w, i) => {
    const dx = (x + w / 2) * 0.95; x += w + gap;
    return { i, w, h: HS[i], x: 320 + dx, y: f(dx), ang: (Math.atan(fp(dx)) * 180 / Math.PI) * 0.6 };
  });
}

const star = (cx, cy, k = 1) =>
  `M${cx} ${cy - 11 * k}L${cx + 3 * k} ${cy - 3 * k}L${cx + 11 * k} ${cy}L${cx + 3 * k} ${cy + 3 * k}L${cx} ${cy + 11 * k}L${cx - 3 * k} ${cy + 3 * k}L${cx - 11 * k} ${cy}L${cx - 3 * k} ${cy - 3 * k}Z`;

export default function DentalArch() {
  const T = layout();
  const gumPts = Array.from({ length: 23 }, (_, k) => { const dx = -275 + k * 25; return [320 + dx, f(dx) - 16]; });
  const gum = 'M' + gumPts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L');
  const gum2 = 'M' + gumPts.map(([x, y]) => `${n1(x)} ${n1(y - 9)}`).join('L');
  const wire = 'M' + T.map((t) => {
    const r = (t.ang * Math.PI) / 180, d = t.h * 0.45;
    return `${n1(t.x - Math.sin(r) * d)} ${n1(t.y + Math.cos(r) * d)}`;
  }).join('L');
  const sp = [[150, 100], [250, 78], [330, 70], [410, 78], [500, 100], [215, 255], [320, 268], [430, 255]];
  const t3 = T[3];

  return (
    <svg viewBox="0 0 640 330" role="img" aria-label="نمایش زنده‌ی درمان‌ها روی قوس دندانی">
      <defs>
        <clipPath id="tclip">
          {T.map((t) => <path key={t.i} d={tp(t.w, t.h)} transform={`translate(${n1(t.x)} ${n1(t.y)}) rotate(${n1(t.ang)})`} />)}
        </clipPath>
      </defs>

      {T.map((t) => (
        <g key={t.i} id={`th${t.i}`} transform={`translate(${n1(t.x)} ${n1(t.y)}) rotate(${n1(t.ang)})`}>
          <g className="ti">
            <g className="tb">
              <path className="tt" d={tp(t.w, t.h)} fill={CREAM[t.i % 5]} />
              <path className="tg" d={gloss(t.w, t.h)} fill="#fff" opacity=".4" />
              <path className="to" d={tp(t.w, t.h)} fill="none" stroke="rgba(11,31,34,.25)" strokeWidth="1.2" />
            </g>
            {t.i >= 2 && t.i <= 7 && (
              <path className="vs" d={tp(t.w * 1.08, t.h * 1.05)} fill="#fff" stroke="#BDEBE3" strokeWidth="1.5" opacity="0" />
            )}
            {t.i === 6 && <circle className="cv" cx={n1(t.w * 0.1)} cy={n1(t.h * 0.5)} r="8" fill="#5b4521" opacity="0" />}
            {t.i === 5 && <path className="cr" d={tp(t.w * 1.04, t.h * 1.02)} fill="#fff" stroke="#E3B94E" strokeWidth="2.4" opacity="0" />}
            <rect className="br" x="-6" y={n1(t.h * 0.45 - 6)} width="12" height="12" rx="3" fill="#E6EFF0" stroke="#7E979C" strokeWidth="1.2" opacity="0" />
          </g>
        </g>
      ))}

      <path id="wire" className="sv-wire" d={wire} pathLength="1" fill="none" stroke="#C7D6D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <path d={gum} fill="none" stroke="#C24D66" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
      <path d={gum2} fill="none" stroke="#DA6F85" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />

      <g transform={`translate(${n1(t3.x)} ${n1(t3.y - 16)})`}>
        <g id="scw" opacity="0">
          <rect x="-8" y="-30" width="16" height="58" rx="3" fill="#A9BEC2" />
          {[-20, -10, 0, 10, 20].map((y) => <path key={y} d={`M-8 ${y}H8`} stroke="#6E8A90" strokeWidth="2" />)}
          <rect x="-11" y="-42" width="22" height="12" rx="3" fill="#8EA7AC" />
        </g>
      </g>

      {sp.map(([x, y], i) => <path key={i} className="sp" d={star(x, y, i % 3 === 0 ? 1.2 : 0.9)} fill="#fff" opacity="0" />)}

      <g clipPath="url(#tclip)"><rect className="wipe" x="-90" y="60" width="64" height="260" fill="#fff" opacity="0" transform="skewX(-16)" /></g>
    </svg>
  );
}
