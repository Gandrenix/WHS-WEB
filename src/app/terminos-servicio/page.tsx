import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { getStudioContent } from '@/entities/site-content/server';

export const metadata: Metadata = {
  title: 'Términos de Servicio — Wiener Hound Studios',
  description:
    'Condiciones de uso del sitio web y los contenidos publicados por Wiener Hound Studios.',
};

const LAST_UPDATED = '27 de noviembre de 2026';

export default async function TerminosServicioPage() {
  const { email } = await getStudioContent();

  return (
    <main className="min-h-screen bg-[#F2EDE4] text-[#0D0A08] font-sans">
      <div className="max-w-3xl mx-auto px-6 md:px-8 py-16 sm:py-20">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#0D0A08]/70 hover:text-[#8B2FE0] transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        {/* Header */}
        <div className="mb-12 pb-8 border-b border-[#3A3532]/20">
          <span className="inline-block mb-4 px-3 py-1 rounded-full bg-[#8B2FE0]/10 text-[#8B2FE0] text-[11px] font-mono font-bold uppercase tracking-widest border border-[#8B2FE0]/30">
            Documento Legal
          </span>
          <h1 className="font-fraunces text-4xl sm:text-5xl font-bold tracking-tight text-[#0D0A08] mb-3">
            Términos de Servicio
          </h1>
          <p className="font-mono text-xs text-[#3A3532]/70 uppercase tracking-wider">
            Última actualización: {LAST_UPDATED}
          </p>
        </div>

        {/* Body */}
        <div className="space-y-10 font-sans leading-relaxed text-[#2B1B14]">
          <p>
            Estos Términos de Servicio regulan el acceso y uso del sitio web de Wiener Hound Studios. Al
            navegar por este sitio aceptas las condiciones descritas a continuación.
          </p>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              1. Sobre este sitio
            </h2>
            <p>
              Este es el sitio del estudio creativo <strong>Wiener Hound Studios</strong>, con
              sede en Bucaramanga, Colombia. En él presentamos nuestros servicios y publicamos
              proyectos, juegos, narrativas, ilustraciones, audio y video, organizados bajo el
              sistema de exploración que llamamos &ldquo;ESTRATO&rdquo;.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              2. Servicios y cotizaciones
            </h2>
            <p>
              La información sobre nuestros servicios es orientativa y no es una oferta en firme.
              El alcance, el precio, los plazos y las demás condiciones de cada proyecto se acuerdan
              por escrito con cada cliente.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              3. Cuentas
            </h2>
            <p>
              Crear una cuenta es opcional y sirve para guardar tu lectura y comentar. Debes dar
              datos veraces, cuidar tu contraseña y responder por lo que se haga con tu cuenta.
              Podemos suspender o eliminar las cuentas que incumplan estos términos. Puedes pedirnos
              que eliminemos la tuya cuando quieras.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              4. Comentarios
            </h2>
            <p>
              Lo que escribes sigue siendo tuyo, y nos autorizas a mostrarlo en el sitio. No
              publiques contenido ilegal u ofensivo, publicidad no solicitada ni datos personales de
              otras personas. Podemos ocultar o eliminar los comentarios que incumplan esto.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              5. Propiedad intelectual
            </h2>
            <p>
              Salvo que se indique lo contrario, el contenido publicado en este sitio (textos,
              manuscritos, ilustraciones, música, video, nombres, logotipos y el diseño del sitio)
              es propiedad de Wiener Hound Studios o de sus respectivos autores, y está protegido
              por la legislación de derechos de autor aplicable en Colombia y los tratados
              internacionales de los que Colombia hace parte.
            </p>
            <p>
              No está permitido reproducir, distribuir, modificar o explotar comercialmente este
              contenido sin autorización previa y escrita.
            </p>
            <p>
              Las obras marcadas como <strong>obra de fan</strong> se inspiran en creaciones
              ajenas. No son oficiales ni están afiliadas ni respaldadas por sus titulares; los
              personajes y universos originales pertenecen a sus dueños. Estas obras se comparten
              sin fines de lucro.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              6. Uso permitido
            </h2>
            <p>
              Al usar este sitio te comprometes a no:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Extraer contenido de forma masiva o automatizada (scraping) sin autorización.
              </li>
              <li>
                Intentar vulnerar la seguridad del sitio, de las cuentas, del panel administrativo o
                de la infraestructura que lo soporta.
              </li>
              <li>
                Usar el sitio con fines fraudulentos, difamatorios o ilícitos.
              </li>
              <li>
                Suplantar a Wiener Hound Studios o a terceros en el formulario, las cuentas o los
                comentarios.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              7. Contenido y enlaces de terceros
            </h2>
            <p>
              Este sitio incluye enlaces a plataformas externas (como GitHub, YouTube, TikTok,
              SoundCloud, Itch.io o WhatsApp) y, en algunas publicaciones, contenido incrustado de
              YouTube, TikTok o Google Drive. No somos responsables de su contenido, disponibilidad
              ni prácticas: cada servicio se rige por sus propios términos y políticas.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              8. Formulario de contacto
            </h2>
            <p>
              Lo que envías por el formulario se guarda y nos llega por correo. Cómo tratamos esos
              datos está en la{' '}
              <Link href="/politica-privacidad" className="text-[#8B2FE0] font-bold hover:underline">
                Política de Privacidad
              </Link>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              9. Disponibilidad del servicio
            </h2>
            <p>
              Nos esforzamos por mantener el sitio disponible y funcionando correctamente, pero no
              garantizamos un acceso ininterrumpido o libre de errores. Podemos modificar, suspender
              o discontinuar partes del sitio en cualquier momento, sin previo aviso.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              10. Limitación de responsabilidad
            </h2>
            <p>
              El sitio y su contenido se ofrecen &ldquo;tal cual&rdquo;, sin garantías de ningún
              tipo. En la medida permitida por la ley, Wiener Hound Studios no será responsable por
              daños directos o indirectos derivados del uso o la imposibilidad de uso de este sitio.
              Nada de esto limita los derechos que la ley reconoce a los consumidores.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              11. Modificaciones a estos términos
            </h2>
            <p>
              Podemos actualizar estos términos. La fecha de la última actualización aparece en la
              parte superior. El uso continuado del sitio después de un cambio implica la aceptación
              de los nuevos términos.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              12. Ley aplicable y jurisdicción
            </h2>
            <p>
              Estos términos se rigen por las leyes de la República de Colombia. Cualquier
              controversia derivada del uso de este sitio se someterá a los jueces y tribunales
              competentes de Bucaramanga, Colombia.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              13. Contacto
            </h2>
            <p>
              Si tienes preguntas sobre estos Términos de Servicio, escríbenos a{' '}
              <a href={`mailto:${email}`} className="text-[#8B2FE0] font-bold hover:underline">
                {email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
