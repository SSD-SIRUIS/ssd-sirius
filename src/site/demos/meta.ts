// Métadonnées des démonstrations, utilisables côté serveur.
export type IdDemo = "gestion" | "boutique" | "institution" | "immobilier";
export const DEMOS_META: { id: IdDemo; titre: string; pour: string; court: string }[] = [
  { id: "gestion", titre: "Pharmacie", pour: "Pharmacies, cliniques, commerces avec stock", court: "Pharmacie" },
  { id: "boutique", titre: "Restaurant", pour: "Restaurants, cafés, commerces", court: "Restaurant" },
  { id: "institution", titre: "Portail emploi-jeunes", pour: "Institutions, agences, ONG", court: "Emploi" },
  { id: "immobilier", titre: "Agence immobilière", pour: "Agences immobilières, gestion locative, promoteurs", court: "Immobilier" },
];
