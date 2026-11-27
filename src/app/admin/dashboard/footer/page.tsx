import { FooterLinksManager, PageHeader } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';

export default async function FooterAdminPage() {
  await requireAdmin();
  const links = await getFooterSocialLinks();

  return (
    <>
      <PageHeader
        title="Pie de página"
        description="Los enlaces de «Encuéntranos» al final de la portada: texto y dirección."
      />
      <FooterLinksManager links={links} />
    </>
  );
}
