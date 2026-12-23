import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import { ArrowDown } from "lucide-react";
import { SITE } from "@/data/site";
import EnTetePage from "@/site/ui/EnTetePage";
import Realisations from "@/site/accueil/Realisations";
import ContactAccueil from "@/site/accueil/ContactAccueil";
import Apparition from "@/site/ui/Apparition";
import Demonstrations from "@/site/realisations/Demonstrations";
import { chargerVitrine } from "@/site/realisations/vitrine";

export const revalidate = 300;

export const metadata: Metadata = balises({
  titre: "Applications et logiciels développés par Sirius",
  description:
    "Flash Market, BAMA, MaliLink, Picasso Resolve, MK Auto : les applications mobiles, plateformes web et solutions métier développées par l'équipe Sirius.",
  chemin: "/realisations",
});

export default async function PageRealisations() {
  const { projets } = await chargerVitrine();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Réalisations SSD Sirius",
    itemListElement: projets.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/realisations/${p.slug}`, name: p.titre })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EnTetePage
        surtitre="Réalisations"
        titre={<>Nos <span className="text-bleu">réalisations.</span></>}
        chapeau="Des sites et des applications livrés, en ligne aujourd'hui. Et des démonstrations à essayer."
      >
        <a href="#demos" className="lien-fleche mt-5 min-h-11 text-[17px]">
          Essayer les démonstrations <ArrowDown className="size-4" />
        </a>
      </EnTetePage>
      <Realisations projets={projets} mode="page" />
      <Demonstrations />
      <section className="bg-doux py-24 md:py-32">
        <div className="conteneur grid gap-10 md:grid-cols-2 md:items-end">
          <Apparition>
            <h2 className="titre-section">Les projets confidentiels.</h2>
          </Apparition>
          <Apparition delai={0.1}>
            <p className="chapeau">
              Certains outils sont développés pour des organisations qui souhaitent rester discrètes : ils ne figurent pas sur ce site. Si vous le souhaitez, votre projet bénéficiera de la même confidentialité.
            </p>
          </Apparition>
        </div>
      </section>
      <ContactAccueil />
    </>
  );
}
