import { notFound } from "next/navigation";
import PageAccueil from "@/site/accueil/PageAccueil";
import { CIBLES } from "@/site/accueil/profils";

// Liens personnalisés des e-mails de prospection : /pour/pharmacie, /pour/institution…
// Même parcours que l'accueil, avec le titre et la démonstration du métier visé.
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return CIBLES.map((c) => ({ cible: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ cible: string }> }) {
  const { cible } = await params;
  const c = CIBLES.find((x) => x.slug === cible);
  if (!c) return {};
  return { title: c.titrePage, description: c.description, alternates: { canonical: `/pour/${c.slug}` } };
}

export default async function Pour({ params }: { params: Promise<{ cible: string }> }) {
  const { cible } = await params;
  const c = CIBLES.find((x) => x.slug === cible);
  if (!c) notFound();
  const message = `Bonjour SSD Sirius, j'ai essayé votre démonstration (${c.titrePage.toLowerCase()}) et j'aimerais vous parler de mon projet.`;
  return <PageAccueil debut={c.debut} fin={c.fin} profil={c.profil} variante={c.variante} message={message} />;
}
