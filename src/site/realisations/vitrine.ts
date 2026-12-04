// Présentation commune des réalisations (accueil, page Réalisations, fiches) :
// une phrase courte et un visuel réel pour chaque produit en ligne.
import { getProjects } from "@/lib/content";
import { getPortfolioLabel, isUndeliveredProject } from "@/lib/portfolio";

export { isUndeliveredProject };
import type { CarteProjet } from "../accueil/Realisations";

export const VITRINE: Record<string, { phrase: string; visuel: CarteProjet["visuel"] }> = {
  "flash-market": {
    phrase: "Acheter, vendre, payer par mobile money. Notre application, publiée sur iOS et Android.",
    visuel: { type: "telephone", src: "/realisations/flash-market/05-accueil.jpg", fond: "linear-gradient(160deg,#e9f7ef 0%,#cfeedd 100%)" },
  },
  malilink: {
    phrase: "Une plateforme à l'échelle nationale qui met en relation fondateurs et chercheurs d'emploi.",
    visuel: { type: "ecran", src: "/realisations/malilink/01-accueil.jpg", fond: "linear-gradient(160deg,#eef3ff 0%,#dfe8ff 100%)" },
  },
  bama: {
    phrase: "Boutiques et restaurants vérifiés, livraison remise contre un code.",
    visuel: { type: "telephone", src: "/realisations/bama/01-accueil.jpeg", fond: "linear-gradient(160deg,#fff4e8 0%,#ffe6cc 100%)" },
  },
  "picasso-resolve": {
    phrase: "Une photo de produit devient un visuel de studio, grâce à l'intelligence artificielle.",
    visuel: { type: "image", src: "/realisations/picasso-resolve/03-mise-en-scene.jpg" },
  },
  "mk-auto": {
    phrase: "Des véhicules du Canada vers l'Afrique de l'Ouest, avec un parcours clair.",
    visuel: { type: "image", src: "/realisations/mk-auto/hero-car-bg.png" },
  },
};
export const ORDRE = ["malilink", "flash-market", "bama", "picasso-resolve", "mk-auto"];

// Seuls les produits livrés et publiables apparaissent sur le site public
// (décision du 04/12/2026, cahier des charges §5) : aucun projet à l'étude.
export async function chargerVitrine(): Promise<{ projets: CarteProjet[] }> {
  const tous = await getProjects();
  const enLigne = tous.filter((p) => !isUndeliveredProject(p));
  const ordonnes = [...ORDRE.map((s) => enLigne.find((p) => p.slug === s)).filter(Boolean), ...enLigne.filter((p) => !ORDRE.includes(p.slug))];
  const projets: CarteProjet[] = ordonnes.map((p) => {
    const v = VITRINE[p.slug];
    return {
      slug: p.slug,
      titre: p.title,
      categorie: p.category || getPortfolioLabel(p),
      phrase: v?.phrase || p.summary,
      lien: p.link_url || undefined,
      libelleLien: p.slug === "flash-market" ? "Installer l'application" : "Voir en ligne",
      visuel: v?.visuel || { type: "image", src: p.cover_url || p.card_image || "/realisations/flash-market/05-accueil.jpg" },
    };
  });
  return { projets };
}
