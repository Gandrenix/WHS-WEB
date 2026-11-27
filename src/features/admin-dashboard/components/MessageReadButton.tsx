'use client';
// Client: marca un mensaje como leído o pendiente y muestra el resultado.

import { useActionState } from 'react';
import { Loader2, Mail, MailOpen } from 'lucide-react';
import { setMessageReadAction } from '../actions/message.actions';
import type { ActionResponse } from '../actions/project.actions';

const initialState: ActionResponse = { error: null };

export function MessageReadButton({ messageId, isRead }: { messageId: string; isRead: boolean }) {
  const [state, formAction, isPending] = useActionState(setMessageReadAction, initialState);
  const Icon = isPending ? Loader2 : isRead ? Mail : MailOpen;

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="message_id" value={messageId} />
      <input type="hidden" name="is_read" value={String(!isRead)} />
      <button type="submit" disabled={isPending} className="cuaderno-boton-suave">
        <Icon className={`h-4 w-4 ${isPending ? 'animate-spin' : ''}`} aria-hidden="true" />
        {isRead ? 'Marcar pendiente' : 'Marcar leído'}
      </button>
      {state.error && (
        <span role="alert" className="text-xs font-semibold text-rojo-arterial">
          {state.error}
        </span>
      )}
    </form>
  );
}
