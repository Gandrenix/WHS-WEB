'use client';
// Client: lámina de un espécimen; su botón pone en marcha la animación propia sobre la ilustración.

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { SpecimenCard } from '@/entities/specimen-card';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';
import { SignalReadout, DigitDrum, ModuleLattice } from './specimenAnimations';
import '../specimen.css';

const KINDS = {
  signal: { code: 'SC-001', title: /somacore/i, start: 'Leer la señal', stop: 'Detener lectura', Animation: SignalReadout },
  drum: { code: 'WC-003', title: /wienercalc/i, start: 'Girar el tambor', stop: 'Detener tambor', Animation: DigitDrum },
  lattice: { code: 'KR-004', title: /kreo/i, start: 'Armar la trama', stop: 'Detener trama', Animation: ModuleLattice },
};

/** Las fichas son editables: se reconoce cada una por su código o, si cambia, por su nombre. */
function kindOf(card: SpecimenCard) {
  const code = card.cat.replace(/^CAT\.\s*/i, '').trim();
  return Object.values(KINDS).find((kind) => kind.code === code || kind.title.test(card.title));
}

interface SpecimenSlideProps {
  card: SpecimenCard;
  image: string | undefined;
  alt: string;
}

export function SpecimenSlide({ card, image, alt }: SpecimenSlideProps) {
  const kind = kindOf(card);
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // 'poster' muestra la ilustración; detenida conserva el punto donde iba.
  const [state, setState] = useState<'poster' | 'running' | 'stopped'>('poster');

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setState((current) => (current === 'running' ? 'stopped' : current));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const live = state !== 'poster';

  return (
    <div ref={root} className="specimen-slide">
      <div className="specimen-view">
        {image ? (
          <Image src={image} fill sizes="(max-width: 740px) 92vw, 540px" unoptimized={!card.image_url} alt={alt}
            className={card.image_url ? 'object-contain p-4' : 'object-cover'} />
        ) : (
          <span className="specimen-icon" aria-hidden="true">{card.icon}</span>
        )}
        {kind && live && (
          <div className="specimen-live" data-running={state === 'running' || undefined}>
            <p><b>Entrada</b> {card.input_label}</p>
            <div className="specimen-instrument" aria-hidden="true"><kind.Animation running={state === 'running'} /></div>
            <p><b>Salida</b> {card.output_label}</p>
            <small>Representación ilustrativa</small>
          </div>
        )}
      </div>
      {kind && (
        <div className="specimen-controls">
          {/* Sin movimiento no hay nada que detener: se abre el instrumento quieto y se vuelve. */}
          {!(reducedMotion && live) && (
            <button type="button" className="lens-action"
              onClick={() => setState(reducedMotion ? 'stopped' : state === 'running' ? 'stopped' : 'running')}>
              {reducedMotion ? 'Ver el instrumento' : state === 'running' ? kind.stop : kind.start}
            </button>
          )}
          {live && (
            <button type="button" className="lens-action lens-action-quiet" onClick={() => setState('poster')}>
              Ver ilustración
            </button>
          )}
        </div>
      )}
    </div>
  );
}
