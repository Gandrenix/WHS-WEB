import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { PageHeader, ProjectList } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getAllProjects } from '@/entities/project/server';

export default async function WorksPage() {
  await requireAdmin();
  const projects = await getAllProjects();
  // La lista no necesita los manuscritos.
  const lightweight = projects.map((project) => ({ ...project, markdown_content: undefined }));

  return (
    <>
      <PageHeader
        art="obras"
        title="Obras"
        description="Lo que se muestra en el catálogo: fichas, portadas, documentos y capítulos."
        action={
          <Link href="/admin/dashboard/nuevo" className="cuaderno-boton">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Registrar obra
          </Link>
        }
      />
      <ProjectList projects={lightweight} />
    </>
  );
}
