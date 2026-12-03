import PageAccueil from "@/site/accueil/PageAccueil";
import { ACCUEIL } from "@/site/accueil/profils";

export const revalidate = 300;

export default function Accueil() {
  return <PageAccueil debut={ACCUEIL.debut} fin={ACCUEIL.fin} profil="entreprise" />;
}
