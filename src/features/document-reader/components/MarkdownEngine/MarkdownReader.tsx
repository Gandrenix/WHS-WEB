'use client';

// Client component: lectura por tramos, índice, ajustes, posición guardada y música de fondo.
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, List, Type, Volume2, VolumeX, X } from 'lucide-react';
import { Literata } from 'next/font/google';
import { chapterBody, outlineStory, parseYamlFrontmatter } from '@/shared/lib/story/outline';
import { countWords, readingMinutes, splitIntoSections } from '@/shared/lib/story/reading';
import { StoryMarkdown } from './StoryMarkdown';
import { SIZES, useReadingPrefs, type ReadingPrefs } from './useReadingPrefs';
import './reader.css';

const literata = Literata({ subsets: ['latin', 'latin-ext', 'cyrillic'], style: ['normal', 'italic'], variable: '--font-literata' });

export type ReadingStatus = 'reading' | 'completed';

// Forma estructural mínima del botón de "guardar capítulo" — se declara aquí (no se
// importa desde `reader-dashboard`) para no violar boundaries feature->feature.
// El componente real que llega por props cumple esta forma por estructura, no por herencia.
export interface ChapterBookmarkButtonShape {
  projectId: string;
  chapterNumber: number;
  chapterTitle?: string | null;
  initialBookmarked: boolean;
}

// Misma lógica de composición que ChapterBookmarkButtonShape: se declara acá
// (no se importa desde `comments`) para no violar boundaries feature->feature.
export interface CommentsSectionShape {
  projectId: string;
  chapterNumber: number | null;
  chapterTitle?: string | null;
  currentUserId?: string | null;
}

export interface MarkdownReaderProps {
  content: string;
  title?: string;
  /** Imagen de la obra: da color al arranque de cada capítulo. */
  cover?: string | null;
  /** Vista previa del editor: sin posición guardada, atajos ni progreso. */
  preview?: boolean;
  /** Id del proyecto, solo necesario si se quiere habilitar "guardar capítulo" */
  projectId?: string;
  /** Capítulo inicial (1-based) para abrir directo desde un enlace guardado, ej. ?chapter=3 */
  initialChapterNumber?: number;
  /** Referencia al componente de bookmark (resuelto por la página, ver DocumentReaderContainer) */
  BookmarkButton?: ComponentType<ChapterBookmarkButtonShape>;
  /** Números de capítulo que el usuario ya guardó para esta obra */
  bookmarkedChapters?: number[];
  /** Registra el capítulo alcanzado (server action ligada al proyecto, ver DocumentReaderContainer) */
  onProgressUpdate?: (chapterNumber: number, totalChapters: number, status: ReadingStatus) => void | Promise<void>;
  /** Referencia a la sección de comentarios (resuelta por la página, ver DocumentReaderContainer) */
  CommentsSection?: ComponentType<CommentsSectionShape>;
  /** Id del usuario con sesión activa, para habilitar escritura de comentarios */
  currentUserId?: string | null;
}

interface Position { chapter: number; section: number; depth: number }

const THEMES: Array<{ id: ReadingPrefs['theme']; label: string }> = [
  { id: 'noche', label: 'Noche' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'papel', label: 'Papel' },
];

function readingTime(words: number) {
  const minutes = readingMinutes(words);
  return minutes < 90 ? `${minutes} min` : `${Math.round(minutes / 60)} h`;
}

function loadPosition(key: string): Position | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) ?? 'null') as Position | null;
    return saved && (saved.chapter > 0 || saved.section > 0 || saved.depth > 0.08) ? saved : null;
  } catch {
    return null;
  }
}

export function MarkdownReader({
  content,
  title,
  cover,
  preview = false,
  projectId,
  initialChapterNumber,
  BookmarkButton,
  bookmarkedChapters = [],
  onProgressUpdate,
  CommentsSection,
  currentUserId,
}: MarkdownReaderProps) {
  // En la vista previa se escribe en vivo: el texto se interpreta sin frenar el teclado.
  const source = useDeferredValue(content);
  const outline = useMemo(() => outlineStory(source), [source]);
  const { frontmatter } = useMemo(() => parseYamlFrontmatter(source), [source]);
  const { chapters } = outline;
  const words = useMemo(() => chapters.map((c) => countWords(chapterBody(outline, c.index))), [outline, chapters]);
  const totalWords = words.reduce((sum, n) => sum + n, 0);

  // Sin un enlace a un capítulo concreto, la obra abre en el primero que tiene texto.
  const opening = Math.max(0, words.findIndex((n) => n > 0));
  const [position, setPosition] = useState(() => ({
    chapter: initialChapterNumber && initialChapterNumber <= chapters.length ? initialChapterNumber - 1 : opening,
    section: 0,
  }));
  const chapterIndex = Math.max(0, Math.min(position.chapter, chapters.length - 1));
  const chapter = chapters[chapterIndex];
  const sections = useMemo(() => splitIntoSections(chapterBody(outline, chapterIndex)), [outline, chapterIndex]);
  const sectionIndex = Math.max(0, Math.min(position.section, sections.length - 1));
  const section = sections[sectionIndex];
  const isLastChapter = chapterIndex >= chapters.length - 1;
  const isLast = isLastChapter && sectionIndex === sections.length - 1;
  const isFirst = chapterIndex === 0 && sectionIndex === 0;

  const [prefs, setPrefs] = useReadingPrefs();
  const [panel, setPanel] = useState<'index' | 'settings' | null>(null);
  const [resume, setResume] = useState<Position | null>(null);
  const [percent, setPercent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingDepth = useRef<number | null>(null);
  // Mientras se ofrece continuar, no se pisa la posición guardada.
  const holdSaving = useRef(true);
  const storageKey = `whs-lectura:${projectId ?? title ?? 'obra'}`;

  const goTo = useCallback((nextChapter: number, nextSection: number, depth?: number) => {
    holdSaving.current = false;
    pendingDepth.current = depth ?? 0;
    setResume(null);
    setPanel(null);
    setPosition({ chapter: nextChapter, section: nextSection });
  }, []);

  const step = useCallback((direction: 1 | -1) => {
    const next = sectionIndex + direction;
    if (next >= 0 && next < sections.length) return goTo(chapterIndex, next);
    const other = chapterIndex + direction;
    if (other < 0 || other >= chapters.length) return;
    goTo(other, direction === 1 ? 0 : splitIntoSections(chapterBody(outline, other)).length - 1);
  }, [chapterIndex, sectionIndex, sections.length, chapters.length, outline, goTo]);

  /** Coloca la pantalla al principio del tramo, o donde se había quedado. */
  useEffect(() => {
    const depth = pendingDepth.current;
    if (depth === null || preview) return;
    pendingDepth.current = null;
    const frame = requestAnimationFrame(() => {
      const root = rootRef.current;
      const text = textRef.current;
      if (!root || !text) return;
      const target = depth > 0
        ? text.getBoundingClientRect().top + window.scrollY + text.offsetHeight * depth - window.innerHeight * 0.4
        : root.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: Math.max(0, target), behavior: 'auto' });
    });
    return () => cancelAnimationFrame(frame);
  }, [chapterIndex, sectionIndex, preview]);

  useEffect(() => {
    if (preview) return;
    // Lectura única del almacenamiento al abrir la obra: no existe durante el render del servidor.
    const saved = initialChapterNumber ? null : loadPosition(storageKey);
    holdSaving.current = Boolean(saved);
    const frame = requestAnimationFrame(() => setResume(saved));
    return () => cancelAnimationFrame(frame);
  }, [preview, storageKey, initialChapterNumber]);

  /** Progreso según lo recorrido del tramo; la posición se guarda al detenerse. */
  useEffect(() => {
    if (preview) return;
    let frame = 0;
    let timer = 0;
    const before = words.slice(0, chapterIndex).reduce((sum, n) => sum + n, 0) +
      sections.slice(0, sectionIndex).reduce((sum, s) => sum + s.words, 0);
    const measure = () => {
      frame = 0;
      const text = textRef.current;
      if (!text) return;
      const box = text.getBoundingClientRect();
      const depth = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - box.top) / Math.max(1, box.height)));
      const done = totalWords ? (before + section.words * depth) / totalWords : 0;
      rootRef.current?.style.setProperty('--progress', String(Math.min(1, done)));
      setPercent(Math.min(100, Math.round(done * 100)));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (holdSaving.current) return;
        try {
          window.localStorage.setItem(storageKey, JSON.stringify({ chapter: chapterIndex, section: sectionIndex, depth }));
        } catch {}
      }, 600);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [preview, storageKey, chapterIndex, sectionIndex, sections, section, words, totalWords]);

  useEffect(() => {
    if (preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return setPanel(null);
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ((event.target as HTMLElement).closest('input, textarea, select, pre, [contenteditable="true"]')) return;
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview, step]);

  const bgm = typeof frontmatter.bgm === 'string' ? frontmatter.bgm : '';
  useEffect(() => {
    if (!bgm || preview) return;
    const audio = new Audio(bgm);
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
      setPlaying(false);
    };
  }, [bgm, preview]);

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  // Reporta el capítulo alcanzado; el último tramo del último capítulo marca la obra como completada.
  useEffect(() => {
    if (!onProgressUpdate || preview || chapters.length === 0) return;
    onProgressUpdate(chapterIndex + 1, chapters.length, isLast ? 'completed' : 'reading');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterIndex, isLast, chapters.length]);

  if (!chapter) {
    return <p className="reader-empty">Esta obra todavía no tiene texto.</p>;
  }

  const workTitle = String(frontmatter.title || title || '');
  const heading = chapter.hasHeading ? chapter.title : workTitle || chapter.title;
  const showOpener = sectionIndex === 0 && (!preview || chapter.hasHeading);
  const nextLabel = sectionIndex < sections.length - 1
    ? sections[sectionIndex + 1].title ?? `Tramo ${sectionIndex + 2} de ${sections.length}`
    : chapters[chapterIndex + 1]?.title;
  const previousLabel = sectionIndex > 0
    ? sections[sectionIndex - 1].title ?? `Tramo ${sectionIndex} de ${sections.length}`
    : chapters[chapterIndex - 1]?.title;

  return (
    <article
      ref={rootRef}
      className={`reader ${literata.variable}`}
      data-theme={prefs.theme}
      data-voice={typeof frontmatter.tema === 'string' ? frontmatter.tema : undefined}
      data-font={prefs.serif ? 'serif' : 'sans'}
      data-preview={preview || undefined}
      style={{ '--size': SIZES[prefs.size] ?? 1 } as CSSProperties}
    >
      {cover && !preview && <div className="reader-backdrop" aria-hidden="true" style={{ backgroundImage: `url("${cover}")` }} />}

      {!preview && (
        <div className="reader-bar">
          <button type="button" aria-expanded={panel === 'index'} onClick={() => setPanel(panel === 'index' ? null : 'index')}>
            <List size={18} aria-hidden="true" /> <span>Índice</span>
          </button>
          <p>
            <strong>{heading}</strong>
            <small>{percent}% · {readingTime(totalWords * (1 - percent / 100))} restantes</small>
          </p>
          {bgm && (
            <button type="button" aria-pressed={playing} aria-label="Música de fondo" onClick={toggleAudio}>
              {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
            </button>
          )}
          <button type="button" aria-expanded={panel === 'settings'} aria-label="Ajustes de lectura"
            onClick={() => setPanel(panel === 'settings' ? null : 'settings')}>
            <Type size={18} aria-hidden="true" />
          </button>
          <i className="reader-progress" aria-hidden="true" />

          {panel === 'settings' && (
            <div className="reader-settings" role="dialog" aria-label="Ajustes de lectura">
              <div role="group" aria-label="Tema">
                {THEMES.map((theme) => (
                  <button key={theme.id} type="button" data-swatch={theme.id} aria-pressed={prefs.theme === theme.id}
                    onClick={() => setPrefs({ theme: theme.id })}>{theme.label}</button>
                ))}
              </div>
              <div role="group" aria-label="Tamaño de letra">
                <button type="button" disabled={prefs.size === 0} onClick={() => setPrefs({ size: prefs.size - 1 })}>A−</button>
                <span>{Math.round((SIZES[prefs.size] ?? 1) * 100)}%</span>
                <button type="button" disabled={prefs.size === SIZES.length - 1} onClick={() => setPrefs({ size: prefs.size + 1 })}>A+</button>
              </div>
              <div role="group" aria-label="Tipo de letra">
                <button type="button" aria-pressed={prefs.serif} onClick={() => setPrefs({ serif: true })}>Libro</button>
                <button type="button" aria-pressed={!prefs.serif} onClick={() => setPrefs({ serif: false })}>Sin serifa</button>
              </div>
            </div>
          )}
        </div>
      )}

      {resume && (
        <div className="reader-resume" role="status">
          <span>Te quedaste en <strong>{chapters[resume.chapter]?.title ?? heading}</strong></span>
          <button type="button" onClick={() => goTo(resume.chapter, resume.section, resume.depth)}>Continuar</button>
          <button type="button" aria-label="Empezar desde aquí" onClick={() => { holdSaving.current = false; setResume(null); }}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {showOpener ? (
        <header className="reader-opener">
          {cover && !preview && chapterIndex === opening && (
            // La portada llega desde el panel, sin medidas conocidas.
            // eslint-disable-next-line @next/next/no-img-element
            <img className="reader-cover" src={cover} alt={`Portada de ${workTitle || heading}`} />
          )}
          {chapter.part && <p className="reader-part">{chapter.part}</p>}
          {chapters.length > 1 && <p className="reader-count">{chapterIndex + 1} <span>de</span> {chapters.length}</p>}
          <h1>{heading}</h1>
          <p className="reader-meta">
            {workTitle && workTitle !== heading ? `${workTitle} · ` : ''}
            {frontmatter.author ? `${String(frontmatter.author)} · ` : ''}
            {readingTime(words[chapterIndex])}
          </p>
          {BookmarkButton && projectId && (
            <div className="reader-bookmark">
              <BookmarkButton key={chapterIndex} projectId={projectId} chapterNumber={chapterIndex + 1}
                chapterTitle={chapter.title} initialBookmarked={bookmarkedChapters.includes(chapterIndex + 1)} />
            </div>
          )}
          <span className="reader-rule" aria-hidden="true" />
        </header>
      ) : sectionIndex > 0 ? (
        <header className="reader-continuation">
          {heading} · {sectionIndex + 1} de {sections.length}
        </header>
      ) : null}

      <div ref={textRef} key={`${chapterIndex}-${sectionIndex}`} className="reader-prose" data-opening={sectionIndex === 0 || undefined}
        lang={typeof frontmatter.idioma === 'string' ? frontmatter.idioma : undefined}>
        <StoryMarkdown markdown={section.markdown} />
      </div>

      {(chapters.length > 1 || sections.length > 1) && (
        <nav className="reader-turn" aria-label="Seguir leyendo">
          {!isFirst && (
            <button type="button" data-direction="back" onClick={() => step(-1)}>
              <ChevronLeft size={18} aria-hidden="true" />
              <span><small>Anterior</small>{previousLabel}</span>
            </button>
          )}
          {!isLast ? (
            <button type="button" data-direction="next" onClick={() => step(1)}>
              <span><small>{sectionIndex < sections.length - 1 ? 'Sigue' : 'Siguiente capítulo'}</small>{nextLabel}</span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          ) : (
            <p className="reader-end">Fin</p>
          )}
        </nav>
      )}

      {panel === 'index' && (
        <>
          <button type="button" className="reader-scrim" aria-label="Cerrar índice" onClick={() => setPanel(null)} />
          <div className="reader-drawer" role="dialog" aria-label="Índice de la obra">
            <header>
              <strong>{workTitle || 'Índice'}</strong>
              <button type="button" autoFocus aria-label="Cerrar" onClick={() => setPanel(null)}><X size={18} aria-hidden="true" /></button>
            </header>
            <ol>
              {chapters.map((item) => (
                <li key={item.index}>
                  {item.part && item.part !== chapters[item.index - 1]?.part && <p className="reader-part">{item.part}</p>}
                  <button type="button" aria-current={item.index === chapterIndex ? 'true' : undefined} onClick={() => goTo(item.index, 0)}>
                    <span>{item.title}</span>
                    <small>{words[item.index] ? readingTime(words[item.index]) : '—'}</small>
                  </button>
                  {item.index === chapterIndex && sections.length > 1 && (
                    <ol>
                      {sections.map((s, i) => (
                        <li key={i}>
                          <button type="button" aria-current={i === sectionIndex ? 'true' : undefined} onClick={() => goTo(item.index, i)}>
                            <span>{s.title ?? `Tramo ${i + 1}`}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      {CommentsSection && projectId && (
        <div className="reader-comments">
          <CommentsSection key={chapterIndex} projectId={projectId} chapterNumber={chapterIndex + 1}
            chapterTitle={chapter.title} currentUserId={currentUserId} />
        </div>
      )}
    </article>
  );
}
