import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { SectionPreview } from '@/features/landing';
import { getSiteDraft, isSectionId } from '@/entities/site-content/server';

export const metadata: Metadata = {
  title: 'Vista previa',
  robots: { index: false, follow: false },
};

/** Una sección con su borrador, tal como se vería publicada. Solo para administradores. */
export default async function PreviewPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  if (!isSectionId(section)) notFound();

  if (section === 'superficie') {
    const { content } = await getSiteDraft('superficie');
    return <SectionPreview section="superficie" content={content} />;
  }

  const { content } = await getSiteDraft('servicios');
  return <SectionPreview section="servicios" content={content} />;
}
