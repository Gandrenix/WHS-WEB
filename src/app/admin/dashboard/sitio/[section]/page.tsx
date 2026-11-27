import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader, SectionEditor } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { SECTION_DEFINITIONS, getSiteDraft, isSectionId } from '@/entities/site-content/server';

export default async function SectionEditorPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  if (!isSectionId(section)) notFound();

  const definition = SECTION_DEFINITIONS[section];
  const draft = await getSiteDraft(section);

  return (
    <>
      <PageHeader
        title={definition.title}
        description={definition.description}
        action={
          <Link href="/admin/dashboard/sitio" className="cuaderno-boton-suave">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Todas las capas
          </Link>
        }
      />
      <SectionEditor
        key={section}
        section={section}
        definition={definition}
        saved={draft.content}
        hasDraft={draft.hasDraft}
      />
    </>
  );
}
