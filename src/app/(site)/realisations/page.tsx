import type { Metadata } from "next";
import { SITE } from "@/data/site";
import EnTetePage from "@/site/ui/EnTetePage";
import Realisations from "@/site/accueil/Realisations";
import Echange from "@/site/accueil/Echange";
import Apparition from "@/site/ui/Apparition";
import { chargerVitrine } from "@/site/realisations/vitrine";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Réalisations",
  description: "Applications, plateformes et outils conçus par SSD Sirius : en ligne et vérifiables, puis les solutions sectorielles en préparation, avec leur état réel.",
  alternates: { canonical: "/realisations" },
  openGraph: { title: "Réalisations — SSD Sirius", url: "/realisations", siteName: SITE.legalName, locale: SITE.locale },
};

export default async function PageRealisations() {
  const { projets, secteurs } = await chargerVitrine();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Réalisations SSD Sirius",
    itemListElement: [...projets, ...secteurs].map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE.url}/realisations/${p.slug}`, name: p.titre })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EnTetePage
        surtitre="Réalisations"
        titre={<>Des produits en ligne. <span className="text-gris-clair">Ouvrez-les.</span></>}
        chapeau="Chaque réalisation ci-dessous fonctionne aujourd'hui : installez l'application, ouvrez le site. Les solutions sectorielles sont présentées avec leur état réel, sans rien embellir."
      />
      <Realisations projets={projets} secteurs={secteurs} mode="page" />
      <section className="bg-doux py-24 md:py-32">
        <div className="conteneur grid gap-10 md:grid-cols-2 md:items-end">
          <Apparition>
            <h2 className="titre-section">Votre projet reste confidentiel.</h2>
          </Apparition>
          <Apparition delai={0.1}>
            <p className="chapeau">
              Le nom de votre organisation, vos écrans et vos données ne sont publiés qu&apos;avec votre accord. Une étude de cas peut présenter le besoin et le travail réalisé en masquant les informations sensibles.
            </p>
          </Apparition>
        </div>
      </section>
      <Echange />
    </>
  );
}
