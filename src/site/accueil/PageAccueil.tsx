import HeroStudio from "./HeroStudio";
import ExpertisesAccueil from "./ExpertisesAccueil";
import FilmComplexite from "../films/FilmComplexite";
import SecteursAccueil from "./SecteursAccueil";
import Realisations from "./Realisations";
import FilmMobile from "../films/FilmMobile";
import MethodeAccueil from "./MethodeAccueil";
import AproposAccueil from "./AproposAccueil";
import ContactAccueil from "./ContactAccueil";
import { chargerVitrine } from "../realisations/vitrine";

// L'accueil suit le storyboard du cahier des charges (§4) :
// identité → capacités → preuve institutionnelle → secteurs → réalisations
// → écosystème mobile → méthode → équipe → contact.
export default async function PageAccueil() {
  const { projets } = await chargerVitrine();
  return (
    <>
      <HeroStudio />
      <ExpertisesAccueil />
      <FilmComplexite />
      <SecteursAccueil />
      <Realisations projets={projets} />
      <FilmMobile />
      <MethodeAccueil />
      <AproposAccueil />
      <ContactAccueil />
    </>
  );
}
