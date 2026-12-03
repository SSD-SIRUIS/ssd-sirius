// Présentation commune des réalisations (accueil, page Réalisations, fiches) :
// une phrase courte et un visuel réel pour chaque produit en ligne.
import { getProjects } from "@/lib/content";
import { getPortfolioLabel, isUndeliveredProject } from "@/lib/portfolio";
import type { CarteProjet, ProjetSecteur } from "../accueil/Realisations";

export const VITRINE: Record<string, { phrase: string; visuel: CarteProjet["visuel"] }> = {
  "flash-market": {
    phrase: "Acheter, vendre, payer par mobile money. Notre application, publiée sur iOS et Android.",
    visuel: { type: "telephone", src: "/realisations/flash-market/05-accueil.jpg", fond: "linear-gradient(160deg,#e9f7ef 0%,#cfeedd 100%)" },
  },
  malilink: {
    phrase: "La plateforme d'emploi qui relie candidats, employeurs et diaspora.",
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
export const ORDRE = ["flash-market", "malilink", "bama", "picasso-resolve", "mk-auto"];

export async function chargerVitrine(): Promise<{ projets: CarteProjet[]; secteurs: ProjetSecteur[] }> {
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
  const secteurs: ProjetSecteur[] = tous
    .filter((p) => isUndeliveredProject(p))
    .map((p) => ({ slug: p.slug, titre: p.title, categorie: p.category, etat: getPortfolioLabel(p), resume: p.headline || p.summary }));
  return { projets, secteurs };
}
