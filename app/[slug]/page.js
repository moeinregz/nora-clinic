import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import { LANDINGS, getLanding, landingPath, SHOW_EMPTY_SLOTS } from '@/lib/landingContent';
import './slots.css';
import { SERVICES } from '@/lib/servicesContent';
import { getClinic } from '@/lib/clinic';
import { hoursLines } from '@/lib/clinicFormat';
import { siteUrl } from '@/lib/settings';
import { dentistLd, breadcrumbLd, faqLd, graph, ldString } from '@/lib/jsonld';
import { social } from '@/lib/seo';
import { CLINIC } from '@/lib/config';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return LANDINGS.map((l) => ({ slug: l.slug }));
}

// نشانی فارسی در params به‌صورت درصدی‌کدشده می‌آید
const decode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

export async function generateMetadata({ params }) {
  const slug = decode((await params).slug);
  const l = getLanding(slug);
  if (!l) return {};
  const base = siteUrl();
  const path = landingPath(l);
  return {
    title: { absolute: l.metaTitle },
    description: l.metaDesc,
    alternates: { canonical: base + path },
    ...social({ base, path, title: l.metaTitle, description: l.metaDesc }),
  };
}


// جای عکس/ویدیو: اگر src داده شده فایل واقعی، وگرنه (تا وقتی SHOW_EMPTY_SLOTS روشن است) کادر جایگزین
function Slot({ m }) {
  const video = m.type === 'video';
  if (m.src) {
    return (
      <figure className="slot">
        {video
          ? <video src={m.src} poster={m.poster} controls preload="none" playsInline aria-label={m.alt} />
          : <img src={m.src} alt={m.alt || ''} loading="lazy" />}
        {m.caption && <figcaption>{m.caption}</figcaption>}
      </figure>
    );
  }
  if (!SHOW_EMPTY_SLOTS) return null;
  return (
    <figure className={`slot slot-empty${video ? ' slot-video' : ''}`}>
      <div className="slot-box" role="img" aria-label={m.alt}>
        <span aria-hidden="true">{video ? '🎬' : '🖼️'}</span>
        <b>{video ? 'جای ویدیو' : 'جای عکس'}: {m.title}</b>
        {m.hint && <small>{m.hint}</small>}
      </div>
      {m.caption && <figcaption>{m.caption}</figcaption>}
    </figure>
  );
}

export default async function LandingPage({ params }) {
  const slug = decode((await params).slug);
  const l = getLanding(slug);
  if (!l) notFound();
  const clinic = getClinic();
  const base = siteUrl();
  const hours = hoursLines(clinic.hours);
  const others = LANDINGS.filter((x) => x.slug !== l.slug);
  const ld = graph(
    dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }),
    breadcrumbLd(base, [{ name: 'خانه', path: '/' }, { name: l.title, path: landingPath(l) }]),
    faqLd(l.faqs),
  );

  return (
    <SiteShell>
      <article className="svp">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
        <header className="art-head w">
          <nav className="crumbs" aria-label="مسیر">
            <Link href="/">خانه</Link> <span>/</span> <span>{l.title}</span>
          </nav>
          <h1>{l.h1}</h1>
          <p className="art-lead">{l.intro}</p>
          <div className="svp-cta">
            <Link className="btn big" href="/booking">دریافت نوبت آنلاین</Link>
            <a className="btn o big" href={`tel:${CLINIC.phone}`}>تماس با کلینیک</a>
          </div>
        </header>

        <div className="w svp-body">
          {l.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.paras?.map((p) => <p key={p}>{p}</p>)}
              {s.list && <ul className="svp-list">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              {s.paras2?.map((p) => <p key={p}>{p}</p>)}
              {s.media?.some((m) => m.type !== 'video') && (
                <div className="slot-grid one">{s.media.filter((m) => m.type !== 'video').map((m, i) => <Slot key={i} m={m} />)}</div>
              )}
              {s.media?.filter((m) => m.type === 'video').map((m, i) => <Slot key={i} m={m} />)}
            </section>
          ))}

          <section>
            <h2>پرسش‌های رایج</h2>
            <div className="faqs">
              {l.faqs.map((f) => (
                <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
            </div>
          </section>

          <section>
            <h2>آدرس و ساعت کاری</h2>
            <p>{CLINIC.address}</p>
            {hours.length > 0 && <ul className="svp-list">{hours.map((h) => <li key={h}>{h}</li>)}</ul>}
            <p><a href={clinic.mapUrl} target="_blank" rel="noopener noreferrer">مسیریابی روی نقشه</a> · <Link href="/contact">صفحه‌ی آدرس و تماس</Link></p>
          </section>

          <p className="svp-note">
            این صفحه اطلاع‌رسانی عمومی است و جایگزین معاینه و نظر دندانپزشک نیست. تشخیص و برنامه‌ی درمان پس از معاینه تعیین می‌شود.
          </p>

          <aside className="art-cta">
            <div>
              <h3>برای معاینه و مشاوره نوبت بگیرید</h3>
              <p>کلینیک نورا در تجریش؛ نوبت‌دهی آنلاین ۲۴ ساعته.</p>
            </div>
            <Link className="btn big" href="/booking">دریافت نوبت</Link>
          </aside>
        </div>

        <section className="w svp-rel">
          <h2>خدمات کلینیک</h2>
          <div className="svp-relgrid">
            {SERVICES.map((o) => (
              <Link key={o.slug} href={`/services/${o.slug}`} className="svp-relcard"><b>{o.title}</b><span>{o.metaDesc.split('؛')[0]}</span></Link>
            ))}
            {others.map((o) => (
              <Link key={o.slug} href={landingPath(o)} className="svp-relcard"><b>{o.title}</b><span>{o.metaDesc.split('؛')[0]}</span></Link>
            ))}
          </div>
        </section>
      </article>
    </SiteShell>
  );
}
