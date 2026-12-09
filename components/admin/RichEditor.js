'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, uploadImage, uploadWithProgress } from './api';
import { toast } from './Toast';
import MediaPicker from './MediaPicker';

// ویرایشگر کامل مقاله (شبیه ویرایشگر کلاسیک وردپرس)
// خروجی HTML در سرور دوباره پاک‌سازی می‌شود (lib/blog.js → cleanHtml)

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BLOCKS = [['p', 'پاراگراف'], ['h1', 'عنوان ۱ (H1)'], ['h2', 'عنوان ۲ (H2)'], ['h3', 'عنوان ۳ (H3)'], ['h4', 'عنوان ۴ (H4)'], ['h5', 'عنوان ۵ (H5)'], ['h6', 'عنوان ۶ (H6)'], ['pre', 'کد (پیش‌قالب)'], ['blockquote', 'نقل‌قول']];
const BLOCK_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'PRE', 'BLOCKQUOTE', 'LI', 'TD', 'TH', 'FIGCAPTION', 'DIV', 'SUMMARY']);
const SIZES = [['', 'اندازه‌ی متن'], ['2', 'کوچک'], ['3', 'عادی'], ['4', 'متوسط'], ['5', 'بزرگ'], ['6', 'خیلی بزرگ'], ['7', 'عظیم']];
const COLORS = ['#000000', '#434343', '#666666', '#999999', '#ffffff', '#b42318', '#dc2626', '#ea580c', '#d97706', '#ca8a04', '#16a34a', '#0f766e', '#0891b2', '#2563eb', '#4f46e5', '#7c3aed', '#c026d3', '#db2777', '#fde68a', '#bbf7d0', '#bae6fd', '#fbcfe8', '#e9d5ff', '#fed7aa'];
const CHARS = [['‌', 'نیم‌فاصله'], ['«', ''], ['»', ''], ['…', ''], ['–', ''], ['—', ''], ['×', ''], ['÷', ''], ['±', ''], ['°', ''], ['٪', ''], ['%', ''], ['©', ''], ['®', ''], ['™', ''], ['€', ''], ['$', ''], ['←', ''], ['→', ''], ['↑', ''], ['↓', ''], ['✓', ''], ['✗', ''], ['★', ''], ['☆', ''], ['•', ''], ['¶', ''], ['§', ''], ['½', ''], ['¼', ''], ['²', ''], ['³', ''], ['≤', ''], ['≥', ''], ['≠', ''], ['∞', '']];
const ALIGNS = [['align-right', 'راست'], ['align-center', 'وسط'], ['align-left', 'چپ'], ['align-none', 'بدون تراز']];
const WIDTHS = [['size-100', 'کامل'], ['size-75', '۷۵٪'], ['size-50', '۵۰٪'], ['size-25', '۲۵٪']];

// ---------- آیکون‌ها (SVG ساده) ----------
const P = {
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z',
  italic: 'M10 5h8M6 19h8M14 5l-4 14',
  underline: 'M7 4v7a5 5 0 0 0 10 0V4M5 20h14',
  strike: 'M5 12h14M16 6.5A4 3 0 0 0 8 7c0 4 9 3 9 8a4.5 3.5 0 0 1-9 .5',
  sup: 'M4 7l8 10M12 7l-8 10M16 4h3l-3 4h3', sub: 'M4 6l8 10M12 6l-8 10M16 15h3l-3 4h3',
  ar: 'M4 6h16M10 10h10M4 14h16M10 18h10', ac: 'M4 6h16M7 10h10M4 14h16M7 18h10', al: 'M4 6h16M4 10h10M4 14h16M4 18h10', aj: 'M4 6h16M4 10h16M4 14h16M4 18h16',
  ul: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', ol: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M3.5 14.5c.5-1 2.5-1 2.5.3 0 1-2.5 2-2.5 3.2h2.6',
  indent: 'M4 6h16M10 10h10M10 14h10M4 18h16M4 9.5l3 2.5-3 2.5', outdent: 'M4 6h16M10 10h10M10 14h10M4 18h16M7 9.5l-3 2.5 3 2.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  unlink: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9.5h.01', video: 'M4 6h12v12H4zM16 10l4-2.5v9L16 14',
  table: 'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14',
  quote: 'M6 17c-1.5 0-2-1.5-2-3 0-3 2-6 5-7M15 17c-1.5 0-2-1.5-2-3 0-3 2-6 5-7',
  code: 'M9 7l-5 5 5 5M15 7l5 5-5 5', pre: 'M4 4h16v16H4zM8 10l-2 2 2 2M16 10l2 2-2 2M13 9l-2 6',
  hr: 'M3 12h18', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  clear: 'M6 5h12M12 5l-4 14M4 20l16-16', color: 'M6 18L12 4l6 14M8.5 13h7', bg: 'M5 19h14M8 15l7-11 3 2-7 11H8z',
  html: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16', full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  find: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20', chars: 'M12 20V8M7 8a5 5 0 0 1 10 0M5 20h4M15 20h4',
  details: 'M4 6h16M8 10l4 4 4-4M4 18h16', notice: 'M12 3l9 16H3zM12 10v4M12 17h.01', btn: 'M3 8h18v8H3zM8 12h8',
  rtl: 'M10 4v10M14 4v10M10 4h6M9 4a3 3 0 0 0 0 6h1M8 19H20M8 19l3-2.5M8 19l3 2.5', ltr: 'M10 4v10M14 4v10M10 4h6M9 4a3 3 0 0 0 0 6h1M4 19H16M16 19l-3-2.5M16 19l-3 2.5',
};
const Ic = ({ n }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
);

function B({ onClick, title, on, children, icon, wide }) {
  return (
    <button type="button" className={'ad-tb' + (on ? ' on' : '') + (wide ? ' wide' : '')} title={title} aria-label={title} aria-pressed={on || undefined}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{icon ? <Ic n={icon} /> : children}</button>
  );
}

function Modal({ title, onClose, children, foot, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="ad-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'ad-modal-box ad-dlg' + (wide ? ' wide' : '')}>
        <div className="ad-modal-head"><b>{title}</b><button type="button" className="ad-x" onClick={onClose} aria-label="بستن">×</button></div>
        <div className="ad-dlg-body">{children}</div>
        {foot && <div className="ad-dlg-foot">{foot}</div>}
      </div>
    </div>
  );
}

// ---------- پاک‌سازی متن چسبانده‌شده (Word، Google Docs، صفحه‌های وب) ----------
const KEEP = { P: 'p', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h5', H6: 'h6', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', S: 's', STRIKE: 's', DEL: 's', SUB: 'sub', SUP: 'sup', CODE: 'code', PRE: 'pre', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', A: 'a', IMG: 'img', BR: 'br', HR: 'hr', TABLE: 'table', THEAD: 'thead', TBODY: 'tbody', TR: 'tr', TH: 'th', TD: 'td', FIGURE: 'figure', FIGCAPTION: 'figcaption', MARK: 'mark' };
const DROP = new Set(['SCRIPT', 'STYLE', 'META', 'LINK', 'TITLE', 'XML', 'svg', 'SVG', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'FORM']);
function cleanPaste(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const walk = (node, out) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) { out.append(n.textContent.replace(/ /g, ' ')); continue; }
      if (n.nodeType !== 1 || DROP.has(n.tagName)) continue;
      let tag = KEEP[n.tagName];
      const st = n.getAttribute('style') || '';
      if (n.tagName === 'B' && /font-weight\s*:\s*(normal|400)/i.test(st)) tag = null; // پوشش Google Docs
      if (n.tagName === 'DIV') tag = n.querySelector('p,div,h1,h2,h3,h4,h5,h6,ul,ol,table') ? null : 'p';
      if (!tag && n.tagName === 'SPAN') {
        let wrap = out;
        if (/font-weight\s*:\s*(bold|[6-9]00)/i.test(st)) { const x = document.createElement('strong'); wrap.append(x); wrap = x; }
        if (/font-style\s*:\s*italic/i.test(st)) { const x = document.createElement('em'); wrap.append(x); wrap = x; }
        if (/text-decoration[^;]*underline/i.test(st)) { const x = document.createElement('u'); wrap.append(x); wrap = x; }
        walk(n, wrap); continue;
      }
      if (!tag) { walk(n, out); continue; }
      const el = document.createElement(tag);
      if (tag === 'a') {
        const h = n.getAttribute('href') || '';
        if (/^(https?:|mailto:|tel:|\/|#)/i.test(h)) el.setAttribute('href', h); else { walk(n, out); continue; }
      }
      if (tag === 'img') {
        const s = n.getAttribute('src') || '';
        if (!/^(https?:)?\/\//i.test(s) && !s.startsWith('/uploads/')) continue; // تصاویر data: و فایل‌های محلی Word آپلود نمی‌شوند
        el.setAttribute('src', s); el.setAttribute('alt', n.getAttribute('alt') || '');
      }
      for (const a of ['colspan', 'rowspan']) if (n.hasAttribute(a)) el.setAttribute(a, n.getAttribute(a));
      const al = /text-align\s*:\s*(center|left|right|justify)/i.exec(st) || [, n.getAttribute('align')];
      if (al[1] && /^(p|h\d|li|td|th)$/.test(tag)) el.style.textAlign = al[1].toLowerCase();
      if (n.getAttribute('dir') === 'ltr') el.setAttribute('dir', 'ltr');
      out.append(el);
      walk(n, el);
    }
  };
  const box = document.createElement('div');
  walk(doc.body, box);
  box.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li').forEach((e) => { if (!e.textContent.trim() && !e.querySelector('img,br')) e.remove(); });
  return box.innerHTML;
}

// ---------- ابزار ویدیو ----------
export function embedUrl(u) {
  u = String(u || '').trim();
  let m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i.exec(u);
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = /aparat\.com\/(?:v\/|video\/video\/embed\/videohash\/)([\w]+)/i.exec(u);
  if (m) return `https://www.aparat.com/video/video/embed/videohash/${m[1]}/vt/frame`;
  return null;
}

export default function RichEditor({ initial = '', apiRef, onChange, onSave, placeholder }) {
  const ed = useRef(null), wrap = useRef(null), saved = useRef(null), fileIn = useRef(null);
  const [mode, setMode] = useState('visual');
  const [src, setSrc] = useState('');
  const [full, setFull] = useState(false);
  const [st, setSt] = useState({});
  const [menu, setMenu] = useState(null);    // 'color' | 'bg' | 'chars'
  const [dlg, setDlg] = useState(null);      // { type, ... }
  const [selImg, setSelImg] = useState(null); // عنصر figure/img انتخاب‌شده
  const [cell, setCell] = useState(null);    // خانه‌ی جدول فعلی
  const shiftPaste = useRef(false);

  const changed = useCallback(() => {
    const el = ed.current; if (!el) return;
    const t = el.innerText || '';
    el.classList.toggle('is-empty', !t.trim() && !el.querySelector('img,iframe,video,table,hr'));
    onChange?.(t);
  }, [onChange]);

  // آماده‌سازی محتوای ویرایشگر: ویدیو و آی‌فریم قابل تایپ نباشند
  const prepare = () => {
    ed.current.querySelectorAll('figure.wp-embed, figure.wp-video').forEach((f) => f.setAttribute('contenteditable', 'false'));
    ed.current.querySelectorAll('details').forEach((d) => d.setAttribute('open', '')); // در ویرایشگر همیشه باز
  };

  const getHTML = useCallback(() => {
    if (mode === 'html') return src;
    const c = ed.current.cloneNode(true);
    c.querySelectorAll('[contenteditable]').forEach((e) => e.removeAttribute('contenteditable'));
    c.querySelectorAll('.is-sel').forEach((e) => e.classList.remove('is-sel'));
    c.querySelectorAll('[class=""]').forEach((e) => e.removeAttribute('class'));
    c.querySelectorAll('details').forEach((e) => e.removeAttribute('open'));
    // پاراگراف‌های خالی حذف می‌شوند (به‌جز داخل جدول)
    c.querySelectorAll('p').forEach((e) => { if (!e.textContent.replace(/\u00a0/g, ' ').trim() && !e.querySelector('img,iframe,video') && !e.closest('td,th')) e.remove(); });
    return c.innerHTML.replace(/(<p><br><\/p>)+$/, '');
  }, [mode, src]);

  useEffect(() => { if (apiRef) apiRef.current = { getHTML }; }, [apiRef, getHTML]);

  useEffect(() => {
    ed.current.innerHTML = initial || '<p><br></p>';
    prepare();
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch {}
    changed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- انتخاب متن ----------
  const inEd = (n) => n && ed.current && ed.current.contains(n);
  const saveSel = () => {
    const s = getSelection();
    if (s.rangeCount && inEd(s.anchorNode)) saved.current = s.getRangeAt(0).cloneRange();
  };
  const restoreSel = () => {
    const s = getSelection();
    if (document.activeElement === ed.current && s.rangeCount && inEd(s.anchorNode)) return; // انتخاب فعلی معتبر است
    ed.current.focus();
    s.removeAllRanges();
    if (saved.current && inEd(saved.current.startContainer)) s.addRange(saved.current);
    else { const r = document.createRange(); r.selectNodeContents(ed.current); r.collapse(false); s.addRange(r); }
  };
  const blockOf = (n) => {
    while (n && n !== ed.current) { if (n.nodeType === 1 && BLOCK_TAGS.has(n.tagName)) return n; n = n.parentNode; }
    return null;
  };

  // وضعیت دکمه‌های نوار ابزار
  useEffect(() => {
    const upd = () => {
      const s = getSelection();
      if (!s.rangeCount || !inEd(s.anchorNode)) return;
      saveSel();
      const q = (c) => { try { return document.queryCommandState(c); } catch { return false; } };
      const b = blockOf(s.anchorNode);
      let el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement;
      const td = el?.closest?.('td,th');
      setCell(td && inEd(td) ? td : null);
      const blk = b ? (b.closest('pre') ? 'pre' : b.closest('blockquote') && inEd(b.closest('blockquote')) ? 'blockquote' : b.tagName.toLowerCase()) : 'p';
      setSt({
        bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'), sup: q('superscript'), sub: q('subscript'),
        ul: q('insertUnorderedList'), ol: q('insertOrderedList'),
        ar: q('justifyRight'), ac: q('justifyCenter'), al: q('justifyLeft'), aj: q('justifyFull'),
        link: !!el?.closest?.('a'), block: BLOCKS.some(([t]) => t === blk) ? blk : 'p',
        ltr: b?.closest('[dir]')?.getAttribute('dir') === 'ltr',
      });
    };
    document.addEventListener('selectionchange', upd);
    return () => document.removeEventListener('selectionchange', upd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (name, val = null) => {
    if (mode !== 'visual') return;
    restoreSel();
    try { document.execCommand('styleWithCSS', false, /^(foreColor|hiliteColor|fontSize|justify)/.test(name)); } catch {}
    document.execCommand(name, false, val);
    try { document.execCommand('styleWithCSS', false, false); } catch {}
    saveSel(); changed();
  };
  const insertHTML = (html) => { restoreSel(); document.execCommand('insertHTML', false, html); prepare(); saveSel(); changed(); };
  // درج بلوک (تصویر، ویدیو، جدول، ...) کنار پاراگراف فعلی؛ بدون شکستن ساختار HTML
  const insertBlock = (html) => {
    restoreSel();
    const s = getSelection();
    let top = s.rangeCount ? s.getRangeAt(0).startContainer : null;
    while (top && top.parentNode !== ed.current) top = top.parentNode;
    const t = document.createElement('template'); t.innerHTML = html;
    const nodes = [...t.content.childNodes];
    if (!top) ed.current.append(...nodes);
    else if (!top.textContent.trim() && !(top.querySelector && top.querySelector('img,iframe,video,table,hr'))) top.replaceWith(...nodes);
    else {
      const r = s.getRangeAt(0), pre = document.createRange();
      pre.selectNodeContents(top); pre.setEnd(r.startContainer, r.startOffset);
      if (!pre.toString().trim()) top.before(...nodes); else top.after(...nodes);
    }
    const last = nodes[nodes.length - 1];
    let next = last.nextElementSibling;
    if (!next || next.tagName !== 'P') { next = document.createElement('p'); next.innerHTML = '<br>'; last.after(next); }
    const r = document.createRange(); r.selectNodeContents(next); r.collapse(true);
    s.removeAllRanges(); s.addRange(r);
    prepare(); saveSel(); changed();
  };
  const block = (tag) => {
    restoreSel();
    // برداشتن نقل‌قول/کد در صورت انتخاب دوباره
    if ((tag === 'blockquote' || tag === 'pre') && st.block === tag) tag = 'p';
    document.execCommand('formatBlock', false, `<${tag}>`);
    saveSel(); changed();
  };
  const wrapInline = (tag) => {
    restoreSel();
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed) return toast('ابتدا متنی را انتخاب کنید', 'err');
    document.execCommand('insertHTML', false, `<${tag}>${esc(s.toString())}</${tag}>`);
    changed();
  };
  const setDir = (dir) => {
    restoreSel();
    const s = getSelection();
    const b = blockOf(s.anchorNode); if (!b) return;
    const target = b.tagName === 'LI' ? b.closest('ul,ol') : b;
    if (dir === 'ltr' && target.getAttribute('dir') !== 'ltr') { target.setAttribute('dir', 'ltr'); target.style.textAlign = 'left'; }
    else { target.removeAttribute('dir'); target.style.textAlign = ''; if (!target.getAttribute('style')) target.removeAttribute('style'); }
    changed();
  };

  // ---------- لینک ----------
  const openLink = () => {
    saveSel();
    const s = getSelection();
    const el = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
    const a = inEd(el) ? el.closest('a') : null;
    setDlg({
      type: 'link', a,
      url: a?.getAttribute('href') || '', text: a ? a.textContent : s.toString(),
      blank: a ? a.target === '_blank' : false, nofollow: a ? /nofollow/.test(a.rel) : false, btn: a ? a.classList.contains('btn-link') : false,
      hasSel: !!a || !s.isCollapsed,
    });
  };
  const applyLink = (d) => {
    let url = d.url.trim();
    if (!url) return toast('آدرس لینک را وارد کنید', 'err');
    if (/^www\./i.test(url)) url = 'https://' + url;
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(url)) url = 'mailto:' + url;
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) return toast('آدرس لینک معتبر نیست (با https:// یا / شروع شود)', 'err');
    const setA = (a) => {
      a.setAttribute('href', url);
      if (d.blank) a.setAttribute('target', '_blank'); else a.removeAttribute('target');
      const rel = [d.nofollow && 'nofollow', d.blank && 'noopener'].filter(Boolean).join(' ');
      if (rel) a.setAttribute('rel', rel); else a.removeAttribute('rel');
      a.classList.toggle('btn-link', !!d.btn);
      if (!a.className) a.removeAttribute('class');
    };
    if (d.a) {
      setA(d.a);
      if (d.text && d.text !== d.a.textContent) d.a.textContent = d.text;
    } else if (d.hasSel) {
      const mark = 'https://__link__' + Date.now();
      restoreSel();
      document.execCommand('createLink', false, mark);
      ed.current.querySelectorAll(`a[href="${mark}"]`).forEach(setA);
    } else {
      const a = document.createElement('a');
      a.textContent = d.text.trim() || url;
      setA(a);
      insertHTML(a.outerHTML + '&nbsp;');
    }
    setDlg(null); changed();
  };

  // ---------- تصویر ----------
  const figOf = (img) => img.closest('figure') || img;
  const openImage = (node = null) => {
    if (!node) saveSel();
    const img = node ? (node.tagName === 'IMG' ? node : node.querySelector('img')) : null;
    const fig = img?.closest('figure');
    const link = img?.closest('a');
    setDlg({
      type: 'image', node: node ? figOf(img) : null, tab: node ? 'url' : 'upload',
      url: img?.getAttribute('src') || '', alt: img?.getAttribute('alt') || '',
      caption: fig?.querySelector('figcaption')?.textContent || '',
      align: ALIGNS.find(([c]) => fig?.classList.contains(c))?.[0] || 'align-center',
      width: WIDTHS.find(([c]) => fig?.classList.contains(c))?.[0] || 'size-100',
      linkTo: link ? (link.getAttribute('href') === img.getAttribute('src') ? 'file' : 'custom') : 'none',
      href: link?.getAttribute('href') || '', blank: link?.target === '_blank',
    });
  };
  const imageHTML = (d) => {
    let img = `<img src="${esc(d.url)}" alt="${esc(d.alt)}">`;
    const href = d.linkTo === 'file' ? d.url : d.linkTo === 'custom' ? d.href.trim() : '';
    if (href) img = `<a href="${esc(href)}"${d.blank ? ' target="_blank" rel="noopener"' : ''}>${img}</a>`;
    return `<figure class="wp-img ${d.align} ${d.width}">${img}${d.caption.trim() ? `<figcaption>${esc(d.caption.trim())}</figcaption>` : ''}</figure>`;
  };
  const applyImage = (d) => {
    if (!d.url) return toast('ابتدا تصویری انتخاب یا آپلود کنید', 'err');
    if (!/^(https?:\/\/|\/uploads\/)/i.test(d.url)) return toast('آدرس تصویر معتبر نیست', 'err');
    if (d.linkTo === 'custom' && !/^(https?:\/\/|\/)/i.test(d.href.trim())) return toast('آدرس لینک تصویر معتبر نیست', 'err');
    const html = imageHTML(d);
    if (d.node && inEd(d.node)) {
      const t = document.createElement('template'); t.innerHTML = html;
      const target = d.node.parentElement?.tagName === 'P' && d.node.parentElement.childNodes.length === 1 ? d.node.parentElement : d.node;
      target.replaceWith(t.content.firstChild);
      changed();
    } else insertBlock(html);
    setDlg(null); setSelImg(null);
  };
  const uploadImgs = async (files, insert = true) => {
    const urls = [];
    for (const f of files) {
      try { toast('در حال آپلود تصویر…'); const r = await uploadImage(f); urls.push(r.url); }
      catch (e) { toast(e.message, 'err'); }
    }
    if (insert && urls.length) insertBlock(urls.map((u) => imageHTML({ url: u, alt: '', caption: '', align: 'align-center', width: 'size-100', linkTo: 'none' })).join(''));
    return urls;
  };
  // تغییر سریع تراز/اندازه‌ی تصویر انتخاب‌شده
  const ensureFigure = (n) => {
    if (n.tagName === 'FIGURE') { n.classList.add('wp-img'); return n; }
    const f = document.createElement('figure'); f.className = 'wp-img align-center size-100';
    const host = n.closest('a') && inEd(n.closest('a')) ? n.closest('a') : n;
    const p = host.parentElement;
    if (p?.tagName === 'P' && p.childNodes.length === 1) { p.replaceWith(f); } else host.replaceWith(f);
    f.append(host);
    return f;
  };
  const imgClass = (list, c) => {
    const f = ensureFigure(selImg);
    list.forEach(([x]) => f.classList.remove(x));
    f.classList.add(c);
    setSelImg(f); changed();
  };

  // ---------- ویدیو ----------
  const applyVideo = (d) => {
    const cap = d.caption.trim() ? `<figcaption>${esc(d.caption.trim())}</figcaption>` : '';
    if (d.tab === 'embed') {
      const e = embedUrl(d.url);
      if (!e) return toast('فقط لینک یوتیوب یا آپارات پشتیبانی می‌شود', 'err');
      insertBlock(`<figure class="wp-embed align-center size-100"><iframe src="${e}" title="${esc(d.caption || 'ویدیو')}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>${cap}</figure>`);
    } else {
      if (!/^(\/uploads\/[\w.]+|https:\/\/\S+\.(mp4|webm))$/i.test(d.url)) return toast('ابتدا ویدیو را آپلود یا انتخاب کنید', 'err');
      insertBlock(`<figure class="wp-video align-center size-100"><video src="${esc(d.url)}" controls preload="metadata" playsinline${d.poster ? ` poster="${esc(d.poster)}"` : ''}></video>${cap}</figure>`);
    }
    setDlg(null);
  };

  // ---------- جدول ----------
  const applyTable = (d) => {
    const r = Math.min(Math.max(+d.rows || 1, 1), 50), c = Math.min(Math.max(+d.cols || 1, 1), 12);
    const row = (tag) => '<tr>' + `<${tag}><br></${tag}>`.repeat(c) + '</tr>';
    const html = '<figure class="wp-table"><table>' + (d.head ? `<thead>${row('th')}</thead>` : '') + `<tbody>${row('td').repeat(d.head ? r - 1 || 1 : r)}</tbody></table></figure>`;
    insertBlock(html); setDlg(null);
  };
  const tbl = (op) => {
    if (!cell) return;
    const tr = cell.parentElement, table = cell.closest('table');
    const idx = [...tr.children].indexOf(cell);
    const mk = (tag) => { const x = document.createElement(tag); x.innerHTML = '<br>'; return x; };
    if (op === 'rowAbove' || op === 'rowBelow') {
      const n = document.createElement('tr');
      [...tr.children].forEach(() => n.append(mk(tr.parentElement.tagName === 'THEAD' ? 'th' : 'td')));
      if (tr.parentElement.tagName === 'THEAD' && op === 'rowBelow') { const tb = table.tBodies[0] || table.createTBody(); n.innerHTML = n.innerHTML.replace(/th>/g, 'td>'); tb.prepend(n); }
      else op === 'rowAbove' ? tr.before(n) : tr.after(n);
    } else if (op === 'colBefore' || op === 'colAfter') {
      table.querySelectorAll('tr').forEach((r) => {
        const ref = r.children[idx]; if (!ref) return;
        const n = mk(ref.tagName.toLowerCase());
        op === 'colBefore' ? ref.before(n) : ref.after(n);
      });
    } else if (op === 'delRow') {
      tr.remove();
      if (!table.querySelector('tr')) (table.closest('figure') || table).remove();
    } else if (op === 'delCol') {
      table.querySelectorAll('tr').forEach((r) => r.children[idx]?.remove());
      if (!table.querySelector('td,th')) (table.closest('figure') || table).remove();
    } else if (op === 'head') {
      const th = table.tHead;
      if (th) {
        const rowEl = th.rows[0]; const n = document.createElement('tr');
        [...rowEl.children].forEach((x) => { const td = document.createElement('td'); td.innerHTML = x.innerHTML; n.append(td); });
        (table.tBodies[0] || table.createTBody()).prepend(n); th.remove();
      } else {
        const first = table.querySelector('tr'); if (!first) return;
        const h = table.createTHead(); const n = document.createElement('tr');
        [...first.children].forEach((x) => { const t = document.createElement('th'); t.innerHTML = x.innerHTML; n.append(t); });
        h.append(n); first.remove();
      }
    } else if (op === 'delTable') {
      (table.closest('figure') || table).remove();
    }
    setCell(cell.isConnected ? cell : null); changed();
  };

  // ---------- جستجو و جایگزینی ----------
  const textNodes = () => {
    const w = document.createTreeWalker(ed.current, NodeFilter.SHOW_TEXT);
    const out = []; let n; while ((n = w.nextNode())) out.push(n); return out;
  };
  const findCount = (q) => (q ? textNodes().reduce((s, n) => s + n.textContent.split(q).length - 1, 0) : 0);
  const findNext = (q) => {
    if (!q) return;
    const nodes = textNodes(); const s = getSelection();
    const cur = s.rangeCount && inEd(s.anchorNode) ? s.getRangeAt(0) : null;
    const hits = [];
    nodes.forEach((n) => { let i = -1; while ((i = n.textContent.indexOf(q, i + 1)) >= 0) hits.push([n, i]); });
    if (!hits.length) return toast('چیزی پیدا نشد', 'err');
    const after = cur ? hits.find(([n, i]) => { const r = document.createRange(); r.setStart(n, i); return r.compareBoundaryPoints(Range.START_TO_END, cur) > 0; }) : null;
    const [n, i] = after || hits[0];
    const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + q.length);
    s.removeAllRanges(); s.addRange(r); saveSel();
    n.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const replaceAll = (q, w) => {
    if (!q) return;
    let k = 0;
    textNodes().forEach((n) => { const parts = n.textContent.split(q); if (parts.length > 1) { k += parts.length - 1; n.textContent = parts.join(w); } });
    toast(k ? `${k.toLocaleString('fa-IR')} مورد جایگزین شد` : 'چیزی پیدا نشد', k ? undefined : 'err');
    if (k) changed();
  };

  // ---------- رویدادهای ویرایشگر ----------
  const onPaste = (e) => {
    const cd = e.clipboardData;
    const files = [...(cd?.files || [])].filter((f) => f.type.startsWith('image/'));
    const html = cd.getData('text/html');
    if (files.length && !html) { e.preventDefault(); saveSel(); uploadImgs(files); return; }
    e.preventDefault();
    if (html && !shiftPaste.current) {
      document.execCommand('insertHTML', false, cleanPaste(html));
    } else {
      const t = cd.getData('text/plain');
      const lines = t.split(/\r?\n/);
      document.execCommand('insertHTML', false, lines.length > 1 ? lines.map((l) => l.trim()).filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join('') : esc(t));
    }
    shiftPaste.current = false;
    prepare(); changed();
  };
  const onDrop = (e) => {
    const files = [...(e.dataTransfer?.files || [])].filter((x) => x.type.startsWith('image/'));
    if (!files.length) return;
    e.preventDefault();
    const r = document.caretRangeFromPoint?.(e.clientX, e.clientY);
    if (r) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    saveSel(); uploadImgs(files);
  };
  const onClick = (e) => {
    ed.current.querySelectorAll('.is-sel').forEach((x) => x.classList.remove('is-sel'));
    const img = e.target.closest?.('img');
    if (img && inEd(img)) {
      e.preventDefault();
      const f = figOf(img); f.classList.add('is-sel'); setSelImg(f);
    } else setSelImg(null);
    if (e.target.closest?.('a') && (e.ctrlKey || e.metaKey)) window.open(e.target.closest('a').href, '_blank');
  };
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && e.shiftKey && k === 'v') { shiftPaste.current = true; return; }
    if (mod && k === 'k') { e.preventDefault(); openLink(); return; }
    if (mod && k === 's') { e.preventDefault(); onSave?.(); return; }
    if (mod && k === 'f') { e.preventDefault(); saveSel(); setDlg({ type: 'find', q: getSelection().toString(), w: '' }); return; }
    if (mod && e.altKey && /^[0-6]$/.test(e.key)) { e.preventDefault(); saveSel(); block(e.key === '0' ? 'p' : 'h' + e.key); return; }
    const here = (() => { const s = getSelection(); const n = s.anchorNode; return n ? (n.nodeType === 1 ? n : n.parentElement) : null; })();
    const liveCell = here?.closest?.('td,th');
    if (e.key === 'Tab' && !liveCell && here?.closest?.('li')) { e.preventDefault(); exec(e.shiftKey ? 'outdent' : 'indent'); return; }
    if (e.key === 'Tab' && liveCell && inEd(liveCell)) {
      e.preventDefault();
      const cells = [...liveCell.closest('table').querySelectorAll('td,th')];
      const nx = cells[cells.indexOf(liveCell) + (e.shiftKey ? -1 : 1)];
      if (nx) { const r = document.createRange(); r.selectNodeContents(nx); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      else if (!e.shiftKey) { setCell(liveCell); requestAnimationFrame(() => document.querySelector('.ad-rte button[title="سطر پایین"]')?.click()); }
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selImg) { e.preventDefault(); selImg.remove(); setSelImg(null); changed(); }
  };

  // ---------- حالت HTML و تمام‌صفحه ----------
  const toggleHTML = () => {
    if (mode === 'visual') { setSrc(getHTML().replace(/(<\/(p|h\d|ul|ol|li|blockquote|figure|table|tr|pre|details)>)/g, '$1\n')); setMode('html'); setSelImg(null); }
    else { ed.current.innerHTML = src || '<p><br></p>'; prepare(); setMode('visual'); changed(); }
  };
  useEffect(() => {
    document.body.style.overflow = full ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [full]);

  const v = mode === 'visual';
  const tb = (fn) => () => { setMenu(null); fn(); };

  return (
    <div ref={wrap} className={'ad-rte' + (full ? ' full' : '')}>
      <div className="ad-toolbar" role="toolbar" aria-label="ابزار ویرایشگر">
        <div className="ad-tb-row">
          <select className="ad-tb-sel" value={st.block || 'p'} disabled={!v} aria-label="نوع بلوک" onMouseDown={saveSel} onChange={(e) => block(e.target.value)}>
            {BLOCKS.map(([t, l]) => <option key={t} value={t}>{l}</option>)}
          </select>
          <select className="ad-tb-sel" value="" disabled={!v} aria-label="اندازه‌ی متن" onMouseDown={saveSel} onChange={(e) => e.target.value && exec('fontSize', e.target.value)}>
            {SIZES.map(([t, l]) => <option key={t} value={t}>{l}</option>)}
          </select>
          <span className="ad-sep" />
          <B title="پررنگ (Ctrl+B)" icon="bold" on={st.bold} onClick={tb(() => exec('bold'))} />
          <B title="کج (Ctrl+I)" icon="italic" on={st.italic} onClick={tb(() => exec('italic'))} />
          <B title="زیرخط (Ctrl+U)" icon="underline" on={st.underline} onClick={tb(() => exec('underline'))} />
          <B title="خط‌خورده" icon="strike" on={st.strike} onClick={tb(() => exec('strikeThrough'))} />
          <span className="ad-pop-w">
            <B title="رنگ متن" icon="color" onClick={() => { saveSel(); setMenu(menu === 'color' ? null : 'color'); }} />
            {menu === 'color' && <Palette onPick={(c) => { setMenu(null); exec('foreColor', c); }} onClear={() => { setMenu(null); exec('removeFormat'); }} />}
          </span>
          <span className="ad-pop-w">
            <B title="رنگ پس‌زمینه (هایلایت)" icon="bg" onClick={() => { saveSel(); setMenu(menu === 'bg' ? null : 'bg'); }} />
            {menu === 'bg' && <Palette onPick={(c) => { setMenu(null); exec('hiliteColor', c); }} onClear={() => { setMenu(null); exec('hiliteColor', 'transparent'); }} />}
          </span>
          <span className="ad-sep" />
          <B title="راست‌چین" icon="ar" on={st.ar} onClick={tb(() => exec('justifyRight'))} />
          <B title="وسط‌چین" icon="ac" on={st.ac} onClick={tb(() => exec('justifyCenter'))} />
          <B title="چپ‌چین" icon="al" on={st.al} onClick={tb(() => exec('justifyLeft'))} />
          <B title="تراز دوطرفه" icon="aj" on={st.aj} onClick={tb(() => exec('justifyFull'))} />
          <span className="ad-sep" />
          <B title="لیست نقطه‌ای" icon="ul" on={st.ul} onClick={tb(() => exec('insertUnorderedList'))} />
          <B title="لیست شماره‌دار" icon="ol" on={st.ol} onClick={tb(() => exec('insertOrderedList'))} />
          <B title="کاهش تورفتگی (Shift+Tab)" icon="outdent" onClick={tb(() => exec('outdent'))} />
          <B title="افزایش تورفتگی (Tab)" icon="indent" onClick={tb(() => exec('indent'))} />
          <span className="ad-sep" />
          <B title="درج یا ویرایش لینک (Ctrl+K)" icon="link" on={st.link} onClick={tb(openLink)} />
          <B title="حذف لینک" icon="unlink" onClick={tb(() => exec('unlink'))} />
          <span className="ad-sep" />
          <B title="افزودن تصویر" icon="image" onClick={tb(() => v && openImage())} />
          <B title="افزودن ویدیو (آپلود، یوتیوب، آپارات)" icon="video" onClick={tb(() => { if (!v) return; saveSel(); setDlg({ type: 'video', tab: 'upload', url: '', caption: '', poster: '' }); })} />
          <B title="افزودن جدول" icon="table" onClick={tb(() => { if (!v) return; saveSel(); setDlg({ type: 'table', rows: 3, cols: 3, head: true }); })} />
          <span className="ad-sep" />
          <B title="برگشت (Ctrl+Z)" icon="undo" onClick={tb(() => exec('undo'))} />
          <B title="انجام دوباره (Ctrl+Y)" icon="redo" onClick={tb(() => exec('redo'))} />
          <span className="ad-sep" />
          <B title={v ? 'ویرایش کد HTML' : 'برگشت به حالت دیداری'} icon="html" on={!v} onClick={tb(toggleHTML)} />
          <B title={full ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'} icon="full" on={full} onClick={tb(() => setFull(!full))} />
        </div>
        <div className="ad-tb-row">
          <B title="نقل‌قول" icon="quote" on={st.block === 'blockquote'} onClick={tb(() => block('blockquote'))} />
          <B title="بلوک کد" icon="pre" on={st.block === 'pre'} onClick={tb(() => block('pre'))} />
          <B title="کد درون‌خطی" icon="code" onClick={tb(() => wrapInline('code'))} />
          <B title="خط جداکننده" icon="hr" onClick={tb(() => exec('insertHorizontalRule'))} />
          <B title="بالانویس" icon="sup" on={st.sup} onClick={tb(() => exec('superscript'))} />
          <B title="زیرنویس" icon="sub" on={st.sub} onClick={tb(() => exec('subscript'))} />
          <span className="ad-sep" />
          <B title="دکمه (لینک به شکل دکمه)" icon="btn" onClick={tb(() => { openLink(); setDlg((d) => d && { ...d, btn: true }); })} />
          <B title="بخش بازشونده (سؤال و جواب)" icon="details" onClick={tb(() => insertBlock('<details open><summary>سؤال یا عنوان را اینجا بنویسید</summary><p>پاسخ یا توضیح را اینجا بنویسید.</p></details>'))} />
          <span className="ad-pop-w">
            <B title="کادر اطلاع‌رسانی" icon="notice" onClick={() => { saveSel(); setMenu(menu === 'notice' ? null : 'notice'); }} />
            {menu === 'notice' && (
              <div className="ad-pop list" onMouseDown={(e) => e.preventDefault()}>
                {[['notice-info', 'نکته (آبی)'], ['notice-ok', 'توصیه (سبز)'], ['notice-warn', 'هشدار (نارنجی)']].map(([c, l]) => (
                  <button type="button" key={c} onClick={() => {
                    setMenu(null); restoreSel();
                    const b = blockOf(getSelection().anchorNode);
                    if (b && b.tagName === 'P') { b.classList.remove('notice-info', 'notice-ok', 'notice-warn'); b.classList.add('has-notice', c); changed(); }
                    else insertBlock(`<p class="has-notice ${c}">متن ${l.split(' ')[0]} را اینجا بنویسید</p>`);
                  }}>{l}</button>
                ))}
                <button type="button" onClick={() => { setMenu(null); restoreSel(); const b = blockOf(getSelection().anchorNode); if (b) { b.classList.remove('has-notice', 'notice-info', 'notice-ok', 'notice-warn'); if (!b.className) b.removeAttribute('class'); changed(); } }}>برداشتن کادر</button>
              </div>
            )}
          </span>
          <span className="ad-pop-w">
            <B title="نویسه‌های ویژه و نیم‌فاصله" icon="chars" onClick={() => { saveSel(); setMenu(menu === 'chars' ? null : 'chars'); }} />
            {menu === 'chars' && (
              <div className="ad-pop chars" onMouseDown={(e) => e.preventDefault()}>
                {CHARS.map(([c, l]) => <button type="button" key={c} title={l || c} className={l ? 'wide' : ''} onClick={() => { setMenu(null); insertHTML(c === '‌' ? '&zwnj;' : esc(c)); }}>{l || c}</button>)}
              </div>
            )}
          </span>
          <span className="ad-sep" />
          <B title="پاراگراف چپ‌به‌راست (برای متن انگلیسی)" icon="ltr" on={st.ltr} onClick={tb(() => setDir('ltr'))} />
          <B title="پاراگراف راست‌به‌چپ" icon="rtl" onClick={tb(() => setDir('rtl'))} />
          <span className="ad-sep" />
          <B title="جستجو و جایگزینی (Ctrl+F)" icon="find" onClick={tb(() => { if (!v) return; saveSel(); setDlg({ type: 'find', q: getSelection().toString(), w: '' }); })} />
          <B title="پاک کردن قالب‌بندی" icon="clear" onClick={tb(() => { exec('removeFormat'); })} />
        </div>

        {v && selImg && (
          <div className="ad-tb-row ctx">
            <span className="ad-ctx-l">تصویر:</span>
            {ALIGNS.map(([c, l]) => <B key={c} wide title={'تراز ' + l} on={selImg.classList.contains(c)} onClick={() => imgClass(ALIGNS, c)}>{l}</B>)}
            <span className="ad-sep" />
            {WIDTHS.map(([c, l]) => <B key={c} wide title={'عرض ' + l} on={selImg.classList.contains(c)} onClick={() => imgClass(WIDTHS, c)}>{l}</B>)}
            <span className="ad-sep" />
            <B wide title="ویرایش متن جایگزین، توضیح و لینک" onClick={() => openImage(selImg)}>ویرایش</B>
            <B wide title="حذف تصویر" onClick={() => { selImg.remove(); setSelImg(null); changed(); }}>حذف</B>
          </div>
        )}
        {v && cell && !selImg && (
          <div className="ad-tb-row ctx">
            <span className="ad-ctx-l">جدول:</span>
            <B wide title="سطر بالا" onClick={() => tbl('rowAbove')}>+ سطر بالا</B>
            <B wide title="سطر پایین" onClick={() => tbl('rowBelow')}>+ سطر پایین</B>
            <B wide title="ستون قبل" onClick={() => tbl('colBefore')}>+ ستون راست</B>
            <B wide title="ستون بعد" onClick={() => tbl('colAfter')}>+ ستون چپ</B>
            <span className="ad-sep" />
            <B wide title="سطر عنوان" on={!!cell.closest('table')?.tHead} onClick={() => tbl('head')}>سطر عنوان</B>
            <span className="ad-sep" />
            <B wide title="حذف سطر" onClick={() => tbl('delRow')}>− سطر</B>
            <B wide title="حذف ستون" onClick={() => tbl('delCol')}>− ستون</B>
            <B wide title="حذف جدول" onClick={() => tbl('delTable')}>حذف جدول</B>
          </div>
        )}
      </div>

      <div
        ref={ed}
        className="ad-body prose"
        hidden={!v}
        contentEditable
        suppressContentEditableWarning
        dir="rtl"
        spellCheck
        data-placeholder={placeholder}
        onInput={changed}
        onPaste={onPaste}
        onDrop={onDrop}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onBlur={saveSel}
      />
      {!v && (
        <textarea className="ad-src" dir="ltr" spellCheck={false} value={src} onChange={(e) => { setSrc(e.target.value); onChange?.(e.target.value.replace(/<[^>]+>/g, ' ')); }} aria-label="کد HTML" />
      )}
      <input ref={fileIn} type="file" accept="image/*" multiple hidden onChange={(e) => { uploadImgs([...e.target.files]); e.target.value = ''; }} />

      {dlg?.type === 'link' && <LinkDialog d={dlg} set={setDlg} onApply={applyLink} onClose={() => setDlg(null)} />}
      {dlg?.type === 'image' && <ImageDialog d={dlg} set={setDlg} onApply={applyImage} onClose={() => setDlg(null)} />}
      {dlg?.type === 'video' && <VideoDialog d={dlg} set={setDlg} onApply={applyVideo} onClose={() => setDlg(null)} />}
      {dlg?.type === 'table' && (
        <Modal title="افزودن جدول" onClose={() => setDlg(null)} foot={<><button type="button" className="btn" onClick={() => applyTable(dlg)}>افزودن جدول</button><button type="button" className="btn o" onClick={() => setDlg(null)}>انصراف</button></>}>
          <div className="ad-two2">
            <label><span className="ad-l">تعداد سطر</span><input type="number" min="1" max="50" value={dlg.rows} onChange={(e) => setDlg({ ...dlg, rows: e.target.value })} /></label>
            <label><span className="ad-l">تعداد ستون</span><input type="number" min="1" max="12" value={dlg.cols} onChange={(e) => setDlg({ ...dlg, cols: e.target.value })} /></label>
          </div>
          <label className="ad-check"><input type="checkbox" checked={dlg.head} onChange={(e) => setDlg({ ...dlg, head: e.target.checked })} /> سطر اول، عنوان ستون‌ها باشد</label>
          <p className="ad-hint">بعد از افزودن، با کلیک در جدول نوار ابزار جدول (افزودن/حذف سطر و ستون) نمایش داده می‌شود. با Tab بین خانه‌ها جابه‌جا شوید.</p>
        </Modal>
      )}
      {dlg?.type === 'find' && (
        <Modal title="جستجو و جایگزینی" onClose={() => setDlg(null)}>
          <label className="ad-l" htmlFor="fq">جستجوی</label>
          <input id="fq" autoFocus value={dlg.q} onChange={(e) => setDlg({ ...dlg, q: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && findNext(dlg.q)} />
          <label className="ad-l" htmlFor="fw">جایگزینی با</label>
          <input id="fw" value={dlg.w} onChange={(e) => setDlg({ ...dlg, w: e.target.value })} />
          <p className="ad-hint">{dlg.q ? `${findCount(dlg.q).toLocaleString('fa-IR')} مورد پیدا شد` : ' '}</p>
          <div className="ad-actions">
            <button type="button" className="btn o" onClick={() => findNext(dlg.q)}>بعدی</button>
            <button type="button" className="btn o" onClick={() => {
              const s = getSelection();
              if (s.rangeCount && inEd(s.anchorNode) && s.toString() === dlg.q) { document.execCommand('insertText', false, dlg.w); changed(); }
              findNext(dlg.q);
            }}>جایگزینی</button>
            <button type="button" className="btn" onClick={() => replaceAll(dlg.q, dlg.w)}>جایگزینی همه</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Palette({ onPick, onClear }) {
  return (
    <div className="ad-pop pal" onMouseDown={(e) => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }}>
      <div className="ad-pal">
        {COLORS.map((c) => <button type="button" key={c} title={c} style={{ background: c }} onClick={() => onPick(c)} />)}
      </div>
      <div className="ad-pal-foot">
        <label>رنگ دلخواه <input type="color" onChange={(e) => onPick(e.target.value)} /></label>
        <button type="button" onClick={onClear}>بدون رنگ</button>
      </div>
    </div>
  );
}

function LinkDialog({ d, set, onApply, onClose }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(() => api('/api/admin/posts?q=' + encodeURIComponent(q.trim())).then((j) => setRes(j.items)).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <Modal title={d.a ? 'ویرایش لینک' : 'درج لینک'} onClose={onClose}
      foot={<><button type="button" className="btn" onClick={() => onApply(d)}>{d.a ? 'به‌روزرسانی' : 'افزودن لینک'}</button><button type="button" className="btn o" onClick={onClose}>انصراف</button></>}>
      <label className="ad-l" htmlFor="lu">آدرس (URL)</label>
      <input id="lu" dir="ltr" autoFocus placeholder="https://… یا /blog/…" value={d.url} onChange={(e) => set({ ...d, url: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && onApply(d)} />
      {(!d.hasSel || d.a) && (<>
        <label className="ad-l" htmlFor="lt">متن لینک</label>
        <input id="lt" value={d.text} onChange={(e) => set({ ...d, text: e.target.value })} />
      </>)}
      <div className="ad-checks">
        <label className="ad-check"><input type="checkbox" checked={d.blank} onChange={(e) => set({ ...d, blank: e.target.checked })} /> باز شدن در تب جدید</label>
        <label className="ad-check"><input type="checkbox" checked={d.nofollow} onChange={(e) => set({ ...d, nofollow: e.target.checked })} /> nofollow (برای لینک‌های تبلیغاتی/بیرونی)</label>
        <label className="ad-check"><input type="checkbox" checked={d.btn} onChange={(e) => set({ ...d, btn: e.target.checked })} /> نمایش به شکل دکمه</label>
      </div>
      <label className="ad-l" htmlFor="ls">یا لینک به یکی از مقاله‌های خودتان (لینک‌سازی داخلی)</label>
      <input id="ls" placeholder="جستجو در عنوان مقاله‌ها…" value={q} onChange={(e) => setQ(e.target.value)} />
      {res.length > 0 && (
        <ul className="ad-lres">
          {res.map((p) => (
            <li key={p.id}><button type="button" onClick={() => set({ ...d, url: '/blog/' + encodeURIComponent(p.slug), text: d.text || p.title })}>
              {p.title} {p.status !== 'published' && <small>(پیش‌نویس)</small>}
            </button></li>
          ))}
        </ul>
      )}
      <p className="ad-hint">میان‌بر: Ctrl+K. برای ایمیل یا تلفن بنویسید mailto:… یا tel:…</p>
    </Modal>
  );
}

function ImageDialog({ d, set, onApply, onClose }) {
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState(false);
  const file = useRef(null);
  const up = async (f) => {
    if (!f) return;
    setBusy(true);
    try { const r = await uploadImage(f); set((x) => ({ ...x, url: r.url, alt: x.alt || f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') })); }
    catch (e) { toast(e.message, 'err'); }
    setBusy(false);
  };
  return (
    <Modal wide title={d.node ? 'ویرایش تصویر' : 'افزودن تصویر'} onClose={onClose}
      foot={<><button type="button" className="btn" disabled={busy} onClick={() => onApply(d)}>{d.node ? 'به‌روزرسانی' : 'درج در مقاله'}</button><button type="button" className="btn o" onClick={onClose}>انصراف</button></>}>
      <div className="ad-img-dlg">
        <div>
          <div className="ad-tabs">
            {[['upload', 'آپلود'], ['lib', 'کتابخانه'], ['url', 'از آدرس اینترنتی']].map(([t, l]) => (
              <button type="button" key={t} className={d.tab === t ? 'on' : ''} onClick={() => { set({ ...d, tab: t }); if (t === 'lib') setPick(true); }}>{l}</button>
            ))}
          </div>
          {d.tab === 'url' ? (
            <input dir="ltr" placeholder="https://…/image.jpg" value={d.url} onChange={(e) => set({ ...d, url: e.target.value })} />
          ) : (
            <div className="ad-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); up(e.dataTransfer.files[0]); }} onClick={() => (d.tab === 'lib' ? setPick(true) : file.current.click())}>
              {d.url ? <img src={d.url} alt="" /> : <span>{busy ? 'در حال آپلود…' : d.tab === 'lib' ? 'برای انتخاب از کتابخانه کلیک کنید' : 'تصویر را اینجا رها کنید یا کلیک کنید'}</span>}
            </div>
          )}
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { up(e.target.files[0]); e.target.value = ''; }} />
          {d.url && d.tab !== 'url' && <button type="button" className="btn o" style={{ marginTop: 8 }} onClick={() => (d.tab === 'lib' ? setPick(true) : file.current.click())}>تعویض تصویر</button>}
        </div>
        <div className="ad-img-fields">
          <label className="ad-l" htmlFor="ia">متن جایگزین (alt) — مهم برای سئو</label>
          <input id="ia" value={d.alt} onChange={(e) => set({ ...d, alt: e.target.value })} placeholder="توضیح کوتاه آنچه در تصویر است" />
          <label className="ad-l" htmlFor="ic">توضیح زیر تصویر (کپشن)</label>
          <input id="ic" value={d.caption} onChange={(e) => set({ ...d, caption: e.target.value })} />
          <span className="ad-l">تراز</span>
          <div className="ad-seg">{ALIGNS.map(([c, l]) => <button type="button" key={c} className={d.align === c ? 'on' : ''} onClick={() => set({ ...d, align: c })}>{l}</button>)}</div>
          <span className="ad-l">اندازه</span>
          <div className="ad-seg">{WIDTHS.map(([c, l]) => <button type="button" key={c} className={d.width === c ? 'on' : ''} onClick={() => set({ ...d, width: c })}>{l}</button>)}</div>
          <span className="ad-l">لینک تصویر</span>
          <div className="ad-seg">{[['none', 'بدون لینک'], ['file', 'به خود تصویر'], ['custom', 'آدرس دلخواه']].map(([c, l]) => <button type="button" key={c} className={d.linkTo === c ? 'on' : ''} onClick={() => set({ ...d, linkTo: c })}>{l}</button>)}</div>
          {d.linkTo === 'custom' && <input dir="ltr" placeholder="https://…" value={d.href} onChange={(e) => set({ ...d, href: e.target.value })} />}
          {d.linkTo !== 'none' && <label className="ad-check"><input type="checkbox" checked={d.blank} onChange={(e) => set({ ...d, blank: e.target.checked })} /> باز شدن در تب جدید</label>}
        </div>
      </div>
      {pick && <MediaPicker onClose={() => setPick(false)} onPick={(u) => { set((x) => ({ ...x, url: u })); setPick(false); }} />}
    </Modal>
  );
}

function VideoDialog({ d, set, onApply, onClose }) {
  const [pct, setPct] = useState(null);
  const [pick, setPick] = useState(null); // 'video' | 'poster'
  const file = useRef(null);
  const up = async (f) => {
    if (!f) return;
    setPct(0);
    try { const r = await uploadWithProgress(f, setPct); set((x) => ({ ...x, url: r.url })); }
    catch (e) { toast(e.message, 'err'); }
    setPct(null);
  };
  const emb = d.tab === 'embed' ? embedUrl(d.url) : null;
  return (
    <Modal wide title="افزودن ویدیو" onClose={onClose}
      foot={<><button type="button" className="btn" disabled={pct !== null} onClick={() => onApply(d)}>درج در مقاله</button><button type="button" className="btn o" onClick={onClose}>انصراف</button></>}>
      <div className="ad-tabs">
        {[['upload', 'آپلود ویدیو'], ['lib', 'کتابخانه'], ['embed', 'یوتیوب / آپارات']].map(([t, l]) => (
          <button type="button" key={t} className={d.tab === t ? 'on' : ''} onClick={() => { set({ ...d, tab: t, url: t === 'embed' || d.tab === 'embed' ? '' : d.url }); if (t === 'lib') setPick('video'); }}>{l}</button>
        ))}
      </div>
      {d.tab === 'embed' ? (<>
        <input dir="ltr" autoFocus placeholder="https://www.youtube.com/watch?v=…  یا  https://www.aparat.com/v/…" value={d.url} onChange={(e) => set({ ...d, url: e.target.value })} />
        {emb ? <div className="ad-emb-prev"><iframe src={emb} title="پیش‌نمایش" allowFullScreen /></div> : d.url && <p className="ad-hint" style={{ color: 'var(--er)' }}>لینک شناخته نشد؛ لینک صفحه‌ی ویدیو در یوتیوب یا آپارات را بگذارید.</p>}
      </>) : (<>
        <div className="ad-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); up(e.dataTransfer.files[0]); }} onClick={() => (d.tab === 'lib' ? setPick('video') : file.current.click())}>
          {d.url ? <video src={d.url} controls preload="metadata" onClick={(e) => e.stopPropagation()} /> : <span>{pct !== null ? `در حال آپلود… ${pct.toLocaleString('fa-IR')}٪` : d.tab === 'lib' ? 'برای انتخاب از کتابخانه کلیک کنید' : 'ویدیو (MP4 یا WebM، حداکثر ۸۰ مگابایت) را اینجا رها کنید یا کلیک کنید'}</span>}
        </div>
        {pct !== null && <div className="ad-progress"><i style={{ width: pct + '%' }} /></div>}
        <input ref={file} type="file" accept="video/mp4,video/webm,video/quicktime" hidden onChange={(e) => { up(e.target.files[0]); e.target.value = ''; }} />
        <span className="ad-l">کاور ویدیو (اختیاری)</span>
        <div className="ad-actions">
          {d.poster && <img src={d.poster} alt="" style={{ height: 54, borderRadius: 8 }} />}
          <button type="button" className="btn o" onClick={() => setPick('poster')}>{d.poster ? 'تعویض کاور' : 'انتخاب کاور'}</button>
          {d.poster && <button type="button" className="btn o" onClick={() => set({ ...d, poster: '' })}>حذف کاور</button>}
        </div>
      </>)}
      <label className="ad-l" htmlFor="vc">توضیح زیر ویدیو (اختیاری)</label>
      <input id="vc" value={d.caption} onChange={(e) => set({ ...d, caption: e.target.value })} />
      {pick && <MediaPicker kind={pick === 'video' ? 'video' : 'image'} onClose={() => setPick(null)} onPick={(u) => { set((x) => (pick === 'video' ? { ...x, url: u } : { ...x, poster: u })); setPick(null); }} />}
    </Modal>
  );
}
