import { chargerVitrine } from "@/site/realisations/vitrine";
import { EXPERTISES } from "@/site/contenu";
import { SITE } from "@/data/site";
import { CIBLES } from "@/site/accueil/profils";

export default async function sitemap() {
  const base = SITE.url.replace(/\/$/, "");
  const now = new Date();

  const routes = ["", "/expertises", ...EXPERTISES.map((e) => `/expertises/${e.id}`), "/secteurs", "/realisations", "/approche", "/a-propos", "/contact", "/demo/gestion", "/demo/boutique", "/demo/institution", ...CIBLES.map((c) => `/pour/${c.slug}`), "/mentions-legales"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : 0.7,
    })
  );

  let projectRoutes = [];
  try {
    // Seules les réalisations livrées sont publiques.
    const { projets } = await chargerVitrine();
    projectRoutes = projets.map(({ slug }) => ({
      url: `${base}/realisations/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));
  } catch {
    // ignore
  }

  return [...routes, ...projectRoutes];
}
