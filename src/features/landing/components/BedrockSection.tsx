'use client';

// Client: telón, linterna y dos hallazgos; la luz sigue al cursor y salta a lo que se elige o enfoca.
import { EstratoScenery } from '@/shared/ui/EstratoScenery';
import { usePauseWhenOffscreen } from '@/shared/hooks/usePauseWhenOffscreen';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import fog from '@/shared/assets/clouds/wisp-dusk.webp';
import '../velo.css';

/** `light` y `point` van en % de la ilustración: dónde alumbra la linterna y dónde está el botón. */
const FINDINGS = [
  {
    id: 'ventana',
    name: 'La ventana',
    light: { x: 85.2, y: 76 },
    point: { x: 83, y: 64 },
    transcript: 'La luz encuentra una silueta tras una ventana, mirando la calle. Pasa la niebla y la ventana queda vacía.',
  },
  {
    id: 'inscripcion',
    name: 'La inscripción',
    light: { x: 69, y: 22 },
    point: { x: 80, y: 37 },
    transcript: 'Sobre la ciudad aparece una inscripción: «No es tu corazón. Recuerda».',
  },
] as const;

type Finding = (typeof FINDINGS)[number];

export function BedrockSection() {
  const containerRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [findingId, setFindingId] = useState<Finding['id'] | null>(null);
  const finding = FINDINGS.find((item) => item.id === findingId);

  usePauseWhenOffscreen(containerRef);
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  /** Mueve la linterna sin re-renderizar: solo cambia dos variables CSS. */
  function aim(x: number, y: number) {
    containerRef.current?.style.setProperty('--lx', String(x));
    containerRef.current?.style.setProperty('--ly', String(y));
  }

  function lampOff() {
    containerRef.current?.removeAttribute('data-pointer');
  }

  function light(event: PointerEvent<HTMLElement>) {
    if (!revealed || event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !containerRef.current || frame.current !== null) return;
    const { clientX, clientY } = event;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const stage = containerRef.current;
      const scene = sceneRef.current;
      if (!stage || !scene) return;
      const rect = stage.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      stage.style.setProperty('--photo-x', (x - .5) * 14 + 'px');
      stage.style.setProperty('--photo-y', (y - .5) * 10 + 'px');
      // Con un hallazgo elegido la linterna se queda sobre él.
      if (findingId) return;
      const view = scene.closest('.veil-window')?.getBoundingClientRect();
      if (!view || clientX < view.left || clientX > view.right || clientY < view.top || clientY > view.bottom) {
        lampOff();
        return;
      }
      const art = scene.getBoundingClientRect();
      aim(((clientX - art.left) / art.width) * 100, ((clientY - art.top) / art.height) * 100);
      stage.setAttribute('data-pointer', '');
    });
  }

  function reset() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    lampOff();
    for (const prop of ['--photo-x', '--photo-y']) {
      containerRef.current?.style.removeProperty(prop);
    }
  }

  /** Elegir de nuevo el mismo hallazgo apaga la linterna. */
  function choose(next: Finding) {
    setRevealed(true);
    lampOff();
    if (next.id === findingId) {
      setFindingId(null);
      return;
    }
    aim(next.light.x, next.light.y);
    setFindingId(next.id);
  }

  function nextFinding() {
    const current = FINDINGS.findIndex((item) => item.id === findingId);
    choose(FINDINGS[(current + 1) % FINDINGS.length]);
  }

  function toggleCurtain() {
    if (revealed) {
      setFindingId(null);
      reset();
    }
    setRevealed(!revealed);
  }

  function preview(item: Finding) {
    if (findingId) return;
    aim(item.light.x, item.light.y);
    containerRef.current?.setAttribute('data-pointer', '');
  }

  return (
    <section
      id="bedrock"
      ref={containerRef}
      onPointerMove={light} onPointerLeave={reset} data-revealed={revealed} data-finding={findingId ?? undefined} data-inview="true"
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
            <div className="flex flex-wrap gap-3">
              <button type="button" className="stage-switch" aria-controls="veil-window" aria-pressed={revealed} onClick={toggleCurtain}>
                {revealed ? 'Bajar el telón' : 'Levantar el telón'}
              </button>
              <button type="button" className="stage-switch" aria-controls="veil-window" onClick={nextFinding}>
                Siguiente hallazgo
              </button>
            </div>
          </div>

          <div className="fade-up lg:col-span-8 veil-playbill">
            <div id="veil-window" className="veil-window">
              <div className="stage-photo">
                <div ref={sceneRef} className="veil-scene">
                  <Image src="/images/pale-veil.webp" alt="Una figura de cabello blanco mira la ciudad desde una azotea"
                    fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
                  <div className="veil-lamp" aria-hidden="true" />
                  {findingId === 'ventana' && (
                    <div className="veil-lens" aria-hidden="true">
                      <Image src="/images/estrato/veil-ventana-vacia.webp" alt="" fill sizes="220px" loading="eager" />
                      <Image src="/images/estrato/veil-ventana-silueta.webp" alt="" fill sizes="220px" loading="eager" className="veil-silhouette" />
                      <Image src={fog} alt="" unoptimized className="veil-fog absolute" />
                    </div>
                  )}
                  <p className="veil-inscription" aria-hidden="true">No es tu corazón.<span>Recuerda</span></p>
                  {revealed && FINDINGS.map((item, index) => (
                    <button key={item.id} type="button" className="veil-point"
                      style={{ left: `${item.point.x}%`, top: `${item.point.y}%` }}
                      aria-label={`Hallazgo ${index + 1}: ${item.name}`} aria-pressed={findingId === item.id}
                      onClick={() => choose(item)} onFocus={() => preview(item)} onBlur={lampOff}>
                      <b>{index + 1}</b><span>{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="veil-wing veil-wing-left" aria-hidden="true" />
              <div className="veil-wing veil-wing-right" aria-hidden="true" />
              <h3 className="veil-question font-fraunces">¿Qué queda cuando <em>la memoria</em> se pudre?</h3>
            </div>
            <div className="veil-caption font-mono text-xs text-[#F2EDE4]">
              <p className="italic text-[#C084FC] font-bold">
                ... el velo respira muy lento.
              </p>
              <p className="veil-transcript font-bold" role="status">
                {finding
                  ? `${finding.name}. ${finding.transcript}`
                  : revealed ? 'Hay dos hallazgos en la calle.' : 'Dos hallazgos esperan detrás del telón.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
