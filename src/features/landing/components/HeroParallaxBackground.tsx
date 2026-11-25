'use client';
// Un único ScrollTrigger sincroniza los tres planos con el descenso.
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DriftingClouds, type Cloud } from '@/shared/ui/DriftingClouds';
import { usePauseWhenOffscreen } from '@/shared/hooks/usePauseWhenOffscreen';
import { StrataScene, RELIEF_PLANES } from './StrataScene';
import { SkyCompass } from './SkyCompass';
import { SkyReadings } from './hud/HeroHud';

gsap.registerPlugin(ScrollTrigger);

const SKY_CLOUDS: ReadonlyArray<Cloud> = [
  { sprite: 'bank-day', top: '2%', width: 1100, duration: 200, delay: -40, opacity: 0.75, x0: '8vw' },
  { sprite: 'cumulus-day', top: '14%', width: 520, duration: 150, delay: -95, opacity: 0.9, x0: '52vw', flip: true },
  { sprite: 'wisp-day', top: '24%', width: 900, duration: 170, delay: -20, opacity: 0.7, x0: '30vw' },
  { sprite: 'puff-day', top: '8%', width: 300, duration: 115, delay: -70, opacity: 0.9, x0: '78vw' },
];

export function HeroParallaxBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  usePauseWhenOffscreen(containerRef);

  useGSAP(() => {
    const container = containerRef.current;
    if (!container) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 0,
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      RELIEF_PLANES.forEach(({ id, travel }) => {
        const plane = container.querySelector(`[data-relief="${id}"]`);
        if (plane) timeline.to(plane, { y: () => -container.clientHeight * travel, ease: 'none' }, 0);
      });
    });
    return () => media.revert();
  }, { scope: containerRef });

  return (
    <div ref={containerRef} data-inview="true" className="relief-scene absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="surface-atmosphere" />
      <SkyCompass />
      <DriftingClouds clouds={SKY_CLOUDS} />
      <StrataScene />
      <SkyReadings />
      <div className="surface-seam" />
    </div>
  );
}
