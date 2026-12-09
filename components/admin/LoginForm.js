'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from './api';

export default function LoginForm({ configured }) {
  const router = useRouter();
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      await api('/api/admin/login', { method: 'POST', body: { password: pw } });
      router.replace('/admin');
      router.refresh();
    } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <form className="ad-login" onSubmit={submit}>
      <h1>ورود به پنل مدیریت</h1>
      {!configured && (
        <p className="ad-warn">رمز پنل هنوز تنظیم نشده است. در فایل <code>.env</code> مقدار <code dir="ltr">ADMIN_PASSWORD</code> را بگذارید و سرور را دوباره اجرا کنید.</p>
      )}
      <label htmlFor="pw">رمز عبور</label>
      <input id="pw" type="password" dir="ltr" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
      <p className="err" role="alert">{err}</p>
      <button className="btn big" disabled={busy || !pw}>{busy && <i className="spin" aria-hidden="true" />}ورود</button>
    </form>
  );
}
