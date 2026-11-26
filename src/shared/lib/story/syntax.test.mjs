// Pruebas de la sintaxis de las historias sobre el árbol de Markdown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { narrativeColor, prepareStoryMarkdown, remarkStory } from './syntax.ts';

const text = (value) => ({ type: 'text', value });
const paragraph = (...children) => ({ type: 'paragraph', children });
const run = (...children) => {
  const tree = { type: 'root', children };
  remarkStory()(tree);
  return tree.children;
};

test('una cita marcada conserva su texto como cuerpo, no como título', () => {
  const [node] = run({ type: 'blockquote', children: [paragraph(text('[!quote] Internal Log: inicio.'))] });
  assert.equal(node.data.hProperties.dataCallout, 'quote');
  assert.equal(node.data.hProperties.dataTitle, '');
  assert.equal(node.children[0].children[0].value, 'Internal Log: inicio.');
});

test('un bloque con título separa el título del cuerpo', () => {
  const [node] = run({ type: 'blockquote', children: [paragraph(text('[!lore] Códice\nCuerpo.'))] });
  assert.equal(node.data.hProperties.dataTitle, 'Códice');
  assert.equal(node.children[0].children[0].value, 'Cuerpo.');
});

test('reconoce diálogos sin confundir un lugar en negrita', () => {
  const [dialog, place] = run(
    paragraph({ type: 'strong', children: [text('Elena:')] }, text(' Hola.')),
    paragraph({ type: 'strong', children: [text('Location: Sector C')] }),
  );
  assert.equal(dialog.data.hProperties.dataSpeaker, 'Elena');
  assert.equal(place.data, undefined);
});

test('solo acepta colores conocidos y prepara el texto sin tocar el código', () => {
  assert.ok(narrativeColor('blood'));
  assert.equal(narrativeColor('red; position: fixed'), undefined);
  const out = prepareStoryMarkdown('A %% nota %% B\ntexto\n---\n```\n%% queda %%\n```');
  assert.ok(!out.includes('nota'));
  assert.ok(out.includes('texto\n\n---'));
  assert.ok(out.includes('%% queda %%'));
});
