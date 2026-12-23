import { balises } from "@/lib/seo";
import { notFound } from "next/navigation";
import Ouverture from "@/site/accueil/Ouverture";
import Realisations from "@/site/accueil/Realisations";
import ContactAccueil from "@/site/accueil/ContactAccueil";
import { chargerVitrine } from "@/site/realisations/vitrine";
import { CIBLES } from "@/site/accueil/profils";

// Liens personnalisés des e-mails de prospection : /pour/pharmacie, /pour/institution…
// Une page d'atterrissage par métier : la démonstration du métier visé s'ouvre au
// défilement, puis nos réalisations et le contact.
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return CIBLES.map((c) => ({ cible: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ cible: string }> }) {
  const { cible } = await params;
  const c = CIBLES.find((x) => x.slug === cible);
  if (!c) return {};
  // Pages d'atterrissage des e-mails de prospection, proches les unes des autres :
  // accessibles par lien, mais hors index pour éviter le contenu quasi dupliqué.
  return balises({ titre: `${c.titrePage} | Sirius`, description: c.description, chemin: `/pour/${c.slug}`, index: false });
}

export default async function Pour({ params }: { params: Promise<{ cible: string }> }) {
  const { cible } = await params;
  const c = CIBLES.find((x) => x.slug === cible);
  if (!c) notFound();
  const message = `Bonjour SSD Sirius, j'ai essayé votre démonstration (${c.titrePage.toLowerCase()}) et j'aimerais vous parler de mon projet.`;
  const { projets } = await chargerVitrine();
  return (
    <>
      <Ouverture debut={c.debut} fin={c.fin} profilInitial={c.profil} demoInitiale={c.demo} />
      <Realisations projets={projets} />
      <ContactAccueil message={message} />
    </>
  );
}
