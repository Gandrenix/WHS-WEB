/**
 * Estructura de un manuscrito en Markdown, como rangos de líneas sobre el texto original.
 *
 * Regla de oro: ninguna operación reconstruye la obra a partir de una interpretación.
 * Se recortan, insertan o reordenan líneas del propio manuscrito, y guardar sin cambios
 * devuelve exactamente la misma cadena.
 *
 * - Capítulo: encabezado del nivel de capítulo (`nivel_capitulo` en el frontmatter o, si no
 *   está, el nivel más alto que se repite).
 * - Parte o temporada: la línea `%% parte: Nombre %%` (un comentario de Obsidian) antes de un
 *   capítulo; vale para los siguientes hasta la próxima. `%% parte: %%` la cierra.
 */

export interface ParsedFrontmatter {
  title?: string;
  author?: string;
  chapter_number?: number;
  bgm?: string;
  tema?: string;
  nivel_capitulo?: number;
  reading_time_minutes?: number;
  tags?: string[];
  [key: string]: unknown;
}

export interface StoryChapter {
  index: number;
  title: string;
  part?: string;
  /** false: texto sin encabezado propio (obra de un solo bloque o prefacio). */
  hasHeading: boolean;
  /** Líneas [start, end) del manuscrito: encabezado y cuerpo. */
  start: number;
  end: number;
}

export interface StoryOutline {
  lines: string[];
  /** Nivel de los encabezados que abren capítulo (1 a 6). */
  level: number;
  chapters: StoryChapter[];
  emptyParts: string[];
}

export interface ChapterOrder {
  index: number;
  part?: string;
}

interface Heading { line: number; level: number; text: string }
interface Marker { line: number; part: string }

const HEADING = /^(#{1,6})[ \t]+(.*?)[ \t]*\r?$/;
const MARKER = /^%%[ \t]*parte:[ \t]*(.*?)[ \t]*%%[ \t]*\r?$/i;
const FENCE = /^[ \t]{0,3}(`{3,}|~{3,})/;

const isBlank = (line: string) => line.trim() === '';

export function parseYamlFrontmatter(markdown: string): { frontmatter: ParsedFrontmatter; content: string } {
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
  const match = markdown.match(frontmatterRegex);
  if (!match) return { frontmatter: {}, content: markdown };

  const frontmatter: ParsedFrontmatter = {};
  const unquote = (raw: string): string => {
    const trimmed = raw.trim();
    const quoted = trimmed.length >= 2 &&
      ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")));
    return quoted ? trimmed.slice(1, -1) : trimmed;
  };

  // Recorrido por índice porque una clave puede ir seguida de una lista YAML.
  const lines = match[1].split('\n');
  const isListItem = (line: string) => /^\s*-\s+/.test(line);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || isListItem(line)) continue;
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const inlineRaw = line.slice(colonIndex + 1).trim();

    if (inlineRaw === '') {
      const items: string[] = [];
      let j = i + 1;
      while (j < lines.length && (isListItem(lines[j]) || !lines[j].trim())) {
        if (isListItem(lines[j])) items.push(unquote(lines[j].replace(/^\s*-\s+/, '')));
        j++;
      }
      if (items.length > 0) {
        frontmatter[key] = items;
        i = j - 1;
      } else {
        frontmatter[key] = '';
      }
      continue;
    }

    const cleaned = unquote(inlineRaw);
    // Solo número cuando de verdad lo es: Number('') es 0 y corrompía claves vacías.
    frontmatter[key] = cleaned !== '' && !isNaN(Number(cleaned)) ? Number(cleaned) : cleaned;
  }

  return { frontmatter, content: markdown.slice(match[0].length) };
}

/** Número de líneas que ocupa el frontmatter (0 si no hay). */
function frontmatterLength(lines: string[]): number {
  if (lines[0]?.trim() !== '---') return 0;
  const close = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  return close === -1 ? 0 : close + 1;
}

/** Encabezados y marcas de parte fuera de los bloques de código. */
function scan(lines: string[], from: number): { headings: Heading[]; markers: Marker[] } {
  const headings: Heading[] = [];
  const markers: Marker[] = [];
  let fence = '';
  for (let i = from; i < lines.length; i++) {
    const opening = lines[i].match(FENCE)?.[1];
    if (fence) {
      if (opening && opening[0] === fence[0] && opening.length >= fence.length) fence = '';
      continue;
    }
    if (opening) { fence = opening; continue; }
    const heading = lines[i].match(HEADING);
    if (heading && heading[2]) headings.push({ line: i, level: heading[1].length, text: heading[2] });
    const marker = lines[i].match(MARKER);
    if (marker) markers.push({ line: i, part: marker[1] });
  }
  return { headings, markers };
}

function chapterLevel(frontmatter: ParsedFrontmatter, headings: Heading[]): number {
  const declared = Number(frontmatter.nivel_capitulo);
  if (declared >= 1 && declared <= 6) return declared;
  for (let level = 1; level <= 6; level++) {
    if (headings.filter((h) => h.level === level).length >= 2) return level;
  }
  return headings.length ? Math.min(...headings.map((h) => h.level)) : 1;
}

export function outlineStory(markdown: string): StoryOutline {
  const lines = markdown.split('\n');
  const body = frontmatterLength(lines);
  const { frontmatter } = parseYamlFrontmatter(markdown);
  const { headings, markers } = scan(lines, body);
  const level = chapterLevel(frontmatter, headings);
  const markerLines = new Set(markers.map((m) => m.line));
  const hasText = (from: number, to: number) =>
    lines.slice(from, to).some((line, i) => !isBlank(line) && !markerLines.has(from + i) && !HEADING.test(line));

  let openers = headings.filter((h) => h.level <= level);
  // Un único encabezado superior sin texto propio es el título de la obra, no un capítulo.
  if (openers.length > 1 && openers[0].level < level && !hasText(openers[0].line + 1, openers[1].line)) {
    openers = openers.slice(1);
  }

  // Una marca de parte cuenta si lo siguiente (saltando vacíos y marcas) es un capítulo o el final.
  const openerLines = new Set(openers.map((h) => h.line));
  const effective = markers.filter((marker) => {
    let i = marker.line + 1;
    while (i < lines.length && (isBlank(lines[i]) || markerLines.has(i))) i++;
    return i >= lines.length || openerLines.has(i);
  });

  const chapters: StoryChapter[] = [];
  const used = new Set<string>();
  const endBefore = (start: number, next: number) =>
    effective.find((m) => m.line > start && m.line < next)?.line ?? next;

  const firstStart = Math.min(openers[0]?.line ?? lines.length, effective[0]?.line ?? lines.length);
  if (hasText(body, firstStart)) {
    const title = openers.length ? 'Inicio' : String(frontmatter.title || headings[0]?.text || 'Inicio');
    chapters.push({ index: 0, title, hasHeading: false, start: body, end: firstStart });
  }

  openers.forEach((heading, i) => {
    const marker = [...effective].reverse().find((m) => m.line < heading.line);
    const part = marker?.part || undefined;
    if (part) used.add(part);
    chapters.push({
      index: chapters.length,
      title: heading.text,
      part,
      hasHeading: true,
      start: heading.line,
      end: endBefore(heading.line, openers[i + 1]?.line ?? lines.length),
    });
  });

  const emptyParts = [...new Set(effective.map((m) => m.part).filter((p) => p && !used.has(p)))];
  return { lines, level, chapters, emptyParts };
}

const eolOf = (markdown: string) => (markdown.includes('\r\n') ? '\r\n' : '\n');
const toLf = (text: string) => text.replace(/\r\n?/g, '\n');

/** Quita líneas vacías de los extremos sin tocar la sangría de la primera línea. */
function trimBlankLines(lines: string[]): string[] {
  let from = 0;
  let to = lines.length;
  while (from < to && isBlank(lines[from])) from++;
  while (to > from && isBlank(lines[to - 1])) to--;
  return lines.slice(from, to);
}

/** Texto de un capítulo sin su encabezado, listo para el editor. */
export function chapterBody(outline: StoryOutline, index: number): string {
  const chapter = outline.chapters[index];
  if (!chapter) return '';
  const lines = outline.lines.slice(chapter.start + (chapter.hasHeading ? 1 : 0), chapter.end);
  return trimBlankLines(lines).join('\n').replace(/\r/g, '');
}

/** Primer encabezado del texto que abriría otro capítulo, si lo hay. */
export function headingThatSplits(body: string, level: number): string | null {
  const { headings } = scan(toLf(body).split('\n'), 0);
  return headings.find((h) => h.level <= level)?.text ?? null;
}

/**
 * Fija claves del frontmatter cambiando solo sus líneas; el resto del manuscrito no se toca.
 */
export function setFrontmatterValues(markdown: string, values: Record<string, string | number | string[]>): string {
  const eol = eolOf(markdown);
  const lines = toLf(markdown).split('\n');
  const length = frontmatterLength(lines);
  const render = (key: string, value: string | number | string[]) =>
    Array.isArray(value)
      ? [`${key}:`, ...value.map((item) => `  - "${item}"`)]
      : [typeof value === 'number' ? `${key}: ${value}` : `${key}: "${value}"`];

  const inner = length ? lines.slice(1, length - 1) : [];
  let changed = false;
  for (const [key, value] of Object.entries(values)) {
    const at = inner.findIndex((line) => line.startsWith(`${key}:`));
    const next = render(key, value);
    if (at === -1) { inner.push(...next); changed = true; continue; }
    let end = at + 1;
    while (end < inner.length && /^\s*-\s+/.test(inner[end])) end++;
    if (inner.slice(at, end).join('\n') !== next.join('\n')) {
      inner.splice(at, end - at, ...next);
      changed = true;
    }
  }
  if (!changed) return markdown;
  const rest = length ? lines.slice(length) : ['', ...lines];
  return ['---', ...inner, '---', ...rest].join(eol);
}

/** Declara el nivel de capítulo solo si la detección automática dejaría de acertar. */
function keepLevel(markdown: string, level: number): string {
  return outlineStory(markdown).level === level ? markdown : setFrontmatterValues(markdown, { nivel_capitulo: level });
}

/** Rearma el manuscrito moviendo capítulos enteros; el texto de cada uno no cambia. */
function assemble(outline: StoryOutline, order: ChapterOrder[], emptyParts: string[]): string {
  const { lines, chapters } = outline;
  const eol = lines.some((line) => line.endsWith('\r')) ? '\r\n' : '\n';
  const clean = (slice: string[]) => trimBlankLines(slice).map((l) => l.replace(/\r$/, ''));
  // El preámbulo termina antes de las marcas que anteceden al primer capítulo.
  let preambleEnd = chapters[0]?.start ?? lines.length;
  while (preambleEnd > 0 && (isBlank(lines[preambleEnd - 1]) || MARKER.test(lines[preambleEnd - 1]))) preambleEnd--;

  const blocks: string[][] = [clean(lines.slice(0, preambleEnd))];
  let current = '';
  // El texto sin encabezado solo puede ir al principio: detrás se fundiría con el capítulo anterior.
  const sorted = [...order].sort((a, b) => Number(chapters[a.index].hasHeading) - Number(chapters[b.index].hasHeading));
  for (const item of sorted) {
    const chapter = chapters[item.index];
    const part = chapter.hasHeading ? item.part?.trim() ?? '' : '';
    if (part !== current) { blocks.push([`%% parte: ${part} %%`]); current = part; }
    blocks.push(clean(lines.slice(chapter.start, chapter.end)));
  }
  for (const part of emptyParts) blocks.push([`%% parte: ${part} %%`]);

  return blocks.filter((block) => block.length).map((block) => block.join(eol)).join(eol + eol);
}

export function reorderStory(markdown: string, order: ChapterOrder[], emptyParts: string[]): string {
  const outline = outlineStory(markdown);
  const indexes = new Set(order.map((item) => item.index));
  if (order.length !== outline.chapters.length || indexes.size !== order.length ||
      order.some((item) => !outline.chapters[item.index])) {
    throw new Error('El nuevo orden no contiene exactamente los capítulos de la obra.');
  }
  const parts = [...new Set(emptyParts.map((p) => p.trim()).filter(Boolean))]
    .filter((part) => !order.some((item) => item.part?.trim() === part));
  const same = order.every((item, i) => item.index === i && (item.part?.trim() || undefined) === outline.chapters[i].part) &&
    parts.join('\n') === outline.emptyParts.join('\n');
  return same ? markdown : keepLevel(assemble(outline, order, parts), outline.level);
}

const currentOrder = (outline: StoryOutline): ChapterOrder[] =>
  outline.chapters.map((c) => ({ index: c.index, part: c.part }));

export function updateChapter(
  markdown: string,
  index: number,
  next: { title: string; body: string; part?: string },
): string {
  const outline = outlineStory(markdown);
  const chapter = outline.chapters[index];
  if (!chapter) throw new Error('El capítulo no existe.');
  const title = next.title.replace(/[\r\n]+/g, ' ').trim() || chapter.title;
  const body = trimBlankLines(toLf(next.body).split('\n')).join('\n');
  const part = next.part?.trim() || undefined;

  let result = markdown;
  if (title !== chapter.title || body !== chapterBody(outline, index)) {
    const cr = outline.lines.some((line) => line.endsWith('\r')) ? '\r' : '';
    const addHeading = chapter.hasHeading || title !== chapter.title;
    const block = [...(addHeading ? [`${'#'.repeat(outline.level)} ${title}`, ''] : []), ...body.split('\n')]
      .map((line) => line + cr);
    // Se conservan las líneas vacías que separaban este capítulo del siguiente.
    let tail = chapter.end;
    while (tail > chapter.start && isBlank(outline.lines[tail - 1])) tail--;
    const lines = [...outline.lines];
    lines.splice(chapter.start, tail - chapter.start, ...block);
    if (chapter.end === outline.lines.length && tail === chapter.end && cr) {
      lines[lines.length - 1] = lines[lines.length - 1].replace(/\r$/, '');
    }
    result = keepLevel(lines.join('\n'), outline.level);
  }

  if (part === chapter.part) return result;
  const after = outlineStory(result);
  return reorderStory(result, currentOrder(after).map((item) => (item.index === index ? { ...item, part } : item)),
    after.emptyParts);
}

export function deleteChapter(markdown: string, index: number): string {
  const outline = outlineStory(markdown);
  const chapter = outline.chapters[index];
  if (!chapter) throw new Error('El capítulo no existe.');
  const lines = [...outline.lines];
  lines.splice(chapter.start, chapter.end - chapter.start);
  const result = lines.join('\n');
  return result.trim() ? keepLevel(result, outline.level) : '';
}

export function appendChapter(markdown: string, next: { title: string; body: string; part?: string }): string {
  const outline = outlineStory(markdown);
  const eol = eolOf(markdown);
  const title = next.title.replace(/[\r\n]+/g, ' ').trim();
  const part = next.part?.trim() || undefined;
  const body = trimBlankLines(toLf(next.body).split('\n')).join(eol);
  const heading = `${'#'.repeat(outline.level)} ${title}`;
  const last = outline.chapters.at(-1);
  // Las partes vacías quedan al final: el capítulo nuevo entra antes y la marca se vuelve a evaluar.
  const lastPart = outline.emptyParts.at(-1) ?? last?.part;
  const marker = part !== lastPart ? [`%% parte: ${part ?? ''} %%`] : [];
  const addition = [...marker, heading, body].filter(Boolean).join(eol + eol);
  const base = markdown.replace(/\s+$/, '');
  let result = keepLevel(base ? base + eol + eol + addition : addition, outline.level);

  // Si ya había capítulos de esa parte antes, el nuevo se coloca junto a ellos.
  const after = outlineStory(result);
  const added = after.chapters.length - 1;
  const siblings = after.chapters.filter((c) => c.index !== added && c.part === part);
  const target = part ? siblings.at(-1)?.index : undefined;
  if (target !== undefined && target !== added - 1) {
    const order = currentOrder(after).slice(0, added);
    order.splice(target + 1, 0, { index: added, part });
    result = reorderStory(result, order, after.emptyParts);
  }
  return result;
}

export function addPart(markdown: string, name: string): string {
  const part = name.trim();
  const outline = outlineStory(markdown);
  if (!part || outline.emptyParts.includes(part) || outline.chapters.some((c) => c.part === part)) return markdown;
  const eol = eolOf(markdown);
  const base = markdown.replace(/\s+$/, '');
  return (base ? base + eol + eol : '') + `%% parte: ${part} %%`;
}

export function renamePart(markdown: string, from: string, to: string): string {
  const next = to.trim();
  if (!next) return markdown;
  return markdown
    .split('\n')
    .map((line) => (line.match(MARKER)?.[1] === from.trim()
      ? `%% parte: ${next} %%${line.endsWith('\r') ? '\r' : ''}`
      : line))
    .join('\n');
}

/** Quita una parte; sus capítulos quedan sin parte y en el mismo orden. */
export function removePart(markdown: string, name: string): string {
  const outline = outlineStory(markdown);
  const order = currentOrder(outline).map((item) => (item.part === name.trim() ? { index: item.index } : item));
  return reorderStory(markdown, order, outline.emptyParts.filter((p) => p !== name.trim()));
}
