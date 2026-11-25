'use client';
// Client: alterna el arte base con la luz final y separa el corte en sus tres planos.

import { useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Maximize2, X } from 'lucide-react';

type Look = 'poster' | 'base' | 'luz';

const LOOKS: Record<Look, { src: string; alt: string }> = {
  poster: { src: '/images/estrato/taller-outpost.webp', alt: 'Maqueta de un refugio excavado, mitad en arte base y mitad con la luz final' },
  base: { src: '/images/estrato/outpost-base.webp', alt: 'La maqueta del refugio en arte base, sin pintar y con la lámpara apagada' },
  luz: { src: '/images/estrato/outpost-luz.webp', alt: 'La maqueta del refugio pintada y con la luz final' },
};

const PLANES = [
  { src: '/images/estrato/outpost-plano-1.webp', name: 'Superficie', height: 328 },
  { src: '/images/estrato/outpost-plano-2.webp', name: 'Estratos', height: 293 },
  { src: '/images/estrato/outpost-plano-3.webp', name: 'Refugio', height: 341 },
];

const SIZES = '(min-width: 1024px) 360px, 92vw';

export function OutpostPlate({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<Look>('poster');
  const [split, setSplit] = useState(false);
  // Las vistas alternas solo se descargan cuando alguien se acerca a la lámina.
  const [armed, setArmed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const arm = () => setArmed(true);

  return (
    <>
      <div className="workshop-stage outpost-stage" data-split={split || undefined} onPointerEnter={arm}>
        {(Object.keys(LOOKS) as Look[]).filter((key) => key === 'poster' || armed).map((key) => (
          <Image key={key} src={LOOKS[key].src} alt={LOOKS[key].alt} fill sizes={SIZES}
            loading={key === 'poster' ? 'lazy' : 'eager'} className="stage-art"
            data-active={look === key || undefined} aria-hidden={look !== key || split} />
        ))}
        {armed && (
          <ol className="outpost-planes" aria-label="Los tres planos del entorno" aria-hidden={!split}>
            {PLANES.map((plane, index) => (
              <li key={plane.name} className="outpost-plane">
                <Image src={plane.src} alt="" width={640} height={plane.height} sizes="(min-width: 1024px) 220px, 58vw" loading="eager" />
                <span><b>{String(index + 1).padStart(2, '0')}</b> {plane.name}</span>
              </li>
            ))}
          </ol>
        )}
        <span className="stage-caption">Fig. 01 · Entorno 3D</span>
        {!split && (
          <button type="button" className="stage-zoom" aria-label="Ampliar lámina de Subterranean Outpost"
            onClick={() => { setZoomed(true); dialog.current?.showModal(); }}>
            <Maximize2 size={17} aria-hidden="true" />
          </button>
        )}
      </div>

      <dialog ref={dialog} data-lenis-prevent onClose={() => setZoomed(false)} aria-label="Subterranean Outpost" className="atelier-lightbox">
        <div className="flex justify-between items-center gap-4 p-4">
          <h3 className="font-bricolage font-bold">Subterranean Outpost</h3>
          <form method="dialog"><button type="submit" className="p-2" aria-label="Cerrar lámina"><X size={21} /></button></form>
        </div>
        <div className="relative h-[64svh]">
          {zoomed && <Image src={LOOKS[look].src} fill sizes="(min-width: 1000px) 900px, 90vw" alt={LOOKS[look].alt} className="object-contain" />}
        </div>
      </dialog>

      <div className="p-6 md:p-8">
        {children}
        <div className="workshop-actions" onPointerEnter={arm} onPointerDown={arm} onFocus={arm}>
          <button type="button" className="stage-button"
            onClick={() => { arm(); setSplit(false); setLook(look === 'luz' ? 'base' : 'luz'); }}>
            {look === 'luz' ? 'Ver arte base' : 'Ver iluminación'}
          </button>
          <button type="button" className="stage-button" onClick={() => { arm(); setSplit(!split); }}>
            {split ? 'Unir planos' : 'Ver planos'}
          </button>
        </div>
      </div>
    </>
  );
}
