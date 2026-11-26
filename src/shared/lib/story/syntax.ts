/**
 * Sintaxis de las historias sobre un intérprete estándar de Markdown (remark):
 * Obsidian (`> [!tipo]`, `[[enlaces]]`, `==resaltado==`, `%% comentarios %%`) y unas pocas
 * extensiones propias (`**Nombre:** diálogo`, `[texto]{color: blood}`, `~susurro~`).
 */

const NARRATIVE_COLORS: Record<string, string> = {
  primary: '#e0e0e0', hero: '#ffd700', gold: '#ffd700', danger: '#ff5c74', blood: '#ff5c74',
  magic: '#b9a0f2', arcane: '#b9a0f2', poison: '#6fdc6f', nature: '#6fdc6f', ice: '#5fd0ff',
  mana: '#5fd0ff', shadow: '#8b93a1', dark: '#6b6b6b', holy: '#fff3c4', light: '#fff3c4', cyan: '#5fd0ff',
};

/** Solo nombres conocidos o hexadecimales: nada del texto llega crudo a un estilo. */
export function narrativeColor(token: string): string | undefined {
  const value = token.trim().toLowerCase();
  return NARRATIVE_COLORS[value] ?? (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(value) ? value : undefined);
}

const attribute = (tag: string, name: string) => tag.match(new RegExp(`${name}=["']([^"']*)["']`, 'i'))?.[1];

function prepareProse(text: string): string {
  return text
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/<speech\b([^>]*)>([\s\S]*?)<\/speech>/gi, (_, attrs: string, body: string) => {
      const speaker = attribute(attrs, 'speaker') || 'Voz';
      return `\n> [!voz] ${speaker}\n${body.trim().split('\n').map((line) => `> ${line}`).join('\n')}\n`;
    })
    .replace(/^::audio-(?:bgm|sfx)\[.*\]\s*$/gm, '')
    .replace(/!\[\[[^\]]*\]\]/g, '')
    .replace(/[ \t]\^[A-Za-z0-9_-]+[ \t]*$/gm, '')
    // Un separador pegado a un párrafo sigue siendo separador.
    .replace(/^[ \t]*([-*_])(?:[ \t]*\1){2,}[ \t]*$/gm, '\n$&\n');
}

/** Ajustes previos al análisis; los bloques de código quedan intactos. */
export function prepareStoryMarkdown(markdown: string): string {
  return markdown
    .replace(/\r\n?/g, '\n')
    .split(/(^[ \t]{0,3}(?:```|~~~)[\s\S]*?^[ \t]{0,3}(?:```|~~~)[ \t]*$)/m)
    .map((part, i) => (i % 2 ? part : prepareProse(part)))
    .join('');
}

/* Árbol de Markdown (mdast), tipado solo con lo que se usa aquí. */
interface Node {
  type: string;
  value?: string;
  children?: Node[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}

const INLINE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\{(color|glow|effect):\s*([^}]+)\}|==([^=\n]+)==|\+\+([^+\n]+)\+\+|(?<!~)~([^~\n]+)~(?!~)/g;

const element = (tag: string, text: string, properties: Record<string, unknown> = {}): Node => ({
  type: 'emphasis',
  data: { hName: tag, hProperties: properties },
  children: [{ type: 'text', value: text }],
});

function inlineNodes(value: string): Node[] {
  const nodes: Node[] = [];
  let last = 0;
  for (const match of value.matchAll(INLINE)) {
    const [raw, link, alias, styled, kind, option, mark, under, whisper] = match;
    if (match.index > last) nodes.push({ type: 'text', value: value.slice(last, match.index) });
    last = match.index + raw.length;
    if (link) nodes.push({ type: 'text', value: alias || link });
    else if (styled) {
      const color = narrativeColor(option);
      if (kind === 'effect') nodes.push(element('span', styled, { className: option.trim() === 'shake' ? 'sx-shake' : 'sx-fade' }));
      else if (color) nodes.push(element('span', styled, { style: kind === 'glow' ? `text-shadow: 0 0 .7em ${color}` : `color: ${color}` }));
      else nodes.push({ type: 'text', value: styled });
    } else if (mark) nodes.push(element('mark', mark));
    else if (under) nodes.push(element('u', under));
    else nodes.push(element('span', whisper, { className: 'sx-whisper' }));
  }
  if (last < value.length) nodes.push({ type: 'text', value: value.slice(last) });
  return nodes;
}

function transform(node: Node) {
  if (node.type === 'blockquote') {
    const paragraph = node.children?.[0];
    const text = paragraph?.type === 'paragraph' ? paragraph.children?.[0] : undefined;
    const callout = text?.value?.match(/^\[!([\w-]+)\][-+]?[ \t]*([^\n]*)\n?/);
    if (callout && text && paragraph) {
      // En una cita, lo que sigue a la marca es la cita misma, no un título.
      const quote = callout[1].toLowerCase() === 'quote';
      const mark = quote ? text.value!.match(/^\[![\w-]+\][-+]?\s*/)![0] : callout[0];
      text.value = text.value!.slice(mark.length);
      if (!text.value && paragraph.children!.length === 1) node.children!.shift();
      node.data = { hName: 'aside', hProperties: { dataCallout: callout[1].toLowerCase(), dataTitle: quote ? '' : callout[2].trim() } };
    }
  }
  if (node.type === 'paragraph') {
    const [first, ...rest] = node.children ?? [];
    const label = first?.type === 'strong' && first.children?.length === 1 ? first.children[0].value : undefined;
    // **Nombre:** seguido de texto es un diálogo.
    if (label?.endsWith(':') && rest.length) {
      node.data = { hProperties: { dataSpeaker: label.slice(0, -1) } };
      node.children = rest;
      if (rest[0].type === 'text') rest[0].value = rest[0].value!.trimStart();
    }
  }
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === 'text') return inlineNodes(child.value ?? '');
    transform(child);
    return [child];
  });
}

/** Extensiones de las historias. Debe ir antes de `remark-breaks`. */
export function remarkStory() {
  return (tree: unknown) => transform(tree as Node);
}

/** Prosa de novela: la sangría no crea bloques de código ni un `---` convierte el texto en título. */
export function remarkProse(this: unknown) {
  const processor = this as { data: () => { micromarkExtensions?: unknown[] } };
  const data = processor.data();
  (data.micromarkExtensions ??= []).push({ disable: { null: ['codeIndented', 'setextUnderline'] } });
}
