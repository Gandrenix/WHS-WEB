'use client';

// Client: la linterna sigue el puntero y la ventana se descubre también con teclado o toque.
import { EstratoScenery } from '@/shared/ui/EstratoScenery';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';

export function BedrockSection() {
  const containerRef = useRef<HTMLElement>(null);
  const frame = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function light(event: PointerEvent<HTMLElement>) {
    if (!revealed || event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !containerRef.current || frame.current !== null) return;
    const { clientX, clientY } = event;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const stage = containerRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      stage.style.setProperty('--photo-x', (x - .5) * 14 + 'px');
      stage.style.setProperty('--photo-y', (y - .5) * 10 + 'px');
    });
  }

  function reset() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    for (const prop of ['--photo-x', '--photo-y']) {
      containerRef.current?.style.removeProperty(prop);
    }
  }

  return (
    <section
      id="bedrock"
      ref={containerRef}
      onPointerMove={light} onPointerLeave={reset} data-revealed={revealed}
      className="shadow-stage min-h-[80vh] bg-negro-tierra text-hueso py-24 relative overflow-hidden flex flex-col justify-center"
    >
      <EstratoScenery scene="teatro" className="stage-scenery" />
      {/* Fundido superior al color exacto con que termina Strata II (#0D0A08): la foto y la
          niebla púrpura de arriba empezaban en seco y dibujaban un borde entre secciones. */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0D0A08] to-transparent pointer-events-none" />

      {/* Content Area */}
      <div className="max-w-6xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Header */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3 font-mono text-sm">
              <span className="px-2.5 py-0.5 bg-[#7A1220] text-white font-bold rounded text-xs">
                03
              </span>
              <span className="text-[#C084FC] font-bold tracking-wider uppercase text-xs">
                BEDROCK &bull; -666 m
              </span>
            </div>
            <h2 className="font-fraunces text-4xl md:text-6xl font-black tracking-tight text-[#F2EDE4] uppercase leading-none">
              Pale Veil
            </h2>
            <p className="font-mono text-xs text-[#C084FC] font-bold tracking-wider uppercase bg-[#8B2FE0]/20 px-3 py-1.5 rounded-lg border border-[#8B2FE0]/40 inline-block">
              NARRATIVA Y EXPERIENCIA INMERSIVA
            </p>
            <p className="font-sans text-sm text-[#F2EDE4]/85 leading-relaxed">
              Exploración narrativa de mundos oscuros y experiencia de horror psicológico. <br />
              <span className="text-[#C084FC] font-mono font-bold">{"// busca. no todo debe ser encontrado."}</span>
            </p>
            <button type="button" className="stage-switch" aria-controls="veil-window" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
              {revealed ? 'Bajar el telón' : 'Levantar el telón'}
            </button>
          </div>

          <div className="fade-up lg:col-span-8 veil-playbill">
            <div id="veil-window" className="veil-window">
              <div className="stage-photo">
                <Image src="/images/pale-veil.webp" alt="Una figura de cabello blanco mira la ciudad desde una azotea"
                  fill sizes="(min-width: 1024px) 650px, 92vw" className="object-cover" />
              </div>
              <div className="veil-wing veil-wing-left" aria-hidden="true" />
              <div className="veil-wing veil-wing-right" aria-hidden="true" />
              <h3 className="veil-question font-fraunces">¿Qué queda cuando <em>la memoria</em> se pudre?</h3>
            </div>
            <div className="veil-caption font-mono text-xs text-[#F2EDE4]">
              <p className="italic text-[#C084FC] font-bold">
                ... el velo respira muy lento.
              </p>
              <p className="tracking-widest text-white font-bold uppercase">
                NO ES TU CORAZÓN. R E C U E R D A.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
