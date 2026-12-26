// Contenus structurés du site : expertises, secteurs et méthode.
// Une seule source pour l'accueil et les pages dédiées. Rien ici ne doit
// affirmer une référence, un chiffre ou une certification non vérifiés.

import type { NomObjet } from "../ui/Objets3D";
export type IdExpertise = "plateformes" | "mobile" | "logiciels" | "integrations" | "ecommerce" | "mobile-money";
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
  // Les quatre domaines principaux ont une scène 3D et une carte sur l'accueil ;
  // les services spécialisés s'illustrent par les captures d'une réalisation.
  principal: boolean;
  captures?: { src: string; legende: string }[];
  benefices: { titre: string; texte: string }[];
  faq: { question: string; reponse: string }[];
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
    principal: true,
    benefices: [
      { titre: "Un seul outil au lieu de plusieurs", texte: "Demandes, comptes, documents et suivi au même endroit, au lieu de messages, de tableurs et de papier." },
      { titre: "Moins de ressaisie", texte: "Les informations sont saisies une fois et réutilisées partout : moins d'erreurs, moins de temps perdu." },
      { titre: "Une vue claire pour décider", texte: "Tableaux de bord et exports donnent à la direction une image à jour de l'activité." },
    ],
    faq: [
      {
        question: "Combien coûte une plateforme web ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Combien de temps faut-il pour la développer ?",
        reponse: "Cela dépend des fonctionnalités. Nous livrons par étapes : une première version utilisable arrive tôt, puis la plateforme s'enrichit. Le calendrier est fixé dans la proposition écrite.",
      },
      {
        question: "La plateforme fonctionne-t-elle avec une connexion modeste ?",
        reponse: "Oui, c'est une contrainte que nous prenons en compte dès la conception : pages légères, affichage rapide, usage possible sur téléphone. MaliLink, par exemple, sert des pages prérendues pour s'afficher vite.",
      },
      {
        question: "Qui peut administrer la plateforme ?",
        reponse: "Vos équipes, avec un back-office et des accès par rôle. Nous les formons à l'utilisation et à l'administration lors de la mise en ligne.",
      },
    ],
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
    principal: true,
    benefices: [
      { titre: "Présent dans la poche de vos clients", texte: "Une application installée sur iOS et Android, avec notifications, reste à portée de main de vos clients." },
      { titre: "Une seule base de code", texte: "Une seule application pour iOS et Android : un développement et une maintenance plus économes." },
      { titre: "Des mises à jour sans friction", texte: "Les correctifs peuvent être livrés à distance, sans que l'utilisateur ait à réinstaller l'application." },
    ],
    faq: [
      {
        question: "Combien coûte une application mobile ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Combien de temps faut-il pour créer une application ?",
        reponse: "Cela dépend du périmètre. À titre d'exemple, la première version de BAMA a été développée en environ deux semaines, pour un périmètre défini avec le client. Une application plus riche se construit par étapes.",
      },
      {
        question: "Vous occupez-vous de la publication sur les stores ?",
        reponse: "Oui. Nous préparons et publions l'application sur l'App Store et Google Play, comme pour Flash Market et BAMA.",
      },
      {
        question: "Peut-on intégrer le paiement Mobile Money dans l'application ?",
        reponse: "Oui. Flash Market encaisse déjà en Orange Money via l'agrégateur XPaye Africa. Voir notre page dédiée à l'intégration Mobile Money.",
      },
    ],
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
      { label: "Démonstration : les demandes d'une pharmacie", href: "/demo/gestion", nature: "demo" },
    ],
    technologies: ["React", "TypeScript", "PostgreSQL"],
    principal: true,
    benefices: [
      { titre: "Un suivi fiable", texte: "Stocks, encaissements et dossiers sont à jour en temps réel, et non dans un cahier ou dans la mémoire d'une personne." },
      { titre: "Les bons droits pour chacun", texte: "Chaque fonction a ses accès : le comptoir, la gestion et la direction ne voient pas les mêmes choses." },
      { titre: "Moins d'erreurs et d'oublis", texte: "Alertes, relances et historique aident à retrouver une information et à éviter les pertes." },
    ],
    faq: [
      {
        question: "Combien coûte un logiciel de gestion sur mesure ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Pourquoi du sur-mesure plutôt qu'un logiciel du marché ?",
        reponse: "Un logiciel générique impose sa façon de travailler. Un logiciel sur mesure suit la vôtre, et n'inclut que ce dont vous avez besoin. Nous vous le dirons honnêtement si un outil existant suffit.",
      },
      {
        question: "Peut-on reprendre nos données existantes ?",
        reponse: "Oui, dans la plupart des cas : fichiers Excel, exports d'un ancien logiciel ou tableaux. La reprise est prévue dans le cadrage du projet.",
      },
      {
        question: "Peut-on essayer avant de se décider ?",
        reponse: "Oui : notre démonstration pour une pharmacie montre un outil de ce type, avec des données fictives.",
      },
    ],
    seo: {
      titre: "Logiciel de gestion d'entreprise sur mesure au Mali | Sirius",
      description: "Stocks, ventes, encaissements, dossiers et rapports : Sirius développe des logiciels de gestion adaptés au fonctionnement de votre entreprise.",
    },
  },
  {
    id: "integrations",
    numero: "04",
    titre: "Développement d'API & automatisation",
    court: "API et automatisation",
    impact: "Échanges de données entre applications, notifications et rapports automatiques : vos outils travaillent ensemble.",
    probleme:
      "Les outils existent souvent déjà, mais ils ne se parlent pas : on ressaisit, on exporte, on relance à la main. Connecter les systèmes et automatiser les tâches répétitives libère du temps et réduit les erreurs.",
    capacites: [
      "API sur mesure pour vos applications",
      "E-mails et notifications automatiques",
      "Échanges de données entre applications (API)",
      "Exports et rapports programmés",
      "Tâches planifiées et relances",
      "Reprise de données existantes",
    ],
    preuves: [
      { label: "Flash Market : notifications et données en temps réel", href: "/realisations/flash-market", nature: "realisation" },
      { label: "MaliLink : interface et API séparées", href: "/realisations/malilink", nature: "realisation" },
    ],
    technologies: ["API REST", "PostgreSQL", "Webhooks", "Mobile Money"],
    principal: true,
    benefices: [
      { titre: "Des outils qui se parlent", texte: "Vos applications échangent leurs données automatiquement, sans export ni ressaisie." },
      { titre: "Du temps libéré", texte: "Notifications, relances et rapports partent seuls, au bon moment." },
      { titre: "Moins d'erreurs", texte: "Une donnée transmise automatiquement n'est pas recopiée de travers." },
    ],
    faq: [
      {
        question: "Combien coûte une intégration ou une automatisation ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Qu'est-ce qu'une API ?",
        reponse: "C'est une porte d'entrée qui permet à deux logiciels d'échanger des données de façon sûre et automatique : par exemple, votre site qui transmet une commande à votre logiciel de gestion.",
      },
      {
        question: "Pouvez-vous relier nos outils existants ?",
        reponse: "Souvent oui, si ces outils proposent une API ou des exports. Nous l'étudions lors du cadrage et vous disons clairement ce qui est possible.",
      },
      {
        question: "Quelles tâches peut-on automatiser ?",
        reponse: "Les tâches répétitives et régulières : e-mails et notifications, relances, rapports programmés, synchronisation de données entre applications.",
      },
    ],
    seo: {
      titre: "Développement d'API et automatisation d'entreprise | Sirius",
      description: "Échanges de données par API, notifications, relances et rapports automatiques : Sirius relie vos logiciels et automatise les tâches répétitives.",
    },
  },
  {
    id: "ecommerce",
    numero: "05",
    titre: "Création de sites e-commerce",
    court: "E-commerce",
    impact: "Des boutiques en ligne et des applications de commande, avec paiement Mobile Money et suivi des livraisons.",
    probleme:
      "Beaucoup de commerces vendent encore par messages et par appels : les commandes se perdent, les paiements sont à rapprocher à la main et le catalogue n'est jamais à jour. Une boutique en ligne bien conçue reçoit les commandes, encaisse et organise la livraison au même endroit.",
    capacites: [
      "Catalogue de produits, prix, options et stocks",
      "Panier et commande en quelques étapes",
      "Paiement Orange Money, carte ou espèces à la livraison",
      "Suivi de commande et notifications",
      "Espace vendeur ou back-office de gestion",
      "Site web et application mobile",
    ],
    preuves: [
      { label: "BAMA : e-commerce et livraison à Bamako", href: "/realisations/bama", nature: "realisation" },
      { label: "Flash Market : boutiques de professionnels", href: "/realisations/flash-market", nature: "realisation" },
      { label: "Démonstration : commande en ligne pour restaurant", href: "/demo/boutique", nature: "demo" },
    ],
    technologies: ["React Native", "Next.js", "PostgreSQL", "Mobile Money"],
    principal: false,
    captures: [
      { src: "/realisations/bama/01-accueil.jpeg", legende: "BAMA : les boutiques de Bamako" },
      { src: "/realisations/bama/02-restaurants.jpeg", legende: "BAMA : restaurants et livraison" },
      { src: "/realisations/bama/04-profil.jpeg", legende: "BAMA : commandes et services" },
    ],
    benefices: [
      { titre: "Des ventes qui ne dépendent plus du téléphone", texte: "Vos clients commandent à toute heure, et chaque commande est enregistrée." },
      { titre: "Des paiements adaptés au Mali", texte: "Orange Money, carte ou espèces à la livraison : vos clients paient comme ils en ont l'habitude." },
      { titre: "Une livraison maîtrisée", texte: "Suivi étape par étape et remise contre un code, comme sur BAMA." },
    ],
    faq: [
      {
        question: "Combien coûte une boutique en ligne ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Site web ou application mobile : que choisir ?",
        reponse: "Un site est accessible sans installation ; une application fidélise et permet les notifications. Beaucoup de commerces commencent par l'un et ajoutent l'autre ensuite. Nous vous conseillons selon vos clients.",
      },
      {
        question: "Peut-on vendre avec plusieurs vendeurs, comme une marketplace ?",
        reponse: "Oui. BAMA réunit plusieurs boutiques et restaurants, chacun avec son espace vendeur.",
      },
      {
        question: "Qui gère le catalogue au quotidien ?",
        reponse: "Vous, depuis un espace de gestion simple : produits, prix, disponibilités et commandes.",
      },
    ],
    seo: {
      titre: "Création de site e-commerce au Mali | Sirius",
      description: "Boutique en ligne ou application de commande, paiement Orange Money, suivi des livraisons : Sirius crée votre site e-commerce, comme BAMA à Bamako.",
    },
  },
  {
    id: "mobile-money",
    numero: "06",
    titre: "Intégration Mobile Money",
    court: "Mobile Money",
    impact: "Encaisser par Orange Money dans votre application ou votre site, via un agrégateur de paiement.",
    probleme:
      "Au Mali, une grande partie des paiements passe par le Mobile Money. Sans intégration, il faut vérifier chaque transfert à la main et rapprocher les paiements des commandes. Intégré à votre outil, le paiement se fait en quelques secondes et chaque transaction est rattachée à sa commande.",
    capacites: [
      "Paiement Orange Money via un agrégateur",
      "Choix du pays et de l'opérateur",
      "Confirmation de paiement côté client",
      "Rattachement automatique à la commande ou au service",
      "Journal des transactions",
      "Intégration dans une application mobile ou un site web",
    ],
    preuves: [
      { label: "Flash Market : paiement Orange Money via XPaye Africa", href: "/realisations/flash-market", nature: "realisation" },
      { label: "BAMA : Orange Money, carte ou espèces", href: "/realisations/bama", nature: "realisation" },
    ],
    technologies: ["XPaye Africa", "Orange Money", "Webhooks", "PostgreSQL"],
    principal: false,
    captures: [
      { src: "/realisations/flash-market/03-choix-operateur.jpg", legende: "Flash Market : choix du pays et de l'opérateur" },
      { src: "/realisations/flash-market/02-paiement-orange-money.jpg", legende: "Flash Market : confirmation Orange Money" },
    ],
    benefices: [
      { titre: "Vos clients paient comme ils en ont l'habitude", texte: "Le Mobile Money est le moyen de paiement du quotidien : il lève un frein à l'achat." },
      { titre: "Fini le rapprochement à la main", texte: "Chaque paiement confirmé est rattaché automatiquement à sa commande." },
      { titre: "Une trace de chaque transaction", texte: "Les paiements sont enregistrés et consultables, pour la comptabilité comme pour le service client." },
    ],
    faq: [
      {
        question: "Combien coûte l'intégration du Mobile Money ?",
        reponse: "Le coût dépend du périmètre : nombre d'écrans, rôles, paiements, intégrations. Après un premier échange, nous vous envoyons une proposition écrite qui détaille le périmètre, les étapes et le budget.",
      },
      {
        question: "Quels opérateurs sont pris en charge ?",
        reponse: "Sur Flash Market, Orange Money au Mali et en Côte d'Ivoire, via l'agrégateur XPaye Africa. Les autres opérateurs dépendent de l'agrégateur retenu pour votre projet.",
      },
      {
        question: "Faut-il un compte marchand ?",
        reponse: "Oui : l'encaissement passe par un compte ouvert au nom de votre entreprise auprès d'un agrégateur ou d'un opérateur. Nous vous accompagnons sur toute la partie technique.",
      },
      {
        question: "Peut-on combiner Mobile Money, carte et espèces ?",
        reponse: "Oui. BAMA propose Orange Money, carte bancaire et espèces à la livraison dans le même parcours.",
      },
    ],
    seo: {
      titre: "Intégration Mobile Money au Mali (Orange Money) | Sirius",
      description: "Paiement Orange Money dans votre application ou votre site, via agrégateur : Sirius intègre le Mobile Money, comme sur Flash Market et BAMA.",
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
  services: IdExpertise[];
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
    services: ["plateformes", "integrations"],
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
    services: ["plateformes", "mobile"],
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
    services: ["logiciels", "integrations"],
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
    services: ["ecommerce", "mobile-money", "mobile"],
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
export const BUDGETS = ["Moins de 500 000 FCFA", "500 000 à 1 million FCFA", "1 à 3 millions FCFA", "3 à 6 millions FCFA", "Plus de 6 millions FCFA", "Je ne sais pas encore"];

// ------------------------------------------------------------------
// Tarifs indicatifs (prix « à partir de »), pensés pour le Mali et l'Afrique de l'Ouest.
// Repère : une application mobile complète + 6 mois de maintenance a été proposée à 5 000 €.
// Le prix exact est toujours fixé dans une proposition écrite.
// ------------------------------------------------------------------
export const EUROS_PAR_FCFA = 1 / 655.957; // parité fixe FCFA / euro

export type Offre = {
  id: string;
  titre: string;
  pour: string;
  apartir: number; // en FCFA
  inclus: string[];
  exemples: string;
  services: IdExpertise[];
};

export const OFFRES: Offre[] = [
  {
    id: "site-web",
    titre: "Site web",
    pour: "Présenter votre activité, être trouvé sur Google et recevoir des demandes.",
    apartir: 200_000, // décision du 16/12/2026 (avant : 500 000)
    inclus: [
      "Design sur mesure, adapté au téléphone",
      "Jusqu'à 5 pages : accueil, services, à propos, contact…",
      "Formulaire de contact et bouton WhatsApp",
      "Référencement de base sur Google",
      "Mise en ligne et prise en main",
    ],
    exemples: "Site vitrine d'entreprise, de cabinet, d'ONG ou de commerce.",
    services: ["plateformes"],
  },
  {
    id: "application-web",
    titre: "Application web",
    pour: "Un outil en ligne avec des comptes, des données et des règles métier.",
    apartir: 1_000_000, // décision du 16/12/2026 (avant : 1,5 million)
    inclus: [
      "Cadrage et maquettes validées avec vous",
      "Comptes utilisateurs et rôles (administrateur, agent, client…)",
      "Base de données et tableau de bord",
      "Paiement Mobile Money si nécessaire",
      "Tests avec vos équipes, mise en ligne et formation",
    ],
    exemples: "Plateforme de services, boutique en ligne, logiciel de gestion, portail d'inscription.",
    services: ["plateformes", "ecommerce", "logiciels"],
  },
  {
    id: "application-mobile",
    titre: "Application mobile",
    pour: "Une application Android et iPhone, publiée sur les stores.",
    apartir: 2_000_000,
    inclus: [
      "Une seule application pour Android et iPhone",
      "Maquettes, développement et tests sur vrais téléphones",
      "Espace d'administration pour gérer le contenu",
      "Notifications et paiement Mobile Money si nécessaire",
      "Publication sur Google Play et l'App Store",
    ],
    exemples: "Application de commande, marketplace, application client d'un site existant.",
    services: ["mobile", "mobile-money"],
  },
  {
    id: "integration",
    titre: "Intégration, automatisation et outils internes",
    pour: "Relier vos logiciels, encaisser en ligne et supprimer les tâches répétitives.",
    apartir: 300_000,
    inclus: [
      "Analyse de vos outils et de vos flux actuels",
      "Intégration Orange Money via un agrégateur de paiement",
      "API, connexions entre logiciels et imports de fichiers",
      "Automatisations : relances, rapports, notifications",
      "Documentation technique remise",
    ],
    exemples: "Paiement Mobile Money sur un site existant, synchronisation de stocks, outil interne de suivi.",
    services: ["integrations", "mobile-money"],
  },
];

export const MAINTENANCE = { apartir: 75_000, texte: "Hébergement suivi, corrections, mises à jour de sécurité et petites évolutions, avec un interlocuteur dédié." };

export const FACTEURS_PRIX = [
  { titre: "Le nombre d'écrans et de parcours", texte: "Un site de 5 pages et une plateforme à 40 écrans ne demandent pas le même travail." },
  { titre: "Les rôles et les règles métier", texte: "Validation à plusieurs niveaux, calculs, statuts : chaque règle se conçoit et se teste." },
  { titre: "Les connexions extérieures", texte: "Paiement, SMS, logiciels existants, données à reprendre d'un ancien système." },
  { titre: "Le contenu et les langues", texte: "Textes, photos et traductions fournis par vous, ou produits avec vous." },
];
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
  ecommerce: "",
  "mobile-money": "",
};
export const OBJETS_SECTEUR: Record<IdSecteur, [NomObjet, NomObjet, NomObjet]> = {
  institutions: ["bouclier", "dossier", "fichier-texte"],
  ong: ["epingle-carte", "carnet", "graphique"],
  entreprises: ["valise", "calendrier", "calculatrice"],
  commerce: ["sac", "portefeuille", "carte-bancaire"],
};
