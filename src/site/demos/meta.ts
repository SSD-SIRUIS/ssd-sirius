// Métadonnées des démonstrations, utilisables côté serveur.
export type IdDemo = "gestion" | "boutique" | "institution" | "immobilier";
export const DEMOS_META: { id: IdDemo; titre: string; pour: string; court: string; phrase: string }[] = [
  { id: "gestion", titre: "Pharmacie", pour: "Pharmacies, cliniques, commerces avec stock", court: "Pharmacie", phrase: "Le client réserve son médicament en ligne. La pharmacie prépare la commande de son côté." },
  { id: "boutique", titre: "Restaurant", pour: "Restaurants, cafés, commerces", court: "Restaurant", phrase: "Le site d'avant, le site d'après, et l'assistant qui envoie les commandes en cuisine." },
  { id: "institution", titre: "Portail emploi-jeunes", pour: "Institutions, agences, ONG", court: "Emploi", phrase: "Le candidat trouve une offre et postule. L'agence suit les dossiers." },
  { id: "immobilier", titre: "Agence immobilière", pour: "Agences immobilières, gestion locative, promoteurs", court: "Immobilier", phrase: "Le site d'avant, le site d'après, et l'assistant qui fixe les visites dans l'agenda." },
];
