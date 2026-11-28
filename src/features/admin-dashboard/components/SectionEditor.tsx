'use client';
// Client: formulario de una sección de la web, con borrador, publicación y vista previa.

import { useActionState, useState, useTransition } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Plus, Save, Send, Trash2, Undo2 } from 'lucide-react';
import type { ListField, SectionDefinition, SectionId, SimpleField } from '@/entities/site-content';
import { saveSectionAction, type SectionActionState } from '../actions/siteContent.actions';
import { SectionImageField } from './SectionImageField';

type Card = Record<string, string | boolean>;
type Values = Record<string, string | Card[]>;

const initialState: SectionActionState = { error: null };

const MESSAGES = {
  draft: 'Borrador guardado. La web todavía no cambia.',
  publish: 'Publicado. La web ya muestra estos cambios.',
  discard: 'Borrador descartado.',
};

function TextField({ field, value, id, onChange }: {
  field: SimpleField;
  value: string;
  id: string;
  onChange: (value: string) => void;
}) {
  const props = {
    id,
    value,
    className: 'cuaderno-campo',
    'aria-describedby': field.hint ? `${id}-ayuda` : undefined,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-mono text-xs font-semibold">{field.label}</label>
      {field.kind === 'line'
        ? <input {...props} type="text" onChange={(e) => onChange(e.target.value)} />
        : <textarea {...props} rows={field.rows ?? 3} onChange={(e) => onChange(e.target.value)} />}
      {field.hint && <p id={`${id}-ayuda`} className="mt-1 text-xs text-tinta/70">{field.hint}</p>}
    </div>
  );
}

function CardsField({ field, cards, onChange }: {
  field: ListField;
  cards: Card[];
  onChange: (cards: Card[]) => void;
}) {
  const update = (index: number, key: string, value: string | boolean) =>
    onChange(cards.map((card, i) => (i === index ? { ...card, [key]: value } : card)));
  const move = (from: number, to: number) => {
    const next = [...cards];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 font-fraunces text-xl font-semibold">{field.label}</legend>
      {cards.map((card, index) => {
        const name = String(card.title ?? `tarjeta ${index + 1}`);
        return (
          <div key={String(card.id)} className={`cuaderno-ficha p-4 ${field.fixed || card.visible ? '' : 'opacity-75'}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold">{String(index + 1).padStart(2, '0')}</span>
              {!field.fixed && (
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className="cuaderno-boton-suave" aria-pressed={Boolean(card.visible)}
                  onClick={() => update(index, 'visible', !card.visible)}>
                  {card.visible ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                  {card.visible ? 'Visible' : 'Oculta'}
                </button>
                <button type="button" className="cuaderno-boton-suave" aria-label={`Subir ${name}`}
                  disabled={index === 0} onClick={() => move(index, index - 1)}>
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="cuaderno-boton-suave" aria-label={`Bajar ${name}`}
                  disabled={index === cards.length - 1} onClick={() => move(index, index + 1)}>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className="cuaderno-boton-suave text-rojo-arterial" aria-label={`Quitar ${name}`}
                  onClick={() => onChange(cards.filter((_, i) => i !== index))}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              )}
            </div>
            <div className="flex flex-wrap items-start gap-4">
              {field.images && (
                <SectionImageField value={String(card.image)} label={name}
                  onChange={(url) => update(index, 'image', url)} />
              )}
              <div className="min-w-56 flex-1 space-y-3">
                {field.itemFields.map((item) => (
                  <TextField key={item.name} field={item} id={`${String(card.id)}-${item.name}`}
                    value={String(card[item.name] ?? '')} onChange={(value) => update(index, item.name, value)} />
                ))}
              </div>
            </div>
          </div>
        );
      })}
      {field.newItem && !field.fixed && (
        <button type="button" className="cuaderno-boton-suave"
          onClick={() => onChange([...cards, { ...field.newItem, id: `nueva-${Date.now().toString(36)}` }])}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Añadir tarjeta
        </button>
      )}
    </fieldset>
  );
}

export function SectionEditor({ section, definition, saved, hasDraft }: {
  section: SectionId;
  definition: SectionDefinition;
  /** Borrador guardado o, si no hay, lo publicado. */
  saved: object;
  hasDraft: boolean;
}) {
  const [state, action, isSaving] = useActionState(saveSectionAction, initialState);
  const [, startTransition] = useTransition();
  const [view, setView] = useState<'contenido' | 'vista'>('contenido');

  const savedJson = JSON.stringify(saved);
  const [base, setBase] = useState(savedJson);
  const [values, setValues] = useState(saved as Values);
  const [appliedAt, setAppliedAt] = useState(state.at);
  // El formulario adopta lo del servidor cuando cambia el contenido o tras cada guardado o
  // descarte: al normalizar (quitar espacios) puede volver igual a lo que ya había.
  const justSaved = state.at !== undefined && state.at !== appliedAt;
  if (savedJson !== base || justSaved) {
    if (justSaved) setAppliedAt(state.at);
    setBase(savedJson);
    setValues(saved as Values);
  }
  const dirty = JSON.stringify(values) !== base;

  const send = (intent: 'draft' | 'publish' | 'discard') => {
    const data = new FormData();
    data.set('section', section);
    data.set('intent', intent);
    data.set('data', JSON.stringify(values));
    startTransition(() => action(data));
  };

  const set = (name: string, value: string | Card[]) => setValues((current) => ({ ...current, [name]: value }));

  return (
    <div>
      <div role="group" aria-label="Qué mostrar" className="mb-4 grid grid-cols-2 gap-2 xl:hidden">
        {(['contenido', 'vista'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}
            className={view === option ? 'cuaderno-boton' : 'cuaderno-boton-suave'}>
            {option === 'contenido' ? 'Contenido' : 'Vista previa'}
          </button>
        ))}
      </div>

      <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className={`space-y-5 ${view === 'vista' ? 'hidden xl:block' : ''}`}>
          {definition.fields.map((field) => {
            if (field.kind === 'cards') {
              return (
                <CardsField key={field.name} field={field} cards={(values[field.name] ?? []) as Card[]}
                  onChange={(cards) => set(field.name, cards)} />
              );
            }
            if (field.kind === 'image') {
              return (
                <div key={field.name}>
                  <p className="mb-1 font-mono text-xs font-semibold">{field.label}</p>
                  <SectionImageField value={String(values[field.name])} label={field.label} accept={field.accept} wide
                    onChange={(url) => set(field.name, url)} />
                  {field.hint && <p className="mt-1 text-xs text-tinta/70">{field.hint}</p>}
                </div>
              );
            }
            return (
              <TextField key={field.name} field={field} id={`campo-${field.name}`}
                value={String(values[field.name] ?? '')} onChange={(value) => set(field.name, value)} />
            );
          })}
        </div>

        <div className={view === 'vista' ? '' : 'hidden xl:block'}>
          <div className="xl:sticky xl:top-6">
            <p className="mb-2 font-mono text-xs text-tinta/75">
              Vista en celular de lo último guardado{dirty ? ' (hay cambios sin guardar)' : ''}.
            </p>
            <iframe
              key={state.at ?? 0}
              title={`Vista previa de ${definition.title}`}
              src={`/admin/vista-previa/${section}`}
              className="h-[70vh] w-full max-w-[25rem] rounded-2xl border-4 border-tierra-profunda bg-hoja"
            />
          </div>
        </div>
      </div>

      <div className="cuaderno-acciones">
        <p role="status" className="min-w-0 flex-1 text-sm">
          {state.error ? (
            <span className="font-semibold text-rojo-arterial">{state.error}</span>
          ) : dirty ? (
            'Hay cambios sin guardar.'
          ) : state.done ? (
            MESSAGES[state.done]
          ) : hasDraft ? (
            'Hay un borrador sin publicar.'
          ) : (
            'Sin cambios pendientes.'
          )}
        </p>
        {hasDraft && (
          <button type="button" className="cuaderno-boton-suave" disabled={isSaving}
            onClick={() => {
              if (window.confirm('¿Descartar el borrador y volver a lo publicado?')) send('discard');
            }}>
            <Undo2 className="h-4 w-4" aria-hidden="true" /> Descartar
          </button>
        )}
        <button type="button" className="cuaderno-boton-suave" disabled={isSaving || !dirty} onClick={() => send('draft')}>
          <Save className="h-4 w-4" aria-hidden="true" /> Guardar borrador
        </button>
        <button type="button" className="cuaderno-boton" disabled={isSaving || (!dirty && !hasDraft)} onClick={() => send('publish')}>
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          Publicar
        </button>
      </div>
    </div>
  );
}
