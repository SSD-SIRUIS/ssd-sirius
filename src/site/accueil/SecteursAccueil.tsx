import { SECTEURS } from "../contenu";
import BlocSecteur from "../contenu/BlocSecteur";
import Apparition from "../ui/Apparition";

// Section 04 — Les secteurs, institutions et ONG en premier.
export default function SecteursAccueil() {
  return (
    <section className="bg-white py-28 md:py-36" aria-labelledby="secteurs-titre">
      <div className="conteneur">
        <Apparition className="max-w-3xl">
          <p className="surtitre">Secteurs</p>
          <h2 id="secteurs-titre" className="titre-section mt-3">
            Votre contexte, <span className="accent-serif">compris</span> avant d&apos;être codé.
          </h2>
          <p className="chapeau mt-5">Un ministère, une ONG, une pharmacie et une boutique n&apos;ont pas les mêmes contraintes. Nous partons des vôtres.</p>
        </Apparition>
        <div className="mt-16">
          {SECTEURS.map((s, i) => <BlocSecteur key={s.id} s={s} i={i} />)}
        </div>
      </div>
    </section>
  );
}
