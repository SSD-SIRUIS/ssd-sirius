import type { IdDemo } from "../demos/meta";

// Les trois profils de visiteurs, et les liens personnalisés des e-mails de prospection.
export type IdProfil = "institution" | "entreprise" | "commerce";

export const PROFILS: { id: IdProfil; label: string; demo: IdDemo; ligne: string }[] = [
  { id: "institution", label: "Une institution", demo: "institution", ligne: "Ministères, agences, ONG : vos services et vos programmes, suivis en ligne." },
  { id: "entreprise", label: "Une entreprise", demo: "gestion", ligne: "Pharmacies, cliniques, agences, PME : votre activité pilotée d'un coup d'œil." },
  { id: "commerce", label: "Un commerce", demo: "boutique", ligne: "Cafés, restaurants, boutiques : vos clients commandent et paient en ligne." },
];

export type Cible = {
  slug: string;
  profil: IdProfil;
  /** Démonstration à ouvrir, quand ce n'est pas celle du profil. */
  demo?: IdDemo;
  debut: string;
  fin: string;
  titrePage: string;
  description: string;
};

export const ACCUEIL: Omit<Cible, "slug" | "profil" | "demo"> = {
  debut: "Des outils",
  fin: "qui travaillent.",
  titrePage: "",
  description: "",
};

export const CIBLES: Cible[] = [
  { slug: "pharmacie", profil: "entreprise", debut: "Votre pharmacie,", fin: "qui répond.", titrePage: "Site et assistant pour pharmacie", description: "Vos horaires, vos gardes, et une réponse à chaque client qui demande « Vous l'avez ? » : essayez la démonstration conçue par SSD Sirius." },
  { slug: "agence-immobiliere", profil: "entreprise", demo: "immobilier", debut: "Vos maisons,", fin: "en ligne.", titrePage: "Site et outil de gestion pour agence immobilière", description: "Le site où vos clients trouvent leur maison, et l'agenda où leurs visites se rangent : essayez la démonstration conçue par SSD Sirius." },
  { slug: "entreprise", profil: "entreprise", debut: "Votre entreprise,", fin: "pilotée.", titrePage: "Logiciel de gestion sur mesure", description: "Vos demandes, vos clients et votre équipe au même endroit : essayez un outil conçu par SSD Sirius." },
  { slug: "restaurant", profil: "commerce", debut: "Votre restaurant,", fin: "ouvert en ligne.", titrePage: "Commande en ligne pour restaurant", description: "La page où vos clients commandent, et les commandes qui arrivent en cuisine : essayez la démonstration." },
  { slug: "institution", profil: "institution", debut: "Vos services,", fin: "en ligne.", titrePage: "Plateformes web pour institutions", description: "Portails, tableaux de bord régionaux, traçabilité et rapports : essayez une plateforme conçue par SSD Sirius." },
  { slug: "ong", profil: "institution", debut: "Vos programmes,", fin: "suivis en direct.", titrePage: "Plateformes de suivi pour ONG", description: "Bénéficiaires, suivi par région, journal des actions et rapports aux bailleurs : essayez la démonstration." },
];
