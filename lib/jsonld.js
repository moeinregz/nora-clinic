// سازنده‌های داده‌ی ساختاریافته‌ی schema.org (بدون وابستگی به Node؛ قابل تست)
export const abs = (base, u) => (!u ? undefined : /^https?:\/\//i.test(u) ? u : base + (u.startsWith('/') ? u : '/' + u));

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// حذف کلیدهای خالی (undefined، رشته‌ی خالی، آرایه‌ی خالی، شیء خالی)
export function clean(v) {
  if (Array.isArray(v)) { const a = v.map(clean).filter((x) => x !== undefined); return a.length ? a : undefined; }
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; }
    return Object.keys(o).length ? o : undefined;
  }
  return v === '' || v === null || v === undefined ? undefined : v;
}

export function hoursSpec(h) {
  if (!h || !h.open || !h.close || !Array.isArray(h.days) || !h.days.length) return undefined;
  return [{ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => DAY[d]).filter(Boolean), opens: h.open, closes: h.close }];
}

export function personLd({ base, doctor, clinicName }) {
  if (!doctor) return undefined;
  return clean({
    '@type': 'Person', '@id': base + '/about#doctor', name: doctor.name, jobTitle: doctor.title,
    image: abs(base, doctor.photo), description: (doctor.bio || '').slice(0, 300), url: base + '/about',
    worksFor: { '@id': base + '/#clinic', name: clinicName },
  });
}

export function dentistLd({ base, clinic, image, services = [] }) {
  return clean({
    '@type': 'Dentist', '@id': base + '/#clinic', name: clinic.name, alternateName: ['دندانپزشکی نورا', 'دندانپزشکی نورا تجریش', 'کلینیک دندانپزشکی نورا'], url: base + '/',
    image: abs(base, image), logo: base + '/icon-512.png',
    telephone: clinic.phoneIntl ? '+' + clinic.phoneIntl : undefined,
    address: { '@type': 'PostalAddress', streetAddress: clinic.address, addressLocality: 'تهران', addressRegion: 'تهران', addressCountry: 'IR' },
    geo: clinic.geo ? { '@type': 'GeoCoordinates', latitude: clinic.geo.lat, longitude: clinic.geo.lng } : undefined,
    hasMap: clinic.mapUrl,
    openingHoursSpecification: hoursSpec(clinic.hours),
    sameAs: clinic.instagram ? [clinic.instagram] : undefined,
    medicalSpecialty: 'Dentistry', areaServed: 'تجریش، تهران',
    availableService: services.map((s) => ({ '@type': 'MedicalProcedure', name: s.title, url: base + '/services/' + s.slug })),
    employee: personLd({ base, doctor: clinic.doctor, clinicName: clinic.name }),
  });
}

export const webSiteLd = ({ base, name }) => clean({ '@type': 'WebSite', '@id': base + '/#website', url: base + '/', name, alternateName: 'دندانپزشکی نورا تجریش', inLanguage: 'fa-IR', publisher: { '@id': base + '/#clinic' } });

export function breadcrumbLd(base, items) {
  return clean({
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(base, it.path) })),
  });
}

export const faqLd = (faqs) => clean({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export function serviceLd({ base, service }) {
  return clean({
    '@type': 'MedicalProcedure', name: service.h1, description: service.metaDesc, url: base + '/services/' + service.slug,
    provider: { '@id': base + '/#clinic' }, availableAtOrFrom: { '@id': base + '/#clinic' },
  });
}

// فقط وقتی کاور دارد (گوگل thumbnailUrl را الزامی می‌داند)
export function videoLd({ base, reel, clinicName }) {
  if (!reel.video || !reel.poster) return undefined;
  const iso = reel.created_at && !Number.isNaN(Date.parse(reel.created_at)) ? new Date(reel.created_at).toISOString() : undefined;
  return clean({
    '@type': 'VideoObject', name: reel.title || `ریلز ${clinicName}`, description: reel.title || `ویدیوی کوتاه از ${clinicName}`,
    thumbnailUrl: [abs(base, reel.poster)], uploadDate: iso, contentUrl: abs(base, reel.video), inLanguage: 'fa-IR',
  });
}

export const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });
// تبدیل به رشته‌ی ایمن برای قرار دادن داخل <script>
export const ldString = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
