import SiteShell from '@/components/SiteShell';

export const dynamic = 'force-dynamic';

export default function BlogLayout({ children }) {
  return <SiteShell>{children}</SiteShell>;
}
