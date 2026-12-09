import { listPublished } from '@/lib/blog';
import { blogMeta, siteUrl } from '@/lib/settings';

export const dynamic = 'force-dynamic';

const x = (s) => String(s ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export async function GET() {
  const base = siteUrl(), m = blogMeta();
  const { rows } = listPublished({ page: 1, per: 30 });
  const items = rows.map((p) => `
    <item>
      <title>${x(p.title)}</title>
      <link>${base}/blog/${encodeURIComponent(p.slug)}</link>
      <guid isPermaLink="true">${base}/blog/${encodeURIComponent(p.slug)}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      <description>${x(p.excerpt)}</description>
    </item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${x(m.title)}</title>
  <link>${base}/blog</link>
  <description>${x(m.description)}</description>
  <language>fa</language>${items}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
