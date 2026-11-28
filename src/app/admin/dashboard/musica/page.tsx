import { MusicManager, PageHeader } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getSongs } from '@/entities/song/server';

export default async function MusicAdminPage() {
  await requireAdmin();
  const songs = await getSongs();

  return (
    <>
      <PageHeader
        art="obras"
        title="Archivo · Música"
        description="Las canciones del reproductor: súbelas, ordénalas y elige la principal."
      />
      <MusicManager songs={songs} />
    </>
  );
}
