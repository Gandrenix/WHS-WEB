'use client';
// Client: pinta una sola sección de la portada, con sus estilos, para la vista previa del panel.

import './estrato.css';
import { HeroEstrato } from './components/HeroEstrato';
import { ServicesSection } from './components/ServicesSection';
import type { SectionContent, SectionId } from '@/entities/site-content';

export type SectionPreviewProps = {
  [S in SectionId]: { section: S; content: SectionContent[S] };
}[SectionId];

export function SectionPreview(props: SectionPreviewProps) {
  return (
    <div className="estrato-layout relative bg-[#0D0A08]">
      {props.section === 'superficie' ? (
        <HeroEstrato content={props.content} />
      ) : (
        <ServicesSection content={props.content} />
      )}
    </div>
  );
}
