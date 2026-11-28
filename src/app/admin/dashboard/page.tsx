import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, ExternalLink, Layers, Mail, MessageCircle, PlusCircle } from 'lucide-react';
import { PANEL_ART, PageHeader } from '@/features/admin-dashboard';
import { getContactMessages, getUnreadMessagesCount, requireAdmin } from '@/features/admin-dashboard/server';
import { getTotalCommentsCount } from '@/entities/comment/server';
import { getDraftSections } from '@/entities/site-content/server';
import { formatRelativeTime } from '@/shared/lib/formatRelativeTime';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function TodayPage() {
  await requireAdmin();
  const [unread, messages, comments, drafts] = await Promise.all([
    getUnreadMessagesCount(),
    getContactMessages(3),
    getTotalCommentsCount(),
    getDraftSections(),
  ]);

  const pending = [
    {
      href: '/admin/dashboard/buzon',
      Icon: Mail,
      text: unread ? count(unread, 'mensaje sin leer', 'mensajes sin leer') : 'Ningún mensaje sin leer',
    },
    {
      href: '/admin/dashboard/comunidad',
      Icon: MessageCircle,
      text: comments ? count(comments, 'comentario en las obras', 'comentarios en las obras') : 'Sin comentarios todavía',
    },
    {
      href: '/admin/dashboard/sitio',
      Icon: Layers,
      text: drafts.length
        ? count(drafts.length, 'borrador por publicar', 'borradores por publicar')
        : 'Ningún borrador pendiente',
    },
  ];

  const shortcuts = [
    { href: '/admin/dashboard/nuevo', Icon: PlusCircle, title: 'Registrar una obra', note: 'O sumar un capítulo a una que ya existe' },
    { href: '/admin/dashboard/sitio', Icon: Layers, title: 'Editar la web', note: 'Sección por sección, de la superficie al fondo' },
  ];

  return (
    <>
      <PageHeader banner title="Hoy" description="Lo que espera respuesta y los atajos del taller." />

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="pendientes">
          <h2 id="pendientes" className="mb-3 font-fraunces text-xl font-semibold">Pendientes</h2>
          <ul className="cuaderno-ficha divide-y divide-tinta/12">
            {pending.map(({ href, Icon, text }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 px-4 py-4 text-sm font-semibold hover:bg-hundido/60">
                  <Icon className="h-5 w-5 shrink-0 text-morado-tinta" aria-hidden="true" />
                  <span className="flex-1">{text}</span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mb-3 mt-8 font-fraunces text-xl font-semibold">Atajos</h2>
          <ul className="space-y-3">
            {shortcuts.map(({ href, Icon, title, note }) => (
              <li key={href}>
                <Link href={href} className="cuaderno-ficha flex items-center gap-3 px-4 py-4 hover:bg-hundido/60">
                  <Icon className="h-5 w-5 shrink-0 text-morado-tinta" aria-hidden="true" />
                  <span className="flex-1">
                    <strong className="block text-sm">{title}</strong>
                    <span className="block text-xs text-tinta/70">{note}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li>
              <a href="/" target="_blank" rel="noreferrer" className="cuaderno-boton-suave w-full">
                Ver la web publicada <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </section>

        <section aria-labelledby="recientes">
          <h2 id="recientes" className="mb-3 font-fraunces text-xl font-semibold">Últimos mensajes</h2>
          {messages.length === 0 ? (
            <div className="cuaderno-vacio">
              <Image src={PANEL_ART.buzon} alt="" width={400} height={400} sizes="176px" className="mx-auto mb-3 w-44 rounded-xl" />
              Todavía no ha llegado ningún mensaje por el formulario.
            </div>
          ) : (
            <ul className="space-y-3">
              {messages.map((item) => (
                <li key={item.id}>
                  <Link
                    href="/admin/dashboard/buzon"
                    className={`cuaderno-ficha block px-4 py-3 hover:bg-hundido/60 ${item.is_read ? '' : 'cuaderno-ficha-pendiente'}`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <strong className="truncate text-sm">{item.name}</strong>
                      <span className="shrink-0 font-mono text-xs text-tinta/65">{formatRelativeTime(item.created_at)}</span>
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm text-tinta/80">{item.message}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
