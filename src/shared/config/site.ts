// Sin protocolo final ni slash: así se concatena limpio en metadataBase, Open Graph,
// robots.ts y sitemap.ts. En producción, define NEXT_PUBLIC_SITE_URL con el dominio real
// (ej. https://wienerhoundstudios.com) — sin esa variable, los <meta> de Open Graph y el
// sitemap apuntan a localhost, que los rastreadores no pueden seguir.
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const siteConfig = {
  name: 'Wiener Hound Studios',
  description:
    'Sitios web, apps y automatización a la medida, menús y libros interactivos, juegos y novelas visuales, modelado 3D, mascotas de marca, videos y software para salud y nutrición.',
  url: rawUrl.replace(/\/$/, ''),
  // Contacto público para clientes (el mismo del perfil de WhatsApp Business y de las tarjetas).
  contact: { email: 'contacto@wienerhound.com', whatsapp: '573159015381' },
  navLinks: [
    { label: 'Inicio', href: '/' },
    { label: 'Servicios', href: '/#servicios' },
    { label: 'Categorías', href: '/categorias' },
    { label: 'Portafolio', href: '/#portafolio' },
    { label: 'Equipo', href: '/#equipo' },
    { label: 'Contacto', href: '/#contacto' },
  ],
  categories: [
    { label: 'Apps', href: '/categorias?type=apps' },
    { label: 'Animaciones', href: '/categorias?type=animaciones' },
    { label: 'Visual Novels', href: '/categorias?type=visual-novel' },
    { label: 'Games', href: '/categorias?type=games' },
  ],
};
