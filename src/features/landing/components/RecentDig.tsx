import Image from 'next/image';
import Link from 'next/link';
import type { RecentProject } from '@/entities/project';

const CATEGORY_LABELS: Record<string, string> = {
  apps: 'Apps', app: 'Apps', 'apps-software': 'Apps',
  animaciones: 'Animaciones', manga: 'Animaciones', anime: 'Animaciones',
  'visual-novel': 'Visual Novel', games: 'Games',
};

/** Vitrina "Recién excavado" del footer: las últimas obras como etiquetas de espécimen. */
export function RecentDig({ works }: { works: RecentProject[] }) {
  if (works.length === 0) return null;
  return (
    <section className="recent-dig" aria-labelledby="recent-dig-title">
      <header>
        <h3 id="recent-dig-title" className="font-mono">Recién excavado</h3>
        <Link href="/categorias">Ver todo el archivo <span aria-hidden="true">→</span></Link>
      </header>
      <ul>
        {works.map((work) => (
          <li key={work.slug}>
            <Link href={`/categorias/${work.slug}`} className="recent-dig-item">
              <span className="recent-dig-thumb">
                <Image src={work.image_url || '/images/WIP.png'} alt="" fill sizes="72px" className="object-cover" />
              </span>
              <span>
                <small>{CATEGORY_LABELS[work.category?.toLowerCase()] ?? work.category}</small>
                <strong>{work.title}</strong>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
