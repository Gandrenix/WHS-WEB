'use client';
// Client: la puerta se entreabre al apuntar o enfocar la tarjeta; "Entrar" abre la ficha.

import { useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';

const CLOSED = '/images/estrato/echoes-cerrada.webp';
const AJAR = '/images/estrato/taller-echoes.webp';
const SIZES = '(min-width: 1024px) 360px, 92vw';

export function EchoesDoor({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);

  return (
    <>
      <div className="workshop-stage">
        <Image src={CLOSED} alt="Maqueta del prototipo: un explorador ante la puerta de un búnker" fill sizes={SIZES} className="stage-art" data-active />
        <Image src={AJAR} alt="" fill sizes={SIZES} className="stage-art echoes-open" />
        <span className="stage-caption">Fig. 02 · Prototipo</span>
      </div>

      <dialog ref={dialog} data-lenis-prevent onClose={() => setOpened(false)} aria-label="Ficha del prototipo Echoes Beneath" className="atelier-lightbox workshop-file">
        <div className="flex justify-between items-center gap-4 p-4">
          <h3 className="font-bricolage text-xl font-bold">Echoes Beneath</h3>
          <form method="dialog"><button type="submit" className="p-2" aria-label="Cerrar ficha"><X size={21} /></button></form>
        </div>
        <div className="relative h-[46svh]">
          {opened && <Image src={AJAR} fill sizes="(min-width: 1000px) 900px, 90vw" alt="La puerta del búnker entreabierta, con luz al otro lado" className="object-contain" />}
        </div>
        <div className="p-5 font-mono text-sm">
          <dl>
            <div><dt>Motores</dt><dd>Unity / Roblox</dd></div>
            <div><dt>Mecánicas</dt><dd>Exploración y sistemas narrativos</dd></div>
            <div><dt>Disponibilidad</dt><dd>Todavía sin versión jugable publicada</dd></div>
          </dl>
          <Link href="/categorias#games" className="mt-3 inline-block underline underline-offset-4">Ver la categoría Games</Link>
        </div>
      </dialog>

      <div className="p-6 md:p-8">
        {children}
        <div className="workshop-actions">
          <button type="button" className="stage-button" aria-haspopup="dialog"
            onClick={() => { setOpened(true); dialog.current?.showModal(); }}>
            Entrar
          </button>
        </div>
      </div>
    </>
  );
}
