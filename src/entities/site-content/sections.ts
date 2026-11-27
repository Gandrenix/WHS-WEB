// Secciones de la web que se editan desde el panel. Cada una declara qué guarda (esquema),
// qué muestra mientras nadie la haya tocado (el contenido original) y cómo se edita.
import { z } from 'zod';

const text = (max: number) => z.string().trim().min(1, 'Hay un campo de texto vacío.').max(max, 'Un texto es demasiado largo.');

/** Imágenes propias del sitio o subidas al almacenamiento del proyecto. */
const imageSrc = z
  .string()
  .trim()
  .regex(/^(\/images\/[\w./-]+|https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/[\w./%-]+)$/, 'Sube la imagen desde el panel.');

export const SurfaceSchema = z.object({
  motto: text(160),
  highlight: z.string().trim().max(40),
  disciplines: text(200),
});

export const ServicesSchema = z.object({
  eyebrow: text(40),
  title: text(120),
  intro: text(400),
  button: text(60),
  whatsapp_message: text(300),
  items: z
    .array(
      z.object({
        id: text(40),
        title: text(80),
        body: text(240),
        image: imageSrc,
        visible: z.boolean(),
      })
    )
    .max(24, 'Son demasiadas tarjetas.'),
});

export type SurfaceContent = z.infer<typeof SurfaceSchema>;
export type ServicesContent = z.infer<typeof ServicesSchema>;

export interface SectionContent {
  superficie: SurfaceContent;
  servicios: ServicesContent;
}

export type SectionId = keyof SectionContent;

const service = (id: string, title: string, body: string) => ({
  id,
  title,
  body,
  image: `/images/servicios/${id}.webp`,
  visible: true,
});

export const SECTION_DEFAULTS: SectionContent = {
  superficie: {
    motto: 'Todo lo que hacemos empieza excavando.',
    highlight: 'excavando',
    disciplines: 'Sitios web y apps a la medida · Automatización · Juegos e historias',
  },
  servicios: {
    eyebrow: 'Servicios',
    title: '¿Qué desenterramos para tu negocio?',
    intro:
      'Sitios web, apps y automatización a la medida. También menús y libros interactivos, juegos, 3D, mascotas, videos y herramientas de salud. Cuéntanos qué necesitas y vemos por dónde empezar.',
    button: 'Escríbenos por WhatsApp',
    whatsapp_message: 'Hola, vi su página y quiero cotizar un proyecto.',
    items: [
      service('sitios-web', 'Sitio web para tu negocio', 'Páginas para tu negocio: carta o catálogo, pedidos, sedes y eventos. Pensadas primero para el celular.'),
      service('apps', 'App a la medida', 'Programas para Windows y aplicaciones para Android, hechos para una tarea concreta y sin relleno.'),
      service('automatizacion', 'Automatización', 'Conectamos las herramientas que ya usas para que lo repetitivo se haga solo: avisos, registros o reportes.'),
      service('libros-menus', 'Menús y libros interactivos', 'Tu carta, catálogo o libro para hojear en el celular, con versión para imprimir.'),
      service('juegos', 'Juegos y novelas visuales', 'Juegos 2D y novelas visuales con historia propia, para computador y Android.'),
      service('modelado-3d', 'Modelado 3D', 'Personajes, objetos y escenarios en Blender para tu juego, video o marca.'),
      service('mascotas', 'Mascotas e identidad', 'Una mascota propia para tu marca, con variantes para redes e impresos.'),
      service('salud', 'Software para salud y nutrición', 'Herramientas para registrar, calcular y consultar evidencia.'),
      service('videos', 'Videos y tráileres', 'Videos cortos para presentar tu producto, juego o historia.'),
    ],
  },
};

export const SECTION_SCHEMAS: { [S in SectionId]: z.ZodType<SectionContent[S]> } = {
  superficie: SurfaceSchema,
  servicios: ServicesSchema,
};

export interface SimpleField {
  name: string;
  label: string;
  kind: 'line' | 'paragraph';
  hint?: string;
}

export interface ListField {
  name: string;
  label: string;
  kind: 'cards';
  /** Campos de texto de cada tarjeta; la imagen, el orden y la visibilidad van siempre. */
  itemFields: SimpleField[];
  newItem: Record<string, string | boolean>;
}

export interface SectionDefinition {
  title: string;
  description: string;
  fields: (SimpleField | ListField)[];
}

export const SECTION_DEFINITIONS: Record<SectionId, SectionDefinition> = {
  superficie: {
    title: 'Superficie',
    description: 'Lo primero que se ve: el lema y la línea de lo que haces.',
    fields: [
      { name: 'motto', label: 'Lema', kind: 'paragraph' },
      { name: 'highlight', label: 'Palabra resaltada', kind: 'line', hint: 'Debe aparecer tal cual dentro del lema.' },
      { name: 'disciplines', label: 'Línea de servicios', kind: 'paragraph', hint: 'Separa cada parte con el punto medio ·' },
    ],
  },
  servicios: {
    title: 'Servicios',
    description: 'El título, las tarjetas y el mensaje que llega por WhatsApp.',
    fields: [
      { name: 'eyebrow', label: 'Rótulo pequeño', kind: 'line' },
      { name: 'title', label: 'Título', kind: 'line' },
      { name: 'intro', label: 'Introducción', kind: 'paragraph' },
      {
        name: 'items',
        label: 'Tarjetas',
        kind: 'cards',
        itemFields: [
          { name: 'title', label: 'Nombre del servicio', kind: 'line' },
          { name: 'body', label: 'Descripción', kind: 'paragraph' },
        ],
        newItem: { title: 'Servicio nuevo', body: 'Describe el servicio.', image: '/images/WIP.png', visible: false },
      },
      { name: 'button', label: 'Texto del botón', kind: 'line' },
      { name: 'whatsapp_message', label: 'Mensaje que llega por WhatsApp', kind: 'paragraph' },
    ],
  },
};

export const isSectionId = (value: string): value is SectionId => Object.hasOwn(SECTION_DEFINITIONS, value);

/** Contenido guardado si sigue siendo válido; si no, el original. */
export function parseSection<S extends SectionId>(section: S, data: unknown): SectionContent[S] {
  const parsed = SECTION_SCHEMAS[section].safeParse(data);
  return parsed.success ? parsed.data : SECTION_DEFAULTS[section];
}
