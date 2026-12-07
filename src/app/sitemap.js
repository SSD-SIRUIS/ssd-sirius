import { chargerVitrine } from "@/site/realisations/vitrine";
import { EXPERTISES } from "@/site/contenu";
import { SITE } from "@/data/site";

// Les pages en noindex (/pour/*, mentions légales) n'y figurent pas.
export default async function sitemap() {
  const base = SITE.url.replace(/\/$/, "");
  const now = new Date();

  const routes = ["", "/expertises", ...EXPERTISES.map((e) => `/expertises/${e.id}`), "/secteurs", "/realisations", "/approche", "/tarifs", "/a-propos", "/contact", "/demo/gestion", "/demo/boutique", "/demo/institution"].map(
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
