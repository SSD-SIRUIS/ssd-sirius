// Informations publiques de repli (utilisées si la table `settings` Supabase est vide
// ou si Supabase n'est pas configuré). Les valeurs d'environnement priment.

export const SITE = {
  name: "SSD Sirius",
  legalName: "SSD Sirius Solutions Digitales",
  tagline: "Entreprise malienne, au service de l'Afrique de l'Ouest.",
  promise:
    "Du besoin à la mise en production : logiciels métier, applications mobiles, plateformes web et intégrations sur mesure.",
  description:
    "SSD Sirius Solutions Digitales est une agence malienne de développement logiciel. Nous concevons et développons des applications mobiles, des plateformes web et des logiciels de gestion pour les entreprises et les organisations du Mali et de l'Afrique de l'Ouest.",
  // Domaine public officiel. Surchargeable via NEXT_PUBLIC_SITE_URL au build.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://sirius-mali.tech",
  locale: "fr_FR",
};

// Message de conversion : pas de devis ni d'estimation à remplir.
// Le visiteur nous parle de son projet, on s'occupe du reste.
export const MEETING = {
  ctaLabel: "Discutons de votre projet",
  altLabel: "Parlez-nous de votre projet",
  short: "Parlez-nous de votre projet. Tout le reste, on s'en occupe.",
  long: "Pas de dossier à monter ni de formulaire interminable. Parlez-nous de votre projet — un simple échange en visio suffit — et tout le reste, on s'en occupe : conception, développement, base de données, paiements et mise en ligne sur les stores.",
  // Lien de réservation Google Agenda (visio Meet).
  // Tant qu'il est vide, les boutons renvoient vers /contact.
  bookingUrl:
    process.env.NEXT_PUBLIC_BOOKING_URL || "https://calendar.app.google/fhvf1aoL6gvsn7Kz7",
  bookingLabel: "Choisir un créneau",
  bookingHint: "Choisissez l'horaire qui vous arrange, le lien visio arrive automatiquement.",
};

export const CONTACT = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@sirius-mali.tech",
  // Numéro principal : le numéro malien, affiché en premier (décision du 04/12/2026)
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+223 72 96 65 46",
  // Numéros joignables en France (le premier porte WhatsApp)
  phoneAlt: process.env.NEXT_PUBLIC_CONTACT_PHONE_ALT || "+33 6 98 43 36 02",
  phoneAlt2: "+33 7 51 41 90 26",
  // Format international sans « + » ni espaces, pour les liens wa.me
  whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "33698433602",
  cities: ["Bamako, Mali", "Paris, France"],
  get city() {
    return this.cities.join(" · ");
  },
};

// ------------------------------------------------------------------
// Équipe — affichée sur /a-propos et en version courte sur la home.
// Les photos vivent dans public/equipe/.
// Les deux associés suivent un cycle ingénieur (Sidi à EFREI Paris, Mohamed Lamine à
// CY Tech), spécialité cybersécurité, avec un profil d'ingénieur logiciel généraliste
// (back-end, front-end, mobile). Ne pas réduire l'un à la cybersécurité
// et l'autre au développement : le profil est le même, les rôles diffèrent.
// ------------------------------------------------------------------
export const TEAM = [
  {
    name: "Sidi Oumar Gano",
    role: "Cofondateur",
    focus: "Produit & développement",
    school: "EFREI Paris",
    education: "Élève-ingénieur à EFREI Paris — cycle ingénieur, spécialité cybersécurité",
    photo: "/equipe/sidi-oumar-gano-portrait.webp",
    linkedin: "https://www.linkedin.com/in/sidi-gano/",
    bio: "Ingénieur logiciel, spécialisé en cybersécurité. Sur les produits SSD Sirius : conception produit, architecture applicative et développement mobile. Il a mené Flash Market de la base de données à la publication sur les stores.",
  },
  {
    name: "Mohamed Lamine Koné",
    role: "Cofondateur",
    focus: "Ingénierie & plateformes",
    school: "CY Tech",
    education: "Élève-ingénieur à CY Tech — cycle ingénieur, spécialité cybersécurité",
    photo: "/equipe/mohamed-lamine.jpg",
    linkedin: "https://www.linkedin.com/in/mlkon%C3%A9-3ac5/",
    bio: "Ingénieur logiciel, spécialisé en cybersécurité. Sur les produits SSD Sirius : développement web, back-end et infrastructure. Il construit les plateformes, les API et la chaîne de mise en production.",
  },
];

// ------------------------------------------------------------------
// Informations légales de l'entité qui édite le site.
// Source : certificat d'immatriculation INSTAT / API-Mali du 04/06/2025.
//
// À NOTER : la personne morale s'appelle SHEPHERD. « SSD Sirius Solutions
// Digitales » est le nom commercial sous lequel elle exerce — c'est lui qui
// s'affiche partout sur le site, et c'est normal. Seule la page des mentions
// légales doit nommer l'entité immatriculée.
//
// L'adresse complète du siège figure au certificat : KOKO, rue 268, porte 14.
// Seuls la localité et la commune sont publiés ici : pour une entreprise
// individuelle, le siège est souvent le domicile du dirigeant, et une adresse
// publiée est une adresse indexée. Compléter `address` si la mention complète
// est souhaitée.
// ------------------------------------------------------------------
export const LEGAL = {
  entity: "SHEPHERD",
  tradeName: "SSD Sirius Solutions Digitales",
  form: "Entreprise individuelle",
  manager: "Mohamed Lamine Koné",
  // Le responsable de l'entreprise individuelle est de droit directeur de la publication.
  publicationDirector: "Mohamed Lamine Koné",
  rccm: "MA.BKO.2025.A.5032",
  rccmDate: "2 juin 2025",
  nina: "32509196496135C",
  activity: "Commerce général ; prestation de services",
  address: "Niamakoro, Commune VI, Bamako, Mali",
  country: "Mali",
};

// Réseaux sociaux publics affichés dans le pied de page.
export const SOCIAL = {
  // URL publique de la page LinkedIn Sirius (ne pas exposer le tableau d'administration).
  linkedin: "https://www.linkedin.com/company/146714442/",
  facebook: "",
  instagram: "",
};

// Indicateurs affichés sur la home — uniquement des valeurs vérifiables.
// Laisser vide (`[]`) tant que les chiffres ne sont pas confirmés.
export const STATS = [
  { label: "Application livrée sur les stores", value: "iOS + Android", icon: "Smartphone" },
  { label: "Paiement Mobile Money", value: "Multi-pays", icon: "Wallet" },
  { label: "Technique prise en charge", value: "100 %", icon: "Database" },
];

export function whatsappLink(message) {
  const base = `https://wa.me/${CONTACT.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
