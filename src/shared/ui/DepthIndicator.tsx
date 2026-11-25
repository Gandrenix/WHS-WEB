'use client';
// La sonda y el contador se actualizan directamente; React solo cambia la estación activa.
import { useEffect, useRef, useState } from 'react';
import './depth-indicator.css';

const stations = [
  { id: 'superficie', label: 'Superficie', meters: 0 },
  { id: 'strata-1', label: 'Strata I', meters: -120 },
  { id: 'strata-2', label: 'Strata II', meters: -420 },
  { id: 'bedrock', label: 'Bedrock', meters: -666 },
  { id: 'resurface', label: 'Resurfaced', meters: 0 },
];

export function DepthIndicator() {
  const track = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const reading = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let stops: number[] = [];
    let ascent = [0, 0];
    let frame = 0;
    let travel = 0;
    let previous = -1;

    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      let index = 0;
      while (index + 1 < stops.length && y >= stops[index + 1]) index++;
      if (index !== previous) {
        previous = index;
        setActive(index);
      }
      // El último tramo (Bedrock → Resurfaced) asciende: la cota se queda en el fondo mientras
      // Bedrock ocupa la pantalla y solo sube mientras el cielo del pie entra en vista.
      const last = stops.length - 1;
      const ascending = index >= last - 1;
      const base = ascending ? last - 1 : index;
      const [from, to] = ascending ? ascent : [stops[index], stops[index + 1]];
      const fraction = to > from ? Math.min(1, Math.max(0, (y - from) / (to - from))) : 0;
      const meters = Math.round(stations[base].meters + fraction * (stations[base + 1].meters - stations[base].meters));
      if (reading.current) reading.current.textContent = String(meters);
      if (marker.current) marker.current.style.transform = `translateY(${travel * (base + fraction) / last}px)`;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clamp = (v: number) => Math.max(0, Math.min(maxScroll, v));
      const tops = stations.map(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY);
      stops = tops.map((top) => clamp(top - window.innerHeight / 2));
      const surfaceTop = tops[tops.length - 1];
      ascent = [Math.max(stops[stops.length - 2], clamp(surfaceTop - window.innerHeight)), clamp(surfaceTop)];
      travel = track.current?.clientHeight ?? 0;
      schedule();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    if (track.current) observer.observe(track.current);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <aside className="depth-gauge" aria-label="Indicador de profundidad ESTRATO">
      <div className="gauge-readout">
        <span>Cota</span>
        <strong><span ref={reading}>0</span> m</strong>
      </div>
      <div ref={track} className="gauge-track">
        <div className="gauge-core" aria-hidden="true" />
        <span ref={marker} className="gauge-probe" aria-hidden="true" />
        <nav aria-label="Estratos" className="gauge-stations">
          {stations.map(({ id, label, meters }, index) => (
            <a href={`#${id}`} key={id} aria-current={index === active ? 'location' : undefined}
              style={{ top: `${100 * index / (stations.length - 1)}%` }}>
              <strong>{label}</strong><small>{meters} m</small>
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}
