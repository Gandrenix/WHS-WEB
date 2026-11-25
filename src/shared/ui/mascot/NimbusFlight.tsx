'use client';
// Client: la mascota cruza el cielo en la Nimbus morada; la estela y los jirones de nube se
// dibujan en canvas y se desvanecen. Solo anima mientras el bloque está en pantalla.

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import './mascot.css';

const FLIGHT_MS = 9000;
const REST_MS = 4500;
const TRAIL_MS = 2600;
const PUFF_EVERY_MS = 120;

interface TrailPoint { x: number; y: number; born: number }
interface Puff { x: number; y: number; r: number; born: number; life: number; vx: number; vy: number }

export function NimbusFlight() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const rider = riderRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !rider || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let clock = 0;
    let last = 0;
    let lastPuff = 0;
    let trail: TrailPoint[] = [];
    let puffs: Puff[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Cinta continua que se afina y se apaga hacia atrás.
    const drawRibbon = (thickness: number, rgb: string, alpha: number) => {
      if (trail.length < 3) return;
      const head = trail[trail.length - 1];
      const tail = trail[0];
      const fade = Math.max(0, 1 - (clock - head.born) / TRAIL_MS);
      const gradient = ctx.createLinearGradient(tail.x, 0, head.x + 1, 0);
      gradient.addColorStop(0, `rgba(${rgb}, 0)`);
      gradient.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.55 * fade})`);
      gradient.addColorStop(1, `rgba(${rgb}, ${alpha * fade})`);
      const half = (point: TrailPoint) => {
        const young = Math.max(0, 1 - (clock - point.born) / TRAIL_MS);
        // Se afina también en la cabeza, para nacer de la punta de la cola y no con un corte.
        const lead = Math.min(1, 0.12 + (head.x - point.x) / (thickness * 7));
        return thickness * young * lead * (0.8 + 0.2 * Math.sin(point.x * 0.045));
      };
      ctx.beginPath();
      trail.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y - half(p)) : ctx.lineTo(p.x, p.y - half(p))));
      for (let i = trail.length - 1; i >= 0; i--) ctx.lineTo(trail[i].x, trail[i].y + half(trail[i]));
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    };

    // Jirón: tres lóbulos con contorno, en el mismo trazo plano de la nube.
    const drawPuff = (puff: Puff) => {
      const age = (clock - puff.born) / puff.life;
      const r = puff.r * (1 + age * 1.3);
      const lobes = [[0, 0, 1], [-0.85, 0.28, 0.66], [0.8, 0.22, 0.58]] as const;
      const shape = (grow: number) => {
        ctx.beginPath();
        for (const [dx, dy, s] of lobes) {
          const cx = puff.x + dx * r;
          const cy = puff.y + dy * r;
          ctx.moveTo(cx + r * s + grow, cy);
          ctx.arc(cx, cy, r * s + grow, 0, Math.PI * 2);
        }
        ctx.fill();
      };
      const alpha = Math.max(0, 1 - age) ** 1.4;
      ctx.fillStyle = `rgba(42, 14, 66, ${alpha * 0.5})`;
      shape(2);
      ctx.fillStyle = `rgba(196, 128, 250, ${alpha * 0.92})`;
      shape(0);
      ctx.beginPath();
      ctx.fillStyle = `rgba(231, 204, 255, ${alpha * 0.8})`;
      ctx.arc(puff.x - r * 0.2, puff.y - r * 0.28, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const delta = Math.min(now - last, 48);
      last = now;
      clock += delta;
      const progress = (clock % (FLIGHT_MS + REST_MS)) / FLIGHT_MS;
      const w = rider.offsetWidth;
      const h = rider.offsetHeight;

      if (progress <= 1) {
        const x = -w + (width + w * 2) * progress;
        const y = height * (0.6 - progress * 0.1) + Math.sin(progress * Math.PI * 3) * height * 0.07;
        const tilt = Math.cos(progress * Math.PI * 3) * 4 - 2;
        rider.style.opacity = '1';
        rider.style.transform = `translate3d(${x}px, ${y - h / 2}px, 0) rotate(${tilt}deg)`;
        const tailX = x + w * 0.07;
        const tailY = y + h * 0.22;
        trail.push({ x: tailX, y: tailY, born: clock });
        if (clock - lastPuff > PUFF_EVERY_MS) {
          lastPuff = clock;
          puffs.push({
            x: tailX - Math.random() * w * 0.08,
            y: tailY + (Math.random() - 0.5) * h * 0.2,
            r: w * (0.025 + Math.random() * 0.04),
            born: clock,
            life: 1500 + Math.random() * 1300,
            vx: -(10 + Math.random() * 26),
            vy: (Math.random() - 0.65) * 14,
          });
        }
      } else {
        rider.style.opacity = '0';
      }

      // Al empezar otra vuelta la cinta vieja no debe unirse con la nueva.
      const head = trail[trail.length - 1];
      if (head && trail.length > 1 && head.x < trail[trail.length - 2].x) trail = [head];
      trail = trail.filter((p) => clock - p.born < TRAIL_MS);
      puffs = puffs.filter((p) => clock - p.born < p.life);
      for (const p of puffs) {
        p.x += (p.vx * delta) / 1000;
        p.y += (p.vy * delta) / 1000;
      }

      ctx.clearRect(0, 0, width, height);
      drawRibbon(h * 0.085, '147, 51, 234', 0.72);
      drawRibbon(h * 0.038, '233, 213, 255', 0.9);
      puffs.forEach(drawPuff);
    };

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(root);
    const viewObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    });
    viewObserver.observe(root);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className="nimbus-flight" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={riderRef} className="nimbus-rider">
        <Image src="/images/mascot/nimbus-goku.webp" alt="" width={520} height={451} sizes="(min-width: 768px) 230px, 140px" />
      </div>
    </div>
  );
}
