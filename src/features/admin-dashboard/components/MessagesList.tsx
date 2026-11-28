import Image from 'next/image';
import { Reply } from 'lucide-react';
import { formatRelativeTime } from '@/shared/lib/formatRelativeTime';
import type { ContactMessage } from '../types';
import { MessageReadButton } from './MessageReadButton';
import { PANEL_ART } from './PageHeader';

export function MessagesList({ messages }: { messages: ContactMessage[] }) {
  if (messages.length === 0) {
    return (
      <div className="cuaderno-vacio">
        <Image src={PANEL_ART.buzon} alt="" width={400} height={400} sizes="208px" className="mx-auto mb-3 w-52 rounded-xl" />
        Todavía no ha llegado ningún mensaje por el formulario.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {messages.map((item) => (
        <li key={item.id} className={`cuaderno-ficha p-5 ${item.is_read ? '' : 'cuaderno-ficha-pendiente'}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-fraunces text-xl font-semibold">{item.name}</h2>
            <p className="font-mono text-xs text-tinta/70">
              {item.is_read ? 'Leído' : 'Sin leer'} · {formatRelativeTime(item.created_at)}
            </p>
          </div>
          <p className="mt-1 break-all font-mono text-xs text-tinta/75">{item.email}</p>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{item.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${item.email}?subject=${encodeURIComponent('Tu mensaje a Wiener Hound Studios')}`}
              className="cuaderno-boton"
            >
              <Reply className="h-4 w-4" aria-hidden="true" />
              Responder por correo
            </a>
            <MessageReadButton messageId={item.id} isRead={item.is_read} />
          </div>
        </li>
      ))}
    </ul>
  );
}
