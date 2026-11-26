'use client';
// Client: las preferencias de lectura viven en el navegador del lector.
import { useCallback, useSyncExternalStore } from 'react';

export interface ReadingPrefs {
  theme: 'noche' | 'sepia' | 'papel';
  size: number;
  serif: boolean;
}

export const SIZES = [0.9, 1, 1.12, 1.26, 1.42];
const DEFAULTS: ReadingPrefs = { theme: 'noche', size: 1, serif: true };
const KEY = 'whs-lector';
const EVENT = 'whs-lector-cambio';

let cache: { raw: string | null; prefs: ReadingPrefs } = { raw: null, prefs: DEFAULTS };

function read(): ReadingPrefs {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(KEY); } catch { return cache.prefs; }
  if (raw !== cache.raw) {
    try { cache = { raw, prefs: { ...DEFAULTS, ...JSON.parse(raw ?? '{}') } }; } catch { cache = { raw, prefs: DEFAULTS }; }
  }
  return cache.prefs;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useReadingPrefs() {
  const prefs = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  const update = useCallback((next: Partial<ReadingPrefs>) => {
    const merged = { ...read(), ...next };
    // Sin almacenamiento (modo privado estricto) el cambio vale para esta visita.
    cache = { raw: JSON.stringify(merged), prefs: merged };
    try { window.localStorage.setItem(KEY, cache.raw!); } catch {}
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [prefs, update] as const;
}
