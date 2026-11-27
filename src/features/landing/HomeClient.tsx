'use client';
// Client: orquesta el scroll suave (Lenis) y las animaciones GSAP de scroll
// (useLandingAnimations) sobre las secciones de la landing, por eso todo el árbol vive en
// un boundary cliente.
//
// El scroll suave se había quitado por completo: con el `lerp` original (0.1, bastante
// marcado) el scroll se sentía "pegado" para quien usa scroll nativo todo el día. Ahora
// vuelve con un roce mucho más leve (ver shared/lib/smoothScroll.ts) — solo limpia el salto
// entre "ticks" de la rueda, sin el arrastre perceptible de antes.
import { useRef, type ReactNode } from 'react';
import { DepthIndicator } from '@/shared/ui/DepthIndicator';
import { useSmoothScroll } from '@/shared/hooks/useSmoothScroll';
import './estrato.css';
import { HeroEstrato } from './components/HeroEstrato';
import { ServicesSection } from './components/ServicesSection';
import { InstinctSection } from './components/InstinctSection';
import { StrataOneSection } from './components/StrataOneSection';
import { StrataTwoSection } from './components/StrataTwoSection';
import { BedrockSection } from './components/BedrockSection';
import { ResurfaceSection } from './components/ResurfaceSection';
import { useLandingAnimations } from './hooks/useLandingAnimations';
import type { SpecimenCard } from '@/entities/specimen-card';
import type { FooterSocialLink } from '@/entities/footer-social-link';
import type { SectionContent } from '@/entities/site-content';

interface HomeClientProps {
  /** Textos e imágenes editables desde /admin/dashboard/sitio. */
  surface: SectionContent['superficie'];
  services: SectionContent['servicios'];
  /** Fichas de STRATA I, editables desde /admin/dashboard/especimenes. */
  specimenCards: SpecimenCard[];
  /** Enlaces de "ENCUÉNTRANOS" del footer, editables desde /admin/dashboard/footer. */
  socialLinks: FooterSocialLink[];
  /** Vitrina "Recién excavado" ya resuelta por la página (componente de servidor). */
  recentDig?: ReactNode;
  /** Botón de contacto ya resuelto por la página (composición vía app). */
  contactButton?: ReactNode;
}

export function HomeClient({
  surface,
  services,
  specimenCards,
  socialLinks,
  recentDig,
  contactButton,
}: HomeClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useSmoothScroll();
  useLandingAnimations(containerRef);

  return (
    <div ref={containerRef} className="estrato-layout relative bg-[#0D0A08]">
      <DepthIndicator />
      <main>
        <HeroEstrato content={surface} />
        <ServicesSection content={services} />
        <InstinctSection />
        <StrataOneSection specimenCards={specimenCards} />
        <StrataTwoSection />
        <BedrockSection />
      </main>
      <ResurfaceSection contactButton={contactButton} socialLinks={socialLinks} recentDig={recentDig} />
    </div>
  );
}

