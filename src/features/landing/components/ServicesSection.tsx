import Image from 'next/image';
import type { ServicesContent, StudioContent } from '@/entities/site-content';
import '../services.css';

export function ServicesSection({ content, studio }: { content: ServicesContent; studio: StudioContent }) {
  const whatsappUrl = `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(content.whatsapp_message)}`;

  return (
    <section id="servicios" aria-labelledby="services-title" tabIndex={-1} className="services">
      <div className="services-inner">
        <p className="services-eyebrow">{content.eyebrow}</p>
        <h2 id="services-title">{content.title}</h2>
        <p className="services-intro">{content.intro}</p>
        <ul className="services-list">
          {content.items.filter((service) => service.visible).map((service, index) => (
            <li key={service.id} className="service-card">
              <Image
                src={service.image}
                alt=""
                width={640}
                height={640}
                sizes="(min-width: 1200px) 368px, (min-width: 768px) 31vw, 104px"
                className="service-art"
              />
              <div className="service-copy">
                <small>{String(index + 1).padStart(2, '0')}</small>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="services-actions">
          <a className="services-primary" href={whatsappUrl} target="_blank" rel="noreferrer">
            {content.button} <span aria-hidden="true">→</span>
          </a>
          <a className="services-secondary" href={`mailto:${studio.email}`}>
            {studio.email}
          </a>
        </div>
      </div>
    </section>
  );
}
