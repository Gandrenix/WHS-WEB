import Link from 'next/link';
import { ExternalLink, Pencil } from 'lucide-react';
import { PageHeader } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getDraftSections } from '@/entities/site-content/server';

/** En el mismo orden en que aparecen en la web; `edit` solo si ya hay editor. */
const LAYERS: { name: string; note: string; view: string; section?: string; edit?: { href: string; label: string } }[] = [
  {
    name: 'Superficie',
    note: 'Portada: lema y línea de servicios',
    view: '/#superficie',
    section: 'superficie',
    edit: { href: '/admin/dashboard/sitio/superficie', label: 'Editar' },
  },
  {
    name: 'Servicios',
    note: 'Las tarjetas, sus imágenes y el mensaje de WhatsApp',
    view: '/#servicios',
    section: 'servicios',
    edit: { href: '/admin/dashboard/sitio/servicios', label: 'Editar' },
  },
  { name: 'El Instinto', note: 'Manifiesto', view: '/#instinct' },
  {
    name: 'Strata I',
    note: 'Salud y datos',
    view: '/#strata-1',
    edit: { href: '/admin/dashboard/especimenes', label: 'Editar fichas' },
  },
  { name: 'Strata II', note: 'Juegos, mundos, apps y sonido', view: '/#strata-2' },
  { name: 'Bedrock', note: 'Pale Veil y las historias', view: '/#bedrock' },
  {
    name: 'Pie de página',
    note: 'Contacto, mapa y enlaces',
    view: '/#resurface',
    edit: { href: '/admin/dashboard/footer', label: 'Editar enlaces' },
  },
  { name: 'Catálogo', note: 'Título y categorías', view: '/categorias' },
  { name: 'Páginas legales', note: 'Privacidad y términos', view: '/politica-privacidad' },
];

/** Cuánto se oscurece cada capa, de la superficie a la roca madre. */
const DEPTH = ['0%', '6%', '13%', '21%', '30%', '66%', '76%', '86%', '95%'];

export default async function SiteAreaPage() {
  await requireAdmin();
  const drafts = await getDraftSections();

  return (
    <>
      <PageHeader
        art="entrada"
        title="Sitio"
        description="La web de la superficie al fondo. Las capas sin botón de editar llegan en el siguiente paso."
      />

      <ol className="cuaderno-capas">
        {LAYERS.map((layer, index) => (
          <li
            key={layer.name}
            data-oscura={index >= 5 || undefined}
            style={{ '--tierra': DEPTH[index] } as React.CSSProperties}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-fraunces text-xl font-semibold">{layer.name}</h2>
                <p className="text-sm opacity-80">{layer.note}</p>
                {layer.section && drafts.includes(layer.section) && (
                  <p className="mt-1 font-mono text-xs font-semibold text-morado-tinta">Borrador sin publicar</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={layer.view}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs underline underline-offset-4"
                >
                  Ver <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                {layer.edit ? (
                  <Link href={layer.edit.href} className="cuaderno-boton">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    {layer.edit.label}
                  </Link>
                ) : (
                  <span className="font-mono text-xs opacity-70">Aún no editable</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
