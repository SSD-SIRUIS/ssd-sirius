import { SECTOR_PROJECTS } from "./sector-projects";

// ------------------------------------------------------------------
// Données des réalisations (repli local).
// Utilisées quand Supabase n'est pas configuré ou ne renvoie rien.
//
// Références identifiées de SSD Sirius :
//   1. FLASH MARKET (projet phare) — marketplace mobile iOS / Android
//   2. BAMA — marketplace e-commerce mobile à Bamako
//   3. MK AUTO — importation de véhicules du Canada en Afrique de l’Ouest
//   4. PICASSO RESOLVE — studio photo produit par intelligence artificielle
//   5. MALILINK — plateforme d’emploi web
//   6. IMPOTMALI — projet en cadrage, aucune fonctionnalité livrée
// Contenu et stack fournis par l’équipe ou vérifiés sur le site en ligne.
// Les projets sectoriels fournis par l'équipe sont dans sector-projects.js.
// `status` pilote la visibilité de la fiche ; `delivery_stage` distingue les
// livraisons, les cadrages, le développement et les périmètres à l'étude.
// ------------------------------------------------------------------

// Passer à `false` pour revenir aux aperçus dégradés.
// Les vraies captures vont dans public/realisations/flash-market/
// (voir le README de ce dossier). Si un fichier manque, le site retombe
// automatiquement sur l'aperçu dégradé : rien ne casse.
const FLASH_SCREENSHOTS_READY = true;

const flashShot = (file, tone, label) => ({
  tone,
  label,
  url: FLASH_SCREENSHOTS_READY ? `/realisations/flash-market/${file}` : "",
});

export const PROJECTS = [
  {
    slug: "flash-market",
    parcours: [
      { titre: "Rechercher", texte: "L'acheteur parcourt les catégories ou cherche une annonce, triée par proximité." },
      { titre: "Échanger", texte: "Il écrit au vendeur dans la messagerie, ou demande un devis à un professionnel." },
      { titre: "Publier", texte: "Le vendeur publie son annonce depuis son espace et suit ses statistiques de visibilité." },
      { titre: "Mettre en avant", texte: "Il peut payer une mise en avant en Orange Money, sans quitter l'application." },
    ],
    role_sirius: [
      "Conception du produit et des parcours",
      "Développement de l'application iOS et Android",
      "Base de données, sécurité et temps réel",
      "Intégration du paiement Mobile Money (XPaye Africa)",
      "Publication sur l'App Store et Google Play",
      "Mises à jour et suivi de l'application",
    ],
    seo_description: "Flash Market, application marketplace iOS et Android développée par Sirius : annonces, boutiques de professionnels, messagerie et paiement Mobile Money.",
    seo_title: "Flash Market – Application marketplace développée par Sirius",
    seo_h1: "Application marketplace développée par Sirius",
    headline: "Acheter, vendre et trouver un professionnel au Mali, depuis une seule application",
    card_tone: "linear-gradient(140deg, #22a653 0%, #0f6b33 100%)",
    title: "Flash Market",
    client_name: "",
    own_product: true,
    type: "application",
    category: "Application marketplace",
    featured: true,
    flagship: true,
    status: "published",
    sort_order: 1,
    link_url: "https://link-my.app/flash-market-install",
    link_label: "Installer Flash Market",
    cover: "flash",
    logo_url: "/realisations/flash-market/logo.jpg",
    platforms: ["iOS", "Android"],
    payment: {
      aggregator: "XPaye Africa",
      operators: ["Orange Money"],
      countries: ["Mali", "Côte d'Ivoire"],
    },
    credits: ["Sidi Oumar GANO", "Mohamed Lamine"],
    summary:
      "Flash Market est une application marketplace pour iOS et Android : petites annonces, boutiques de professionnels, messagerie et paiement Mobile Money. Un produit conçu, développé et publié par Sirius.",
    context:
      "Flash Market met en relation particuliers, vendeurs et professionnels dans une expérience simple, rapide et adaptée aux usages locaux : interface en français, prix en FCFA, et échanges qui se poursuivent dans l'application ou via les coordonnées du vendeur.",
    problem:
      "Acheter et vendre localement passait par des canaux dispersés, sans recherche fiable, sans tri par proximité et sans vitrine durable pour les professionnels. Il fallait réunir la découverte, la mise en relation et la gestion d'une activité dans une seule application, utilisable sur des connexions modestes.",
    solution:
      "Nous avons conçu et développé l'application de bout en bout : une seule base de code pour iOS et Android, la recherche par proximité, la messagerie en temps réel, l'espace professionnel (boutique, commandes, devis, statistiques), le paiement Mobile Money pour mettre une annonce en avant et l'interface d'administration. Nous assurons aussi la publication sur l'App Store et Google Play, puis les mises à jour.",
    description:
      "Les acheteurs trouvent une annonce près de chez eux et contactent le vendeur sans quitter l'application. Les professionnels disposent d'une vitrine durable, reçoivent commandes et demandes de devis, et suivent leurs statistiques. La mise en avant des annonces se paie en Orange Money, au Mali et en Côte d'Ivoire.",
    highlights: [
      {
        icon: "Smartphone",
        title: "Application iOS & Android",
        text: "Une base de code unique en React Native, Expo et TypeScript, livrée sur les deux plateformes.",
      },
      {
        icon: "ShieldCheck",
        title: "Données protégées côté serveur",
        text: "Politiques PostgreSQL RLS : les données privées sont isolées dans la base, pas seulement masquées dans l'interface.",
      },
      {
        icon: "RefreshCw",
        title: "Temps réel",
        text: "Messagerie et données synchronisées en direct via Supabase Realtime.",
      },
      {
        icon: "Store",
        title: "Espace professionnel complet",
        text: "Boutique, catalogue, vitrine de services, portfolio, tarifs, commandes, devis et statistiques de visibilité.",
      },
      {
        icon: "Wallet",
        title: "Paiement Mobile Money intégré",
        text: "Boost d'annonces et services payants réglés en Mobile Money via l'agrégateur XPaye Africa et Orange Money.",
      },
      {
        icon: "BellRing",
        title: "Notifications push",
        text: "Notifications transactionnelles et push via Expo Push API et pg_net.",
      },
    ],
    featureGroups: [
      {
        label: "Pour les acheteurs",
        items: [
          "Parcours d'annonces par catégorie et sous-catégorie",
          "Recherche et filtres par prix, état, localisation et type de vendeur",
          "Tri par proximité grâce à la géolocalisation",
          "Fiches détaillées avec photos, prix et informations vendeur",
          "Favoris pour retrouver facilement une annonce",
          "Messagerie en temps réel",
          "Découverte des boutiques et professionnels",
          "Demandes de devis pour les prestations de services",
          "Avis et signalement de contenus",
        ],
      },
      {
        label: "Pour les vendeurs et professionnels",
        items: [
          "Publication et modification d'annonces",
          "Gestion des annonces depuis un espace personnel",
          "Profil public avec photo, biographie et réseaux sociaux",
          "Boutique professionnelle avec catalogue de produits",
          "Vitrine de services, portfolio, disponibilités et tarifs",
          "Gestion des commandes et demandes clients",
          "Statistiques de visibilité et de contacts",
          "Notifications transactionnelles et push",
          "Programme de parrainage",
        ],
      },
      {
        label: "Plateforme",
        items: [
          "Connexion par e-mail, téléphone, Google ou Apple",
          "Données synchronisées en temps réel",
          "Stockage sécurisé des images",
          "Politiques PostgreSQL RLS pour isoler les données privées",
          "Outils de modération et d'administration",
          "Pages publiques de présentation, support et informations légales",
        ],
      },
    ],
    principles: [
      "L'accès reste gratuit pour les acheteurs.",
      "Les annonces pertinentes priment toujours sur la promotion payante.",
      "Les vendeurs professionnels disposent d'une présence durable et identifiable.",
      "La proximité, la confiance et la simplicité guident l'expérience.",
      "Les données privées sont protégées côté serveur, pas uniquement dans l'interface.",
    ],
    // Les 3 premières servent aussi de trio de tête sur la fiche projet.
    screens: [
      // Captures de l'application en décembre 2026 (dossier chap chap/marketing/captures).
      flashShot("ecran-01-accueil.jpg", "flash", "Accueil — boutiques certifiées et tendances"),
      flashShot("ecran-02-recherche.jpg", "flash", "Recherche par catégorie"),
      flashShot("ecran-03-boutique-certifiee.jpg", "flash-2", "Boutique certifiée — paiement Orange Money"),
      flashShot("ecran-04-publier.jpg", "flash-2", "Publier une annonce en quelques secondes"),
      flashShot("ecran-05-espace-vendeur.jpg", "flash-pay", "Espace vendeur — ventes du mois"),
      flashShot("ecran-06-paiements.jpg", "flash-pay", "Paiements reçus et retraits"),
    ],
    techGroups: [
      { label: "Application mobile", items: ["React Native", "Expo", "TypeScript"] },
      { label: "Navigation", items: ["React Navigation"] },
      { label: "Backend", items: ["Supabase", "PostgreSQL"] },
      { label: "Authentification", items: ["Supabase Auth", "Google Sign-In", "Apple Sign-In"] },
      { label: "Temps réel", items: ["Supabase Realtime"] },
      { label: "Stockage", items: ["Supabase Storage"] },
      { label: "Notifications", items: ["Expo Notifications", "Expo Push API", "pg_net"] },
      { label: "Géolocalisation", items: ["Expo Location"] },
      { label: "Déploiement mobile", items: ["EAS Build", "EAS Update"] },
      { label: "Administration", items: ["HTML", "CSS", "JavaScript"] },
      { label: "Paiement", items: ["XPaye Africa", "Orange Money", "Mobile Money"] },
    ],
    technologies: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL"],
    metrics: [
      { label: "Plateformes", value: "iOS + Android" },
      { label: "Connexion", value: "E-mail, téléphone, Google, Apple" },
      { label: "Sécurité des données", value: "PostgreSQL RLS" },
    ],
  },

  // ------------------------------------------------------------------
  // PICASSO RESOLVE — SaaS de photos produit par intelligence artificielle.
  // Visuels repris du site en ligne (public/realisations/picasso-resolve/).
  // ------------------------------------------------------------------
  {
    slug: "picasso-resolve",
    parcours: [
      { titre: "Importer", texte: "L'utilisateur envoie une photo de son produit, prise au téléphone." },
      { titre: "Analyser", texte: "L'intelligence artificielle identifie et décrit le produit." },
      { titre: "Choisir", texte: "Il sélectionne les directions visuelles et peut ajuster les instructions." },
      { titre: "Télécharger", texte: "Les visuels générés se téléchargent en haute définition." },
    ],
    role_sirius: [
      "Conception du produit et du parcours",
      "Développement de l'application web",
      "Intégration des modèles d'intelligence artificielle",
      "Comptes utilisateurs et système de crédits",
    ],
    seo_description: "Picasso Resolve transforme une photo de produit en visuels prêts pour une boutique en ligne, grâce à l'IA. Un service conçu et développé par Sirius.",
    seo_title: "Picasso Resolve – Photos produit par IA",
    seo_h1: "Création de photos produit par intelligence artificielle",
    headline: "Des photos produit de qualité studio à partir d’une simple photo",
    card_tone: "linear-gradient(140deg, #8f7aea 0%, #211b4e 100%)",
    title: "Picasso Resolve",
    client_name: "",
    own_product: true,
    type: "plateforme",
    category: "Création de photos produit par IA",
    featured: true,
    status: "published",
    sort_order: 4,
    link_url: "https://picassoresolve.com",
    link_label: "Découvrir Picasso Resolve",
    cover: "picasso",
    logo_url: "/realisations/picasso-resolve/logo.svg",
    cover_url: "/realisations/picasso-resolve/site-ordi.jpg",
    platforms: ["Web"],
    summary:
      "Picasso Resolve transforme une simple photo de produit en visuels prêts pour une boutique en ligne, grâce à l’intelligence artificielle. Un service en ligne conçu et développé par Sirius.",
    context:
      "Une boutique en ligne vend d’abord par ses photos. Les e-commerçants ont besoin de visuels cohérents pour chaque référence, sans organiser un shooting à chaque nouveau produit.",
    problem:
      "Produire plusieurs mises en scène de qualité demande du matériel, un photographe, parfois des modèles, et une direction artistique difficile à reproduire à grande échelle.",
    solution:
      "Nous avons conçu et développé Picasso Resolve de bout en bout : l’utilisateur importe une photo de son produit, l’intelligence artificielle l’analyse, propose plusieurs directions visuelles (studio, mise en scène, lifestyle) et génère un lot d’images téléchargeables en haute définition.",
    description:
      "Une boutique en ligne obtient plusieurs visuels cohérents pour une même fiche produit (studio, mise en scène, lifestyle) sans organiser de séance photo. Le service comprend la page de présentation, les comptes utilisateurs, le studio de génération et un système de crédits.",
    highlights: [
      {
        icon: "Camera",
        title: "Une photo suffit",
        text: "Le point de départ est une photo de produit brute, prise au téléphone.",
      },
      {
        icon: "Sparkles",
        title: "Analyse par IA",
        text: "Le produit est identifié et décrit avant la génération, pour des visuels fidèles.",
      },
      {
        icon: "Layers",
        title: "Plusieurs directions",
        text: "Studio, mise en scène et lifestyle : un lot de visuels pour une même fiche produit.",
      },
      {
        icon: "PenTool",
        title: "Prompts modifiables",
        text: "Les instructions de génération sont consultables et ajustables avant de relancer.",
      },
      {
        icon: "Download",
        title: "Haute définition",
        text: "Les images générées se téléchargent en haute définition, prêtes à publier.",
      },
      {
        icon: "Wallet",
        title: "Système de crédits",
        text: "Chaque génération consomme des crédits, rattachés au compte de l’utilisateur.",
      },
    ],
    features: [
      "Import d’une photo produit brute",
      "Analyse du produit par intelligence artificielle",
      "Génération de plusieurs directions visuelles",
      "Prompts consultables et modifiables",
      "Téléchargement des images en haute définition",
      "Système de crédits intégré",
    ],
    screens: [
      { url: "/realisations/picasso-resolve/site-ordi.jpg", tone: "picasso", label: "Le site picassoresolve.com aujourd'hui" },
      { url: "/realisations/picasso-resolve/01-photo-brute.jpg", tone: "picasso", label: "Photo produit brute, avant traitement" },
      { url: "/realisations/picasso-resolve/02-vue-principale.jpg", tone: "picasso", label: "Vue principale générée" },
      { url: "/realisations/picasso-resolve/03-mise-en-scene.jpg", tone: "picasso", label: "Mise en scène générée" },
      { url: "/realisations/picasso-resolve/04-lifestyle.jpg", tone: "picasso", label: "Visuel lifestyle généré" },
    ],
    techGroups: [
      { label: "Application web", items: ["Next.js", "React"] },
      { label: "Intelligence artificielle", items: ["Gemini", "Replicate"] },
      { label: "Service en ligne", items: ["Comptes utilisateurs", "Système de crédits"] },
    ],
    technologies: ["Next.js", "Intelligence artificielle", "Gemini", "Replicate"],
    metrics: [
      { label: "Produit", value: "Service en ligne avec comptes et crédits" },
      { label: "Parcours", value: "Photo brute → visuels e-commerce" },
    ],
  },

  {
    slug: "malilink",
    parcours: [
      { titre: "S'inscrire", texte: "Le candidat crée son compte avec son numéro de téléphone ; l'e-mail reste facultatif." },
      { titre: "Déposer ses documents", texte: "CV, diplômes et pièces sont rangés une fois pour toutes dans son coffre-fort." },
      { titre: "Chercher", texte: "Il filtre les offres par région, secteur et type de contrat, depuis le Mali ou l'étranger." },
      { titre: "Postuler", texte: "Il candidate en un clic ; le recruteur vérifié reçoit le dossier complet." },
    ],
    role_sirius: [
      "Conception de la plateforme et des deux espaces",
      "Développement de l'interface web et de l'API",
      "Vérification des employeurs par NIF et RCCM",
      "Mise en ligne sur Google Cloud Run",
    ],
    seo_description: "MaliLink, plateforme d'emploi et de recrutement au Mali : inscription par téléphone, documents réutilisables et employeurs vérifiés. Développée par Sirius.",
    seo_title: "MaliLink – Plateforme d'emploi et de recrutement au Mali",
    seo_h1: "Plateforme d'emploi et de recrutement au Mali",
    headline: "Une plateforme d'emploi et de recrutement au Mali",
    card_tone: "linear-gradient(140deg, #1c6a4a 0%, #0a1d2f 100%)",
    title: "MaliLink",
    client_name: "",
    own_product: true,
    type: "plateforme",
    category: "Plateforme de recrutement",
    featured: true,
    status: "published",
    sort_order: 5,
    link_url: "https://malilink-web-779884436442.europe-west1.run.app",
    link_label: "Voir MaliLink en ligne",
    cover: "market",
    logo_url: "/realisations/malilink/logo.svg",
    cover_url: "/realisations/malilink/site-ordi.jpg",
    platforms: ["Web", "Mobile & desktop"],
    summary:
      "MaliLink met en relation les candidats du Mali et de la diaspora avec les entreprises qui recrutent : inscription par téléphone, documents déposés une seule fois, employeurs vérifiés. Une plateforme conçue et développée par Sirius.",
    context:
      "Au Mali, chercher un emploi passe encore largement par le bouche-à-oreille, les groupes de discussion et des annonces dispersées. MaliLink rassemble l'offre et la demande sur une plateforme unique, en français, ouverte aux candidats du pays comme de la diaspora.",
    problem:
      "Trois obstacles à lever : des offres éparpillées et difficiles à vérifier, un dossier de candidature à reconstituer à chaque fois (CV, diplômes, acte de naissance), et une inscription qui suppose une adresse e-mail que tout le monde n'utilise pas au quotidien.",
    solution:
      "Nous avons conçu et développé MaliLink de bout en bout : une inscription par numéro de téléphone (l'e-mail reste optionnel), un coffre-fort de documents réutilisable qui rend chaque candidature instantanée, des employeurs vérifiés par NIF et RCCM, et une recherche filtrée par région, secteur et type de contrat — diaspora incluse.",
    description:
      "Les candidats s'inscrivent avec leur numéro de téléphone, déposent leurs documents une fois et postulent en un clic. Les recruteurs, vérifiés par NIF et RCCM, publient leurs offres et reçoivent des candidatures complètes. L'interface et l'API sont deux services indépendants : la plateforme peut évoluer sans être reconstruite.",
    highlights: [
      {
        icon: "Smartphone",
        title: "Inscription par téléphone",
        text: "Le numéro sert d'identifiant, l'e-mail reste optionnel : un parcours pensé pour les usages réels au Mali.",
      },
      {
        icon: "ShieldCheck",
        title: "Coffre-fort de documents",
        text: "CV, diplômes et acte de naissance déposés une seule fois, réutilisés à chaque candidature.",
      },
      {
        icon: "BadgeCheck",
        title: "Employeurs vérifiés",
        text: "Les entreprises sont validées par NIF et RCCM avant de pouvoir publier une offre.",
      },
      {
        icon: "Globe",
        title: "Mali & diaspora",
        text: "Les talents maliens de l'étranger postulent depuis leur pays de résidence.",
      },
      {
        icon: "Users",
        title: "Deux espaces distincts",
        text: "Un parcours candidat et un parcours recruteur, chacun avec ses propres écrans et ses propres droits.",
      },
      {
        icon: "Boxes",
        title: "Front et API séparés",
        text: "Deux services Cloud Run indépendants : l'interface et les données évoluent séparément.",
      },
    ],
    featureGroups: [
      {
        label: "Pour les candidats",
        items: [
          "Inscription en 2 minutes avec le numéro de téléphone comme identifiant",
          "Coffre-fort sécurisé pour CV, diplômes et pièces justificatives",
          "Candidature en un clic depuis les documents déjà déposés",
          "Recherche filtrée par région, secteur et type de contrat",
          "Offres accessibles depuis l'étranger pour la diaspora",
        ],
      },
      {
        label: "Pour les recruteurs",
        items: [
          "Espace recruteur distinct dès la création du compte",
          "Vérification de l'entreprise par NIF et RCCM",
          "Publication et gestion des offres d'emploi",
          "Réception des candidatures avec les pièces jointes",
        ],
      },
      {
        label: "Plateforme",
        items: [
          "Interface entièrement en français",
          "Couverture des régions du Mali et option diaspora",
          "Pages prérendues pour un affichage rapide en connexion modeste",
          "Front et API déployés comme deux services indépendants",
        ],
      },
    ],
    // Plateforme en ligne, capturée le 16/12/2026.
    screens: [
      { url: "/realisations/malilink/site-01.jpg", tone: "market", label: "Accueil — l'emploi au Mali, repensé" },
      { url: "/realisations/malilink/site-02.jpg", tone: "market-2", label: "Chiffres clés et postuler en trois étapes" },
      { url: "/realisations/malilink/site-03.jpg", tone: "market-3", label: "Candidature en un clic, coffre-fort, diaspora, employeurs vérifiés" },
    ],
    techGroups: [
      { label: "Interface web", items: ["Next.js", "React", "Rendu prérendu (ISR)"] },
      { label: "Back-end", items: ["API dédiée", "Service indépendant"] },
      { label: "Infrastructure", items: ["Google Cloud Run", "Conteneurs", "europe-west1"] },
    ],
    technologies: ["Next.js", "React", "API dédiée", "Google Cloud Run"],
    metrics: [
      { label: "Architecture", value: "Front + API séparés" },
      { label: "Identifiant", value: "Numéro de téléphone" },
      { label: "Portée", value: "Mali + diaspora" },
    ],
  },

  {
    slug: "bama",
    parcours: [
      { titre: "Choisir", texte: "Le client parcourt les boutiques et les restaurants, puis remplit son panier." },
      { titre: "Payer", texte: "Il règle par Orange Money, par carte ou en espèces à la livraison." },
      { titre: "Suivre", texte: "Des notifications l'informent de la préparation puis de la livraison." },
      { titre: "Recevoir", texte: "La commande lui est remise contre un code à 4 chiffres." },
    ],
    role_sirius: [
      "Conception des parcours acheteur et vendeur",
      "Développement de l'application mobile",
      "Intégration des moyens de paiement",
      "Publication sur Google Play et l'App Store",
    ],
    seo_description: "BAMA, application e-commerce et de livraison à Bamako développée par Sirius : boutiques vérifiées, paiement Orange Money et remise contre un code.",
    seo_title: "BAMA – Application e-commerce et livraison au Mali",
    seo_h1: "Application e-commerce et livraison au Mali",
    headline: "Une application e-commerce et de livraison à Bamako",
    card_tone: "linear-gradient(140deg, #12c8c0 0%, #0b1e33 100%)",
    title: "BAMA",
    client_name: "BAMA",
    own_product: false,
    type: "application",
    category: "E-commerce et livraison",
    featured: true,
    status: "published",
    sort_order: 2,
    link_url: "https://bama-mali.com/",
    link_label: "Voir BAMA en ligne",
    store_links: {
      app_store: "https://apps.apple.com/fr/app/bama-mali/id6817251569",
      google_play: "https://play.google.com/store/apps/details?id=ml.ssd.bama&pcampaignid=web_share",
    },
    cover: "bama",
    cover_url: "/realisations/bama/site-ordi.jpg",
    logo_url: "/realisations/bama/logo.png",
    platforms: ["Web", "Android / Google Play", "iOS / App Store"],
    payment: {
      aggregator: "Paiement intégré",
      operators: ["Orange Money", "Carte bancaire", "Espèces à la livraison"],
      countries: ["Mali"],
    },
    credits: ["Sidi Oumar GANO", "Mohamed Lamine"],
    summary:
      "BAMA réunit les boutiques et les restaurants vérifiés de Bamako dans une application : commande, paiement par Orange Money, carte ou espèces, et livraison remise contre un code.",
    context:
      "BAMA rassemble les commerces de proximité et les restaurants de Bamako dans une expérience pensée pour les usages locaux : catalogue, commande, paiement et livraison au même endroit.",
    problem:
      "Acheter auprès de commerces locaux restait dispersé entre réseaux sociaux, appels et paiements difficiles à sécuriser. Il fallait une place de marché simple, fiable et accessible depuis le téléphone.",
    solution:
      "Nous avons conçu et développé BAMA comme une plateforme e-commerce mobile : boutiques et restaurants vérifiés, panier, messagerie, paiement par Orange Money, carte ou espèces, suivi de commande et remise protégée par un code à 4 chiffres.",
    description:
      "Les clients commandent auprès de commerces vérifiés et suivent leur livraison étape par étape. Les vendeurs reçoivent leurs commandes et leurs gains en Mobile Money. La première version a été développée en environ deux semaines, pour un périmètre défini avec le client ; l'application est disponible sur Google Play et l'App Store.",
    highlights: [
      { icon: "BadgeCheck", title: "Vendeurs vérifiés", text: "Chaque boutique et chaque restaurant est contrôlé avant de pouvoir vendre sur la plateforme." },
      { icon: "Wallet", title: "Paiement adapté au Mali", text: "Orange Money, carte bancaire ou espèces à la livraison selon les possibilités du vendeur." },
      { icon: "ShieldCheck", title: "Livraison sécurisée", text: "La commande est remise contre un code à 4 chiffres : pas de code, pas de remise." },
      { icon: "MessageCircle", title: "Messagerie intégrée", text: "Les acheteurs échangent directement avec les boutiques depuis l'application." },
      { icon: "BellRing", title: "Suivi de commande", text: "Des notifications accompagnent la préparation, la prise en charge et la livraison." },
      { icon: "Star", title: "Programme fidélité", text: "Les achats peuvent donner accès à des offres fidélité et à des cadeaux remis par l'équipe BAMA." },
    ],
    featureGroups: [
      {
        label: "Pour les acheteurs",
        items: [
          "Parcourir les boutiques, restaurants et catégories",
          "Ajouter des produits au panier et passer commande",
          "Payer par Orange Money, carte ou espèces à la livraison",
          "Suivre les étapes de préparation et de livraison",
          "Recevoir la commande contre un code de remise",
          "Échanger avec le vendeur dans la messagerie intégrée",
        ],
      },
      {
        label: "Pour les vendeurs",
        items: [
          "Créer gratuitement une vitrine sur BAMA",
          "Publier ses produits, ses prix et ses horaires",
          "Recevoir les commandes de clients à Bamako",
          "Organiser la livraison et confirmer la remise",
          "Recevoir ses gains en Mobile Money",
          "Mettre en avant ses offres dans les ventes flash",
        ],
      },
      {
        label: "Plateforme",
        items: [
          "Application mobile disponible sur Google Play et l'App Store",
          "Téléchargement direct depuis les deux stores",
          "Boutiques et restaurants vérifiés par l'équipe BAMA",
          "Parcours de paiement et de livraison pensé pour Bamako",
        ],
      },
    ],
    principles: [
      "Rendre l'achat local aussi simple qu'une commande en ligne.",
      "Construire la confiance grâce à la vérification des vendeurs.",
      "Proposer des moyens de paiement adaptés aux usages maliens.",
      "Sécuriser la remise de chaque commande.",
    ],
    // Site bama-mali.com sur téléphone, capturé le 16/12/2026.
    screens: [
      { url: "/realisations/bama/site-01.jpg", tone: "bama", label: "Toutes les boutiques de Bamako, dans votre poche" },
      { url: "/realisations/bama/site-02.jpg", tone: "bama-2", label: "Acheter en ligne, enfin simple et sûr" },
      { url: "/realisations/bama/site-03.jpg", tone: "bama-3", label: "Mobile Money, code de remise et restaurants" },
      { url: "/realisations/bama/site-04.jpg", tone: "bama-4", label: "Comment ça marche : payez, suivez, recevez" },
    ],
    techGroups: [
      { label: "Produit", items: ["Application mobile", "Marketplace e-commerce"] },
      { label: "Paiement", items: ["Orange Money", "Carte bancaire", "Espèces à la livraison"] },
      { label: "Expérience", items: ["Messagerie intégrée", "Notifications", "Suivi de commande"] },
    ],
    technologies: ["Application mobile", "E-commerce", "Mobile Money"],
    metrics: [
      { label: "Première version", value: "Environ 2 semaines" },
      { label: "Disponibilité", value: "Google Play + App Store" },
      { label: "Zone de lancement", value: "Bamako, Mali" },
    ],
  },

  {
    slug: "mk-auto",
    parcours: [
      { titre: "Découvrir", texte: "Le visiteur parcourt les véhicules disponibles." },
      { titre: "Comprendre", texte: "Le site explique chaque étape, de l'inspection au Canada jusqu'à la livraison." },
      { titre: "Vérifier", texte: "Il voit les pays desservis : Mali, Sénégal et Côte d'Ivoire." },
      { titre: "Contacter", texte: "Il écrit à l'équipe par WhatsApp ou par formulaire." },
    ],
    role_sirius: [
      "Conception du site et du parcours d'explication",
      "Développement du site responsive et du catalogue",
      "Mise en place du contact WhatsApp et du formulaire",
    ],
    seo_description: "MK Auto, plateforme de vente automobile développée par Sirius : véhicules inspectés au Canada, livrés au Mali, au Sénégal et en Côte d'Ivoire.",
    seo_title: "MK Auto – Plateforme de vente automobile",
    seo_h1: "Plateforme de vente automobile",
    headline: "L’importation de véhicules du Canada vers l’Afrique de l’Ouest",
    card_tone: "linear-gradient(140deg, #17130e 0%, #050607 100%)",
    title: "MK Auto",
    client_name: "MK AUTO",
    own_product: false,
    type: "site",
    category: "Plateforme automobile",
    featured: false,
    status: "published",
    sort_order: 3,
    link_url: "https://mk-auto.store/",
    link_label: "Visiter MK Auto",
    cover: "mk-auto",
    cover_url: "/realisations/mk-auto/site-ordi.jpg",
    logo_url: "/realisations/mk-auto/logo.jpg",
    platforms: ["Web"],
    payment: null,
    credits: ["Sirius Mali"],
    summary:
      "MK Auto est une plateforme de vente automobile : des véhicules d’occasion inspectés au Canada, livrés au Mali, au Sénégal et en Côte d’Ivoire.",
    context:
      "MK AUTO accompagne les acheteurs ouest-africains dans la recherche et l’importation de véhicules inspectés au Canada, avec une présentation claire du service et des destinations desservies.",
    problem:
      "Importer un véhicule depuis l’Amérique du Nord demande de la confiance, des informations accessibles et un interlocuteur direct pour suivre le projet jusqu’à la livraison.",
    solution:
      "Nous avons conçu le site MK AUTO comme une vitrine automobile et un point d’entrée commercial : catalogue de véhicules, parcours d’explication, couverture géographique, prise de contact et échange direct par WhatsApp.",
    description:
      "Le site présente les véhicules disponibles, explique chaque étape de l’importation, de l’inspection au Canada jusqu’à la livraison, et oriente chaque visiteur vers un contact direct par WhatsApp ou par formulaire.",
    highlights: [
      { icon: "ShoppingCart", title: "Catalogue automobile", text: "Une vitrine claire pour présenter les véhicules disponibles et faciliter la prise de décision." },
      { icon: "ShieldCheck", title: "Véhicules inspectés", text: "Le service met en avant des véhicules contrôlés avant leur expédition." },
      { icon: "Globe", title: "Canada vers l’Afrique de l’Ouest", text: "Une offre pensée pour le Mali, le Sénégal et la Côte d’Ivoire." },
      { icon: "MapPin", title: "Livraison accompagnée", text: "Le parcours explique les étapes jusqu’à la réception du véhicule." },
      { icon: "MessageCircle", title: "Contact direct", text: "Les visiteurs peuvent échanger rapidement avec l’équipe via WhatsApp." },
      { icon: "LayoutDashboard", title: "Espace de gestion", text: "Une base web structurée pour administrer le catalogue et les demandes." },
    ],
    featureGroups: [
      {
        label: "Pour les acheteurs",
        items: [
          "Découvrir les véhicules disponibles",
          "Comprendre le processus d’importation",
          "Vérifier les pays desservis",
          "Contacter l’équipe pour un projet de véhicule",
        ],
      },
      {
        label: "Pour MK AUTO",
        items: [
          "Présenter l’offre automobile en ligne",
          "Mettre en avant les véhicules inspectés",
          "Orienter chaque demande vers un contact direct",
          "Centraliser les informations utiles avant l’achat",
        ],
      },
      {
        label: "Plateforme",
        items: [
          "Site web responsive",
          "Catalogue de véhicules",
          "Parcours d’explication du service",
          "Contact WhatsApp et formulaire de demande",
        ],
      },
    ],
    principles: [
      "Rendre l’importation automobile plus lisible.",
      "Créer de la confiance avant le premier échange.",
      "Relier une offre canadienne aux besoins des acheteurs ouest-africains.",
    ],
    // Site mk-auto.store, capturé le 16/12/2026.
    screens: [
      { url: "/realisations/mk-auto/site-01.jpg", tone: "mk-auto", label: "Accueil — votre voiture importée d'Amérique du Nord" },
      { url: "/realisations/mk-auto/site-02.jpg", tone: "mk-auto-2", label: "Dernières voitures ajoutées, prix en FCFA" },
      { url: "/realisations/mk-auto/site-03.jpg", tone: "mk-auto", label: "Comment ça fonctionne, en six étapes" },
    ],
    techGroups: [
      { label: "Produit", items: ["Site vitrine", "Catalogue automobile"] },
      { label: "Acquisition", items: ["Contact WhatsApp", "Formulaire de demande"] },
      { label: "Expérience", items: ["Responsive", "Parcours d’importation"] },
    ],
    technologies: ["Site web", "Catalogue", "WhatsApp"],
    metrics: [
      { label: "Origine", value: "Canada" },
      { label: "Destinations", value: "Mali, Sénégal, Côte d’Ivoire" },
      { label: "Service", value: "Véhicules inspectés et livrés" },
    ],
  },
  {
    slug: "impot-mali",
    title: "ImpotMali",
    headline: "Le cadrage d’une plateforme de fiscalisation progressive au Mali",
    client_name: "",
    own_product: false,
    type: "plateforme",
    category: "Fiscalité numérique",
    delivery_stage: "cadrage",
    stage_note:
      "Projet en cadrage. Aucune fonctionnalité n’est encore livrée. Les données sont synthétiques et aucun paiement réel n’est possible.",
    featured: false,
    status: "published",
    sort_order: 6,
    card_tone: "linear-gradient(140deg, #344b68 0%, #101d30 100%)",
    card_icon: "Receipt",
    cover: "dark",
    platforms: ["Application citoyen", "Application agents", "Portail d’administration"],
    credits: ["Sirius"],
    summary:
      "Un projet à l’étude pour le recensement des établissements, la catégorisation fiscale, la contribution mensuelle et le pilotage des recettes. Le périmètre est défini ; la solution n’est pas encore livrée.",
    context:
      "ImpotMali explore la fiscalisation progressive du secteur informel au Mali. Le périmètre prévu relie les contribuables enrôlés, les agents de terrain habilités et une administration chargée de la supervision, de la validation et de l’audit.",
    problem:
      "Le besoin étudié est de relier l’identification des établissements, leur catégorisation fiscale, le suivi des contributions et la traçabilité comptable dans un même système, avec des accès adaptés à chaque rôle.",
    solution:
      "Le cadrage prévoit deux applications Expo, pour les citoyens et les agents, un portail d’administration web et une API NestJS associée à PostgreSQL/PostGIS. Un simulateur partenaire est prévu pour le développement et la démonstration, jamais pour la production.",
    description:
      "Aucune fonctionnalité n’est encore livrée et aucun paiement réel n’est possible. Cette fiche présente le périmètre prévu et les orientations techniques du cadrage, sans traiter de données fiscales réelles.",
    featureGroups: [
      {
        label: "Application citoyen — prévue",
        items: [
          "Accès des contribuables enrôlés",
          "Paiement mobile de la contribution mensuelle",
          "Quittances vérifiables",
          "Distribution envisagée sur l’App Store et Google Play",
        ],
      },
      {
        label: "Application agents — prévue",
        items: [
          "Recensement des établissements par des agents habilités",
          "Catégorisation fiscale des établissements",
          "Distribution privée réservée aux agents",
        ],
      },
      {
        label: "Administration — prévue",
        items: [
          "Supervision et validation des dossiers",
          "Gestion des barèmes",
          "Grand livre des recettes et comptabilité",
          "Pilotage et audit à accès restreint",
        ],
      },
    ],
    techGroups: [
      { label: "Applications envisagées", items: ["Expo"] },
      { label: "API envisagée", items: ["NestJS"] },
      { label: "Données envisagées", items: ["PostgreSQL", "PostGIS"] },
      { label: "Démonstration", items: ["Données synthétiques", "Simulateur partenaire"] },
    ],
    technologies: ["Expo", "NestJS", "PostgreSQL", "PostGIS"],
    principles: [
      "Le cadrage réserve à l’État malien la propriété exclusive des données, identifiants fiscaux, écritures, quittances et journaux.",
      "Seules des données synthétiques sont utilisées à ce stade.",
      "Aucun paiement réel n’est possible pendant le cadrage.",
      "Les fonctionnalités et distributions décrites restent prévues, pas livrées.",
    ],
  },
  ...SECTOR_PROJECTS,
];

export function getProjectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug) || null;
}
