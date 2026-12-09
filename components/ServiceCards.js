import Link from 'next/link';
import { SERVICE_CARDS } from '@/lib/config';
import { SERVICES } from '@/lib/servicesContent';

export default function ServiceCards() {
  return (
    <div className="photo-services">
      {SERVICES.map(({ slug, title }, index) => (
        <Link key={slug} href={`/services/${slug}`} className="photo-service">
          <img src={`/dental/${slug}.webp`} alt="" loading="lazy" decoding="async" />
          <div className="photo-service-copy">
            <div><h3>{title}</h3><p>{SERVICE_CARDS[index][2]}</p></div>
            <span aria-hidden="true">←</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
