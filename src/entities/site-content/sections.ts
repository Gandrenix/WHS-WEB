// Secciones de la web que se editan desde el panel. Cada una declara qué guarda (esquema),
// qué muestra mientras nadie la haya tocado (el contenido original) y cómo se edita.
import { z } from 'zod';
import { siteConfig } from '@/shared/config/site';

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

/** Vacío, una ruta del propio sitio o una dirección segura. */
const optionalLink = z
  .string()
  .trim()
  .max(300)
  .refine((value) => value === '' || value.startsWith('/') || value.startsWith('https://'), 'Los enlaces empiezan por https:// o por /.');

const works = z
  .array(
    z.object({
      id: text(60),
      title: text(80),
      kind: text(60),
      status: text(30),
      line: text(200),
      image: imageSrc,
      href: optionalLink,
      link_label: z.string().trim().max(40),
      visible: z.boolean(),
    })
  )
  .max(24, 'Son demasiadas obras.');

export const InstinctSchema = z.object({
  title: text(60),
  brand: text(40),
  poem: text(3000),
  motto: text(120),
  motto_end: text(120),
});

export const StrataOneSchema = z.object({
  title: text(80),
  description: text(300),
  tagline: text(80),
  works_title: text(60),
  works_note: text(160),
  works,
});

export const StrataTwoSchema = z.object({
  title: text(80),
  description: text(300),
  tagline: text(80),
  games_title: text(60),
  games_note: text(160),
  games: works,
  apps_title: text(60),
  apps_note: text(160),
  apps: works,
  sound_label: text(40),
  sound_title: text(60),
  sound_text: text(200),
});

export const BedrockSchema = z.object({
  title: text(60),
  tag: text(60),
  story: text(500),
  hook: text(120),
  inscription: text(40),
  inscription_end: text(40),
  question: text(120),
  question_end: text(60),
  location: text(60),
  findings: z.array(z.object({ id: text(30), title: text(40), body: text(240) })).length(2),
});

export const StoriesSchema = z.object({
  title: text(60),
  intro: text(240),
  /** Botón hacia la biblioteca completa; vacío, no se muestra. */
  library_label: z.string().trim().max(40).default('Leer en la biblioteca'),
  library_href: optionalLink.default('https://libros.wienerhound.com'),
  books: z
    .array(
      z.object({
        id: text(60),
        title: text(80),
        kind: text(30),
        language: text(40),
        line: text(160),
        image: imageSrc,
        /** Enlace para leer este libro; vacío, no se muestra. */
        href: optionalLink.default(''),
        visible: z.boolean(),
      })
    )
    .max(40, 'Son demasiadas historias.'),
});

export const FooterSchema = z.object({
  motto: text(120),
  contact_title: text(40),
  rights: text(160),
});

export const StudioSchema = z.object({
  email: z.string().trim().max(120).pipe(z.email('El correo no es válido.')),
  /** Se guarda solo con números, con el código del país. */
  whatsapp: z
    .string()
    .transform((value) => value.replace(/[\s+()-]/g, ''))
    .pipe(z.string().regex(/^\d{8,15}$/, 'WhatsApp: escribe el número con el código del país, por ejemplo 57…')),
  share_title: text(70),
  description: text(200),
  /** JPG o PNG: WhatsApp y las redes no siempre muestran otros formatos. */
  share_image: z
    .string()
    .trim()
    .regex(
      /^(\/og-image\.jpg(\?v=\d+)?|https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/[\w./%-]+\.(jpe?g|png))$/,
      'La imagen para compartir debe ser JPG o PNG subida desde el panel.'
    ),
});

export type StudioContent = z.infer<typeof StudioSchema>;
export type SurfaceContent = z.infer<typeof SurfaceSchema>;
export type ServicesContent = z.infer<typeof ServicesSchema>;
export type InstinctContent = z.infer<typeof InstinctSchema>;
export type StrataOneContent = z.infer<typeof StrataOneSchema>;
export type StrataTwoContent = z.infer<typeof StrataTwoSchema>;
export type BedrockContent = z.infer<typeof BedrockSchema>;
export type StoriesContent = z.infer<typeof StoriesSchema>;
export type FooterContent = z.infer<typeof FooterSchema>;
export type Work = StrataOneContent['works'][number];

export interface SectionContent {
  superficie: SurfaceContent;
  servicios: ServicesContent;
  instinto: InstinctContent;
  strata1: StrataOneContent;
  strata2: StrataTwoContent;
  bedrock: BedrockContent;
  historias: StoriesContent;
  pie: FooterContent;
  estudio: StudioContent;
}

export type SectionId = keyof SectionContent;

const service = (id: string, title: string, body: string) => ({
  id,
  title,
  body,
  image: `/images/servicios/${id}.webp`,
  visible: true,
});

const work = (
  id: string, title: string, kind: string, status: string, line: string, href = '', link_label = ''
) => ({ id, title, kind, status, line, image: `/images/obras/${id}.webp`, href, link_label, visible: true });

/** `reading`: id del libro en la biblioteca; sin él, la tarjeta no lleva enlace de lectura. */
const story = (id: string, title: string, kind: string, language: string, line: string, reading = '') => ({
  id, title, kind, language, line, image: `/images/obras/${id}.webp`,
  href: reading ? `https://libros.wienerhound.com/#/libro/${reading}` : '', visible: true,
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
  instinto: {
    title: 'El Instinto',
    brand: 'WIENER HOUND',
    poem: 'Arriba,\nla superficie se embriaga de luz\npara olvidar que está cayendo.\nSe conforma con el eco.\nCon la mentira pulcra de lo visible.\n\nNosotros vamos al fondo.\n\nAllí donde la tierra se compacta\nhasta sofocar cualquier palabra.\nAllí donde las cosas pesan de verdad.\n\nNo nos interesa el llanto que pide un testigo.\nBuscamos el óxido silencioso.\nLa fatiga del metal que nadie inspecciona.\nEl punto exacto donde la piedra\naprende a romperse.\n\nPorque el silencio nunca ha sido paz:\nes la estructura resistiendo.\nEs la carne del cimiento\nsosteniendo un peso\nque ni siquiera sabe que existe.\n\nSin aplausos.\nSin nombres.\nSolo la roca, la fisura y la gravedad.',
    motto: 'No buscamos caminos abiertos.',
    motto_end: 'Seguimos el túnel.',
  },
  strata1: {
    title: 'HealthTech & Bioinformática',
    description: 'Desarrollo de herramientas clínicas y algorítmicas avanzadas para el procesamiento de datos biomédicos.',
    tagline: '// precisión. datos. evidencia.',
    works_title: 'Salud y datos',
    works_note: 'Lo publicado, lo que está en producción y lo que viene.',
    works: [
      work('recetario', 'Recetario cetogénico interactivo', 'Libro digital', 'Publicado', 'Un recetario que se hojea: 21 recetas desarmadas capa por capa.', 'https://recetario-cetogenico-uis.pages.dev', 'Abrir el recetario'),
      work('ketoevidencia', 'KetoEvidencia', 'Web educativa', 'Publicado', 'De la pregunta PICO a la evidencia en PubMed, con las citas comprobadas.', 'https://keto-evidencia.netlify.app', 'Abrir KetoEvidencia'),
      work('somacore', 'SomaCore', 'Sistema nutricional', 'En producción', 'Analiza, registra y ajusta la alimentación con datos colombianos.'),
      work('estacion', 'Estación de maduración', 'Visión y sensores', 'Próximo', 'Pesar, fotografiar y fechar cada fruta para medir cómo madura.'),
    ],
  },
  strata2: {
    title: 'Ingeniería Creativa',
    description: 'Videojuegos, mundos en 3D, aplicaciones y sonido hechos en el taller.',
    tagline: '// taller. iteración. expresión.',
    games_title: 'Juegos y mundos',
    games_note: 'Una visual novel publicada y los mundos que se están construyendo.',
    games: [
      work('forty-snows', 'Forty Snows', 'Visual novel · Windows y Android', 'Publicado', 'Cuarenta noches en una estación de la península de Kola, y alguien que no deja huellas en la nieve.', 'https://wiener-hound-studios.itch.io/forty-snows', 'Jugar en itch.io'),
      work('rainy-tale', 'A Rainy Tale', 'Juego 2D · Obra de fan', 'En producción', 'Dos protagonistas, dos formas de jugar y la lluvia como lenguaje.'),
      work('winter-tale', 'A Winter Tale', 'Arte 3D · Obra de fan', 'En producción', 'Camelot en invierno: arquitectura y personajes modelados para un juego de fans.'),
      work('casa-de-renald', 'La casa de Renald', 'Entorno 3D · Pale Veil', 'Escena lista', 'La mañana antes de que todo cambie.'),
    ],
    apps_title: 'Apps y clientes',
    apps_note: 'Herramientas propias y trabajo para otros.',
    apps: [
      work('cuatro-paredes', 'Cuatro Paredes', 'Sitio web y club de puntos', 'Publicado', 'Una hamburguesería con su propio mundo, del menú al pedido. Su club está en pruebas.', 'https://cuatroparedes.wienerhound.com', 'Visitar el sitio'),
      work('cydeck', 'CyDeck', 'App Android', 'Publicado', 'Un reproductor de bolsillo con ecualizador y estética cristal.', '/categorias/cydeck', 'Ver ficha'),
      work('bot-morgan', 'Bot Morgan', 'Asistente de WhatsApp', 'Demostración', 'Una recepcionista con carácter que responde desde su base de conocimiento.'),
      work('tutor', 'Askworm · Tutor de repaso', 'App para Windows', 'En pruebas', 'Primero respondes tú; después te explica a partir de tus apuntes.'),
    ],
    sound_label: 'DISEÑO SONORO',
    sound_title: 'Banda sonora del estudio',
    sound_text: 'Lo que suena mientras el taller trabaja.',
  },
  bedrock: {
    title: 'Pale Veil',
    tag: 'NARRATIVA • HORROR INDUSTRIAL',
    story: 'Arriba, cien mil personas cuentan con un desayuno tranquilo. Abajo, a seiscientos metros, algo sin ojos escucha el metal.',
    hook: '// la única salida es hacia arriba.',
    inscription: 'Confía en',
    inscription_end: 'la aguja',
    question: 'Cuando las pantallas mientan, confía en',
    question_end: 'la aguja',
    location: 'C.R.U.Z. • Sector 04',
    findings: [
      { id: 'aguja', title: 'La aguja', body: 'Un medidor viejo de latón, sin marca. Si la aguja salta, la línea lleva carga, diga lo que diga la pantalla.' },
      { id: 'herencia', title: 'La herencia', body: 'Su padre se lo lanza antes del primer turno: «Confía en la aguja».' },
    ],
  },
  historias: {
    title: 'Las historias',
    intro: 'Algunas empiezan con lluvia. Todas preguntan lo mismo: qué queda de alguien cuando decide quedarse.',
    library_label: 'Leer en la biblioteca',
    library_href: 'https://libros.wienerhound.com',
    books: [
      story('historia-fate-after-night', 'Fate After Night', 'Obra de fan', 'En inglés', 'Todavía queda cielo. Todavía queremos vivir.', 'fate-after-night'),
      // Avalon y A Winter Tale son +18: sin enlace propio hasta que el estudio decida cómo mostrarlos.
      story('historia-avalon', 'Avalon', 'Obra de fan', 'En inglés', 'Antes de ser rey fue un llanto.'),
      story('historia-winter-tale', 'A Winter Tale', 'Obra de fan', 'En inglés', 'Lo difícil es acercar las manos.'),
      story('historia-rainy-tale', 'A Rainy Tale', 'Obra de fan', 'En inglés', 'Y alguien que no pensaba irse.', 'a-rainy-tale'),
      story('historia-born-a-star', 'Born a Star', 'Obra de fan', 'En inglés', 'Hay estrellas que no caen. Nacen.', 'born-a-star'),
      story('historia-sorokoviny', 'Сороковины · Forty Snows', 'Original', 'En español', 'Alguien que escuche hasta el final.', 'forty-snows'),
      story('historia-pale-veil', 'Pale Veil', 'Original', 'En español y en inglés', 'Cuando las pantallas mientan, confía en la aguja.', 'pale-veil'),
      story('historia-umbral', 'Umbral', 'Original', 'En inglés', 'Un cuaderno suplica: no olvides.', 'umbral'),
      story('historia-portal', 'Portal', 'Obra de fan', 'En inglés', 'Para eso no hay protocolo.', 'portal'),
    ],
  },
  pie: {
    motto: 'Siempre volvemos a la luz.',
    contact_title: 'CONTACTO',
    rights: '© 2026 Wiener Hound Studios · Est. 2024. Todos los derechos excavados.',
  },
  estudio: {
    // Contacto público para clientes (el mismo del perfil de WhatsApp Business y de las tarjetas).
    email: siteConfig.contact.email,
    whatsapp: siteConfig.contact.whatsapp,
    share_title: 'Wiener Hound Studios — Sistema ESTRATO',
    description:
      'Todo lo que hacemos empieza excavando. Sitios web, apps y automatización a la medida; también libros interactivos, juegos, 3D y mascotas para tu marca.',
    share_image: '/og-image.jpg?v=2',
  },
};

export const SECTION_SCHEMAS: { [S in SectionId]: z.ZodType<SectionContent[S]> } = {
  superficie: SurfaceSchema,
  servicios: ServicesSchema,
  instinto: InstinctSchema,
  strata1: StrataOneSchema,
  strata2: StrataTwoSchema,
  bedrock: BedrockSchema,
  historias: StoriesSchema,
  pie: FooterSchema,
  estudio: StudioSchema,
};

export interface SimpleField {
  name: string;
  label: string;
  kind: 'line' | 'paragraph';
  hint?: string;
  /** Alto del cuadro de texto, en líneas. */
  rows?: number;
}

export interface ListField {
  name: string;
  label: string;
  kind: 'cards';
  /** Campos de texto de cada tarjeta; la imagen, el orden y la visibilidad van siempre. */
  itemFields: SimpleField[];
  newItem?: Record<string, string | boolean>;
  /** Las tarjetas tienen imagen propia. */
  images: boolean;
  /** Cantidad fija: solo se editan sus textos. */
  fixed?: boolean;
}

/** Una imagen suelta de la sección (las de las tarjetas van dentro de cada tarjeta). */
export interface ImageField {
  name: string;
  label: string;
  kind: 'image';
  hint?: string;
  /** Formatos que se pueden subir. */
  accept: string;
}

export interface SectionDefinition {
  title: string;
  description: string;
  fields: (SimpleField | ListField | ImageField)[];
}

const line = (name: string, label: string, hint?: string): SimpleField => ({ name, label, kind: 'line', hint });
const paragraph = (name: string, label: string, hint?: string, rows?: number): SimpleField => ({ name, label, kind: 'paragraph', hint, rows });

const worksField = (name: string, label: string): ListField => ({
  name,
  label,
  kind: 'cards',
  images: true,
  itemFields: [
    line('title', 'Nombre'),
    line('kind', 'Tipo', 'Por ejemplo: Libro digital, App Android.'),
    line('status', 'Estado', 'Publicado, En producción, En pruebas, Próximo…'),
    paragraph('line', 'Frase'),
    line('href', 'Enlace (opcional)', 'Empieza por https:// o por /'),
    line('link_label', 'Texto del enlace'),
  ],
  newItem: { title: 'Obra nueva', kind: 'Tipo de obra', status: 'Próximo', line: 'Una frase sobre la obra.', image: '/images/WIP.png', href: '', link_label: '', visible: false },
});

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
        images: true,
      },
      { name: 'button', label: 'Texto del botón', kind: 'line' },
      { name: 'whatsapp_message', label: 'Mensaje que llega por WhatsApp', kind: 'paragraph' },
    ],
  },
  instinto: {
    title: 'El Instinto',
    description: 'El manifiesto del estudio.',
    fields: [
      line('title', 'Título'),
      line('brand', 'Rótulo de la esquina'),
      paragraph('poem', 'Poema', 'Cada salto de línea se respeta; una línea vacía separa estrofas.', 18),
      line('motto', 'Cierre, primera línea'),
      line('motto_end', 'Cierre, segunda línea'),
    ],
  },
  strata1: {
    title: 'Strata I',
    description: 'Salud y datos. Las fichas de espécimen se editan aparte.',
    fields: [
      line('title', 'Título'),
      paragraph('description', 'Descripción'),
      line('tagline', 'Lema pequeño'),
      line('works_title', 'Título de la vitrina'),
      line('works_note', 'Nota de la vitrina'),
      worksField('works', 'Obras de salud y datos'),
    ],
  },
  strata2: {
    title: 'Strata II',
    description: 'Juegos, mundos, apps y sonido.',
    fields: [
      line('title', 'Título'),
      paragraph('description', 'Descripción'),
      line('tagline', 'Lema pequeño'),
      line('games_title', 'Título de juegos'),
      line('games_note', 'Nota de juegos'),
      worksField('games', 'Juegos y mundos'),
      line('apps_title', 'Título de apps'),
      line('apps_note', 'Nota de apps'),
      worksField('apps', 'Apps y clientes'),
      line('sound_label', 'Rótulo de la tarjeta de sonido'),
      line('sound_title', 'Título de la tarjeta de sonido'),
      paragraph('sound_text', 'Texto de la tarjeta de sonido'),
    ],
  },
  bedrock: {
    title: 'Bedrock',
    description: 'Pale Veil: el relato y los dos hallazgos.',
    fields: [
      line('title', 'Título'),
      line('tag', 'Etiqueta'),
      paragraph('story', 'Relato'),
      line('hook', 'Frase destacada'),
      line('inscription', 'Inscripción, primera parte'),
      line('inscription_end', 'Inscripción, parte resaltada'),
      line('question', 'Frase sobre la escena'),
      line('question_end', 'Frase sobre la escena, parte resaltada'),
      line('location', 'Rótulo del lugar'),
      {
        name: 'findings',
        label: 'Hallazgos',
        kind: 'cards',
        images: false,
        fixed: true,
        itemFields: [line('title', 'Nombre'), paragraph('body', 'Lo que cuenta')],
      },
    ],
  },
  historias: {
    title: 'Las historias',
    description: 'El estante de narrativas, con su portada y una frase.',
    fields: [
      line('title', 'Título'),
      paragraph('intro', 'Introducción'),
      line('library_label', 'Texto del botón de la biblioteca', 'Si lo dejas sin enlace, el botón no aparece.'),
      line('library_href', 'Enlace de la biblioteca', 'Empieza por https://'),
      {
        name: 'books',
        label: 'Libros',
        kind: 'cards',
        images: true,
        itemFields: [
          line('title', 'Título'),
          line('kind', 'Origen', 'Original u Obra de fan.'),
          line('language', 'Idioma'),
          paragraph('line', 'Frase'),
          line('href', 'Enlace para leerlo (opcional)', 'Empieza por https:// o por /'),
        ],
        newItem: { title: 'Historia nueva', kind: 'Original', language: 'En español', line: 'Una frase de la historia.', image: '/images/WIP.png', href: '', visible: false },
      },
    ],
  },
  pie: {
    title: 'Pie de página',
    description: 'El cierre de la portada. Los enlaces sociales se editan aparte.',
    fields: [line('motto', 'Lema'), line('contact_title', 'Título del contacto'), line('rights', 'Línea de derechos')],
  },
  estudio: {
    title: 'Datos del estudio',
    description: 'Cómo te contactan y qué se ve en Google y al compartir el enlace.',
    fields: [
      line('email', 'Correo público', `Los avisos del formulario siguen llegando a ${siteConfig.contact.email}.`),
      line('whatsapp', 'WhatsApp', 'Con el código del país: 57 y luego tu número.'),
      line('share_title', 'Título en Google y al compartir'),
      paragraph('description', 'Descripción en Google y al compartir'),
      {
        name: 'share_image',
        label: 'Imagen al compartir el enlace',
        kind: 'image',
        accept: 'image/jpeg,image/png',
        hint: 'JPG o PNG de 1200 × 630, ojalá de menos de 300 KB.',
      },
    ],
  },
};

export const isSectionId = (value: string): value is SectionId => Object.hasOwn(SECTION_DEFINITIONS, value);

/** Contenido guardado si sigue siendo válido; si no, el original. */
export function parseSection<S extends SectionId>(section: S, data: unknown): SectionContent[S] {
  const parsed = SECTION_SCHEMAS[section].safeParse(data);
  return parsed.success ? parsed.data : SECTION_DEFAULTS[section];
}
