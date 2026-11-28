'use client';
// Client: pinta una sola sección de la portada, con sus estilos, para la vista previa del panel.

import './estrato.css';
import { HeroEstrato } from './components/HeroEstrato';
import { ServicesSection } from './components/ServicesSection';
import { InstinctSection } from './components/InstinctSection';
import { StrataOneSection } from './components/StrataOneSection';
import { StrataTwoSection } from './components/StrataTwoSection';
import { BedrockSection } from './components/BedrockSection';
import { StoryShelf } from './components/StoryShelf';
import { ResurfaceSection } from './components/ResurfaceSection';
import { StudioPreview } from './components/StudioPreview';
import type { SectionContent, SectionId } from '@/entities/site-content';
import type { SpecimenCard } from '@/entities/specimen-card';
import type { FooterSocialLink } from '@/entities/footer-social-link';

export interface SectionPreviewProps {
  section: SectionId;
  /** Contenido de la portada con el borrador de la sección que se está viendo. */
  content: SectionContent;
  specimenCards: SpecimenCard[];
  socialLinks: FooterSocialLink[];
}

export function SectionPreview({ section, content, specimenCards, socialLinks }: SectionPreviewProps) {
  return (
    <div className="estrato-layout relative min-h-screen bg-[#0D0A08]">
      {section === 'superficie' && <HeroEstrato content={content.superficie} />}
      {section === 'servicios' && <ServicesSection content={content.servicios} studio={content.estudio} />}
      {section === 'instinto' && <InstinctSection content={content.instinto} />}
      {section === 'strata1' && <StrataOneSection specimenCards={specimenCards} content={content.strata1} />}
      {section === 'strata2' && <StrataTwoSection content={content.strata2} />}
      {section === 'bedrock' && <BedrockSection content={content.bedrock} stories={content.historias} />}
      {section === 'historias' && (
        <div className="px-4 py-10 text-[#F2EDE4]">
          <StoryShelf content={content.historias} />
        </div>
      )}
      {section === 'pie' && <ResurfaceSection content={content.pie} email={content.estudio.email} socialLinks={socialLinks} />}
      {section === 'estudio' && <StudioPreview content={content.estudio} />}
    </div>
  );
}
