import { getSpecimenCards } from '@/entities/specimen-card/server';
import { getFooterSocialLinks } from '@/entities/footer-social-link/server';
import { getRecentProjects } from '@/entities/project/server';
import { getAllSiteContent } from '@/entities/site-content/server';
import { HomeClient, RecentDig } from '@/features/landing';
import { ContactModal } from '@/features/contact';

export default async function Home() {
  const [content, specimenCards, socialLinks, recentWorks] = await Promise.all([
    getAllSiteContent(),
    getSpecimenCards(),
    getFooterSocialLinks(),
    getRecentProjects(3),
  ]);

  return (
    <HomeClient
      content={content}
      specimenCards={specimenCards}
      socialLinks={socialLinks}
      recentDig={<RecentDig works={recentWorks} />}
      contactButton={<ContactModal />}
    />
  );
}