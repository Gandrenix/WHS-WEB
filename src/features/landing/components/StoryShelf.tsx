import Image from 'next/image';
import { STORIES } from '../data/obras';
import '../obras.css';

/** El estante de las narrativas: un libro por historia con una línea propia. */
export function StoryShelf() {
  return (
    <section className="story-shelf fade-up" aria-labelledby="stories-title">
      <header>
        <h3 id="stories-title" className="font-fraunces">Las historias</h3>
        <p className="font-fraunces">
          Algunas empiezan con lluvia. Todas preguntan lo mismo: qué queda de alguien cuando decide quedarse.
        </p>
      </header>
      {/* Enfocable: en pantallas estrechas el estante se recorre de lado, también con teclado. */}
      <ul tabIndex={0} aria-label="Libros del estudio">
        {STORIES.map((story) => (
          <li key={story.title}>
            <div className="story-cover">
              <Image src={story.image} alt={`Portada de ${story.title}`} fill
                sizes="(min-width: 768px) 210px, 62vw" />
            </div>
            <h4 className="font-fraunces">{story.title}</h4>
            <p className="story-line font-fraunces">{story.line}</p>
            <p className="story-meta">{story.kind} · {story.language}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
