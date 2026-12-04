// Balises de chaque page publique : title complet, meta description unique,
// canonical et Open Graph alignés (sinon les pages héritent de l'Open Graph de l'accueil).
// Titles et mots-clés : audit SEO du 04/12/2026.
import type { Metadata } from "next";
import { SITE } from "@/data/site";

export function balises({ titre, description, chemin, image, index = true }: {
  titre: string;
  description: string;
  chemin: string;
  image?: string;
  index?: boolean;
}): Metadata {
  return {
    title: { absolute: titre },
    description,
    alternates: { canonical: chemin },
    openGraph: {
      type: "website",
      title: titre,
      description,
      url: chemin,
      siteName: SITE.legalName,
      locale: SITE.locale,
      ...(image ? { images: [{ url: image, alt: titre }] } : {}),
    },
    twitter: { card: "summary_large_image", title: titre, description },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
