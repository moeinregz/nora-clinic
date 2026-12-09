'use client';
import { useEffect, useState } from 'react';

export function toast(msg, type = 'ok') {
  window.dispatchEvent(new CustomEvent('ad-toast', { detail: { msg, type } }));
}

export default function ToastHost() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const f = (e) => {
      const id = Math.random();
      setList((l) => [...l, { id, ...e.detail }]);
      setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3800);
    };
    addEventListener('ad-toast', f);
    return () => removeEventListener('ad-toast', f);
  }, []);
  return (
    <div className="ad-toasts" aria-live="polite">
      {list.map((t) => <div key={t.id} className={'ad-toast ' + t.type}>{t.msg}</div>)}
    </div>
  );
}
