'use client';

import { EstratoScenery } from '@/shared/ui/EstratoScenery';
import './games-stage.css';
import { useEffect, useSyncExternalStore } from 'react';
import { ProjectCard, type Project } from '@/entities/project';
import { DeepStrataBackground } from '@/shared/ui/DeepStrataBackground';

export interface CategoriesClientProps {
  initialProjects: Project[];
}

const filters = ['apps', 'animaciones', 'visual-novel', 'games'];

function readFilter() {
  const hash = window.location.hash.slice(1);
  return filters.includes(hash) ? hash : 'all';
}

function subscribeFilter(update: () => void) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

export function CategoriesClient({ initialProjects }: CategoriesClientProps) {
  const selectedFilter = useSyncExternalStore(subscribeFilter, readFilter, () => 'all');
  useEffect(() => {
    // Al cambiar de filtro, el navegador puede buscar el ancla antes de que React monte su sección.
    if (selectedFilter !== 'all') document.getElementById(selectedFilter)?.scrollIntoView({ block: 'start' });
  }, [selectedFilter]);

  // Sin fallback de proyectos demo: el catálogo refleja el estado real de
  // Supabase, incluyendo el caso legítimo de "no hay obras todavía".
  const projectsToUse = initialProjects;

  const getProjectsByCategory = (category: string) => {
    return projectsToUse.filter((p) => {
      const cat = p.category ? p.category.toLowerCase() : '';
      if (category === 'apps') {
        return (
          cat === 'apps' ||
          cat === 'app' ||
          cat === 'apps-software' ||
          cat.includes('app') ||
          cat.includes('software')
        );
      }
      // "Animaciones" fusiona lo que antes eran Manga y Anime como categorías
      // separadas, así que también reconoce esos valores viejos guardados en la DB.
      if (category === 'animaciones') {
        return cat === 'animaciones' || cat === 'manga' || cat === 'anime';
      }
      return cat === category.toLowerCase();
    });
  };

  const appProjects = getProjectsByCategory('apps');
  const animacionesProjects = getProjectsByCategory('animaciones');
  const vnProjects = getProjectsByCategory('visual-novel');
  const gamesProjects = getProjectsByCategory('games');

  return (
    <DeepStrataBackground className="min-h-screen bg-[#0A0810] text-[#F2EDE4] font-sans">
      {/* Hero Header */}
      <section id="catalogo" className="py-24 bg-transparent border-b border-white/10 text-center relative z-10">
        <div className="max-w-5xl mx-auto px-6">
          {/* Antes cada letra de "SISTEMA ESTRATO" llevaba su propio espacio literal (para
              simular letter-spacing "a mano") — el navegador trata cada letra suelta como su
              propia palabra y en pantallas angostas corta la línea entre cualquiera de ellas,
              exactamente donde no debía. `tracking-widest` (letter-spacing real) da el mismo
              efecto visual sin crear puntos de corte falsos. */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8B2FE0]/30 text-[#C084FC] font-mono text-xs font-bold uppercase tracking-widest mb-6 border border-[#8B2FE0]/50 shadow-lg text-center">
            CATÁLOGO &bull; SISTEMA ESTRATO
          </div>

          <h1 className="font-mono text-4xl sm:text-6xl font-black uppercase text-white mb-4 tracking-tight drop-shadow-md">
            Obras y Publicaciones
          </h1>
          <p className="font-sans text-base md:text-lg text-[#F2EDE4] max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Exploración del catálogo de Wiener Hound Studios: Apps, Animaciones, Visual Novels y Games.
          </p>

          {/* Filter Bar */}
          <div className="flex flex-wrap justify-center gap-3 font-mono text-xs">
            <a href="#catalogo"
              aria-current={selectedFilter === 'all' ? 'true' : undefined}
              className={`px-5 py-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                selectedFilter === 'all'
                  ? 'bg-[#8B2FE0] text-white shadow-xl scale-105'
                  : 'bg-black/70 text-[#F2EDE4] hover:bg-black border border-white/20'
              }`}
            >
              TODAS LAS OBRAS ({projectsToUse.length})
            </a>

            <a
              href="#apps"
              aria-current={selectedFilter === 'apps' ? 'true' : undefined}
              className={`px-5 py-2.5 rounded-xl font-bold transition-all cursor-pointer border ${
                selectedFilter === 'apps'
                  ? 'bg-[#7ED957] text-[#0D0A08] border-[#7ED957] shadow-xl scale-105'
                  : 'bg-black/70 text-[#7ED957] hover:bg-black border-[#7ED957]/50'
              }`}
            >
              APPS ({appProjects.length})
            </a>

            <a
              href="#animaciones"
              aria-current={selectedFilter === 'animaciones' ? 'true' : undefined}
              className={`px-5 py-2.5 rounded-xl font-bold transition-all cursor-pointer border ${
                selectedFilter === 'animaciones'
                  ? 'bg-[#8B2FE0] text-white border-[#8B2FE0] shadow-xl scale-105'
                  : 'bg-black/70 text-[#C084FC] hover:bg-black border-[#8B2FE0]/50'
              }`}
            >
              ANIMACIONES ({animacionesProjects.length})
            </a>

            <a
              href="#visual-novel"
              aria-current={selectedFilter === 'visual-novel' ? 'true' : undefined}
              className={`px-5 py-2.5 rounded-xl font-bold transition-all cursor-pointer border ${
                selectedFilter === 'visual-novel'
                  ? 'bg-[#C084FC] text-[#0D0A08] border-[#C084FC] shadow-xl scale-105'
                  : 'bg-black/70 text-[#C084FC] hover:bg-black border-[#C084FC]/50'
              }`}
            >
              VISUAL NOVELS ({vnProjects.length})
            </a>

            <a
              href="#games"
              aria-current={selectedFilter === 'games' ? 'true' : undefined}
              className={`px-5 py-2.5 rounded-xl font-bold transition-all cursor-pointer border ${
                selectedFilter === 'games'
                  ? 'bg-[#FFD700] text-[#0D0A08] border-[#FFD700] shadow-xl scale-105'
                  : 'bg-black/70 text-[#FFD700] hover:bg-black border-[#FFD700]/50'
              }`}
            >
              GAMES ({gamesProjects.length})
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 0: APPS & HEALTHTECH */}
      {(selectedFilter === 'all' || selectedFilter === 'apps') && (
        <section id="apps" className="py-20 bg-transparent border-b border-white/10 relative z-10">
          <div className="max-w-6xl mx-auto px-6 md:px-12">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/15">
              <span className="px-3 py-1 bg-[#7ED957] text-[#0D0A08] font-mono text-xs font-bold rounded">
                00
              </span>
              <h2 className="font-mono text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Apps &amp; Plataformas BioTech
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {appProjects.length > 0 ? (
                appProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} variant="bedrock" />
                ))
              ) : (
                <p className="text-[#F2EDE4]/80 text-center col-span-full py-12 font-mono text-sm font-bold bg-[#160E0A]/90 rounded-2xl border border-white/20 shadow-xl">
                  Aún no hay publicaciones registradas en la categoría Apps.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: ANIMACIONES (fusiona lo que antes eran Manga y Anime) */}
      {(selectedFilter === 'all' || selectedFilter === 'animaciones') && (
        <section id="animaciones" className="py-20 bg-transparent border-b border-white/10 relative z-10">
          <div className="max-w-6xl mx-auto px-6 md:px-12">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/15">
              <span className="px-3 py-1 bg-[#8B2FE0] text-white font-mono text-xs font-bold rounded">
                01
              </span>
              <h2 className="font-mono text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Animaciones
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {animacionesProjects.length > 0 ? (
                animacionesProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} variant="bedrock" />
                ))
              ) : (
                <p className="text-[#F2EDE4]/80 text-center col-span-full py-12 font-mono text-sm font-bold bg-[#160E0A]/90 rounded-2xl border border-white/20 shadow-xl">
                  Aún no hay publicaciones registradas en la categoría Animaciones.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: VISUAL NOVELS */}
      {(selectedFilter === 'all' || selectedFilter === 'visual-novel') && (
        <section id="visual-novel" className="py-20 bg-transparent border-b border-white/10 relative z-10">
          <div className="max-w-6xl mx-auto px-6 md:px-12">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/15">
              <span className="px-3 py-1 bg-[#C084FC] text-[#0D0A08] font-mono text-xs font-bold rounded">
                02
              </span>
              <h2 className="font-fraunces text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Visual Novels &amp; Narrativa Inmersiva
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {vnProjects.length > 0 ? (
                vnProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} variant="bedrock" />
                ))
              ) : (
                <p className="text-[#F2EDE4]/80 text-center col-span-full py-12 font-mono text-sm font-bold bg-[#160E0A]/90 rounded-2xl border border-white/20 shadow-xl">
                  Aún no hay publicaciones registradas en la categoría Visual Novels.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: GAMES */}
      {(selectedFilter === 'all' || selectedFilter === 'games') && (
        <section id="games" className="games-stage py-20 relative z-10">
          <EstratoScenery scene="teatro" className="games-scenery" />
          {gamesProjects.length > 0 && <div className="games-shadow" aria-hidden="true" />}
          <div className="max-w-6xl mx-auto px-6 md:px-12">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/15">
              <span className="px-3 py-1 bg-[#FFD700] text-[#0D0A08] font-mono text-xs font-bold rounded">
                03
              </span>
              <h2 className="font-bricolage text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Games
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {gamesProjects.length > 0 ? (
                gamesProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} variant="dark" />
                ))
              ) : (
                <p className="text-[#F2EDE4]/80 text-center col-span-full py-12 font-mono text-sm font-bold bg-[#160E0A]/90 rounded-2xl border border-white/20 shadow-xl">
                  Aún no hay publicaciones registradas en la categoría Games.
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </DeepStrataBackground>
  );
}
