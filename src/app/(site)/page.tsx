import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import PageAccueil from "@/site/accueil/PageAccueil";

export const revalidate = 300;

export const metadata: Metadata = balises({
  titre: "Développement logiciel et applications au Mali | Sirius",
  description:
    "Applications mobiles, plateformes web et logiciels de gestion sur mesure pour les entreprises du Mali et d'Afrique de l'Ouest. Entreprise malienne, échanges en visio.",
  chemin: "/",
});

export default function Accueil() {
  return <PageAccueil />;
}
