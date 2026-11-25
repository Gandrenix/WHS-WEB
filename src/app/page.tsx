import { getSpecimenCards } from '@/entities/specimen-card/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';
import { HomeClient } from '@/features/landing';
import { ContactModal } from '@/features/contact';

export default async function Home() {
  const [specimenCards, socialLinks] = await Promise.all([
    getSpecimenCards(),
    getFooterSocialLinks(),
  ]);

  return (
    <HomeClient
      specimenCards={specimenCards}
      socialLinks={socialLinks}
      contactButton={<ContactModal />}
    />
  );
}