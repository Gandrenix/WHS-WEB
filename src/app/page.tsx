import { getSpecimenCards } from '@/entities/specimen-card/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';
import { getRecentProjects } from '@/entities/project/server';
import { HomeClient, RecentDig } from '@/features/landing';
import { ContactModal } from '@/features/contact';

export default async function Home() {
  const [specimenCards, socialLinks, recentWorks] = await Promise.all([
    getSpecimenCards(),
    getFooterSocialLinks(),
    getRecentProjects(3),
  ]);

  return (
    <HomeClient
      specimenCards={specimenCards}
      socialLinks={socialLinks}
      recentDig={<RecentDig works={recentWorks} />}
      contactButton={<ContactModal />}
    />
  );
}