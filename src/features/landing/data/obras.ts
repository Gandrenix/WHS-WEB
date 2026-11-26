/** Obras reales del estudio que la portada muestra con su estado actual. */
export interface Work {
  title: string;
  kind: string;
  status: string;
  line: string;
  image: string;
  /** Solo enlaces públicos: una ruta propia o un sitio ya publicado. */
  link?: { href: string; label: string };
}

export interface Story {
  title: string;
  kind: 'Original' | 'Obra de fan';
  language: string;
  line: string;
  image: string;
}

const cover = (name: string) => `/images/obras/${name}.webp`;

export const HEALTH_WORKS: Work[] = [
  {
    title: 'Recetario cetogénico interactivo',
    kind: 'Libro digital',
    status: 'Publicado',
    line: 'Un recetario que se hojea: 21 recetas desarmadas capa por capa.',
    image: cover('recetario'),
    link: { href: 'https://recetario-cetogenico-uis.pages.dev', label: 'Abrir el recetario' },
  },
  {
    title: 'KetoEvidencia',
    kind: 'Web educativa',
    status: 'Publicado',
    line: 'De la pregunta PICO a la evidencia en PubMed, con las citas comprobadas.',
    image: cover('ketoevidencia'),
    link: { href: 'https://keto-evidencia.netlify.app', label: 'Abrir KetoEvidencia' },
  },
  {
    title: 'SomaCore',
    kind: 'Sistema nutricional',
    status: 'En producción',
    line: 'Analiza, registra y ajusta la alimentación con datos colombianos.',
    image: cover('somacore'),
  },
  {
    title: 'Estación de maduración',
    kind: 'Visión y sensores',
    status: 'Próximo',
    line: 'Pesar, fotografiar y fechar cada fruta para medir cómo madura.',
    image: cover('estacion'),
  },
];

export const GAME_WORKS: Work[] = [
  {
    title: 'Forty Snows',
    kind: 'Visual novel · Windows y Android',
    status: 'Publicado',
    line: 'Cuarenta noches en una estación de la península de Kola, y alguien que no deja huellas en la nieve.',
    image: cover('forty-snows'),
    link: { href: 'https://wiener-hound-studios.itch.io/forty-snows', label: 'Jugar en itch.io' },
  },
  {
    title: 'A Rainy Tale',
    kind: 'Juego 2D · Obra de fan',
    status: 'En producción',
    line: 'Dos protagonistas, dos formas de jugar y la lluvia como lenguaje.',
    image: cover('rainy-tale'),
  },
  {
    title: 'A Winter Tale',
    kind: 'Arte 3D · Obra de fan',
    status: 'En producción',
    line: 'Camelot en invierno: arquitectura y personajes modelados para un juego de fans.',
    image: cover('winter-tale'),
  },
  {
    title: 'La casa de Renald',
    kind: 'Entorno 3D · Pale Veil',
    status: 'Escena lista',
    line: 'La mañana antes de que todo cambie.',
    image: cover('casa-de-renald'),
  },
];

export const APP_WORKS: Work[] = [
  {
    title: 'Cuatro Paredes',
    kind: 'Sitio web y club de puntos',
    status: 'Publicado',
    line: 'Una hamburguesería con su propio mundo, del menú al pedido. Su club está en pruebas.',
    image: cover('cuatro-paredes'),
    link: { href: 'https://cuatroparedes.wienerhound.com', label: 'Visitar el sitio' },
  },
  {
    title: 'CyDeck',
    kind: 'App Android',
    status: 'Publicado',
    line: 'Un reproductor de bolsillo con ecualizador y estética cristal.',
    image: cover('cydeck'),
    link: { href: '/categorias/cydeck', label: 'Ver ficha' },
  },
  {
    title: 'Bot Morgan',
    kind: 'Asistente de WhatsApp',
    status: 'Demostración',
    line: 'Una recepcionista con carácter que responde desde su base de conocimiento.',
    image: cover('bot-morgan'),
  },
  {
    title: 'Askworm · Tutor de repaso',
    kind: 'App para Windows',
    status: 'En pruebas',
    line: 'Primero respondes tú; después te explica a partir de tus apuntes.',
    image: cover('tutor'),
  },
];

export const STORIES: Story[] = [
  { title: 'Fate After Night', kind: 'Obra de fan', language: 'En inglés', line: 'Todavía queda cielo. Todavía queremos vivir.', image: cover('historia-fate-after-night') },
  { title: 'Avalon', kind: 'Obra de fan', language: 'En inglés', line: 'Antes de ser rey fue un llanto.', image: cover('historia-avalon') },
  { title: 'A Winter Tale', kind: 'Obra de fan', language: 'En inglés', line: 'Lo difícil es acercar las manos.', image: cover('historia-winter-tale') },
  { title: 'A Rainy Tale', kind: 'Obra de fan', language: 'En inglés', line: 'Y alguien que no pensaba irse.', image: cover('historia-rainy-tale') },
  { title: 'Born a Star', kind: 'Obra de fan', language: 'En inglés', line: 'Hay estrellas que no caen. Nacen.', image: cover('historia-born-a-star') },
  { title: 'Сороковины · Forty Snows', kind: 'Original', language: 'En español', line: 'Alguien que escuche hasta el final.', image: cover('historia-sorokoviny') },
  { title: 'Pale Veil', kind: 'Original', language: 'En español y en inglés', line: 'Cuando las pantallas mientan, confía en la aguja.', image: cover('historia-pale-veil') },
  { title: 'Umbral', kind: 'Original', language: 'En inglés', line: 'Un cuaderno suplica: no olvides.', image: cover('historia-umbral') },
  { title: 'Portal', kind: 'Obra de fan', language: 'En inglés', line: 'Para eso no hay protocolo.', image: cover('historia-portal') },
];
