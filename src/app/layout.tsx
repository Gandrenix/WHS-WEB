import type { Metadata } from 'next';
import { Inter, IBM_Plex_Mono, Fraunces, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/features/navbar';
import { getCurrentProfile } from '@/entities/profile/server';
import { getUnreadNotificationsCount } from '@/entities/notification/server';
import { getSongs } from '@/entities/song/server';
import { NotificationBell } from '@/features/notifications';
import { siteConfig } from '@/shared/config/site';
import { getStudioContent } from '@/entities/site-content/server';
import { AudioPlayerProvider } from '@/shared/ui/AudioPlayerProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-ibm-plex-mono',
});
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
});

// El título, la descripción y la imagen se editan desde /admin/dashboard/sitio/estudio.
export async function generateMetadata(): Promise<Metadata> {
  const { share_title: title, description, share_image: image } = await getStudioContent();
  return {
    // Sin metadataBase, las URLs relativas de abajo (openGraph.images, etc.) no se pueden
    // resolver a absolutas y Next avisa en cada build. Cada página hija (login, un proyecto)
    // hereda esto y solo necesita sobreescribir title/description/openGraph.
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s — ${siteConfig.name}` },
    description,
    // Sin esto, Google no tiene una URL "oficial" declarada para cada página — importante en
    // el dominio raíz porque hoy mismo coexisten wienerhound.com y el workers.dev temporal.
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      siteName: siteConfig.name,
      // Cada imagen subida tiene su propia URL: WhatsApp y las redes guardan la vista previa por URL.
      images: [{ url: image, ...(image.startsWith('/') && { width: 1200, height: 630 }) }],
      locale: 'es_CO',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, songs, studio] = await Promise.all([getCurrentProfile(), getSongs(), getStudioContent()]);
  // Datos estructurados (JSON-LD): sin esto, Google no tiene forma de saber que este sitio
  // representa una organización/negocio real — es lo que habilita que aparezca con nombre,
  // logo y descripción en un panel de conocimiento, en vez de solo como un link azul más.
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/icon.png`,
    description: studio.description,
  };
  const notificationBell = profile ? (
    <NotificationBell initialUnreadCount={await getUnreadNotificationsCount(profile.id)} />
  ) : null;

  return (
    <html
      lang="es"
      className={`${inter.variable} ${ibmPlexMono.variable} ${fraunces.variable} ${bricolage.variable} scroll-smooth`}
    >
      <body className="bg-[#F2EDE4] text-[#3A3532] font-sans overflow-x-hidden antialiased">
        {/* La descripción se escribe desde el panel: se escapa `<` para que no pueda cerrar
            la etiqueta (patrón de Next.js para insertar JSON-LD). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c') }}
        />
        {/* Un solo reproductor para todo el sitio: el botón del header y la tarjeta
            "Diseño Sonoro" de STRATA II leen y controlan el mismo, vía useAudioPlayer(). */}
        <AudioPlayerProvider songs={songs}>
          <Navbar profile={profile} notificationBell={notificationBell} />
          {children}
        </AudioPlayerProvider>
      </body>
    </html>
  );
}