import { getSpecimenCards } from '@/entities/specimen-card/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';
import { getRecentProjects } from '@/entities/project/server';
import { getSiteContent } from '@/entities/site-content/server';
import { HomeClient, RecentDig } from '@/features/landing';
import { ContactModal } from '@/features/contact';

export default async function Home() {
  const [surface, services, specimenCards, socialLinks, recentWorks] = await Promise.all([
    getSiteContent('superficie'),
    getSiteContent('servicios'),
    getSpecimenCards(),
    getFooterSocialLinks(),
    getRecentProjects(3),
  ]);

  return (
    <HomeClient
      surface={surface}
      services={services}
      specimenCards={specimenCards}
      socialLinks={socialLinks}
      recentDig={<RecentDig works={recentWorks} />}
      contactButton={<ContactModal />}
    />
  );
}