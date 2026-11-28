'use client';
// Client: diálogo de contacto. El borrador vive aquí para sobrevivir a errores y cierres.

import { useActionState, useCallback, useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { X, Loader2, CheckCircle2, Mail } from 'lucide-react';
import { sendContactMessageAction, type ContactActionResponse } from '../actions/contact.actions';

export interface ContactModalProps {
  /** Clase del botón disparador, para que cada sitio de uso (Footer, Resurface...) mantenga su propio estilo. */
  triggerClassName?: string;
  triggerLabel?: string;
}

const initialState: ContactActionResponse = { error: null };
const emptyDraft = { name: '', email: '', message: '' };
type Draft = typeof emptyDraft;

const labelClass = 'block mb-1.5 text-[11px] font-bold text-[#F2EDE4]/80 uppercase tracking-wider';
const fieldClass = 'w-full p-3 border border-white/20 bg-black/60 text-white rounded-xl focus:border-[#8B2FE0] focus:outline-none text-xs';

/** Si la red falla, la acción lanza: se convierte en un error visible en vez de tumbar la página. */
async function send(previous: ContactActionResponse, data: FormData): Promise<ContactActionResponse> {
  try {
    return await sendContactMessageAction(previous, data);
  } catch {
    return { error: 'No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo.' };
  }
}

interface ContactFormProps {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onClose: () => void;
}

/** Se monta en cada apertura, así cada una empieza sin el resultado del envío anterior. */
function ContactForm({ draft, onChange, onClose }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(send, initialState);
  const id = useId();

  useEffect(() => {
    if (!state.success) return;
    onChange(emptyDraft);
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [state, onChange, onClose]);

  if (state.success) {
    return (
      <div className="py-8 flex flex-col items-center text-center gap-3" role="status">
        <CheckCircle2 className="w-10 h-10 text-[#7ED957]" />
        <p className="text-white font-bold text-sm">¡Mensaje enviado!</p>
        <p className="text-[#F2EDE4]/70 text-xs font-sans">Te responderemos pronto a tu correo.</p>
        {/* El formulario desaparece: el foco pasa a la salida para no perderse. */}
        <button type="button" autoFocus onClick={onClose}
          className="mt-2 px-5 py-2 rounded-xl border border-white/25 text-white text-xs font-bold uppercase tracking-widest hover:border-[#C084FC] cursor-pointer">
          Cerrar
        </button>
      </div>
    );
  }

  const field = (name: keyof Draft) => ({
    id: `${id}-${name}`,
    name,
    required: true,
    value: draft[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...draft, [name]: event.target.value }),
  });

  return (
    <form action={formAction} className="space-y-4">
      {/* Honeypot: campo invisible para humanos (los bots que rellenan
          todos los inputs de un form sí lo completan). No usar
          display:none/visibility:hidden porque algunos bots los
          detectan y los saltan; en cambio se saca de pantalla. */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off"
        className="absolute -left-[9999px] w-px h-px opacity-0" aria-hidden="true" />

      {state.error && (
        <div role="alert" className="p-3 bg-[#7A1220]/40 border border-[#7A1220] rounded-xl text-white text-xs font-bold">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor={`${id}-name`} className={labelClass}>Nombre</label>
        <input type="text" autoComplete="name" placeholder="Tu nombre" className={fieldClass} {...field('name')} />
      </div>

      <div>
        <label htmlFor={`${id}-email`} className={labelClass}>Correo electrónico</label>
        <input type="email" autoComplete="email" placeholder="tu@correo.com" className={fieldClass} {...field('email')} />
      </div>

      <div>
        <label htmlFor={`${id}-message`} className={labelClass}>Cuéntanos sobre tu proyecto</label>
        <textarea rows={5} placeholder="¿Qué tienes en mente?" className={`${fieldClass} resize-none font-sans`} {...field('message')} />
      </div>

      <button type="submit" disabled={isPending}
        className="w-full bg-[#8B2FE0] hover:bg-[#C084FC] text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50">
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" aria-label="Enviando" /> : 'ENVIAR MENSAJE →'}
      </button>
    </form>
  );
}

export function ContactModal({
  triggerClassName = 'inline-block mt-3 px-4 py-2 rounded-lg bg-[#8B2FE0] text-white font-bold hover:bg-[#8B2FE0]/90 transition-all shadow-sm',
  triggerLabel = 'HABLEMOS DE TU PROYECTO →',
}: ContactModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // showModal atrapa el foco y atiende Escape; al cerrar, el foco vuelve al disparador.
  useEffect(() => {
    if (isOpen) dialogRef.current?.showModal();
  }, [isOpen]);

  const close = useCallback(() => dialogRef.current?.close(), []);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={triggerClassName} aria-haspopup="dialog">
        {triggerLabel}
      </button>

      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        className="m-auto w-[calc(100vw-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[#8B2FE0] bg-[#120A08] p-0 text-left font-mono text-white shadow-2xl backdrop:bg-black/85 backdrop:backdrop-blur-md"
      >
        {isOpen && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <span id={titleId} className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#C084FC]" /> HABLEMOS DE TU PROYECTO
              </span>
              <button type="button" onClick={close} className="p-1 text-[#F2EDE4]/60 hover:text-white cursor-pointer" aria-label="Cerrar">
                <X className="w-5 h-5" />
              </button>
            </div>
            <ContactForm draft={draft} onChange={setDraft} onClose={close} />
          </div>
        )}
      </dialog>
    </>
  );
}
