import HeroSimple from "./HeroSimple";
import Realisations from "./Realisations";
import ContactSimple from "./ContactSimple";
import { chargerVitrine } from "../realisations/vitrine";

// L'accueil minimaliste (décision du 16/12/2026) : trois blocs, un seul parcours.
// Qui nous sommes → la preuve (trois projets livrés) → comment nous joindre.
// Le détail (méthode, secteurs, équipe) vit sur les pages Réalisations, Tarifs et À propos.
// Le héros montre MK Auto : ici, trois autres projets livrés.
const VEDETTES = ["malilink", "bama", "picasso-resolve"];

export default async function PageAccueil() {
  const { projets } = await chargerVitrine();
  const vedettes = VEDETTES.map((s) => projets.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const affiches = vedettes.length === 3 ? vedettes : projets.slice(0, 3);
  return (
    <>
      <HeroSimple />
      <Realisations projets={affiches} />
      <ContactSimple />
    </>
  );
}
