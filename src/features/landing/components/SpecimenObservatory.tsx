'use client';
// Client: la selección del espécimen y el disparo de la óptica son locales al observatorio.
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { SpecimenCard } from '@/entities/specimen-card';

const illustrations: Record<string, { src: string; alt: string }> = {
  'SC-001': { src: '/images/estrato/somacore.webp', alt: 'Calibre de latón midiendo un busto formado por capas de papel' },
  'KR-004': { src: '/images/estrato/kreo.webp', alt: 'Expedientes suspendidos e hilados en un archivo de investigación' },
};

function MicroMapLens() {
  const view = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const video = view.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  async function inspect() {
    const video = view.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    try {
      setError(false);
      if (video.ended) video.currentTime = 0;
      await video.play();
    } catch {
      setError(true);
    }
  }

  return (
    <div className="optical-view">
      <video ref={view} muted playsInline preload="none" poster="/images/estrato/optica.webp"
        aria-label="Ilustración de la óptica de MicroMap inspeccionando una placa"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}>
        <source src="/images/estrato/optica.mp4" type="video/mp4" />
      </video>
      <button type="button" onClick={inspect} className="lens-action">{playing ? 'Pausar inspección' : 'Inspeccionar placa'}</button>
      {error && <span role="status">La animación no se pudo reproducir.</span>}
    </div>
  );
}

export function SpecimenObservatory({ cards }: { cards: SpecimenCard[] }) {
  const [selectedId, setSelectedId] = useState<string>();
  const isMicroMap = (card: SpecimenCard) => card.cat.includes('YM-002') || /yolo\s*micromap/i.test(card.title);
  const selected = cards.find(card => card.id === selectedId) ?? cards.find(isMicroMap) ?? cards[0];
  if (!selected) return null;
  const illustration = illustrations[selected.cat.replace(/^CAT\.\s*/i, '').trim()];
  const image = selected.image_url ?? illustration?.src;
  return (
    <div className="observatory">
      <div className="specimen-index" role="group" aria-label="Especímenes del observatorio">
        {cards.map(card => (
          <button key={card.id} type="button" aria-controls="specimen-panel" aria-pressed={selected.id === card.id}
            onClick={() => setSelectedId(card.id)}>{card.title}</button>
        ))}
      </div>
      <article id="specimen-panel" className="specimen-drawer" aria-labelledby="specimen-title">
        <div className="specimen-copy">
          <span className="font-mono text-xs">{selected.cat}</span>
          <h3 id="specimen-title" className="font-bricolage">{selected.title}</h3>
          <p>{selected.description}</p>
          <dl>{[['Entrada', selected.input_label], ['Salida', selected.output_label], ['Tecnología', selected.lang_label], ['Estado', selected.status]].map(([term, value]) => (
            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
          ))}</dl>
        </div>
        {isMicroMap(selected) ? <MicroMapLens /> : (
          <div className="specimen-slide">
            {image ? <Image src={image} fill sizes="(max-width: 740px) 92vw, 540px"
              unoptimized={!selected.image_url} alt={selected.image_url ? selected.title : illustration.alt}
              className={selected.image_url ? 'object-contain p-4' : 'object-cover'} /> : <span aria-hidden="true">{selected.icon}</span>}
          </div>
        )}
      </article>
    </div>
  );
}

