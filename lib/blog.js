import sanitizeHtml from 'sanitize-html';
import { getDb } from './db';
import { readingMinutes } from './format';

export const nowIso = () => new Date().toISOString();

// پاک‌سازی HTML مقاله (فقط تگ‌ها، کلاس‌ها و استایل‌های مجاز می‌مانند)
const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+\s*)?\)|transparent|[a-z]{3,20})$/i;
const SIZE = /^(x{0,2}-?small|medium|x{0,3}-?large|\d{1,2}(\.\d+)?(px|em|rem))$/i;
const ALIGN_CLS = ['align-none', 'align-right', 'align-center', 'align-left', 'size-25', 'size-50', 'size-75', 'size-100'];
const EMBED_HOSTS = ['www.youtube-nocookie.com', 'www.youtube.com', 'www.aparat.com'];

export function cleanHtml(html) {
  return sanitizeHtml(String(html || ''), {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'span', 'strong', 'em', 'u', 's', 'del', 'ins', 'sub', 'sup', 'mark', 'small',
      'code', 'pre', 'kbd', 'ul', 'ol', 'li', 'blockquote', 'cite', 'a', 'img', 'hr', 'figure', 'figcaption',
      'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'details', 'summary', 'iframe', 'video', 'div',
    ],
    allowedAttributes: {
      '*': ['style', 'dir', 'id'],
      a: ['href', 'target', 'rel', 'class', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      ol: ['start', 'reversed', 'type'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
      iframe: ['src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'loading', 'frameborder', 'referrerpolicy'],
      video: ['src', 'poster', 'controls', 'preload', 'playsinline', 'width', 'height'],
      details: ['open'],
    },
    allowedClasses: {
      figure: [...ALIGN_CLS, 'wp-img', 'wp-embed', 'wp-video', 'wp-table'],
      a: ['btn-link'],
      p: ['has-notice', 'notice-info', 'notice-warn', 'notice-ok'],
      div: ['has-notice', 'notice-info', 'notice-warn', 'notice-ok'],
      pre: ['code'],
    },
    allowedStyles: {
      '*': {
        color: [COLOR],
        'background-color': [COLOR],
        'text-align': [/^(left|right|center|justify|start|end)$/],
        'font-size': [SIZE],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'], video: ['http', 'https'], iframe: ['https'] },
    allowedIframeHostnames: EMBED_HOSTS,
    allowIframeRelativeUrls: false,
    allowProtocolRelative: false,
    transformTags: {
      b: 'strong',
      i: 'em',
      strike: 's',
      font: 'span',
      a: (tag, attribs) => {
        const rel = new Set(String(attribs.rel || '').split(/\s+/).filter((r) => ['nofollow', 'sponsored', 'ugc'].includes(r)));
        const out = { ...attribs };
        if (attribs.target === '_blank') { rel.add('noopener'); rel.add('noreferrer'); } else delete out.target;
        if (rel.size) out.rel = [...rel].join(' '); else delete out.rel;
        return { tagName: 'a', attribs: out };
      },
      img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
      iframe: (tag, attribs) => ({
        tagName: 'iframe',
        attribs: { ...attribs, loading: 'lazy', allowfullscreen: 'allowfullscreen', referrerpolicy: 'strict-origin-when-cross-origin' },
      }),
      video: (tag, attribs) => ({ tagName: 'video', attribs: { ...attribs, controls: 'controls', preload: 'metadata', playsinline: 'playsinline' } }),
    },
    // آی‌فریم/تصویر/ویدیو بدون آدرس مجاز حذف می‌شود
    exclusiveFilter: (frame) => ['iframe', 'img', 'video'].includes(frame.tag) && !frame.attribs.src,
  });
}

const PUB = "status = 'published' AND published_at IS NOT NULL AND published_at <= ?";
const esc = (s) => String(s).replace(/[\\%_]/g, (c) => '\\' + c);
const withMinutes = (r) => { const { content, ...rest } = r; return { ...rest, minutes: readingMinutes(content) }; };

export function listPublished({ page = 1, per = 9, category = '', q = '' } = {}) {
  const db = getDb(), now = nowIso();
  const where = [PUB], args = [now];
  if (category) { where.push('category = ?'); args.push(category); }
  if (q) { where.push("(title LIKE ? ESCAPE '\\' OR excerpt LIKE ? ESCAPE '\\')"); args.push(`%${esc(q)}%`, `%${esc(q)}%`); }
  const W = where.join(' AND ');
  const total = db.prepare(`SELECT COUNT(*) AS n FROM posts WHERE ${W}`).get(...args).n;
  const rows = db.prepare(
    `SELECT id, slug, title, excerpt, cover, category, published_at, views, content
     FROM posts WHERE ${W} ORDER BY published_at DESC LIMIT ? OFFSET ?`
  ).all(...args, per, (Math.max(1, page) - 1) * per);
  return { total, pages: Math.max(1, Math.ceil(total / per)), rows: rows.map(withMinutes) };
}

export function latestPublished(n = 3) {
  return listPublished({ page: 1, per: n }).rows;
}

export function getPost(slug, { includeDraft = false } = {}) {
  const row = getDb().prepare('SELECT * FROM posts WHERE slug = ?').get(slug);
  if (!row) return null;
  if (!includeDraft && !(row.status === 'published' && row.published_at && row.published_at <= nowIso())) return null;
  return { ...row, minutes: readingMinutes(row.content) };
}

export function relatedPosts(post, n = 3) {
  const db = getDb(), now = nowIso();
  const pick = (extra, args) => db.prepare(
    `SELECT id, slug, title, excerpt, cover, category, published_at, views, content FROM posts
     WHERE ${PUB} AND id != ? ${extra} ORDER BY published_at DESC LIMIT ?`
  );
  let rows = [];
  if (post.category) rows = pick('AND category = ?').all(now, post.id, post.category, n);
  if (rows.length < n) {
    const have = new Set(rows.map((r) => r.id));
    const more = pick('').all(now, post.id, n + rows.length).filter((r) => !have.has(r.id));
    rows = [...rows, ...more].slice(0, n);
  }
  return rows.map(withMinutes);
}

export function publishedCategories() {
  return getDb().prepare(
    `SELECT category, COUNT(*) AS n FROM posts WHERE ${PUB} AND category != '' GROUP BY category ORDER BY n DESC`
  ).all(nowIso());
}

export function allCategories() {
  return getDb().prepare("SELECT DISTINCT category FROM posts WHERE category != '' ORDER BY category").all().map((r) => r.category);
}

export function postState(p) {
  if (p.status !== 'published') return 'draft';
  return p.published_at && p.published_at > nowIso() ? 'scheduled' : 'published';
}
