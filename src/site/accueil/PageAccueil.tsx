import { chargerVitrine } from "../realisations/vitrine";
import Ouverture from "./Ouverture";
import PhraseDefilante from "./PhraseDefilante";
import PreuveFlash from "./PreuveFlash";
import QrFlash from "./QrFlash";
import SavoirFaire from "./SavoirFaire";
import Region from "./Region";
import Realisations from "./Realisations";
import Equipe from "./Equipe";
import Echange from "./Echange";
import type { IdProfil } from "./profils";

export default async function PageAccueil({ debut, fin, profil, variante, message }: { debut: string; fin: string; profil?: IdProfil; variante?: string; message?: string }) {
  const { projets, secteurs } = await chargerVitrine();

  return (
    <>
      <Ouverture debut={debut} fin={fin} profilInitial={profil} variante={variante} />
      <PhraseDefilante texte="Nous ne vendons pas des sites. Nous construisons des outils qui travaillent pour vous, chaque jour." accent={["outils", "travaillent"]} />
      <PreuveFlash qr={<QrFlash />} />
      <SavoirFaire />
      <Region />
      <Realisations projets={projets} secteurs={secteurs} />
      <Equipe />
      <Echange message={message} />
    </>
  );
}
