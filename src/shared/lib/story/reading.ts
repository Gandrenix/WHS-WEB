/** Divide un capítulo largo en tramos de lectura sin partir párrafos ni bloques de código. */

export interface ReadingSection {
  /** Primer subtítulo del tramo, si lo tiene. */
  title?: string;
  markdown: string;
  words: number;
}

const WORDS_PER_MINUTE = 230;

export const countWords = (text: string) => text.match(/[\p{L}\p{N}’']+/gu)?.length ?? 0;
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE));

/** Subtítulos, separadores de escena y cambios de lugar: sitios naturales para cortar. */
const SCENE = /^(#{1,6}\s|(\*\s*){3,}$|(-\s*){3,}$|(_\s*){3,}$|\*\*Location:)/;

function blocksOf(markdown: string): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  let fence = '';
  const flush = () => {
    if (current.length) blocks.push(current.join('\n'));
    current = [];
  };
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const mark = line.match(/^\s{0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      current.push(line);
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = '';
    } else if (mark) {
      fence = mark;
      current.push(line);
    } else if (!line.trim()) {
      flush();
    } else {
      if (/^#{1,6}\s/.test(line)) flush();
      current.push(line);
    }
  }
  flush();
  return blocks;
}

export function splitIntoSections(markdown: string, target = 3200): ReadingSection[] {
  const sections: ReadingSection[] = [];
  let blocks: string[] = [];
  let words = 0;
  const flush = () => {
    if (!blocks.length) return;
    const heading = blocks.map((b) => b.match(/^#{1,6}\s+(.+)/)?.[1]).find(Boolean);
    sections.push({ title: heading?.replace(/[*_`]/g, '').trim(), markdown: blocks.join('\n\n'), words });
    blocks = [];
    words = 0;
  };
  for (const block of blocksOf(markdown)) {
    const size = countWords(block);
    const natural = SCENE.test(block.trimStart());
    if (blocks.length && ((natural && words >= target * 0.6) || words + size > target * 1.5)) flush();
    blocks.push(block);
    words += size;
  }
  flush();
  return sections.length ? sections : [{ markdown: '', words: 0 }];
}
