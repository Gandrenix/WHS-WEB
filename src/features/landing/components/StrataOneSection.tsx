'use client';

import { EstratoScenery } from '@/shared/ui/EstratoScenery';
import { useState } from 'react';
// Client: los nodos del pipeline responden a la selección.
import { SpecimenObservatory } from './SpecimenObservatory';
import { Database, Sparkles, ScanSearch, Cpu, ShieldCheck, FileBarChart, ChevronRight } from 'lucide-react';
import type { SpecimenCard } from '@/entities/specimen-card';
import { SectionStrataBackdrop } from '@/shared/ui/SectionStrataBackdrop';

export interface StrataOneSectionProps {
  /** Fichas editables desde /admin/dashboard/especimenes (ver app/page.tsx). */
  specimenCards: SpecimenCard[];
}

export function StrataOneSection({ specimenCards }: StrataOneSectionProps) {
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(3);

  const workflowSteps = [
    { step: '01', title: 'Adquisición de Datos', desc: 'Entrada de datos crudos', Icon: Database },
    { step: '02', title: 'Limpieza & Normalización', desc: 'Preprocesamiento de señal', Icon: Sparkles },
    { step: '03', title: 'Extracción de Características', desc: 'Selección de características', Icon: ScanSearch },
    { step: '04', title: 'Modelos & Inferencia', desc: 'Inferencia algorítmica', Icon: Cpu },
    { step: '05', title: 'Validación Clínica', desc: 'Control de reglas clínicas', Icon: ShieldCheck },
    { step: '06', title: 'Reporte & Visualización', desc: 'Generación de informes', Icon: FileBarChart },
  ];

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

        {/* Exocortex AI Workflow Diagram */}
        <div className="fade-up relative bg-[#0D0A08] text-[#F2EDE4] p-6 md:p-10 border-2 border-[#7ED957]/40">
          <div className="flex flex-wrap justify-between items-center mb-8 gap-4 border-b border-white/15 pb-5">
            <div>
              <h3 className="font-mono text-base md:text-lg text-white font-bold">
                Pipeline de Procesamiento de Datos Clínico-Genéticos
              </h3>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-[#7ED957] font-bold bg-[#7ED957]/10 px-3 py-1.5 rounded-full border border-[#7ED957]/30">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7ED957] animate-ping"></span>
              <span>FLUJO ACTIVO EN PRODUCCIÓN</span>
            </div>
          </div>

          {/* Workflow Steps Horizontal Pipeline */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-2 lg:gap-0 lg:flex lg:items-stretch">
            {workflowSteps.map((item, idx) => {
              const isActive = activeWorkflowStep === idx;
              const { Icon } = item;
              return (
                <div key={item.step} className="contents lg:flex lg:items-center lg:flex-1">
                  <button
                    onClick={() => setActiveWorkflowStep(idx)}
                    className={`relative flex-1 p-4 border transition-all text-left font-mono cursor-pointer ${
                      isActive
                        ? 'bg-[#7ED957]/20 border-[#7ED957] text-[#7ED957] shadow-[0_0_20px_rgba(126,217,87,0.25)] scale-102'
                        : 'bg-white/5 border-white/10 text-white/70 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    <Icon size={16} className="mb-2" strokeWidth={2.25} />
                    <div className="text-xs opacity-70 font-bold mb-1">NODO {item.step}</div>
                    {/* break-words: "Características" (15 letras) es más ancha que la
                        columna en móvil (grid-cols-2) y sin esto se salía de la tarjeta
                        en vez de partirse — las demás palabras del set son más cortas y
                        nunca lo necesitaron, por eso no se notó antes. */}
                    <div className="text-xs font-extrabold leading-snug mb-1 break-words">{item.title}</div>
                    <div className="text-[10px] opacity-60 break-words">{item.desc}</div>
                  </button>
                  {idx < workflowSteps.length - 1 && (
                    <ChevronRight
                      size={16}
                      className="hidden lg:block shrink-0 mx-1 text-white/25"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
