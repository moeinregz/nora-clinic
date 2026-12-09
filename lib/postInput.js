import { getDb } from './db';
import { cleanHtml, nowIso } from './blog';
import { slugify } from './slug';
import { textOf } from './format';

const str = (v, max) => String(v ?? '').trim().slice(0, max);

// اعتبارسنجی و ساخت داده‌ی مقاله؛ خروجی: { data } یا { error }
export function buildPost(body, id = null) {
  const db = getDb();
  const title = str(body.title, 150);
  if (title.length < 3) return { error: 'عنوان مقاله حداقل ۳ حرف باشد' };

  const content = cleanHtml(body.content);
  const status = body.status === 'published' ? 'published' : 'draft';
  if (status === 'published' && textOf(content).length < 20) return { error: 'برای انتشار، متن مقاله خیلی کوتاه است' };

  let slug = slugify(body.slug || title) || 'post-' + Date.now().toString(36);
  const base = slug;
  for (let n = 2; db.prepare('SELECT id FROM posts WHERE slug = ? AND id IS NOT ?').get(slug, id); n++) slug = `${base}-${n}`;

  const cover = str(body.cover, 300);
  if (cover && !/^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|gif)$/.test(cover) && !/^https?:\/\/\S+$/i.test(cover)) {
    return { error: 'آدرس تصویر شاخص معتبر نیست' };
  }

  const prev = id ? db.prepare('SELECT published_at FROM posts WHERE id = ?').get(id) : null;
  let published_at = null;
  if (body.published_at) {
    const d = new Date(body.published_at);
    if (!Number.isNaN(d.getTime())) published_at = d.toISOString();
  }
  published_at = published_at || prev?.published_at || (status === 'published' ? nowIso() : null);

  const tags = [...new Set(String(body.tags || '').split(/[,،]/).map((t) => t.trim()).filter(Boolean))].slice(0, 10).join(',').slice(0, 200);

  return {
    data: {
      slug, title, content, status, cover, published_at, tags,
      excerpt: str(body.excerpt, 300) || textOf(content).slice(0, 160),
      category: str(body.category, 40),
      seo_title: str(body.seo_title, 70),
      seo_desc: str(body.seo_desc, 160),
    },
  };
}
