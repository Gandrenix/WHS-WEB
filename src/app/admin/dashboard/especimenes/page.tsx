import { PageHeader, SpecimenCardsManager } from '@/features/admin-dashboard';
import { requireAdmin } from '@/features/admin-dashboard/server';
import { getSpecimenCards } from '@/entities/specimen-card/server';

export default async function SpecimenCardsPage() {
  await requireAdmin();
  const cards = await getSpecimenCards();

  return (
    <>
      <PageHeader
        title="Fichas de Strata I"
        description="Las fichas de espécimen de la sección de salud y bioinformática, con su texto e imagen."
      />
      <SpecimenCardsManager cards={cards} />
    </>
  );
}
