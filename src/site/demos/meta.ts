// Métadonnées des démonstrations, utilisables côté serveur.
export type IdDemo = "gestion" | "boutique" | "institution";
export const DEMOS_META: { id: IdDemo; titre: string; pour: string; court: string }[] = [
  { id: "gestion", titre: "Outil de gestion", pour: "Pharmacies, écoles, PME", court: "Gestion" },
  { id: "boutique", titre: "Boutique en ligne", pour: "Cafés, restaurants, boutiques", court: "Boutique" },
  { id: "institution", titre: "Plateforme web", pour: "Institutions, ONG, ministères", court: "Plateforme" },
];
