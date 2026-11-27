import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import studioMark from '@/shared/assets/whs-marca.webp';
import type { SurfaceContent } from '@/entities/site-content';
import { HeroParallaxBackground } from './HeroParallaxBackground';

export function HeroEstrato({ content }: { content: SurfaceContent }) {
  const { motto, highlight } = content;
  const at = highlight ? motto.indexOf(highlight) : -1;
  // El punto medio se queda al final de la línea, nunca la empieza.
  const disciplines = content.disciplines.replaceAll(' · ', ' · ');

  return (
    <section id="superficie" aria-labelledby="studio-name" className="surface-hero">
      <HeroParallaxBackground />
      <div className="surface-heading">
        <h1 id="studio-name" className="estrato-3d-shadow font-mono" data-text="WIENER HOUND">WIENER HOUND</h1>
        <p className="surface-studios font-mono">STUDIOS</p>
        <p className="surface-motto font-fraunces">
          “{at < 0 ? motto : (
            <>
              {motto.slice(0, at)}<em>{highlight}</em>{motto.slice(at + highlight.length)}
            </>
          )}”
        </p>
        <p className="surface-disciplines font-mono">{disciplines}</p>
      </div>
      <a className="surface-descent font-mono" href="#servicios">
        <Image src={studioMark} alt="" unoptimized className="surface-explorer" />
        <span>Descender por estratos</span>
        <ArrowDown size={22} aria-hidden="true" />
      </a>
    </section>
  );
}
