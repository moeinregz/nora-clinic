import { getDb } from '@/lib/db';
import { nowIso } from '@/lib/blog';
import { siteUrl } from '@/lib/settings';
import { getClinic } from '@/lib/clinic';
import { SERVICES } from '@/lib/servicesContent';
import { LANDINGS, landingPath } from '@/lib/landingContent';
import { abs } from '@/lib/jsonld';
import { siteState } from '@/lib/siteState';

export const dynamic = 'force-dynamic';

export default function sitemap() {
  const base = siteUrl();
  const posts = getDb().prepare(
    "SELECT slug, cover, updated_at FROM posts WHERE status = 'published' AND published_at IS NOT NULL AND published_at <= ? ORDER BY published_at DESC"
  ).all(nowIso());
  const latest = posts.reduce((m, p) => (p.updated_at > m ? p.updated_at : m), '') || undefined;
  const c = getClinic();
  const st = siteState();
  const page = (path, priority, changeFrequency = 'monthly') => ({ url: base + path, lastModified: latest, changeFrequency, priority });
  return [
    { url: base, lastModified: latest, changeFrequency: 'weekly', priority: 1 },
    page('/services', 0.9),
    page('/booking', 0.8, 'weekly'),
    page('/smile-design', 0.7),
    page('/why-us', 0.6),
    page('/contact', 0.7),
    ...(st.works ? [page('/portfolio', 0.6, 'weekly')] : []),
    ...(st.reels ? [page('/videos', 0.4, 'weekly')] : []),
    ...SERVICES.map((s) => ({ url: `${base}/services/${s.slug}`, changeFrequency: 'monthly', priority: 0.8 })),
    ...LANDINGS.map((l) => ({ url: base + landingPath(l), changeFrequency: 'monthly', priority: 0.7 })),
    ...(c.doctor || c.about ? [{ url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5 }] : []),
    { url: `${base}/blog`, lastModified: latest, changeFrequency: 'daily', priority: 0.7 },
    ...posts.map((p) => ({
      url: `${base}/blog/${encodeURIComponent(p.slug)}`, lastModified: p.updated_at, priority: 0.6,
      ...(p.cover ? { images: [abs(base, p.cover)] } : {}),
    })),
  ];
}
