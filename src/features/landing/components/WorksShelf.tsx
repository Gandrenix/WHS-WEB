import Image from 'next/image';
import Link from 'next/link';
import type { Work } from '@/entities/site-content';
import '../obras.css';

interface WorksShelfProps {
  /** Identificador del título, para nombrar la vitrina. */
  id: string;
  title: string;
  note: string;
  works: Work[];
  /** `wide`: dos obras por fila, con la portada grande. */
  layout?: 'compact' | 'wide';
  tone?: 'violet' | 'green';
}

function WorkLink({ href, label }: { href: string; label: string }) {
  const content = (
    <>
      {label} <span aria-hidden="true">{href.startsWith('/') ? '→' : '↗'}</span>
    </>
  );
  return href.startsWith('/') ? (
    <Link href={href} className="work-link">{content}</Link>
  ) : (
    <a href={href} className="work-link" target="_blank" rel="noopener noreferrer">{content}</a>
  );
}

/** Vitrina de obras: portada, estado y, si ya es pública, su enlace. */
export function WorksShelf({ id, title, note, works, layout = 'compact', tone = 'violet' }: WorksShelfProps) {
  return (
    <section className="works-shelf fade-up" data-tone={tone} aria-labelledby={id}>
      <header>
        <h3 id={id} className="font-fraunces">{title}</h3>
        <p>{note}</p>
      </header>
      <ul data-layout={layout}>
        {works.filter((work) => work.visible).map((work) => (
          <li key={work.id} className="work-card">
            <div className="work-cover">
              <Image
                src={work.image}
                alt={`Portada de ${work.title}`}
                fill
                sizes={layout === 'wide' ? '(min-width: 768px) 540px, 92vw' : '(min-width: 1024px) 270px, (min-width: 640px) 46vw, 92vw'}
              />
            </div>
            <div className="work-body">
              <p className="work-meta">
                <span>{work.status}</span>
                {work.kind}
              </p>
              <h4 className="font-bricolage">{work.title}</h4>
              <p className="work-line">{work.line}</p>
              {work.href && <WorkLink href={work.href} label={work.link_label || 'Ver'} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
