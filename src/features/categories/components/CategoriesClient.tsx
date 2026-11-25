'use client';
// Client: el filtro activo vive en el hash de la URL (enlazable y compatible con Atrás).

import './archive.css';
import './games-stage.css';
import { useEffect, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { ProjectCard, type Project } from '@/entities/project';
import { EstratoScenery } from '@/shared/ui/EstratoScenery';

export interface CategoriesClientProps {
  initialProjects: Project[];
}

const CATEGORIES = [
  {
    id: 'apps', label: 'Apps', title: 'Apps y plataformas biotech',
    matches: (cat: string) => cat === 'apps' || cat === 'app' || cat === 'apps-software' || cat.includes('app') || cat.includes('software'),
  },
  {
    // "Animaciones" fusiona lo que antes eran Manga y Anime; reconoce esos valores viejos de la DB.
    id: 'animaciones', label: 'Animaciones', title: 'Animaciones',
    matches: (cat: string) => cat === 'animaciones' || cat === 'manga' || cat === 'anime',
  },
  { id: 'visual-novel', label: 'Visual Novels', title: 'Visual novels y narrativa inmersiva', matches: (cat: string) => cat === 'visual-novel' },
  { id: 'games', label: 'Games', title: 'Games', matches: (cat: string) => cat === 'games' },
] as const;

/** Una variante de la mascota acompaña cada categoría que todavía no tiene obras. */
const EMPTY_ART: Record<string, { src: string; width: number; height: number }> = {
  apps: { src: '/images/mascot/vacio-apps.webp', width: 360, height: 358 },
  animaciones: { src: '/images/mascot/vacio-animaciones.webp', width: 420, height: 317 },
  'visual-novel': { src: '/images/mascot/vacio-visual-novel.webp', width: 332, height: 360 },
  games: { src: '/images/mascot/vacio-games.webp', width: 142, height: 320 },
};

const FILTER_IDS: readonly string[] = CATEGORIES.map((c) => c.id);

function readFilter() {
  const hash = window.location.hash.slice(1);
  return FILTER_IDS.includes(hash) ? hash : 'all';
}

function subscribeFilter(update: () => void) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

const plural = (n: number) => `${n} ${n === 1 ? 'obra' : 'obras'}`;

export function CategoriesClient({ initialProjects }: CategoriesClientProps) {
  const selectedFilter = useSyncExternalStore(subscribeFilter, readFilter, () => 'all');
  useEffect(() => {
    // Al cambiar de filtro, el navegador puede buscar el ancla antes de que React monte su sección.
    if (selectedFilter !== 'all') document.getElementById(selectedFilter)?.scrollIntoView({ block: 'start' });
  }, [selectedFilter]);

  const shelves = CATEGORIES.map((category) => ({
    ...category,
    projects: initialProjects.filter((p) => category.matches(p.category ? p.category.toLowerCase() : '')),
  }));
  const active = shelves.find((s) => s.id === selectedFilter);
  const visible = active ? [active] : shelves.filter((s) => s.projects.length > 0);
  const visibleCount = active ? active.projects.length : initialProjects.length;
  const nothingToShow = visible.every((s) => s.projects.length === 0);

  return (
    <div className="archive">
      <section id="catalogo" className="archive-intro">
        <div className="archive-wrap">
          <div>
            <p className="archive-eyebrow">WHS / Catálogo{active ? ` / ${active.label}` : ''}</p>
            <h1 className="archive-title">Obras y publicaciones</h1>
          </div>
          <p className="archive-folio" aria-live="polite">{plural(visibleCount)}</p>
        </div>
      </section>

      <nav className="archive-tabs" aria-label="Categorías del catálogo">
        <div className="archive-wrap">
          <a href="#catalogo" aria-current={selectedFilter === 'all' ? 'page' : undefined}>
            Todas<span>{initialProjects.length}</span>
          </a>
          {shelves.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={selectedFilter === s.id ? 'page' : undefined}>
              {s.label}<span>{s.projects.length}</span>
            </a>
          ))}
        </div>
      </nav>

      <div className="archive-shelf">
        <div className="archive-wrap">
          {nothingToShow ? (
            <section id={active?.id} className="archive-empty">
              <div>
              <p className="archive-serial">{active ? active.label : 'Catálogo'}</p>
              <h2>{active ? `Aún no hay obras en ${active.label}` : 'Aún no hay obras publicadas'}</h2>
              <p>
                {active
                  ? 'Esta categoría se llenará cuando publiquemos la primera obra. Mientras tanto, el resto del archivo está abierto.'
                  : 'El archivo se está preparando. Vuelve pronto.'}
              </p>
              {active && <a href="#catalogo" className="archive-button">Ver todas las obras</a>}
              </div>
              {active && (
                <Image key={active.id} {...EMPTY_ART[active.id]} alt="" sizes="(min-width: 700px) 280px, 60vw"
                  className={`archive-empty-art archive-empty-art-${active.id}`} />
              )}
            </section>
          ) : (
            visible.map((shelf) => {
              const isGames = shelf.id === 'games';
              return (
                <section key={shelf.id} id={shelf.id} className={`archive-section relative${isGames ? ' games-stage' : ''}`}>
                  {isGames && <EstratoScenery scene="teatro" className="games-scenery" />}
                  {isGames && <div className="games-shadow" aria-hidden="true" />}
                  <header className="archive-shelf-head">
                    <span className="archive-serial">{String(FILTER_IDS.indexOf(shelf.id) + 1).padStart(2, '0')}</span>
                    <h2>{shelf.title}</h2>
                    <span className="archive-serial">{plural(shelf.projects.length)}</span>
                  </header>
                  <div className="archive-row">
                    {shelf.projects.map((project) => (
                      <ProjectCard key={project.id} project={project} variant="archive" />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
