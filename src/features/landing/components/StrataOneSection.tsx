import { EstratoScenery } from '@/shared/ui/EstratoScenery';
import { SpecimenObservatory } from './SpecimenObservatory';
import { WorksShelf } from './WorksShelf';
import { HEALTH_WORKS } from '../data/obras';
import type { SpecimenCard } from '@/entities/specimen-card';
import { SectionStrataBackdrop } from '@/shared/ui/SectionStrataBackdrop';

export interface StrataOneSectionProps {
  /** Fichas editables desde /admin/dashboard/especimenes (ver app/page.tsx). */
  specimenCards: SpecimenCard[];
}

export function StrataOneSection({ specimenCards }: StrataOneSectionProps) {
  return (
    <section
      id="strata-1"
      className="py-24 bg-[#1D1A28] text-[#F2EDE4] relative font-sans"
    >
      <SectionStrataBackdrop from="#1D1A28" to="#161320" interactive />
      <EstratoScenery scene="observatorio" className="observatory-ceiling" />
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8">
        {/* Section Header */}
        <div className="observatory-heading mb-16">
          <div className="flex items-center gap-3 mb-3 font-mono text-sm">
            <span className="px-2.5 py-0.5 bg-[#8B2FE0] text-white font-bold rounded text-xs">
              01
            </span>
            <span className="text-[#7ED957] font-bold tracking-wider uppercase text-xs">
              STRATA I &bull; -120 m
            </span>
          </div>
          <h2 className="font-mono text-4xl md:text-6xl font-black uppercase text-[#F2EDE4] mb-4 tracking-tight">
            HealthTech &amp; Bioinformática
          </h2>
          <p className="font-mono text-sm md:text-base text-[#F2EDE4]/75 max-w-3xl leading-relaxed">
            Desarrollo de herramientas clínicas y algorítmicas avanzadas para el procesamiento de datos biomédicos. <br />
            <span className="text-[#7ED957] font-bold">{"// precisión. datos. evidencia."}</span>
          </p>
        </div>

        <SpecimenObservatory cards={specimenCards} />

        <WorksShelf
          id="health-works"
          title="Salud y datos"
          note="Lo publicado, lo que está en producción y lo que viene."
          works={HEALTH_WORKS}
          tone="green"
        />
      </div>
    </section>
  );
}
