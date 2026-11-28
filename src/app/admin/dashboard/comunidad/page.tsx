import Link from 'next/link';
import { Mail } from 'lucide-react';
import { CommunityModerationList, PageHeader } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getCommentsForModeration } from '@/entities/comment/server';

export default async function CommunityPage() {
  await requireAdmin();
  const { comments, hasMore } = await getCommentsForModeration();

  return (
    <>
      <PageHeader
        art="buzon"
        title="Comentarios"
        description="Lo que dejan en las obras, del más reciente al más antiguo."
        action={
          <Link href="/admin/dashboard/buzon" className="cuaderno-boton-suave">
            <Mail className="h-4 w-4" aria-hidden="true" />
            Mensajes del formulario
          </Link>
        }
      />
      <CommunityModerationList initialComments={comments} initialHasMore={hasMore} />
    </>
  );
}
