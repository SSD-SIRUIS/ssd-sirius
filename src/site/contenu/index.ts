// Contenus structurés du site : expertises, secteurs et méthode.
// Une seule source pour l'accueil et les pages dédiées. Rien ici ne doit
// affirmer une référence, un chiffre ou une certification non vérifiés.

import type { NomObjet } from "../ui/Objets3D";
export type IdExpertise = "plateformes" | "mobile" | "logiciels" | "integrations";
export type IdSecteur = "institutions" | "ong" | "entreprises" | "commerce";

export type Expertise = {
  id: IdExpertise;
  numero: string;
  titre: string;
  court: string;
  impact: string;
  probleme: string;
  capacites: string[];
  preuves: { label: string; href: string; nature: "realisation" | "demo" }[];
  technologies: string[];
  // Référencement : un title et une description par service, autour d'un mot-clé cible.
  seo: { titre: string; description: string };
};

export const EXPERTISES: Expertise[] = [
  {
    id: "plateformes",
    numero: "01",
    titre: "Plateformes numériques & web",
    court: "Plateformes web",
    impact: "Des portails et des plateformes de services clairs pour le public, solides pour ceux qui les administrent.",
    probleme:
      "Inscriptions sur papier, demandes envoyées par plusieurs canaux, informations recopiées d'un fichier à l'autre : un service public ou un programme perd du temps et de la visibilité. Une plateforme bien conçue rassemble les parcours, les données et le suivi au même endroit.",
    capacites: [
      "Portails d'inscription et de demande en ligne",
      "Espaces usagers, comptes et profils",
      "Recherche, filtres et mise en relation",
      "Back-office d'administration et de modération",
      "Tableaux de bord et exports pour le pilotage",
      "Accès par rôle et historique des actions",
    ],
    preuves: [
      { label: "MaliLink", href: "/realisations/malilink", nature: "realisation" },
      { label: "Picasso Resolve", href: "/realisations/picasso-resolve", nature: "realisation" },
      { label: "MK Auto", href: "/realisations/mk-auto", nature: "realisation" },
      { label: "Démonstration : portail emploi-jeunes", href: "/demo/institution", nature: "demo" },
    ],
    technologies: ["Next.js", "React", "TypeScript", "PostgreSQL", "Google Cloud"],
    seo: {
      titre: "Développement de plateformes web au Mali | Sirius",
      description: "Portails, espaces clients, back-offices et tableaux de bord : Sirius développe des plateformes web sur mesure pour les entreprises du Mali.",
    },
  },
  {
    id: "mobile",
    numero: "02",
    titre: "Applications mobiles",
    court: "Applications mobiles",
    impact: "Des applications iOS et Android publiées sur les stores, pensées pour les usages et les connexions de la région.",
    probleme:
      "Vos usagers et vos clients sont d'abord sur leur téléphone. Une application doit s'ouvrir vite, rester simple et se mettre à jour sans friction, tout en partageant ses données avec vos outils internes.",
    capacites: [
      "Une seule base de code pour iOS et Android",
      "Publication sur l'App Store et Google Play",
      "Notifications et messagerie",
      "Paiement par Mobile Money",
      "Mises à jour à distance sans réinstallation",
      "Données partagées avec une plateforme web",
    ],
    preuves: [
      { label: "Flash Market", href: "/realisations/flash-market", nature: "realisation" },
      { label: "BAMA Mali", href: "/realisations/bama", nature: "realisation" },
    ],
    technologies: ["React Native", "Expo", "TypeScript", "Supabase"],
    seo: {
      titre: "Développement d'applications mobiles au Mali | Sirius",
      description: "Applications iOS et Android sur mesure, paiement Mobile Money, notifications et publication sur les stores : Sirius développe votre application.",
    },
  },
  {
    id: "logiciels",
    numero: "03",
    titre: "Logiciels de gestion & outils métier",
    court: "Logiciels métier",
    impact: "Des outils de gestion taillés pour votre métier : stocks, encaissements, dossiers, équipes.",
    probleme:
      "Un cahier, un tableur, la mémoire d'une personne : c'est souvent ainsi qu'une pharmacie, une école ou un service suit son activité. Un logiciel métier rend ce suivi fiable, partagé et consultable à tout moment, avec les bons droits pour chacun.",
    capacites: [
      "Gestion de stock, lots et alertes",
      "Encaissements, reçus et suivi des paiements",
      "Dossiers et fiches avec historique",
      "Rôles et accès par fonction",
      "Rapports et indicateurs du quotidien",
      "Interfaces utilisables au comptoir comme au bureau",
    ],
    preuves: [
      { label: "Démonstration : gestion de pharmacie", href: "/demo/gestion", nature: "demo" },
    ],
    technologies: ["React", "TypeScript", "PostgreSQL"],
    seo: {
      titre: "Logiciel de gestion d'entreprise sur mesure au Mali | Sirius",
      description: "Stocks, ventes, encaissements, dossiers et rapports : Sirius développe des logiciels de gestion adaptés au fonctionnement de votre entreprise.",
    },
  },
  {
    id: "integrations",
    numero: "04",
    titre: "Intégrations, Mobile Money & automatisation",
    court: "Intégrations",
    impact: "Paiement Mobile Money, échanges entre applications (API), notifications et rapports automatiques : vos outils travaillent ensemble.",
    probleme:
      "Les outils existent souvent déjà, mais ils ne se parlent pas : on ressaisit, on exporte, on relance à la main. Connecter les systèmes et automatiser les tâches répétitives libère du temps et réduit les erreurs.",
    capacites: [
      "Paiement Mobile Money via des agrégateurs",
      "E-mails et notifications automatiques",
      "Échanges de données entre applications (API)",
      "Exports et rapports programmés",
      "Tâches planifiées et relances",
      "Reprise de données existantes",
    ],
    preuves: [
      { label: "Flash Market : paiements et notifications", href: "/realisations/flash-market", nature: "realisation" },
    ],
    technologies: ["API REST", "PostgreSQL", "Webhooks", "Mobile Money"],
    seo: {
      titre: "Intégration Mobile Money, API et automatisation | Sirius",
      description: "Paiement Orange Money via agrégateur, échanges de données par API, notifications et rapports automatiques : Sirius relie et automatise vos outils.",
    },
  },
];

export type Secteur = {
  id: IdSecteur;
  titre: string;
  pour: string;
  accroche: string;
  enjeux: string[];
  solutions: string[];
  demo?: { href: string; label: string };
  realisations?: { label: string; href: string }[];
};

export const SECTEURS: Secteur[] = [
  {
    id: "institutions",
    titre: "Institutions et secteur public",
    pour: "Ministères, agences, collectivités, programmes publics",
    accroche: "Des services publics numériques qui tiennent la charge et rendent compte.",
    enjeux: [
      "Des dossiers et des demandes dispersés entre services et régions",
      "Un suivi difficile à consolider pour la direction",
      "Un besoin fort de traçabilité, de sécurité et de pérennité",
    ],
    solutions: [
      "Portails d'inscription et de demande en ligne",
      "Plateformes de suivi de programmes, par région",
      "Tableaux de bord et exports pour les rapports",
      "Accès par rôle et journal de chaque action",
    ],
    demo: { href: "/demo/institution", label: "Essayer la démonstration : portail emploi-jeunes" },
    realisations: [{ label: "MaliLink", href: "/realisations/malilink" }],
  },
  {
    id: "ong",
    titre: "ONG et organisations",
    pour: "ONG, organisations internationales, fondations, associations",
    accroche: "Des données de terrain fiables, et des rapports qui se préparent tout seuls.",
    enjeux: [
      "Une collecte de données terrain sur papier ou sur des fichiers épars",
      "Le suivi des bénéficiaires d'un projet à l'autre",
      "Des rapports réguliers à produire pour les partenaires",
    ],
    solutions: [
      "Formulaires de collecte sur téléphone",
      "Suivi des bénéficiaires et des activités",
      "Indicateurs et exports prêts pour les rapports",
      "Confidentialité et droits d'accès par équipe",
    ],
    demo: { href: "/demo/institution", label: "Essayer la démonstration : suivi par région" },
  },
  {
    id: "entreprises",
    titre: "Entreprises et PME",
    pour: "Pharmacies, cliniques, cabinets, sociétés de services",
    accroche: "Des outils de gestion à la mesure de votre métier, pas un logiciel générique.",
    enjeux: [
      "Un stock, des encaissements ou des dossiers suivis à la main",
      "Des erreurs et des oublis difficiles à retrouver",
      "Aucune vue d'ensemble pour décider",
    ],
    solutions: [
      "Logiciels de gestion sur mesure",
      "Encaissements, reçus et relances",
      "Accès séparés pour chaque fonction",
      "Indicateurs du jour et de la semaine",
    ],
    demo: { href: "/demo/gestion", label: "Essayer la démonstration : pharmacie" },
  },
  {
    id: "commerce",
    titre: "Commerce, distribution et restauration",
    pour: "Boutiques, restaurants, distributeurs, marketplaces",
    accroche: "Vendre en ligne, encaisser par Mobile Money, préparer les commandes sans rien perdre.",
    enjeux: [
      "Des commandes reçues par messages, difficiles à suivre",
      "Des paiements à rapprocher à la main",
      "Un catalogue à tenir à jour",
    ],
    solutions: [
      "Boutiques en ligne et applications de commande",
      "Paiement Mobile Money intégré",
      "Suivi des commandes côté commerçant",
      "Catalogues, options et disponibilités",
    ],
    demo: { href: "/demo/boutique", label: "Essayer la démonstration : restaurant" },
    realisations: [
      { label: "Flash Market", href: "/realisations/flash-market" },
      { label: "BAMA Mali", href: "/realisations/bama" },
    ],
  },
];

export type Etape = { numero: string; titre: string; texte: string; livrable: string };

export const ETAPES: Etape[] = [
  { numero: "01", titre: "Cadrage", texte: "Nous écoutons votre contexte, vos contraintes et vos utilisateurs. Nous délimitons ce qui sera construit, et dans quel ordre.", livrable: "Un périmètre écrit et partagé" },
  { numero: "02", titre: "Conception fonctionnelle et UX/UI", texte: "Parcours, écrans et règles de gestion sont dessinés et validés avec vous avant le moindre développement.", livrable: "Une maquette que vous pouvez parcourir" },
  { numero: "03", titre: "Architecture", texte: "Nous choisissons la structure des données, l'hébergement et la sécurité selon votre volume, votre budget et vos obligations.", livrable: "Une architecture expliquée et justifiée" },
  { numero: "04", titre: "Développement", texte: "Le produit est construit par étapes. Vous voyez l'avancement sur un environnement de démonstration, pas seulement à la fin.", livrable: "Des versions intermédiaires à tester" },
  { numero: "05", titre: "Tests et validation", texte: "Chaque parcours est vérifié avec vos équipes sur leurs propres appareils, avant toute mise en service.", livrable: "Une validation formelle avant la mise en ligne" },
  { numero: "06", titre: "Déploiement et maintenance", texte: "Mise en ligne, formation de vos équipes, puis suivi : corrections, évolutions et mises à jour.", livrable: "Un outil en service et une équipe formée" },
];

// Ce que nous mettons déjà en place sur nos produits en service (Flash Market notamment).
export const GARANTIES = [
  { titre: "Environnements séparés", texte: "Une version de préproduction pour tester, distincte de la version en service." },
  { titre: "Accès contrôlés à la source", texte: "Les droits de chaque rôle sont appliqués par la base de données elle-même, pas seulement par l'interface." },
  { titre: "Journal des opérations sensibles", texte: "Paiements et actions importantes sont enregistrés et consultables." },
  { titre: "Sauvegardes de la base", texte: "Les données sont sauvegardées automatiquement par l'hébergeur de la base." },
  { titre: "Mises à jour sans interruption", texte: "Les correctifs d'une application mobile peuvent être livrés sans nouvelle installation." },
  { titre: "Transfert de compétences", texte: "Vos équipes sont formées à l'utilisation et à l'administration de l'outil." },
];

export const BESOINS = ["Application mobile", "Plateforme web", "Logiciel de gestion", "Boutique en ligne", "Paiement Mobile Money", "API ou automatisation", "Autre"];
// Fourchettes indicatives (facultatives) : elles aident à préparer le premier échange, sans engager personne.
export const BUDGETS = ["Moins de 1 million FCFA", "1 à 3 millions FCFA", "3 à 10 millions FCFA", "Plus de 10 millions FCFA", "Je ne sais pas encore"];
// Délai de réponse affiché (décision du 04/12/2026).
export const DELAI_REPONSE = "sous 24 h ouvrées";

// Visuels 3D des expertises : une scène modélisée sur mesure par domaine (public/3d/scenes).
// Plateformes : la vue éclatée interface / modules / données. Mobile : l'app, sa notification
// et le paiement validé. Logiciels : la fenêtre de code, </> et les engrenages de l'outil métier.
// Intégrations : le papier entre dans un noyau qui alimente l'application, la base et le tableau de bord.
export const SCENES_EXPERTISE: Record<IdExpertise, string> = {
  plateformes: "Vue éclatée d'une plateforme web : interface, modules et données reliés",
  mobile: "Application mobile avec une notification et un paiement validé",
  logiciels: "Fenêtre de code, symbole de code et engrenages d'un outil métier",
  integrations: "Des documents papier transformés par un noyau central qui alimente une application, une base de données et un tableau de bord",
};
export const OBJETS_SECTEUR: Record<IdSecteur, [NomObjet, NomObjet, NomObjet]> = {
  institutions: ["bouclier", "dossier", "fichier-texte"],
  ong: ["epingle-carte", "carnet", "graphique"],
  entreprises: ["valise", "calendrier", "calculatrice"],
  commerce: ["sac", "portefeuille", "carte-bancaire"],
};
