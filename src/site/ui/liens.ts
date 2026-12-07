import { CONTACT, MEETING, whatsappLink } from "@/data/site";

export const MESSAGE_WHATSAPP =
  "Bonjour SSD Sirius, j'ai découvert votre site et j'aimerais vous parler de mon projet.";

export const lienWhatsapp = (message: string = MESSAGE_WHATSAPP) => whatsappLink(message);
export const lienEmail = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Mon projet")}`;
export const lienVisio = MEETING.bookingUrl;
export const telLien = (numero: string) => `tel:${numero.replace(/\s/g, "")}`;

export const NAVIGATION = [
  { href: "/expertises", label: "Expertises" },
  { href: "/secteurs", label: "Secteurs" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/approche", label: "Approche" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export const CTA_PRINCIPAL = { href: "/contact", label: "Parler de votre projet" };
