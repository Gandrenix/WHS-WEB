import type { ReactNode } from 'react';
import Image from 'next/image';

/** Ilustraciones del panel (public/images/panel). */
export const PANEL_ART = {
  entrada: '/images/panel/entrada.webp',
  buzon: '/images/panel/buzon.webp',
  obras: '/images/panel/obras.webp',
  hoy: '/images/panel/hoy.webp',
} as const;

export function PageHeader({ title, description, action, art, banner }: {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Ilustración pequeña junto al título. */
  art?: keyof typeof PANEL_ART;
  /** Cabecera ilustrada a lo ancho (solo la pantalla «Hoy»). */
  banner?: boolean;
}) {
  const text = (
    <div className="min-w-0">
      <h1 className="font-fraunces text-3xl font-semibold md:text-4xl">{title}</h1>
      {description && <p className="mt-1 max-w-xl text-sm leading-relaxed text-tinta/80">{description}</p>}
    </div>
  );

  if (banner) {
    return (
      <header className="relative mb-8 overflow-hidden rounded-[2px_1.5rem_2px_2px] border border-tinta/15 bg-cielo-hoy md:h-60">
        <div className="relative z-10 px-5 pt-5 md:max-w-[48%] md:px-8 md:pt-8">{text}</div>
        <div className="relative mt-1 aspect-[2/1] md:absolute md:inset-0 md:mt-0 md:aspect-auto">
          <Image src={PANEL_ART.hoy} alt="" fill loading="eager" sizes="(min-width: 768px) 1100px, 100vw"
            className="object-cover object-right-bottom" />
        </div>
      </header>
    );
  }

  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-tinta/15 pb-5">
      <div className="flex min-w-0 flex-1 basis-72 items-center gap-4">
        {art && (
          <Image src={PANEL_ART[art]} alt="" width={256} height={256} sizes="(min-width: 768px) 128px, 80px"
            loading="eager"
            className="h-20 w-20 shrink-0 rounded-[2px_1rem_2px_2px] border border-tinta/15 object-cover object-bottom md:h-32 md:w-32" />
        )}
        {text}
      </div>
      {action}
    </header>
  );
}
