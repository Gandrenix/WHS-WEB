'use client';
// Client: los tres instrumentos del observatorio. Son interpretaciones escénicas, sin datos reales.

import { useEffect, useRef, type CSSProperties } from 'react';

interface AnimationProps {
  running: boolean;
}

const ROWS = 13;
const FPS = 12;

/** Ruido repetible: el mismo fotograma siempre dibuja lo mismo. */
function noise(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** A la izquierda corre la secuencia hacia el lector; a la derecha respira el perfil resultante. */
function signalFrame(tick: number): string {
  const lines: string[] = [];
  for (let row = 0; row < ROWS; row++) {
    let sequence = '';
    for (let column = 0; column < 17; column++) {
      const step = column - tick;
      sequence += noise(row, step) < 0.26 ? ' ' : 'ACGT'[Math.floor(noise(row + 31, step) * 4)];
    }
    const level = 0.52 + 0.34 * Math.sin(row * 0.52 + tick * 0.11) + 0.12 * Math.sin(row * 1.7 - tick * 0.21);
    const width = Math.round(Math.min(1, Math.max(0.08, level)) * 18);
    const profile = ('█'.repeat(width) + '▓▒░').slice(0, 20).padEnd(20, '·');
    lines.push(`${sequence} ┃ ${profile}`);
  }
  return lines.join('\n');
}

/** SomaCore: escribe directo en el <pre>, sin re-render de React por fotograma. */
export function SignalReadout({ running }: AnimationProps) {
  const output = useRef<HTMLPreElement>(null);
  const tick = useRef(0);

  useEffect(() => {
    const pre = output.current;
    if (!pre) return;
    pre.textContent = signalFrame(tick.current);
    if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      frame = requestAnimationFrame(step);
      if (time - last < 1000 / FPS) return;
      last = time;
      tick.current += 1;
      pre.textContent = signalFrame(tick.current);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return <pre ref={output} className="specimen-signal" />;
}

const DIGITS = Array.from({ length: 20 }, (_, index) => index % 10);

/** WienerCalc: seis tambores a distinto ritmo, como una calculadora mecánica. */
export function DigitDrum() {
  return (
    <div className="specimen-drum">
      {[0.9, 1.3, 1.7, 2.2, 2.8, 3.5].map((seconds, drum) => (
        <div key={seconds} className="specimen-wheel">
          <div style={{ '--turn': `${seconds}s`, '--from': `${-seconds * ((drum * 3 + 1) % 10) / 10}s` } as CSSProperties}>
            {DIGITS.map((digit, index) => <span key={index}>{digit}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Kreo: los módulos se encienden en diagonal y van cerrando la trama. */
export function ModuleLattice() {
  return (
    <div className="specimen-lattice">
      {Array.from({ length: 20 }, (_, index) => (
        <span key={index} style={{ '--step': (index % 5) + Math.floor(index / 5) } as CSSProperties} />
      ))}
    </div>
  );
}
