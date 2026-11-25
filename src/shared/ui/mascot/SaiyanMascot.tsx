'use client';
// Client: easter egg — al tocarla, la mascota carga energía, pasa a Super Saiyan y luego a
// Super Saiyan 2 con relámpagos. El aura y los rayos se dibujan en canvas.

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import Image from 'next/image';
import './mascot.css';

type Stage = 'rest' | 'charging' | 'ssj' | 'ssj2';

const FORMS = [
  { stage: 'charging', src: '/images/mascot/goku.webp' },
  { stage: 'ssj', src: '/images/mascot/ssj.webp' },
  { stage: 'ssj2', src: '/images/mascot/ssj2.webp' },
] as const;

const COPY: Record<Stage, { action: string; status: string; hint: string }> = {
  rest: { action: 'Transformar a la mascota', status: '', hint: 'Tócame' },
  charging: { action: 'La mascota está cargando energía', status: 'Cargando energía', hint: 'Cargando…' },
  ssj: { action: 'Subir a Super Saiyan 2', status: 'Super Saiyan', hint: 'Super Saiyan · otra vez' },
  ssj2: { action: 'Volver a la forma normal', status: 'Super Saiyan 2', hint: 'Super Saiyan 2' },
};

const CHARGE_MS = 1100;

interface Spark { x: number; y: number; speed: number; length: number; born: number }
interface Bolt { points: Array<[number, number]>; born: number; life: number; front: boolean }

/** Relámpago por desplazamiento de punto medio entre dos extremos. */
function jagged(from: [number, number], to: [number, number], spread: number, depth: number): Array<[number, number]> {
  if (depth === 0) return [from, to];
  const mid: [number, number] = [
    (from[0] + to[0]) / 2 + (Math.random() - 0.5) * spread,
    (from[1] + to[1]) / 2 + (Math.random() - 0.5) * spread,
  ];
  return [...jagged(from, mid, spread / 2, depth - 1), ...jagged(mid, to, spread / 2, depth - 1).slice(1)];
}

function useAura(stage: Stage, backRef: RefObject<HTMLCanvasElement | null>, frontRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const behind = back?.getContext('2d');
    const above = front?.getContext('2d');
    if (!back || !front || !behind || !above) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = back.clientWidth;
    const height = back.clientHeight;
    for (const [canvas, ctx] of [[back, behind], [front, above]] as const) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (stage === 'rest' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const size = width / 2;
    const cx = width / 2;
    const cy = size * 1.02;
    const started = performance.now();
    let sparks: Spark[] = [];
    let bolts: Bolt[] = [];
    let frame = 0;
    let visible = true;

    const flame = (t: number, scale: number, layer: number, fill: string, stroke?: string) => {
      const vertices = 36;
      // Vértices pares = puntas de las lenguas; impares = valles.
      const points = Array.from({ length: vertices }, (_, i): [number, number] => {
        const angle = (i / vertices) * Math.PI * 2;
        const up = Math.max(0, -Math.sin(angle));
        const flicker = 0.55 + 0.45 * Math.sin(t * 0.019 + i * 2.3 + layer * 1.9);
        const spike = i % 2 === 0 ? (0.1 + up * 0.36) * flicker : -0.04;
        const radius = (1 + spike) * scale;
        const lift = Math.max(0, spike) * up;
        const sway = Math.sin(t * 0.007 + i * 1.7) * size * 0.03 * up * (i % 2 === 0 ? 1 : 0);
        return [
          cx + Math.cos(angle) * size * 0.5 * radius * (1 - lift * 0.45) + sway,
          cy + Math.sin(angle) * size * 0.48 * radius * (Math.sin(angle) > 0 ? 0.84 : 1) - lift * size * 0.1,
        ];
      });
      // Lados cóncavos: cada punta se lee como una llama y no como una estrella.
      const lick = (a: [number, number], b: [number, number]) => {
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2;
        behind.quadraticCurveTo(mx + (cx - mx) * 0.17, my + (cy - my) * 0.17, b[0], b[1]);
      };
      behind.beginPath();
      behind.moveTo(...points[vertices - 1]);
      for (let i = 0; i < vertices; i += 2) {
        lick(points[(i - 1 + vertices) % vertices], points[i]);
        lick(points[i], points[i + 1]);
      }
      behind.closePath();
      behind.fillStyle = fill;
      behind.fill();
      if (stroke) {
        behind.strokeStyle = stroke;
        behind.lineWidth = 2;
        behind.lineJoin = 'miter';
        behind.stroke();
      }
    };

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      if (!visible) return;
      const t = now - started;
      behind.clearRect(0, 0, width, height);
      above.clearRect(0, 0, width, height);

      if (stage === 'charging') {
        const grow = Math.min(1, t / CHARGE_MS);
        flame(t, 0.62 + grow * 0.4, 0, `rgba(191, 219, 254, ${0.2 + grow * 0.3})`, `rgba(96, 165, 250, ${grow * 0.7})`);
        flame(t, 0.5 + grow * 0.32, 1, `rgba(255, 255, 255, ${0.25 + grow * 0.45})`);
      } else {
        const strength = stage === 'ssj2' ? 1.08 : 1;
        flame(t, 0.96 * strength, 0, 'rgba(255, 166, 0, 0.34)', 'rgba(245, 144, 0, 0.75)');
        flame(t, 0.82 * strength, 1, 'rgba(255, 210, 38, 0.62)');
        flame(t, 0.64 * strength, 2, 'rgba(255, 247, 180, 0.88)');
      }

      if (Math.random() < 0.5) {
        // Suben por los costados para no rayar la cara de la mascota.
        const side = Math.random() < 0.5 ? -1 : 1;
        sparks.push({ x: cx + side * size * (0.3 + Math.random() * 0.25), y: cy + size * (0.1 + Math.random() * 0.35), speed: 0.09 + Math.random() * 0.16, length: 5 + Math.random() * 12, born: now });
      }
      sparks = sparks.filter((s) => now - s.born < 700);
      for (const s of sparks) {
        const age = (now - s.born) / 700;
        const y = s.y - (now - s.born) * s.speed;
        above.strokeStyle = stage === 'charging' ? `rgba(147, 197, 253, ${1 - age})` : `rgba(255, 190, 0, ${1 - age})`;
        above.lineWidth = 2;
        above.beginPath();
        above.moveTo(s.x, y);
        above.lineTo(s.x, y - s.length * (1 - age));
        above.stroke();
      }

      if (stage === 'ssj2') {
        if (Math.random() < 0.32) {
          const angle = Math.random() * Math.PI * 2;
          const reach = 0.3 + Math.random() * 0.22;
          const from: [number, number] = [cx + Math.cos(angle) * size * reach, cy + Math.sin(angle) * size * reach];
          const direction = angle + (Math.random() - 0.5) * 2.4;
          const long = size * (0.24 + Math.random() * 0.28);
          // Dentro del lienzo, para que ningún rayo termine con un corte recto.
          const inside = (value: number, max: number) => Math.min(max - 14, Math.max(14, value));
          const to: [number, number] = [
            inside(from[0] + Math.cos(direction) * long, width),
            inside(from[1] + Math.sin(direction) * long, height),
          ];
          bolts.push({ points: jagged(from, to, long * 0.6, 4), born: now, life: 90 + Math.random() * 150, front: Math.random() < 0.75 });
        }
        bolts = bolts.filter((b) => now - b.born < b.life);
        for (const bolt of bolts) {
          const ctx = bolt.front ? above : behind;
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#0a6cff';
          ctx.shadowBlur = 10;
          // Borde azul intenso, cian y núcleo blanco: se leen sobre el amarillo del aura.
          for (const [color, thickness] of [['#0b4fd6', 6], ['#35c4ff', 3.6], ['#ffffff', 1.6]] as const) {
            ctx.strokeStyle = color;
            ctx.lineWidth = thickness;
            ctx.beginPath();
            bolt.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(back);
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      behind.clearRect(0, 0, width, height);
      above.clearRect(0, 0, width, height);
    };
  }, [stage, backRef, frontRef]);
}

export function SaiyanMascot({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<Stage>('rest');
  // Las tres formas se montan al primer acercamiento, para que el cambio sea instantáneo.
  const [armed, setArmed] = useState(false);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  useAura(stage, backRef, frontRef);

  useEffect(() => {
    if (stage !== 'charging') return;
    const timer = window.setTimeout(() => setStage('ssj'), CHARGE_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  function advance() {
    setArmed(true);
    setStage((current) => {
      if (current === 'rest') return 'charging';
      if (current === 'ssj') return 'ssj2';
      if (current === 'ssj2') return 'rest';
      return current;
    });
  }

  return (
    <div className="saiyan" data-stage={stage}>
      <button type="button" className="saiyan-button" aria-label={COPY[stage].action} onClick={advance}
        onPointerEnter={() => setArmed(true)} onFocus={() => setArmed(true)}>
        <canvas ref={backRef} className="saiyan-canvas" aria-hidden="true" />
        <span className="saiyan-figure">
          <span className="saiyan-form" data-active={stage === 'rest' || undefined}>{children}</span>
          {armed && FORMS.map((form) => (
            <span key={form.stage} className="saiyan-form" data-active={stage === form.stage || undefined}>
              <Image src={form.src} alt="" fill sizes="176px" loading="eager" className="object-contain" />
            </span>
          ))}
        </span>
        <canvas ref={frontRef} className="saiyan-canvas" aria-hidden="true" />
        <span key={stage} className="saiyan-flash" aria-hidden="true" />
      </button>
      <span className="saiyan-hint" aria-hidden="true">{COPY[stage].hint}</span>
      <span className="sr-only" aria-live="polite">{COPY[stage].status}</span>
    </div>
  );
}
