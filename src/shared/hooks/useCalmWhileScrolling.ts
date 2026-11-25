'use client';
// Client: mientras la página se desplaza marca el bloque con data-scrolling, y globals.css
// detiene lo que repinta en cada fotograma (pulsos de isolínea y luz del cursor). Usa
// atributos y no estado de React, así no re-renderiza durante el scroll.

import { useEffect, type RefObject } from 'react';

/** Margen sin eventos de scroll para dar el desplazamiento por terminado. */
const SETTLE_MS = 160;

export function useCalmWhileScrolling(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const onScroll = () => {
      // Fuera de pantalla ya está todo en pausa (usePauseWhenOffscreen).
      if (el.dataset.inview === 'false') return;
      if (timer) {
        window.clearTimeout(timer);
      } else {
        el.setAttribute('data-scrolling', '');
        // La luz quedaría desplazada respecto al cursor: vuelve con el siguiente movimiento.
        el.removeAttribute('data-lit');
      }
      timer = window.setTimeout(() => {
        timer = 0;
        el.removeAttribute('data-scrolling');
      }, SETTLE_MS);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
      el.removeAttribute('data-scrolling');
    };
  }, [ref]);
}
