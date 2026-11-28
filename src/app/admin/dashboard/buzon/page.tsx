import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { MessagesList, PageHeader } from '@/features/admin-dashboard';
import { getContactMessages, requireAdmin } from '@/features/admin-dashboard/server';

export default async function InboxPage() {
  await requireAdmin();
  const messages = await getContactMessages();

  return (
    <>
      <PageHeader
        art="buzon"
        title="Buzón"
        description="Lo que escriben desde el formulario de contacto."
        action={
          <Link href="/admin/dashboard/comunidad" className="cuaderno-boton-suave">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Comentarios en las obras
          </Link>
        }
      />
      <MessagesList messages={messages} />
    </>
  );
}
