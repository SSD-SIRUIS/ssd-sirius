import type { Metadata } from "next";
import { SITE } from "@/data/site";
import EnTetePage from "@/site/ui/EnTetePage";
import Realisations from "@/site/accueil/Realisations";
import ContactAccueil from "@/site/accueil/ContactAccueil";
import Apparition from "@/site/ui/Apparition";
import { chargerVitrine } from "@/site/realisations/vitrine";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Réalisations",
  description: "Plateformes web, applications mobiles et SaaS conçus et développés par SSD Sirius : MaliLink, Flash Market, BAMA Mali, Picasso Resolve, MK Auto.",
  alternates: { canonical: "/realisations" },
  openGraph: { title: "Réalisations — SSD Sirius", url: "/realisations", siteName: SITE.legalName, locale: SITE.locale },
};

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
        titre={<>Des produits livrés. <span className="accent-serif text-bleu">Ouvrez-les.</span></>}
        chapeau="Plateformes, applications mobiles et SaaS conçus et développés par SSD Sirius. Chacun fonctionne aujourd'hui : ouvrez le site, installez l'application."
      />
      <Realisations projets={projets} mode="page" />
      <section className="bg-doux py-24 md:py-32">
        <div className="conteneur grid gap-10 md:grid-cols-2 md:items-end">
          <Apparition>
            <h2 className="titre-section">Ce que vous ne verrez pas ici.</h2>
          </Apparition>
          <Apparition delai={0.1}>
            <p className="chapeau">
              Les outils que nous développons sous confidentialité pour des organisations n&apos;apparaissent nulle part sur ce site, sous aucune forme. Votre projet suivra la même règle.
            </p>
          </Apparition>
        </div>
      </section>
      <ContactAccueil />
    </>
  );
}
