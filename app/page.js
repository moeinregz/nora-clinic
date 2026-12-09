import Link from 'next/link';
import FooterCredit from '@/components/FooterCredit';
import { getDb } from '@/lib/db';
import { latestPublished } from '@/lib/blog';
import PostCard from '@/components/blog/PostCard';
import Reels from '@/components/Reels';
import Works from '@/components/Works';
import { listReels, listWorks, workCategories } from '@/lib/content';
import { siteUrl } from '@/lib/settings';
import { getClinic } from '@/lib/clinic';
import { hoursLines } from '@/lib/clinicFormat';
import { SERVICES } from '@/lib/servicesContent';
import PageLinks from '@/components/PageLinks';
import { visibleNav, visibleAll } from '@/lib/pages';
import { siteState } from '@/lib/siteState';
import { dentistLd, webSiteLd, videoLd, graph, ldString } from '@/lib/jsonld';
import { SITE_TITLE, SITE_DESC, social } from '@/lib/seo';
import { CLINIC, TOOTH } from '@/lib/config';
import ServiceCards from '@/components/ServiceCards';
import BookingForm from '@/components/BookingForm';
import Motion from '@/components/Motion';
import ContactFab from '@/components/ContactFab';
import MobileNav from '@/components/MobileNav';
import BeforeAfter from '@/components/BeforeAfter';
import { getBA } from '@/lib/beforeAfter';

// صفحه‌ی اصلی کش می‌شود و با هر تغییر در پنل (یا حداکثر هر ۶۰ ثانیه) تازه می‌شود
export const revalidate = 60;

export function generateMetadata() {
  const base = siteUrl();
  return { alternates: { canonical: base + '/' }, ...social({ base, path: '/', title: SITE_TITLE, description: SITE_DESC }) };
}

export default function Home() {
  const services = getDb()
    .prepare('SELECT id, emoji, title, duration_min FROM services WHERE active = 1 ORDER BY id')
    .all();
  const latest = latestPublished(3);
  const reels = listReels(), works = listWorks(), wcats = workCategories();
  const clinic = getClinic();
  const state = siteState();
  const nav = visibleNav(state);
  const mobileLinks = [...visibleAll(state).map((p) => [p.label, p.path]), ...(clinic.doctor ? [['درباره‌ی ما', '/about']] : [])];
  const base = siteUrl();
  const ig = clinic.instagram;
  const ba = getBA(), baReal = !!(ba.before && ba.after);
  const mapUrl = clinic.mapUrl;
  const hours = hoursLines(clinic.hours);
  const ld = graph(
    dentistLd({ base, clinic, image: '/og-default.webp', services: SERVICES }),
    webSiteLd({ base, name: CLINIC.name }),
    ...reels.map((r) => videoLd({ base, reel: r, clinicName: CLINIC.name })),
  );
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldString(ld) }} />
      <a className="skip" href="#main">رفتن به محتوای اصلی</a>
      <Motion />
      <ContactFab />

      <header className="hd home-nav">
        <div className="w">
          <a href="/" className="logo" aria-label={`${CLINIC.name} — صفحه‌ی اصلی`}>
            <i className="mk"><svg viewBox="0 0 100 110" aria-hidden="true"><path d={TOOTH} /></svg></i>
            <span><b>{CLINIC.brand}</b><small>{CLINIC.tagline}</small></span>
          </a>
          <nav aria-label="منوی اصلی">
            {nav.map((p) => <Link key={p.path} href={p.path}>{p.label}</Link>)}
          </nav>
          <div className="hb">
            <a className="btn o hide" href={`tel:${CLINIC.phone}`}>تماس</a>
            <a className="btn" data-mag href="#book">دریافت نوبت</a>
            <MobileNav links={mobileLinks} />
          </div>
        </div>
      </header>

      <main id="main">
        <section id="top" className="home-intro">
          <div className="w home-intro-inner">
            <div className="home-intro-copy">
              <p className="home-kicker"><span aria-hidden="true" /> کلینیک دندانپزشکی نورا · تجریش</p>
              <h1>برای لبخندتان،<br /><em>با خیال راحت</em> وقت بگذارید.</h1>
              <p className="sub">از معاینه و مشاوره تا درمان و طراحی لبخند، در کلینیک نورا گزینه‌ها و مراحل درمان را با شما مرور می‌کنیم. روز و ساعت مراجعه را آنلاین انتخاب کنید.</p>
              <div className="home-intro-actions">
                <a className="btn big" href="#book">دریافت نوبت</a>
                <a className="btn o big" href="#services">مشاهدهٔ خدمات</a>
              </div>
            </div>
            <div className="home-gallery">
              <img src="/dental/consultation.webp" alt="معاینهٔ دندان در صندلی دندانپزشکی" fetchPriority="high" decoding="async" />
              <img src="/dental/smile.webp" alt="نمای نزدیک لبخند و دندان‌ها" decoding="async" />
              <img src="/dental/care.webp" alt="نمای نزدیک معاینهٔ دندان با آینه" decoding="async" />
            </div>
          </div>
        </section>

        <section className="home-visit" aria-label="راهنمای مراجعه">
          <div className="w home-visit-inner">
            <div><span aria-hidden="true">◷</span><div><h2>ساعت پذیرش</h2>{hours.map((h) => <p key={h}>{h}</p>)}</div></div>
            <div><span aria-hidden="true">⌖</span><div><h2>کلینیک نورا در تجریش</h2><a href="#contact">آدرس و مسیر دسترسی</a></div></div>
            <div><span aria-hidden="true">☎︎</span><div><h2>پرسشی دربارهٔ مراجعه دارید؟</h2><a href={`tel:${CLINIC.phone}`} dir="ltr">{CLINIC.phoneDisplay}</a></div></div>
          </div>
        </section>

        <section id="services" className="band home-services">
          <div className="w">
            <div className="cta-row">
              <div className="sh">
                <h2>خدمات دندانپزشکی</h2>
                <p className="sub">با گزینه‌های درمان آشنا شوید و جزئیات هر خدمت را بخوانید.</p>
              </div>
              <Link className="btn o" href="/services">همهٔ خدمات <span aria-hidden="true">←</span></Link>
            </div>
            <ServiceCards />
          </div>
        </section>

        {/* ۵) مقایسهٔ قبل و بعد درمان */}
        <section id="smile" className="sm dk">
          <div className="w sm-in">
            <div>
              <h2 data-split>تفاوت یک لبخند را ببینید</h2>
              <p className="sub">{baReal ? (ba.caption || 'نتیجه‌ی درمان یکی از مراجعان کلینیک؛ دستگیره را بکشید تا قبل و بعد را ببینید.') : 'دستگیره را بکشید تا دو طرف تصویر نمونه را مقایسه کنید.'}</p>
              <a className="btn" data-mag href="#book">مشاوره‌ی لبخند بگیرید</a>
            </div>
            <BeforeAfter before={ba.before} after={ba.after} />
          </div>
        </section>

        {/* ۵.۱) نمونه‌کارها */}
        <section id="works" className="band">
          <div className="w">
            <div className="sh">
              <h2 data-split>نمونه‌کارهای ما</h2>
              <p className="sub" data-fade>گوشه‌ای از درمان‌هایی که انجام داده‌ایم. روی هر کدام بزنید تا بزرگ‌تر ببینید.</p>
            </div>
            <div data-fade><Works items={works} categories={wcats} /></div>
          </div>
        </section>

        {/* ۵.۲) ریلز اینستاگرام */}
        <section id="reels" className="band dk">
          <div className="w">
            <div className="cta-row">
              <div className="sh">
                <h2 data-split>ما را در اینستاگرام ببینید</h2>
                <p className="sub" data-fade>کوتاه، ساده و بدون ترس؛ از پشت‌صحنه‌ی کلینیک و نکته‌های روزانه‌ی دندان.</p>
              </div>
              {ig && <a className="btn big" data-mag href={ig} target="_blank" rel="noopener noreferrer">دنبال کردن در اینستاگرام</a>}
            </div>
            <div data-fade><Reels items={reels} /></div>
          </div>
        </section>

        {latest.length > 0 && (
          <section id="blog" className="band">
            <div className="w">
              <div className="cta-row">
                <div className="sh">
                  <h2 data-split>تازه‌ترین مقاله‌های وبلاگ</h2>
                  <p className="sub" data-fade>نکته‌هایی ساده درباره‌ی سلامت دهان و دندان و زیبایی لبخند.</p>
                </div>
                <Link className="btn o" href="/blog">همه‌ی مقاله‌ها</Link>
              </div>
              <div className="bgrid" data-fade>
                {latest.map((p) => <PostCard key={p.id} p={p} />)}
              </div>
            </div>
          </section>
        )}

        {/* ۶) نوبت‌دهی */}
        <section id="steps" className="band tint">
          <div className="w bkg">
            <div>
              <h2 data-split>نوبت خود را همین حالا بگیرید</h2>
              <p className="sub">خدمت، روز و ساعت مراجعه را انتخاب کنید. پس از ثبت نوبت، کد پیگیری دریافت می‌کنید.</p>
              <ul className="booking-hours">{hours.map((h) => <li key={h}>{h}</li>)}</ul>
            </div>
            <div id="book"><BookingForm services={services} hours={clinic.hours} /></div>
          </div>
        </section>

        <PageLinks current="/" has={state} title="صفحه‌های سایت" />

        {/* ۷) تماس و فوتر */}
        <div className="dk">
          <section id="contact" className="band" style={{ borderTop: 0 }}>
            <div className="w">
              <div className="cta-row">
                <div className="sh">
                  <h2 data-split>تماس و آدرس</h2>
                  <p className="sub" data-fade>تجریش، دسترسی آسان از خیابان شریعتی</p>
                </div>
                <a className="btn big" data-mag href="#book">دریافت نوبت</a>
              </div>
              <div className="info" data-fade>
                <div className="ci">
                  <small>آدرس</small>
                  <p>{CLINIC.address}</p>
                  <a className="btn o" target="_blank" rel="noopener noreferrer" href={mapUrl}>مسیریابی</a>
                </div>
                <a className="ci" href={`tel:${CLINIC.phone}`}>
                  <small>تماس / واتساپ</small>
                  <span className="ph" dir="ltr">{CLINIC.phoneDisplay}</span>
                </a>
              </div>
            </div>
            <div className="ft-cols">
              <div>
                <b>خدمات</b>
                <ul>{SERVICES.map((sv) => <li key={sv.slug}><Link href={`/services/${sv.slug}`}>{sv.title}</Link></li>)}</ul>
              </div>
              <div>
                <b>صفحه‌های سایت</b>
                <ul>{visibleAll(state).map((p) => <li key={p.path}><Link href={p.path}>{p.title}</Link></li>)}</ul>
              </div>
              <div>
                <b>کلینیک</b>
                <ul>
                  <li><Link href="/blog">وبلاگ</Link></li>
                  {clinic.doctor && <li><Link href="/about">درباره‌ی ما و تیم درمان</Link></li>}
                  <li><a href="#book">دریافت نوبت</a></li>
                  {ig && <li><a href={ig} target="_blank" rel="noopener noreferrer">اینستاگرام</a></li>}
                </ul>
              </div>
              {hours.length > 0 && (
                <div>
                  <b>ساعت کاری</b>
                  <ul>{hours.map((h) => <li key={h}>{h}</li>)}</ul>
                </div>
              )}
            </div>
            <div className="ftbig" aria-hidden="true">
              {'NORA'.split('').map((c, i) => <span className="fl" key={i}>{c}</span>)}
            </div>
            <footer className="ft w">
              © {CLINIC.name} · {CLINIC.tagline}، تهران
              <FooterCredit />
            </footer>
          </section>
        </div>
      </main>

      <div className="bar"><a className="btn o" href={`tel:${CLINIC.phone}`}>تماس</a><a className="btn" href="#book">دریافت نوبت</a></div>
    </>
  );
}
