'use client';
// Client: marca el área activa del panel según la ruta.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Archive, CalendarDays, Hammer, Layers, Mail } from 'lucide-react';

const HOME = '/admin/dashboard';

const AREAS = [
  { href: HOME, label: 'Hoy', Icon: CalendarDays, paths: [] as string[] },
  { href: `${HOME}/sitio`, label: 'Sitio', Icon: Layers, paths: ['sitio', 'especimenes', 'footer'] },
  { href: `${HOME}/obras`, label: 'Obras', Icon: Hammer, paths: ['obras', 'nuevo'] },
  { href: `${HOME}/buzon`, label: 'Buzón', Icon: Mail, paths: ['buzon', 'comunidad'] },
  { href: `${HOME}/musica`, label: 'Archivo', Icon: Archive, paths: ['musica'] },
];

export function AdminNav({ unread, variant }: { unread: number; variant: 'lateral' | 'inferior' }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Áreas del panel" className={`cuaderno-nav cuaderno-nav-${variant}`}>
      {AREAS.map(({ href, label, Icon, paths }) => {
        const active = href === HOME
          ? pathname === HOME
          : paths.some((path) => pathname.startsWith(`${HOME}/${path}`));
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
            {label === 'Buzón' && unread > 0 && (
              <b aria-label={`${unread} sin leer`}>{unread > 99 ? '99+' : unread}</b>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
