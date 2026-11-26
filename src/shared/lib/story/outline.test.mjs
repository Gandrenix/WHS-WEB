// Pruebas del manuscrito: ninguna operación del panel debe alterar lo que no se pidió.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addPart, appendChapter, chapterBody, deleteChapter, headingThatSplits, outlineStory,
  removePart, renamePart, reorderStory, setFrontmatterValues, updateChapter,
} from './outline.ts';

const book = [
  '# Título de la obra', '',
  '## Prólogo', '', '"Un poema' + '  ', 'en dos versos" - Autor', '', '---', '', '_Cursiva_ y ~~tachado~~.', '',
  '## Parte 2 - First Contact', '', '### Escena', '', '```', '## esto no es un encabezado', '```', '',
  '## Final', '', '    sangría intacta', '',
].join('\n');

const same = (md) => {
  const o = outlineStory(md);
  o.chapters.forEach((c) => {
    assert.equal(updateChapter(md, c.index, { title: c.title, body: chapterBody(o, c.index), part: c.part }), md);
  });
  assert.equal(reorderStory(md, o.chapters.map((c) => ({ index: c.index, part: c.part })), o.emptyParts), md);
};

test('un solo título superior no cuenta como capítulo y «Contact» no es un acto', () => {
  const o = outlineStory(book);
  assert.deepEqual(o.chapters.map((c) => c.title), ['Prólogo', 'Parte 2 - First Contact', 'Final']);
  assert.ok(o.chapters.every((c) => c.part === undefined));
});

test('guardar sin cambios deja el manuscrito idéntico (LF y CRLF)', () => {
  same(book);
  same(book.replace(/\n/g, '\r\n'));
  same('Texto sin ningún encabezado.\n\nSegundo párrafo.\n');
  same('---\ntitle: "X"\n---\n\n# Uno\n\nA\n\n%% parte: Acto II %%\n\n# Dos\n\nB\n');
});

test('editar un capítulo solo cambia sus líneas', () => {
  const next = updateChapter(book, 1, { title: 'Contacto', body: 'Nuevo texto.' });
  const cut = (md) => [md.slice(0, md.indexOf('## ', md.indexOf('## Prólogo') + 3)), md.slice(md.indexOf('## Final'))];
  assert.deepEqual(cut(next), cut(book));
  assert.equal(chapterBody(outlineStory(next), 1), 'Nuevo texto.');
  assert.equal(outlineStory(next).chapters[1].title, 'Contacto');
});

test('borrar, añadir y reordenar conservan el texto de los demás', () => {
  const without = deleteChapter(book, 1);
  assert.deepEqual(outlineStory(without).chapters.map((c) => c.title), ['Prólogo', 'Final']);
  assert.equal(chapterBody(outlineStory(without), 0), chapterBody(outlineStory(book), 0));

  const more = appendChapter(book, { title: 'Epílogo', body: 'Fin.' });
  assert.ok(more.startsWith(book.trimEnd()));
  assert.equal(outlineStory(more).chapters.at(-1).title, 'Epílogo');

  const o = outlineStory(book);
  const moved = reorderStory(book, [{ index: 2 }, { index: 0 }, { index: 1 }], []);
  const m = outlineStory(moved);
  assert.deepEqual(m.chapters.map((c) => c.title), ['Final', 'Prólogo', 'Parte 2 - First Contact']);
  assert.equal(chapterBody(m, 0), chapterBody(o, 2));
  assert.equal(chapterBody(m, 1), chapterBody(o, 0));
  assert.throws(() => reorderStory(book, [{ index: 0 }], []));
});

test('partes: crear vacía, llenar, renombrar y quitar', () => {
  let md = appendChapter('', { title: 'Uno', body: 'A' });
  md = addPart(md, 'Acto II');
  assert.deepEqual(outlineStory(md).emptyParts, ['Acto II']);
  md = appendChapter(md, { title: 'Dos', body: 'B', part: 'Acto II' });
  md = appendChapter(md, { title: 'Tres', body: 'C' });
  md = appendChapter(md, { title: 'Dos bis', body: 'D', part: 'Acto II' });
  assert.deepEqual(outlineStory(md).chapters.map((c) => [c.title, c.part ?? '']),
    [['Uno', ''], ['Dos', 'Acto II'], ['Dos bis', 'Acto II'], ['Tres', '']]);
  md = renamePart(md, 'Acto II', 'Segundo acto');
  assert.equal(outlineStory(md).chapters[1].part, 'Segundo acto');
  md = removePart(md, 'Segundo acto');
  assert.ok(outlineStory(md).chapters.every((c) => !c.part));
  assert.deepEqual(outlineStory(md).chapters.map((c) => chapterBody(outlineStory(md), c.index)), ['A', 'B', 'D', 'C']);
});

test('el nivel de capítulo no cambia aunque queden más subtítulos que capítulos', () => {
  const md = '# Uno\n\n## a\n\nx\n\n## b\n\ny\n\n# Dos\n\nz\n';
  const left = deleteChapter(md, 1);
  assert.equal(outlineStory(left).level, 1);
  assert.deepEqual(outlineStory(left).chapters.map((c) => c.title), ['Uno']);
});

test('avisa si el texto de un capítulo abriría otro', () => {
  assert.equal(headingThatSplits('bien\n\n### sub', 2), null);
  assert.equal(headingThatSplits('## Otro', 2), 'Otro');
});

test('cambiar el frontmatter no toca el cuerpo', () => {
  const md = '---\ntitle: Mi obra\ncustom:\n  - a\n---\n\n    sangría\n';
  const next = setFrontmatterValues(md, { video_url: 'https://x' });
  assert.equal(next, '---\ntitle: Mi obra\ncustom:\n  - a\nvideo_url: "https://x"\n---\n\n    sangría\n');
  assert.equal(setFrontmatterValues(next, { video_url: 'https://x' }), next);
});
