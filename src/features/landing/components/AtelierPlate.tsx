'use client';
// Client: abre el pliego ilustrado en un diálogo nativo que conserva el foco.
import { useRef, useState } from 'react';
import Image from 'next/image';
import { Maximize2, X } from 'lucide-react';

export function AtelierPlate({ title, image, caption }: { title: string; image: string; caption: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button type="button" className="atelier-plate" aria-label={`Ampliar lámina de ${title}`}
        onClick={() => { setOpened(true); dialog.current?.showModal(); }}>
        <Image src={image} fill sizes="(min-width: 1024px) 340px, 85vw" alt="" className="object-cover" />
        <span>{caption}</span><Maximize2 size={18} aria-hidden="true" />
      </button>
      <dialog ref={dialog} data-lenis-prevent onClose={() => setOpened(false)} aria-label={title} className="atelier-lightbox">
        <div className="flex justify-between items-center gap-4 p-4">
          <h3 className="font-bricolage font-bold">{title}</h3>
          <form method="dialog"><button type="submit" className="p-2" aria-label="Cerrar lámina"><X size={21} /></button></form>
        </div>
        <div className="relative h-[64svh]">
          {opened && <Image src={image} fill sizes="(min-width: 1000px) 900px, 90vw" alt={title} className="object-contain" />}
        </div>
      </dialog>
    </>
  );
}

