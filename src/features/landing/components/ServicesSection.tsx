import Image from 'next/image';
import { siteConfig } from '@/shared/config/site';
import '../services.css';

// Los mismos nombres y textos del catálogo de WhatsApp: cada servicio con su ilustración
// (public/images/servicios/<image>.webp, 640x640).
const SERVICES = [
  {
    image: 'sitios-web',
    title: 'Sitio web para tu negocio',
    body: 'Páginas para tu negocio: carta o catálogo, pedidos, sedes y eventos. Pensadas primero para el celular.',
  },
  {
    image: 'apps',
    title: 'App a la medida',
    body: 'Programas para Windows y aplicaciones para Android, hechos para una tarea concreta y sin relleno.',
  },
  {
    image: 'automatizacion',
    title: 'Automatización',
    body: 'Conectamos las herramientas que ya usas para que lo repetitivo se haga solo: avisos, registros o reportes.',
  },
  {
    image: 'libros-menus',
    title: 'Menús y libros interactivos',
    body: 'Tu carta, catálogo o libro para hojear en el celular, con versión para imprimir.',
  },
  {
    image: 'juegos',
    title: 'Juegos y novelas visuales',
    body: 'Juegos 2D y novelas visuales con historia propia, para computador y Android.',
  },
  {
    image: 'modelado-3d',
    title: 'Modelado 3D',
    body: 'Personajes, objetos y escenarios en Blender para tu juego, video o marca.',
  },
  {
    image: 'mascotas',
    title: 'Mascotas e identidad',
    body: 'Una mascota propia para tu marca, con variantes para redes e impresos.',
  },
  {
    image: 'salud',
    title: 'Software para salud y nutrición',
    body: 'Herramientas para registrar, calcular y consultar evidencia.',
  },
  {
    image: 'videos',
    title: 'Videos y tráileres',
    body: 'Videos cortos para presentar tu producto, juego o historia.',
  },
];

const WHATSAPP_URL = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
  'Hola, vi su página y quiero cotizar un proyecto.'
)}`;

export function ServicesSection() {
  return (
    <section id="servicios" aria-labelledby="services-title" tabIndex={-1} className="services">
      <div className="services-inner">
        <p className="services-eyebrow">Servicios</p>
        <h2 id="services-title">¿Qué desenterramos para tu negocio?</h2>
        <p className="services-intro">
          Sitios web, apps y automatización a la medida. También menús y libros interactivos, juegos, 3D, mascotas,
          videos y herramientas de salud. Cuéntanos qué necesitas y vemos por dónde empezar.
        </p>
        <ul className="services-list">
          {SERVICES.map((service, index) => (
            <li key={service.image} className="service-card">
              <Image
                src={`/images/servicios/${service.image}.webp`}
                alt=""
                width={640}
                height={640}
                sizes="(min-width: 1200px) 368px, (min-width: 768px) 31vw, 104px"
                className="service-art"
              />
              <div className="service-copy">
                <small>{String(index + 1).padStart(2, '0')}</small>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="services-actions">
          <a className="services-primary" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
            Escríbenos por WhatsApp <span aria-hidden="true">→</span>
          </a>
          <a className="services-secondary" href={`mailto:${siteConfig.contact.email}`}>
            {siteConfig.contact.email}
          </a>
        </div>
      </div>
    </section>
  );
}
