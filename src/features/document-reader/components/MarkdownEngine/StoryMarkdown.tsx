import { memo, type ComponentProps } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { prepareStoryMarkdown, remarkProse, remarkStory } from '@/shared/lib/story/syntax';

type Plugins = ComponentProps<typeof ReactMarkdown>['remarkPlugins'];

// El orden importa: las extensiones propias leen el texto antes de convertir saltos de línea.
const PLUGINS = [remarkProse, [remarkGfm, { singleTilde: false }], remarkStory, remarkBreaks] as Plugins;

const CALLOUT_NAMES: Record<string, string> = {
  note: 'Nota', thought: 'Pensamiento', lore: 'Códice', warning: 'Alerta', quote: '',
};

const heading: NonNullable<Components['h2']> = ({ node, children }) => (
  <h2 className="sx-heading" data-level={node?.tagName.slice(1)}>{children}</h2>
);

const COMPONENTS: Components = {
  h1: heading, h2: heading, h3: heading, h4: heading, h5: heading, h6: heading,
  aside: ({ node, children }) => {
    const type = String(node?.properties?.dataCallout ?? 'note');
    const title = String(node?.properties?.dataTitle ?? '') || (CALLOUT_NAMES[type] ?? type);
    if (type === 'voz') {
      return (
        <div className="sx-dialogue">
          <span className="sx-speaker">{title}</span>
          {children}
        </div>
      );
    }
    return (
      <aside className="sx-callout" data-type={type}>
        {title && <p className="sx-callout-title">{title}</p>}
        {children}
      </aside>
    );
  },
  p: ({ node, children }) => {
    const speaker = node?.properties?.dataSpeaker;
    return speaker ? (
      <p className="sx-dialogue">
        <span className="sx-speaker">{String(speaker)}</span>
        {children}
      </p>
    ) : (
      <p>{children}</p>
    );
  },
  hr: () => (
    <div className="sx-scene" role="separator">
      <span aria-hidden="true">◆</span>
    </div>
  ),
  pre: ({ children }) => <pre className="sx-terminal" tabIndex={0}>{children}</pre>,
  table: ({ children }) => <div className="sx-table"><table>{children}</table></div>,
  a: ({ href, children }) =>
    href?.startsWith('http') ? (
      <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    ) : (
      <a href={href}>{children}</a>
    ),
  // Las ilustraciones llegan por URL desde el manuscrito, sin medidas conocidas.
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }) => (typeof src === 'string' && src ? <img className="sx-image" src={src} alt={alt ?? ''} loading="lazy" /> : null),
};

/** Un tramo de historia como elementos de React: el HTML escrito en el texto no se ejecuta. */
export const StoryMarkdown = memo(function StoryMarkdown({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown remarkPlugins={PLUGINS} components={COMPONENTS}>
      {prepareStoryMarkdown(markdown)}
    </ReactMarkdown>
  );
});
