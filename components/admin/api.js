// فراخوانی API پنل؛ در صورت خطا پیام فارسی سرور را پرتاب می‌کند
export async function api(url, { method = 'GET', body, form } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: form || (body ? JSON.stringify(body) : undefined),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'خطایی رخ داد');
  return j;
}

export function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/api/admin/upload', { method: 'POST', form });
}

// آپلود با نوار پیشرفت (برای ویدیوهای حجیم)
export function uploadWithProgress(file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', '/api/admin/upload');
    x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100)); };
    x.onload = () => {
      let j = {}; try { j = JSON.parse(x.responseText); } catch {}
      x.status >= 200 && x.status < 300 ? resolve(j) : reject(new Error(j.error || 'خطا در آپلود'));
    };
    x.onerror = () => reject(new Error('اتصال به سرور برقرار نشد'));
    const f = new FormData(); f.append('file', file);
    x.send(f);
  });
}
