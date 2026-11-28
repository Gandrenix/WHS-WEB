import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { getStudioContent } from '@/entities/site-content/server';

export const metadata: Metadata = {
  title: 'Política de Privacidad — Wiener Hound Studios',
  description:
    'Cómo Wiener Hound Studios recopila, usa y protege los datos de quienes visitan este sitio.',
};

const LAST_UPDATED = '27 de noviembre de 2026';

export default async function PoliticaPrivacidadPage() {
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
            Política de Privacidad
          </h1>
          <p className="font-mono text-xs text-[#3A3532]/70 uppercase tracking-wider">
            Última actualización: {LAST_UPDATED}
          </p>
        </div>

        {/* Body */}
        <div className="space-y-10 font-sans leading-relaxed text-[#2B1B14]">
          <p>
            En Wiener Hound Studios respetamos tu privacidad. Aquí explicamos qué datos tratamos, para
            qué, con quién se comparten y qué derechos tienes sobre ellos.
          </p>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              1. Responsable del tratamiento
            </h2>
            <p>
              El responsable de los datos que se recogen en este sitio es{' '}
              <strong>Wiener Hound Studios</strong>, con sede en Bucaramanga, Colombia. Puedes
              escribirnos a{' '}
              <a href={`mailto:${email}`} className="text-[#8B2FE0] font-bold hover:underline">
                {email}
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              2. Qué datos tratamos
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Formulario de contacto:</strong> tu nombre, tu correo y tu mensaje. Se guardan
                en nuestra base de datos y recibimos un aviso con ese contenido en el correo del
                estudio.
              </li>
              <li>
                <strong>Correo o WhatsApp:</strong> si nos escribes directamente, recibimos tu
                dirección o tu número y lo que nos envíes. WhatsApp tiene además sus propias
                políticas.
              </li>
              <li>
                <strong>Cuenta (opcional):</strong> tu correo y el nombre que quieras mostrar. Tu
                contraseña se guarda protegida y no podemos leerla. Si entras con Google, recibimos
                tu nombre, tu correo y tu foto de perfil.
              </li>
              <li>
                <strong>Uso de la cuenta:</strong> la foto que subas, obras favoritas, marcadores,
                avance de lectura, comentarios, reacciones y avisos.
              </li>
              <li>
                <strong>Datos técnicos:</strong> como en cualquier sitio, el proveedor de alojamiento
                procesa tu dirección IP, tu navegador y las páginas que pides, para mostrarte el
                sitio y protegerlo.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              3. Qué ven otras personas
            </h2>
            <p>
              Tu nombre visible, tu foto, tus comentarios y tus reacciones son públicos. Si no
              eliges un nombre, se usa el de tu cuenta de Google o la primera parte de tu correo. Tu
              dirección de correo, tus favoritos, tus marcadores y tu avance de lectura no se
              muestran a otros usuarios.
            </p>
            <p>
              Si borras un comentario, deja de aparecer en la página, pero queda guardado en
              nuestros sistemas hasta que nos pidas eliminarlo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              4. Cookies, almacenamiento y medición
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Si navegas sin iniciar sesión, no instalamos cookies de publicidad ni de
                seguimiento.
              </li>
              <li>
                Al iniciar sesión usamos las cookies necesarias para mantenerla.
              </li>
              <li>
                El lector guarda en tu navegador tus preferencias de lectura y el punto en el que
                ibas.
              </li>
              <li>
                Contamos las visitas con Cloudflare Web Analytics, que muestra cifras agregadas y,
                según Cloudflare, no usa cookies ni identifica a cada persona.
              </li>
              <li>
                Algunas publicaciones incluyen reproductores de YouTube, TikTok o Google Drive. Esas
                plataformas pueden usar sus propias cookies.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              5. Para qué usamos los datos
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Responder tus mensajes y preparar propuestas.
              </li>
              <li>
                Crear y mantener tu cuenta, guardar tu lectura y mostrar tus comentarios.
              </li>
              <li>
                Enviarte los correos propios de la cuenta, como la confirmación del registro, y
                mostrarte avisos dentro del sitio.
              </li>
              <li>
                Proteger el sitio y saber cuánto se visita.
              </li>
            </ul>
            <p>
              No vendemos tus datos ni los usamos para publicidad.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              6. Tu autorización
            </h2>
            <p>
              Al enviar el formulario, crear una cuenta o escribirnos, autorizas el tratamiento
              descrito aquí. Puedes revocar esa autorización en cualquier momento, salvo que una ley
              o un contrato nos obligue a conservar algún dato.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              7. Con quién se comparten
            </h2>
            <p>
              Con los proveedores que hacen funcionar el sitio y nuestra atención, para prestar
              ese servicio:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Supabase:</strong> base de datos, cuentas y archivos.
              </li>
              <li>
                <strong>Cloudflare:</strong> alojamiento, protección, dominio y medición de visitas.
              </li>
              <li>
                <strong>Resend:</strong> envío del aviso por correo de cada mensaje del formulario.
              </li>
              <li>
                <strong>Google:</strong> inicio de sesión, si eliges entrar con tu cuenta de Google.
              </li>
              <li>
                Los servicios de correo y mensajería con los que leemos y respondemos lo que nos
                escribes.
              </li>
            </ul>
            <p>
              Algunos procesan la información en servidores fuera de Colombia. Fuera de estos
              casos, solo entregamos datos cuando una autoridad competente lo exige.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              8. Cuánto tiempo los conservamos
            </h2>
            <p>
              Los mensajes se conservan mientras atendemos tu solicitud y la relación que surja de
              ella, o hasta que pidas borrarlos. Los datos de tu cuenta, mientras la cuenta exista.
              Para eliminar tu cuenta y su contenido, escríbenos.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              9. Tus derechos
            </h2>
            <p>
              De acuerdo con la Ley 1581 de 2012 y sus normas reglamentarias (protección de datos
              personales, Habeas Data), tienes derecho a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Conocer, actualizar y rectificar tus datos personales.
              </li>
              <li>
                Pedir prueba de la autorización que diste.
              </li>
              <li>
                Saber qué uso se les ha dado.
              </li>
              <li>
                Revocar la autorización y pedir que se eliminen.
              </li>
              <li>
                Acceder gratis a tus datos.
              </li>
              <li>
                Presentar quejas ante la Superintendencia de Industria y Comercio (SIC), después de
                haber hecho el reclamo ante nosotros.
              </li>
            </ul>
            <p>
              Para ejercerlos, escribe a{' '}
              <a href={`mailto:${email}`} className="text-[#8B2FE0] font-bold hover:underline">
                {email}
              </a>{' '}
              con tu nombre, cómo responderte y lo que pides. Respondemos las consultas en máximo 10
              días hábiles y los reclamos en máximo 15. Si necesitamos más tiempo, te avisamos antes
              y explicamos por qué; la ampliación no pasa de 5 y 8 días hábiles, respectivamente.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              10. Seguridad
            </h2>
            <p>
              Usamos conexiones cifradas (HTTPS) y limitamos quién puede consultar los datos
              privados. Aun así, ningún sistema es infalible: si un incidente afecta tus datos, lo
              atenderemos y lo reportaremos como exige la ley.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              11. Menores de edad
            </h2>
            <p>
              El sitio no está dirigido a menores de 18 años y no recogemos sus datos a sabiendas.
              Si eres menor, no crees una cuenta ni nos envíes datos sin autorización de tu
              representante legal.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              12. Cambios a esta política
            </h2>
            <p>
              Podemos actualizar esta política para reflejar cambios en el sitio o en la
              normativa. La fecha de la última actualización aparece en la parte superior.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-fraunces text-2xl font-bold text-[#0D0A08]">
              13. Contacto
            </h2>
            <p>
              Si tienes preguntas sobre esta política, escríbenos a{' '}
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
