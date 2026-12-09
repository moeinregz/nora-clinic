import Link from 'next/link';

// سرتیتر مشترک صفحه‌های داخلی: مسیر (breadcrumb)، H1 و توضیح کوتاه
export default function PageHead({ crumbs = [], title, lead, children }) {
  return (
    <header className="art-head w">
      <nav className="crumbs" aria-label="مسیر">
        <Link href="/">خانه</Link>
        {crumbs.map((c) => <span key={c.label}> <span>/</span> {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}</span>)}
      </nav>
      <h1>{title}</h1>
      {lead && <p className="art-lead">{lead}</p>}
      {children}
    </header>
  );
}
