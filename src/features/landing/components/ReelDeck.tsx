'use client';
// Client: los carretes y la cinta avanzan con la música y se detienen fuera de pantalla.

import { useRef } from 'react';
import Image from 'next/image';
import { usePauseWhenOffscreen } from '@/shared/hooks/usePauseWhenOffscreen';

/** Elipse de cada carrete medida sobre fonoteca.webp (840 × 560). */
const REELS = [
  { x: 252, y: 247, rx: 156, ry: 84, tilt: 3.5 },
  { x: 577, y: 196, rx: 134, ry: 68, tilt: 8 },
];

export function ReelDeck({ playing }: { playing: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  usePauseWhenOffscreen(root);

  return (
    <div ref={root} data-inview="true" data-playing={playing || undefined} className="reel-deck">
      <Image src="/images/estrato/fonoteca.webp" alt="Magnetófono de bobinas violetas en la mesa del taller" fill
        sizes="(min-width: 1024px) 360px, 92vw" unoptimized className="object-cover" />
      {REELS.map((reel) => (
        <span key={reel.x} className="reel" aria-hidden="true" style={{
          left: `${(reel.x / 840) * 100}%`,
          top: `${(reel.y / 560) * 100}%`,
          width: `${((reel.rx * 2) / 840) * 100}%`,
          transform: `translate(-50%, -50%) rotate(${reel.tilt}deg) scaleY(${reel.ry / reel.rx})`,
        }}>
          <Image src="/images/estrato/carrete.webp" alt="" fill sizes="150px" />
        </span>
      ))}
      <svg className="reel-tape" viewBox="0 0 840 560" aria-hidden="true">
        <path d="M215 337 C260 352 330 355 392 346 M430 347 C448 344 464 339 478 334 M563 317 C576 320 586 315 595 308 M614 295 C640 282 664 268 678 251" />
      </svg>
      <span className="stage-caption">Fig. 03 · Diseño sonoro</span>
    </div>
  );
}
