import Link from 'next/link';
import { ExternalLink, Pencil } from 'lucide-react';
import { PageHeader } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getDraftSections, type SectionId } from '@/entities/site-content/server';

interface Layer {
  name: string;
  note: string;
  view: string;
  /** Sección editable con borrador. */
  section?: SectionId;
  /** Editor propio que la capa ya tenía (fichas, enlaces). */
  extra?: { href: string; label: string };
}

/** En el mismo orden en que aparecen en la web. */
const LAYERS: Layer[] = [
  { name: 'Superficie', note: 'Lema y línea de servicios', view: '/#superficie', section: 'superficie' },
  { name: 'Servicios', note: 'Tarjetas, imágenes y mensaje de WhatsApp', view: '/#servicios', section: 'servicios' },
  { name: 'El Instinto', note: 'El manifiesto', view: '/#instinct', section: 'instinto' },
  {
    name: 'Strata I',
    note: 'Salud y datos',
    view: '/#strata-1',
    section: 'strata1',
    extra: { href: '/admin/dashboard/especimenes', label: 'Fichas' },
  },
  { name: 'Strata II', note: 'Juegos, mundos, apps y sonido', view: '/#strata-2', section: 'strata2' },
  { name: 'Bedrock', note: 'Pale Veil y sus hallazgos', view: '/#bedrock', section: 'bedrock' },
  { name: 'Las historias', note: 'El estante de narrativas', view: '/#bedrock', section: 'historias' },
  {
    name: 'Pie de página',
    note: 'Lema, contacto y enlaces',
    view: '/#resurface',
    section: 'pie',
    extra: { href: '/admin/dashboard/footer', label: 'Enlaces' },
  },
  { name: 'Catálogo', note: 'Título y categorías', view: '/categorias' },
  { name: 'Páginas legales', note: 'Privacidad y términos', view: '/politica-privacidad' },
];

/** Cuánto se oscurece cada capa, de la superficie a la roca madre. */
const DEPTH = ['0%', '5%', '11%', '18%', '26%', '60%', '68%', '77%', '86%', '95%'];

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

      <section aria-label="Datos del estudio" className="cuaderno-ficha mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 className="font-fraunces text-xl font-semibold">Datos del estudio</h2>
          <p className="text-sm text-tinta/75">Correo, WhatsApp y cómo se ve al compartir el enlace</p>
          {drafts.includes('estudio') && (
            <p className="mt-1 font-mono text-xs font-semibold text-morado-tinta">Borrador sin publicar</p>
          )}
        </div>
        <Link href="/admin/dashboard/sitio/estudio" className="cuaderno-boton">
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Editar
        </Link>
      </section>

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
                {layer.extra && (
                  <Link href={layer.extra.href} className="cuaderno-boton-suave">
                    {layer.extra.label}
                  </Link>
                )}
                {layer.section ? (
                  <Link href={`/admin/dashboard/sitio/${layer.section}`} className="cuaderno-boton">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Editar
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
