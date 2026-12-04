import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import MethodeAccueil from "@/site/accueil/MethodeAccueil";
import ContactAccueil from "@/site/accueil/ContactAccueil";

export const metadata: Metadata = balises({
  titre: "Méthode de travail, suivi et maintenance | Sirius",
  description:
    "Cadrage, maquettes, développement par étapes, tests, mise en ligne et maintenance : comment Sirius conduit votre projet, avant et après la livraison.",
  chemin: "/approche",
});

const PRINCIPES = [
  { titre: "Vous validez avant que nous construisions", texte: "Les écrans et les règles de gestion sont validés sur maquette. Le développement commence quand le parcours est clair pour tout le monde." },
  { titre: "Vous voyez l'avancement", texte: "Le produit est livré par étapes sur un environnement de démonstration. Pas d'effet tunnel de plusieurs mois." },
  { titre: "La confidentialité par défaut", texte: "Vos données, vos documents et vos écrans restent les vôtres. Rien n'est publié sans votre accord écrit." },
  { titre: "Ce qui est livré vous appartient", texte: "Les accès d'administration, les données et la documentation d'utilisation vous sont remis." },
];

const VOUS = [
  "Une personne référente côté organisation, disponible pour les validations",
  "Vos documents existants : formulaires, fichiers, procédures",
  "L'accès à quelques futurs utilisateurs pour les tests",
];

export default function PageApproche() {
  return (
    <>
      <EnTetePage
        surtitre="Notre approche"
        titre={<>De la première réunion à la <span className="accent-serif text-bleu">mise en service</span>.</>}
        chapeau="Une organisation exigeante a besoin de savoir comment son projet sera conduit, qui décide, et ce qui se passe une fois l'outil en ligne. Voici notre façon de travailler."
      />
      <section className="bg-white pb-24">
        <div className="conteneur grid gap-4 md:grid-cols-2">
          {PRINCIPES.map((p, i) => (
            <Apparition key={p.titre} delai={(i % 2) * 0.06} className="rounded-[24px] bg-doux p-8">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{p.titre}</h2>
              <p className="mt-3 text-[17px] leading-relaxed text-gris">{p.texte}</p>
            </Apparition>
          ))}
        </div>
      </section>
      <MethodeAccueil complet />
      <section className="bg-white py-24">
        <div className="conteneur grid gap-10 lg:grid-cols-12">
          <Apparition className="lg:col-span-5"><h2 className="titre-moyen">Ce dont nous avons besoin de votre côté</h2></Apparition>
          <Apparition delai={0.06} className="lg:col-span-7">
            <ul className="divide-y divide-ligne border-y border-ligne">
              {VOUS.map((v) => <li key={v} className="py-4 text-[18px]">{v}</li>)}
            </ul>
          </Apparition>
        </div>
      </section>
      <ContactAccueil />
    </>
  );
}
