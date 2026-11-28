'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import studioMark from '@/shared/assets/whs-marca.webp';
import { VisitorLocalTime } from '@/shared';
import type { FooterSocialLink } from '@/entities/footer-social-link';
import type { FooterContent } from '@/entities/site-content';
import { SaiyanMascot } from '@/shared/ui/mascot/SaiyanMascot';
import { ResurfaceSky } from './ResurfaceSky';

export interface ResurfaceSectionProps {
  /** Textos editables desde /admin/dashboard/sitio. */
  content: FooterContent;
  /** Correo público, editable desde "Datos del estudio". */
  email: string;
  /** Botón "Hablemos de tu proyecto" ya resuelto por la página (composición vía
   * app, no import cruzado de features — mismo patrón que favoriteButton en
   * DocumentReaderContainer). Si no se pasa, cae al mailto: de siempre. */
  contactButton?: ReactNode;
  /** Enlaces de "ENCUÉNTRANOS", editables desde /admin/dashboard/footer. */
  socialLinks?: FooterSocialLink[];
  /** Vitrina "Recién excavado" ya resuelta por la página. */
  recentDig?: ReactNode;
}

const DESCENT_MAP = [
  { label: 'Superficie', href: '#superficie', cota: '0 m' },
  { label: 'Servicios', href: '#servicios', cota: 'para ti' },
  { label: 'El Instinto', href: '#instinct', cota: 'manifiesto' },
  { label: 'Strata I', href: '#strata-1', cota: '−120 m' },
  { label: 'Strata II', href: '#strata-2', cota: '−420 m' },
  { label: 'Bedrock', href: '#bedrock', cota: '−666 m' },
  { label: 'Catálogo', href: '/categorias', cota: 'archivo' },
];

const DEFAULT_SOCIAL_LINKS: Pick<FooterSocialLink, 'label' | 'url'>[] = [
  { label: 'GitHub', url: 'https://github.com' },
  { label: 'LinkedIn', url: 'https://linkedin.com' },
  { label: 'YouTube', url: 'https://youtube.com' },
  { label: 'SoundCloud', url: 'https://soundcloud.com' },
  { label: 'Itch.io', url: 'https://itch.io' },
];

export function ResurfaceSection({ content, email, contactButton, socialLinks, recentDig }: ResurfaceSectionProps) {
  // Si la tabla footer_social_links todavía no tiene filas (ej. no se corrió
  // el SQL de semilla), cae a los mismos 5 enlaces que antes estaban
  // hardcodeados, para que el footer nunca se vea vacío.
  const linksToRender = socialLinks && socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS;
  return (
    <footer
      id="resurface"
      className="bg-[#0D0A08] text-[#0D0A08] font-sans relative"
    >
      {/* Emerger del negro de Bedrock al crema del footer, con nubes; el contenido
          empieza donde el fondo ya es claro, así el texto oscuro siempre se lee.
          El footer en sí tiene el fondo OSCURO de Bedrock y el crema vive solo en el
          bloque de contenido: con el footer en crema, el suavizado del borde superior
          del cielo dejaba asomar un hilo claro justo en la unión con Bedrock. */}
      <ResurfaceSky />
      <div className="bg-[#F2EDE4] overflow-hidden">
      <div className="relative max-w-6xl mx-auto px-6 md:px-12 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center pb-12 border-b border-[#3A3532]/20">
          {/* Column 1: Lab Coat Mascot & Tagline */}
          <div className="md:col-span-6 lg:col-span-3 flex flex-col items-start gap-4">
            <div className="relative z-10 flex items-center gap-3 font-mono text-xs text-[#8B2FE0] font-bold">
              <span className="px-2 py-0.5 bg-[#8B2FE0] text-white rounded">04</span>
              <span className="uppercase tracking-widest text-[#0D0A08] font-bold">RESURFACED</span>
            </div>
            <SaiyanMascot>
              <Image
                src={studioMark}
                alt="Wiener Hound Studios"
                fill sizes="144px"
                className="object-contain"
              />
            </SaiyanMascot>
            <p className="font-fraunces italic text-xl font-semibold text-[#0D0A08]">
              &ldquo;{content.motto}&rdquo;
            </p>
          </div>

          {/* Column 2: Contact Info */}
          <div className="atlas-contact relative md:col-span-6 lg:col-span-4 space-y-3 font-mono text-sm">
            <Image src="/images/estrato/telefono.webp" alt="" width={560} height={438} sizes="136px" className="contact-phone" />
            <h3 className="font-bold text-[#0D0A08] uppercase tracking-wider mb-2 text-base">{content.contact_title}</h3>
            <p className="text-[#0D0A08] font-bold">{email}</p>
            <p className="text-[#2B1B14] font-medium">
              <VisitorLocalTime />
            </p>
            {contactButton ?? (
              <a
                href={`mailto:${email}`}
                className="inline-block mt-3 px-4 py-2 rounded-lg bg-[#8B2FE0] text-white font-bold hover:bg-[#8B2FE0]/90 transition-all shadow-sm"
              >
                HABLEMOS DE TU PROYECTO &rarr;
              </a>
            )}
          </div>

          {/* Column 3: índice de cotas, para volver a cualquier estrato sin subir a mano */}
          <nav aria-label="Mapa del descenso" className="descent-map md:col-span-6 lg:col-span-3">
            <h3 className="font-mono text-base font-bold text-[#0D0A08] uppercase tracking-wider mb-3">Mapa</h3>
            <ol>
              {DESCENT_MAP.map((stop) => (
                <li key={stop.href}>
                  <a href={stop.href}><span>{stop.label}</span><i aria-hidden="true" /><small>{stop.cota}</small></a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Column 4: Social */}
          <div className="md:col-span-6 lg:col-span-2 space-y-3">
            <h3 className="font-mono text-base font-bold text-[#0D0A08] uppercase tracking-wider">
              ENCUÉNTRANOS
            </h3>
            <div className="flex flex-wrap lg:flex-col lg:items-start gap-x-4 gap-y-2 font-mono text-xs md:text-sm font-bold text-[#0D0A08]">
              {linksToRender.map((link, index) => (
                <a
                  key={`${link.url}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#8B2FE0] transition-colors underline underline-offset-4 decoration-[#8B2FE0]/40"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {recentDig}

        {/* Bottom copyright & Legal buttons */}
        <div className="pt-6 flex flex-wrap justify-between items-center text-xs font-mono font-bold text-[#0D0A08] uppercase tracking-wider gap-4">
          <div>{content.rights}</div>
          
          {/* Legal Privacy & Terms links */}
          <div className="flex gap-6 items-center">
            <Link
              href="/politica-privacidad"
              className="text-[#0D0A08] hover:text-[#8B2FE0] transition-colors font-mono text-xs font-bold uppercase"
            >
              Política de Privacidad
            </Link>
            <span className="text-[#3A3532]/40">•</span>
            <Link
              href="/terminos-servicio"
              className="text-[#0D0A08] hover:text-[#8B2FE0] transition-colors font-mono text-xs font-bold uppercase"
            >
              Términos de Servicio
            </Link>
          </div>

          <a className="surface-return" href="#superficie">Volver a superficie <span aria-hidden="true">↑</span></a>
        </div>
      </div>
      {/* Colofón: el nombre vuelve a la superficie entre las mismas sierras de papel de la portada. */}
      <div className="footer-horizon" aria-hidden="true">
        <p className="strata-wordmark font-mono">WIENER HOUND</p>
      </div>
      </div>
    </footer>
  );
}
