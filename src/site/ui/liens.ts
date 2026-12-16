import { CONTACT, MEETING, whatsappLink } from "@/data/site";

export const MESSAGE_WHATSAPP =
  "Bonjour SSD Sirius, j'ai découvert votre site et j'aimerais vous parler de mon projet.";

export const lienWhatsapp = (message: string = MESSAGE_WHATSAPP) => whatsappLink(message);
export const lienEmail = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Mon projet")}`;
export const lienVisio = MEETING.bookingUrl;
export const telLien = (numero: string) => `tel:${numero.replace(/\s/g, "")}`;

// Menu minimaliste (décision du 16/12/2026) : trois pages, le contact passe par le bouton.
// Expertises, Secteurs et Approche sont redirigées (next.config.mjs).
export const NAVIGATION = [
  { href: "/realisations", label: "Réalisations" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/a-propos", label: "À propos" },
];

export const CTA_PRINCIPAL = { href: "/contact", label: "Parler de votre projet" };
