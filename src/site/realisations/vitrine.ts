// Présentation commune des réalisations (accueil, page Réalisations, fiches) :
// une phrase courte et un visuel réel pour chaque produit en ligne.
import { getProjects } from "@/lib/content";
import { getPortfolioLabel, isUndeliveredProject } from "@/lib/portfolio";

export { isUndeliveredProject };
import type { CarteProjet } from "../accueil/Realisations";

// Captures des sites en ligne prises le 16/12/2026 (état actuel), à refaire après chaque refonte d'un projet.
export const VITRINE: Record<string, { phrase: string; visuel: CarteProjet["visuel"] }> = {
  "flash-market": {
    phrase: "Petites annonces, boutiques de professionnels et paiement Mobile Money. Notre application, publiée sur iOS et Android.",
    visuel: { type: "telephone", src: "/realisations/flash-market/ecran-01-accueil.jpg", fond: "linear-gradient(160deg,#e9f7ef 0%,#cfeedd 100%)" },
  },
  malilink: {
    phrase: "Une plateforme de recrutement qui met en relation les candidats du Mali, diaspora comprise, et les entreprises qui recrutent.",
    visuel: { type: "ecran", src: "/realisations/malilink/site-ordi.jpg", fond: "linear-gradient(160deg,#eef3ff 0%,#dfe8ff 100%)" },
  },
  bama: {
    phrase: "Boutiques et restaurants de Bamako, paiement Orange Money et livraison remise contre un code.",
    visuel: { type: "ecran", src: "/realisations/bama/site-ordi.jpg", fond: "linear-gradient(160deg,#e8f7f5 0%,#cdeee9 100%)" },
  },
  "picasso-resolve": {
    phrase: "Une photo de produit devient un visuel de studio, prêt pour une boutique en ligne, grâce à l'IA.",
    visuel: { type: "ecran", src: "/realisations/picasso-resolve/site-ordi.jpg", fond: "linear-gradient(160deg,#f3f3f5 0%,#e4e4ea 100%)" },
  },
  "mk-auto": {
    phrase: "Des véhicules inspectés au Canada, livrés au Mali, au Sénégal et en Côte d'Ivoire.",
    visuel: { type: "ecran", src: "/realisations/mk-auto/site-ordi.jpg", fond: "linear-gradient(160deg,#f4efe6 0%,#e6d9c3 100%)" },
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
      visuel: v?.visuel || { type: "image", src: p.cover_url || p.card_image || "/realisations/flash-market/ecran-01-accueil.jpg" },
    };
  });
  return { projets };
}
