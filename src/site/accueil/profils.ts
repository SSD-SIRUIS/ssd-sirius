import type { IdDemo } from "../demos/meta";

// Les trois profils de visiteurs, et les liens personnalisés des e-mails de prospection.
export type IdProfil = "institution" | "entreprise" | "commerce";

export const PROFILS: { id: IdProfil; label: string; demo: IdDemo; ligne: string }[] = [
  { id: "institution", label: "Une institution", demo: "institution", ligne: "Ministères, agences, ONG : vos services et vos programmes, suivis en ligne." },
  { id: "entreprise", label: "Une entreprise", demo: "gestion", ligne: "Pharmacies, écoles, PME : votre activité pilotée d'un coup d'œil." },
  { id: "commerce", label: "Un commerce", demo: "boutique", ligne: "Cafés, restaurants, boutiques : vos clients commandent et paient en ligne." },
];

export type Cible = {
  slug: string;
  profil: IdProfil;
  variante?: string;
  debut: string;
  fin: string;
  titrePage: string;
  description: string;
};

export const ACCUEIL: Omit<Cible, "slug" | "profil"> = {
  debut: "Des outils",
  fin: "qui travaillent.",
  titrePage: "",
  description: "",
};

export const CIBLES: Cible[] = [
  { slug: "pharmacie", profil: "entreprise", variante: "pharmacie", debut: "Votre pharmacie,", fin: "sous contrôle.", titrePage: "Logiciel de gestion pour pharmacie", description: "Stocks, péremptions, ventes et paiements mobiles : essayez un outil de gestion de pharmacie conçu par SSD Sirius." },
  { slug: "ecole", profil: "entreprise", variante: "ecole", debut: "Votre école,", fin: "sans cahiers.", titrePage: "Logiciel de gestion scolaire", description: "Élèves, scolarité, reçus et relances : essayez un outil de gestion scolaire conçu par SSD Sirius." },
  { slug: "entreprise", profil: "entreprise", debut: "Votre entreprise,", fin: "pilotée.", titrePage: "Logiciel de gestion sur mesure", description: "Stocks, ventes, encaissements : essayez un outil de gestion conçu par SSD Sirius." },
  { slug: "restaurant", profil: "commerce", variante: "cafe", debut: "Votre restaurant,", fin: "ouvert en ligne.", titrePage: "Commande en ligne pour restaurant", description: "Menu en ligne, panier, paiement mobile et commandes en direct : essayez la démonstration." },
  { slug: "boutique", profil: "commerce", variante: "boutique", debut: "Votre boutique,", fin: "ouverte jour et nuit.", titrePage: "Boutique en ligne avec paiement mobile", description: "Catalogue, panier, paiement Orange Money, Wave, Moov ou MTN MoMo : essayez la démonstration." },
  { slug: "institution", profil: "institution", debut: "Vos services,", fin: "en ligne.", titrePage: "Plateformes web pour institutions", description: "Portails, tableaux de bord régionaux, traçabilité et rapports : essayez une plateforme conçue par SSD Sirius." },
  { slug: "ong", profil: "institution", debut: "Vos programmes,", fin: "suivis en direct.", titrePage: "Plateformes de suivi pour ONG", description: "Bénéficiaires, suivi par région, journal des actions et rapports aux bailleurs : essayez la démonstration." },
];
