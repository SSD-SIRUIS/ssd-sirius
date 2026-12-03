// Données fictives de la démonstration « Outil de gestion ».

export type Medicament = {
  id: string;
  nom: string;
  forme: string;
  lot: string;
  peremption: string; // AAAA-MM-JJ
  stock: number;
  seuil: number;
  prix: number;
};

const ajoutJours = (j: number) => {
  const d = new Date();
  d.setDate(d.getDate() + j);
  return d.toISOString().slice(0, 10);
};

export const MEDICAMENTS: Medicament[] = [
  { id: "m1", nom: "Paracétamol 500 mg", forme: "Boîte de 16 comprimés", lot: "PA2408", peremption: ajoutJours(420), stock: 148, seuil: 40, prix: 500 },
  { id: "m2", nom: "Amoxicilline 500 mg", forme: "Boîte de 12 gélules", lot: "AM2311", peremption: ajoutJours(21), stock: 34, seuil: 20, prix: 1750 },
  { id: "m3", nom: "Artéméther-luméfantrine", forme: "Boîte de 24 comprimés", lot: "AL2402", peremption: ajoutJours(260), stock: 12, seuil: 25, prix: 3200 },
  { id: "m4", nom: "Ibuprofène 400 mg", forme: "Boîte de 20 comprimés", lot: "IB2405", peremption: ajoutJours(510), stock: 86, seuil: 30, prix: 900 },
  { id: "m5", nom: "Sels de réhydratation orale", forme: "Sachet", lot: "SR2401", peremption: ajoutJours(14), stock: 64, seuil: 50, prix: 150 },
  { id: "m6", nom: "Zinc 20 mg", forme: "Boîte de 10 comprimés", lot: "ZN2312", peremption: ajoutJours(300), stock: 0, seuil: 15, prix: 1200 },
  { id: "m7", nom: "Métronidazole 250 mg", forme: "Boîte de 20 comprimés", lot: "MT2403", peremption: ajoutJours(190), stock: 41, seuil: 20, prix: 600 },
  { id: "m8", nom: "Oméprazole 20 mg", forme: "Boîte de 14 gélules", lot: "OM2406", peremption: ajoutJours(640), stock: 27, seuil: 15, prix: 1500 },
  { id: "m9", nom: "Ciprofloxacine 500 mg", forme: "Boîte de 10 comprimés", lot: "CP2310", peremption: ajoutJours(26), stock: 9, seuil: 10, prix: 2500 },
  { id: "m10", nom: "Cotrimoxazole 480 mg", forme: "Boîte de 20 comprimés", lot: "CT2404", peremption: ajoutJours(355), stock: 52, seuil: 20, prix: 700 },
  { id: "m11", nom: "Fer et acide folique", forme: "Boîte de 30 comprimés", lot: "FE2405", peremption: ajoutJours(480), stock: 73, seuil: 25, prix: 800 },
  { id: "m12", nom: "Salbutamol inhalateur", forme: "Flacon 200 doses", lot: "SB2402", peremption: ajoutJours(230), stock: 6, seuil: 8, prix: 3500 },
  { id: "m13", nom: "Amlodipine 5 mg", forme: "Boîte de 30 comprimés", lot: "AD2407", peremption: ajoutJours(700), stock: 38, seuil: 15, prix: 2000 },
  { id: "m14", nom: "Metformine 500 mg", forme: "Boîte de 30 comprimés", lot: "MF2406", peremption: ajoutJours(560), stock: 44, seuil: 20, prix: 1800 },
  { id: "m15", nom: "Vitamine C 500 mg", forme: "Tube de 20 comprimés", lot: "VC2401", peremption: ajoutJours(9), stock: 31, seuil: 15, prix: 1000 },
  { id: "m16", nom: "Sérum physiologique", forme: "Boîte de 30 unidoses", lot: "SP2405", peremption: ajoutJours(400), stock: 95, seuil: 30, prix: 300 },
  { id: "m17", nom: "Thermomètre digital", forme: "Unité", lot: "TH2401", peremption: ajoutJours(1400), stock: 14, seuil: 5, prix: 2500 },
  { id: "m18", nom: "Gants d'examen", forme: "Boîte de 100", lot: "GA2404", peremption: ajoutJours(900), stock: 22, seuil: 10, prix: 3000 },
];

// Les 7 dernières journées complètes (aujourd'hui est suivi à part, en direct).
export const VENTES_SEMAINE = [38500, 42000, 35500, 47000, 41500, 52500, 44000];
export const VENTES_DU_JOUR_INITIALES = [
  { id: "v1", heure: "08:12", produit: "Paracétamol 500 mg", quantite: 2, montant: 1000, paiement: "Espèces" },
  { id: "v2", heure: "08:47", produit: "Sels de réhydratation orale", quantite: 6, montant: 900, paiement: "Orange Money" },
  { id: "v3", heure: "09:20", produit: "Amoxicilline 500 mg", quantite: 1, montant: 1750, paiement: "Wave" },
  { id: "v4", heure: "09:58", produit: "Artéméther-luméfantrine", quantite: 2, montant: 6400, paiement: "Orange Money" },
  { id: "v5", heure: "10:31", produit: "Ibuprofène 400 mg", quantite: 1, montant: 900, paiement: "Espèces" },
  { id: "v6", heure: "11:05", produit: "Amlodipine 5 mg", quantite: 3, montant: 6000, paiement: "Moov Money" },
  { id: "v7", heure: "11:40", produit: "Metformine 500 mg", quantite: 2, montant: 3600, paiement: "Espèces" },
];

// ---------------------------------------------------------------- école
export type Eleve = { id: string; nom: string; classe: string; du: number; paye: number; parent: string };

const PRENOMS = ["Aïssata", "Moussa", "Fatoumata", "Ibrahim", "Awa", "Kadiatou", "Oumar", "Mariam", "Seydou", "Aminata", "Boubacar", "Rokia", "Abdoulaye", "Ramatou", "Mamadou", "Salimata", "Youssouf", "Hawa", "Cheick", "Nafissatou", "Adama", "Bintou", "Lassana", "Djeneba"];
const NOMS = ["Traoré", "Diallo", "Coulibaly", "Sow", "Ndiaye", "Camara", "Keïta", "Touré", "Konaté", "Diop", "Cissé", "Sanogo", "Barry", "Ouédraogo", "Bah", "Koné", "Sidibé", "Dembélé", "Diarra", "Fall"];
export const CLASSES = ["CP", "CE1", "CE2", "CM1", "CM2", "6e"];
export const FRAIS: Record<string, number> = { CP: 120000, CE1: 120000, CE2: 135000, CM1: 135000, CM2: 150000, "6e": 175000 };

export const ELEVES: Eleve[] = Array.from({ length: 36 }, (_, i) => {
  const classe = CLASSES[i % CLASSES.length];
  const du = FRAIS[classe];
  const r = (i * 37) % 10;
  const paye = r < 5 ? du : r < 8 ? Math.round((du * (0.35 + (r - 5) * 0.15)) / 5000) * 5000 : 0;
  const prenom = PRENOMS[(i * 7) % PRENOMS.length];
  const nom = NOMS[(i * 11) % NOMS.length];
  return { id: `e${i + 1}`, nom: `${prenom} ${nom}`, classe, du, paye, parent: `${PRENOMS[(i * 5 + 3) % PRENOMS.length]} ${nom}` };
});

// Effectifs réels de l'école fictive (la liste ci-dessus en est un extrait)
export const EFFECTIF_PAR_CLASSE: Record<string, number> = { CP: 92, CE1: 84, CE2: 81, CM1: 77, CM2: 79, "6e": 73 };
export const TAUX_INITIAL_PAR_CLASSE: Record<string, number> = { CP: 0.81, CE1: 0.74, CE2: 0.69, CM1: 0.77, CM2: 0.62, "6e": 0.71 };
