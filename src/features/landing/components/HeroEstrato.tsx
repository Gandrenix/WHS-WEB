import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import studioMark from '@/shared/assets/whs-marca.webp';
import { HeroParallaxBackground } from './HeroParallaxBackground';

export function HeroEstrato() {
  return (
    <section id="superficie" aria-labelledby="studio-name" className="surface-hero">
      <HeroParallaxBackground />
      <div className="surface-heading">
        <h1 id="studio-name" className="estrato-3d-shadow font-mono" data-text="WIENER HOUND">WIENER HOUND</h1>
        <p className="surface-studios font-mono">STUDIOS</p>
        <p className="surface-motto font-fraunces">“Todo lo que hacemos empieza <em>excavando</em>.”</p>
        <p className="surface-disciplines font-mono">Sitios web y apps a la medida&nbsp;· Automatización&nbsp;· Juegos e historias</p>
      </div>
      <a className="surface-descent font-mono" href="#servicios">
        <Image src={studioMark} alt="" unoptimized className="surface-explorer" />
        <span>Descender por estratos</span>
        <ArrowDown size={22} aria-hidden="true" />
      </a>
    </section>
  );
}
