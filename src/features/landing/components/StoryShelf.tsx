import Image from 'next/image';
import type { StoriesContent } from '@/entities/site-content';
import '../obras.css';

/** El estante de las narrativas: un libro por historia con una línea propia. */
export function StoryShelf({ content }: { content: StoriesContent }) {
  return (
    <section className="story-shelf fade-up" aria-labelledby="stories-title">
      <header>
        <h3 id="stories-title" className="font-fraunces">{content.title}</h3>
        <p className="font-fraunces">{content.intro}</p>
        {content.library_href && (
          <a href={content.library_href} className="story-library" target="_blank" rel="noopener noreferrer">
            {content.library_label} <span aria-hidden="true">↗</span>
          </a>
        )}
      </header>
      {/* Enfocable: en pantallas estrechas el estante se recorre de lado, también con teclado. */}
      <ul tabIndex={0} aria-label="Libros del estudio">
        {content.books.filter((story) => story.visible).map((story) => (
          <li key={story.id}>
            <div className="story-cover">
              <Image src={story.image} alt={`Portada de ${story.title}`} fill
                sizes="(min-width: 768px) 210px, 62vw" />
            </div>
            <h4 className="font-fraunces">{story.title}</h4>
            <p className="story-line font-fraunces">{story.line}</p>
            <p className="story-meta">{story.kind} · {story.language}</p>
            {story.href && (
              <a href={story.href} className="story-read" target="_blank" rel="noopener noreferrer"
                aria-label={`Leer ${story.title} en la biblioteca`}>
                Leer <span aria-hidden="true">↗</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
