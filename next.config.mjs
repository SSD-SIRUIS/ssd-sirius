/** @type {import('next').NextConfig} */
const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : null;
  } catch {
    return null;
  }
})();

const nextConfig = {
  // Conteneur reproductible pour Google Cloud Run
  output: "standalone",
  // Dossier de build : surchargeable pour lancer un second `next dev`
  // en parallèle (scripts/dev-crm-local.mjs) sans conflit de verrou.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  redirects() {
    // Anciennes fiches et projets sectoriels non livrés : retirés du site public.
    return [
      "impot-mali",
      "pharmastock",
      "ai-for-cloud",
      "agricollect",
      "transittrack",
      "sirasecure",
      "concept-gestion-stocks",
      "concept-suivi-clients-devis",
      "concept-reservation-rendez-vous",
      "concept-support-informatique",
      "concept-automatisation-rapports",
    ].map((slug) => ({
      source: `/realisations/${slug}`,
      destination: "/realisations",
      permanent: true,
    })).concat([
      // Un seul domaine : www renvoie vers le domaine nu.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.sirius-mali.tech" }],
        destination: "https://sirius-mali.tech/:path*",
        permanent: true,
      },
      // Pages remplacées lors de la refonte de décembre 2026.
      { source: "/services", destination: "/expertises", permanent: true },
      // Démonstrations retirées (décembre 2026) : école -> pharmacie, boutique -> restaurant.
      { source: "/pour/ecole", destination: "/pour/entreprise", permanent: true },
      { source: "/pour/boutique", destination: "/pour/restaurant", permanent: true },
      { source: "/garanties", destination: "/a-propos", permanent: true },
    ]);
  },
  images: {
    // Supabase Storage + placeholders distants éventuels
    remotePatterns: [
      ...(supabaseHost
        ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
