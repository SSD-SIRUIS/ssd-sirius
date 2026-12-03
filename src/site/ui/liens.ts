import { CONTACT, MEETING, whatsappLink } from "@/data/site";

export const MESSAGE_WHATSAPP =
  "Bonjour SSD Sirius, j'ai découvert votre site et j'aimerais vous parler de mon projet.";

export const lienWhatsapp = (message: string = MESSAGE_WHATSAPP) => whatsappLink(message);
export const lienEmail = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Mon projet")}`;
export const lienVisio = MEETING.bookingUrl;
export const telLien = (numero: string) => `tel:${numero.replace(/\s/g, "")}`;

export const NAVIGATION = [
  { href: "/#demos", label: "Démonstrations" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/a-propos", label: "Nous" },
  { href: "/contact", label: "Contact" },
];
