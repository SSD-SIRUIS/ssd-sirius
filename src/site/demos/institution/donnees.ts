// Données fictives de la démonstration « Plateforme web » (portail emploi-jeunesse).
// Les régions sont réelles ; tous les chiffres et toutes les personnes sont inventés.
import { hasard } from "../commun";

export type Pays = { id: string; nom: string; capitale: string; regions: string[]; graine: number; poids: number };

export const PAYS: Pays[] = [
  { id: "ml", nom: "Mali", capitale: "Bamako", graine: 11, poids: 1, regions: ["Bamako", "Sikasso", "Koulikoro", "Ségou", "Kayes", "Mopti", "Tombouctou", "Gao", "Kidal"] },
  { id: "sn", nom: "Sénégal", capitale: "Dakar", graine: 23, poids: 1.15, regions: ["Dakar", "Thiès", "Diourbel", "Saint-Louis", "Kaolack", "Ziguinchor", "Louga", "Fatick", "Kolda", "Tambacounda", "Matam", "Kaffrine", "Sédhiou", "Kédougou"] },
  { id: "ci", nom: "Côte d'Ivoire", capitale: "Abidjan", graine: 37, poids: 1.6, regions: ["Abidjan", "Bas-Sassandra", "Montagnes", "Sassandra-Marahoué", "Lagunes", "Vallée du Bandama", "Gôh-Djiboua", "Comoé", "Savanes", "Lacs", "Yamoussoukro", "Zanzan", "Woroba", "Denguélé"] },
  { id: "gn", nom: "Guinée", capitale: "Conakry", graine: 41, poids: 0.85, regions: ["Conakry", "Kankan", "Nzérékoré", "Kindia", "Boké", "Labé", "Faranah", "Mamou"] },
  { id: "bf", nom: "Burkina Faso", capitale: "Ouagadougou", graine: 53, poids: 1.05, regions: ["Centre", "Hauts-Bassins", "Boucle du Mouhoun", "Centre-Nord", "Est", "Nord", "Centre-Ouest", "Centre-Est", "Sahel", "Plateau-Central", "Sud-Ouest", "Cascades", "Centre-Sud"] },
  { id: "ne", nom: "Niger", capitale: "Niamey", graine: 67, poids: 0.9, regions: ["Niamey", "Zinder", "Maradi", "Tahoua", "Tillabéri", "Dosso", "Agadez", "Diffa"] },
];

export const SECTEURS = ["Numérique", "Agriculture", "BTP", "Commerce", "Santé", "Énergie", "Transport"];
export const MOIS = ["Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];

export type StatsPays = {
  inscrits: number;
  offres: number;
  placements: number;
  femmes: number;
  parRegion: { region: string; inscrits: number; placements: number }[];
  parSecteur: { secteur: string; part: number }[];
  parMois: number[];
  parAge: { tranche: string; part: number }[];
};

export function statsPour(p: Pays): StatsPays {
  const r = hasard(p.graine);
  const parRegion = p.regions.map((region, i) => {
    // Les régions sont listées de la plus peuplée à la moins peuplée.
    const base = i === 0 ? 9000 : 5200 * (1 - i / (p.regions.length + 1)) + 600 + r() * 700;
    const inscrits = Math.round(base * p.poids);
    return { region, inscrits, placements: Math.round(inscrits * (0.11 + r() * 0.1)) };
  });
  const inscrits = parRegion.reduce((s, x) => s + x.inscrits, 0);
  const placements = parRegion.reduce((s, x) => s + x.placements, 0);
  const brut = SECTEURS.map(() => 0.4 + r());
  const somme = brut.reduce((a, b) => a + b, 0);
  const parMois = MOIS.map((_, i) => Math.round((inscrits / 9) * (0.55 + i * 0.12 + r() * 0.15)));
  return {
    inscrits,
    offres: Math.round(inscrits * (0.045 + r() * 0.02)),
    placements,
    femmes: 0.42 + r() * 0.08,
    parRegion: parRegion.sort((a, b) => b.inscrits - a.inscrits),
    parSecteur: SECTEURS.map((s, i) => ({ secteur: s, part: brut[i] / somme })).sort((a, b) => b.part - a.part),
    parMois,
    parAge: [
      { tranche: "18-24 ans", part: 0.38 + r() * 0.05 },
      { tranche: "25-29 ans", part: 0.33 + r() * 0.04 },
      { tranche: "30-35 ans", part: 0.2 + r() * 0.03 },
    ],
  };
}

export type Offre = { id: string; titre: string; employeur: string; secteur: string; region: string; contrat: string; publiee: string };

const POSTES: [string, string, string][] = [
  ["Développeur web junior", "Numérique", "CDD 12 mois"],
  ["Technicien agricole", "Agriculture", "CDI"],
  ["Conducteur de travaux", "BTP", "CDD 6 mois"],
  ["Agent commercial terrain", "Commerce", "CDI"],
  ["Aide-soignant", "Santé", "CDI"],
  ["Installateur solaire", "Énergie", "Stage qualifiant"],
  ["Chauffeur-livreur", "Transport", "CDD 12 mois"],
  ["Assistant comptable", "Commerce", "Stage qualifiant"],
  ["Électricien bâtiment", "BTP", "CDD 12 mois"],
  ["Animateur numérique", "Numérique", "Volontariat"],
];
const EMPLOYEURS = ["Coopérative Kènè", "Groupe Batir Plus", "Clinique Espérance", "SolairePro", "LogiTrans", "Agence Horizon", "Banque Sahel Ouest", "Tech Avenir"];

export function offresPour(p: Pays): Offre[] {
  const r = hasard(p.graine * 3);
  return POSTES.map(([titre, secteur, contrat], i) => ({
    id: `${p.id}-o${i}`,
    titre,
    secteur,
    contrat,
    employeur: EMPLOYEURS[Math.floor(r() * EMPLOYEURS.length)],
    region: p.regions[Math.floor(r() * Math.min(p.regions.length, 6))],
    publiee: i < 3 ? "Aujourd'hui" : `Il y a ${1 + Math.floor(r() * 9)} jours`,
  }));
}

export type Candidat = {
  id: string;
  nom: string;
  age: number;
  region: string;
  diplome: string;
  competences: string[];
  statut: "Nouveau" | "Entretien" | "Placé" | "Formation";
  journal: { quand: string; qui: string; action: string }[];
};

const PRENOMS = ["Awa", "Moussa", "Fatou", "Ibrahima", "Mariam", "Ousmane", "Aminata", "Souleymane", "Kadi", "Abdoulaye", "Rokia", "Issa", "Adja", "Lamine", "Salif", "Assétou"];
const NOMS = ["Diallo", "Traoré", "Ndiaye", "Koné", "Ouédraogo", "Camara", "Sow", "Coulibaly", "Diop", "Sanogo", "Barry", "Issoufou", "Kaboré", "Bamba", "Fofana", "Maïga"];
const DIPLOMES = ["Licence en informatique", "BTS électrotechnique", "CAP maçonnerie", "Licence en gestion", "Diplôme d'infirmier", "Baccalauréat", "Master en agronomie"];
const COMPETENCES = ["Excel", "Permis B", "Anglais", "Vente", "React", "Soudure", "Comptabilité", "Premiers secours", "Gestion de stock", "Photovoltaïque"];
const AGENTS = ["A. Keïta (agent)", "M. Sy (conseillère)", "O. Bah (superviseur)"];

export function candidatsPour(p: Pays): Candidat[] {
  const r = hasard(p.graine * 7);
  const statuts: Candidat["statut"][] = ["Nouveau", "Entretien", "Placé", "Formation"];
  return Array.from({ length: 14 }, (_, i) => {
    const statut = statuts[Math.floor(r() * 4)];
    return {
      id: `${p.id}-c${i}`,
      nom: `${PRENOMS[Math.floor(r() * PRENOMS.length)]} ${NOMS[Math.floor(r() * NOMS.length)]}`,
      age: 19 + Math.floor(r() * 16),
      region: p.regions[Math.floor(r() * p.regions.length)],
      diplome: DIPLOMES[Math.floor(r() * DIPLOMES.length)],
      competences: [0, 1, 2].map(() => COMPETENCES[Math.floor(r() * COMPETENCES.length)]).filter((v, j, a) => a.indexOf(v) === j),
      statut,
      journal: [
        { quand: "Il y a 21 jours", qui: "Le candidat", action: "Inscription en ligne et dépôt du CV" },
        { quand: "Il y a 18 jours", qui: AGENTS[0], action: "Dossier vérifié, pièce d'identité validée" },
        ...(statut !== "Nouveau" ? [{ quand: "Il y a 9 jours", qui: AGENTS[1], action: "Entretien d'orientation réalisé" }] : []),
        ...(statut === "Placé" ? [{ quand: "Il y a 2 jours", qui: AGENTS[2], action: "Placement confirmé par l'employeur" }] : []),
        ...(statut === "Formation" ? [{ quand: "Il y a 4 jours", qui: AGENTS[2], action: "Inscrit à une formation qualifiante" }] : []),
      ],
    };
  });
}
