// Marco común del panel «Cuaderno de Estratos»: barra de tierra en escritorio y
// navegación inferior en el celular. El botón de salir llega resuelto desde `app`
// porque esta feature no puede importar `auth`.
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import studioMark from '@/shared/assets/whs-marca.webp';
import { AdminNav } from './AdminNav';
import '../admin.css';

export interface AdminShellProps {
  children: ReactNode;
  signOutButton: ReactNode;
  /** Mensajes de contacto sin leer. */
  unread: number;
}

function Brand() {
  return (
    <Link href="/admin/dashboard" className="flex items-center gap-3">
      <Image src={studioMark} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
      <span className="font-fraunces text-base font-semibold leading-tight">
        Cuaderno<br />de Estratos
      </span>
    </Link>
  );
}

export function AdminShell({ children, signOutButton, unread }: AdminShellProps) {
  return (
    <div className="cuaderno min-h-screen bg-papel text-tinta md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-hidden bg-tierra-profunda text-hueso md:flex">
        <div className="px-5 py-6"><Brand /></div>
        <AdminNav unread={unread} variant="lateral" />
        <div className="relative z-10 mt-auto space-y-3 px-5 pb-6 font-mono text-xs">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 underline-offset-4 hover:underline">
            Ver la web <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {signOutButton}
        </div>
        <svg className="cuaderno-corte" viewBox="0 0 240 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 52 38 30l27 14 34-26 31 22 40-12 29 20 41-18v120H0Z" />
          <path d="M0 86 30 70l41 13 29-19 45 17 33-9 30 15 32-8v71H0Z" />
          <path d="M0 118 45 104l38 12 40-15 36 14 43-8 38 13v30H0Z" />
        </svg>
      </aside>

      <div className="min-w-0 flex-1 pb-24 md:pb-12">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-tierra-profunda px-4 py-3 text-hueso md:hidden">
          <Brand />
          <div className="flex items-center gap-4 font-mono text-xs">
            <a href="/" target="_blank" rel="noreferrer" aria-label="Ver la web">
              <ExternalLink className="h-5 w-5" aria-hidden="true" />
            </a>
            {signOutButton}
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-10">{children}</main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 bg-tierra-profunda text-hueso md:hidden">
        <AdminNav unread={unread} variant="inferior" />
      </div>
    </div>
  );
}
