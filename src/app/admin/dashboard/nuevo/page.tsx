import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader, ProjectForm } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getAllProjects } from '@/entities/project/server';

export default async function WorkEditorPage() {
  await requireAdmin();
  const projects = await getAllProjects();

  return (
    <>
      <PageHeader
        art="obras"
        title="Obra"
        description="Registra una obra, edítala o trabaja sus capítulos."
        action={
          <Link href="/admin/dashboard/obras" className="cuaderno-boton-suave">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Todas las obras
          </Link>
        }
      />
      <ProjectForm projects={projects} />
    </>
  );
}
