import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { SectionPreview } from '@/features/landing';
import { getAllSiteContent, getSiteDraft, isSectionId } from '@/entities/site-content/server';
import { getSpecimenCards } from '@/entities/specimen-card/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';

export const metadata: Metadata = {
  title: 'Vista previa',
  robots: { index: false, follow: false },
};

/** Una sección con su borrador, tal como se vería publicada. Solo para administradores. */
export default async function PreviewPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  if (!isSectionId(section)) notFound();

  const [published, draft, specimenCards, socialLinks] = await Promise.all([
    getAllSiteContent(),
    getSiteDraft(section),
    getSpecimenCards(),
    getFooterSocialLinks(),
  ]);

  return (
    <SectionPreview
      section={section}
      content={{ ...published, [section]: draft.content }}
      specimenCards={specimenCards}
      socialLinks={socialLinks}
    />
  );
}
