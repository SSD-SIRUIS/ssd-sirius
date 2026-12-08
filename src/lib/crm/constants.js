// ------------------------------------------------------------------
// CRM — libellés partagés (client et serveur).
// ------------------------------------------------------------------

export const STAGES = [
  { id: "a_contacter", label: "À contacter", tone: "neutral" },
  { id: "contacte", label: "Contacté", tone: "blue" },
  { id: "en_discussion", label: "En discussion", tone: "accent" },
  { id: "rdv", label: "Rendez-vous", tone: "yellow" },
  { id: "proposition", label: "Proposition", tone: "yellow" },
  { id: "gagne", label: "Gagné", tone: "green" },
  { id: "perdu", label: "Perdu", tone: "red" },
  { id: "sans_reponse", label: "Sans réponse", tone: "neutral" },
];

export const CHANNELS = [
  ["email", "E-mail"],
  ["telephone", "Téléphone"],
  ["les_deux", "E-mail et téléphone"],
];
export const CHANNEL_LABEL = Object.fromEntries(CHANNELS);

// Écart en jours entre deux e-mails d'une séquence importée :
// J+0, J+3, J+7, J+12, J+20.
export const IMPORT_DELAYS = [0, 3, 4, 5, 8];

export const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.id, s.label]));
export const STAGE_TONE = Object.fromEntries(STAGES.map((s) => [s.id, s.tone]));

export const SOURCES = [
  ["site", "Formulaire du site"],
  ["manuel", "Saisie manuelle"],
  ["import", "Import CSV"],
  ["dm", "DM réseaux sociaux"],
  ["recommandation", "Recommandation"],
  ["salon", "Salon / événement"],
  ["autre", "Autre"],
];
export const SOURCE_LABEL = Object.fromEntries(SOURCES);

export const OBJECTIONS = [
  ["prix", "Trop cher / budget"],
  ["timing", "Pas le bon moment"],
  ["deja_prestataire", "Déjà un prestataire"],
  ["pas_besoin", "Pas de besoin perçu"],
  ["confiance", "Manque de confiance / références"],
  ["decideur", "Pas le décideur"],
  ["technique", "Doute technique"],
  ["autre", "Autre"],
];
export const OBJECTION_LABEL = Object.fromEntries(OBJECTIONS);

export const ACTIVITY = {
  note: { label: "Note", icon: "FileText" },
  email_out: { label: "E-mail envoyé", icon: "Send" },
  email_in: { label: "E-mail reçu", icon: "Inbox" },
  appel: { label: "Appel", icon: "Phone" },
  objection: { label: "Objection", icon: "MessageCircle" },
  relance: { label: "Relance planifiée", icon: "BellRing" },
  rdv: { label: "Rendez-vous", icon: "Video" },
  statut: { label: "Changement d'étape", icon: "Workflow" },
  formulaire: { label: "Demande via le site", icon: "Globe" },
  desinscription: { label: "Désinscription", icon: "X" },
};

export const ENROLLMENT_LABEL = {
  active: "En cours",
  terminee: "Terminée",
  arretee: "Arrêtée",
  repondu: "A répondu",
  erreur: "Erreur",
};

export const MEETING_STATUS = [
  ["prevu", "Prévu"],
  ["fait", "Fait"],
  ["annule", "Annulé"],
  ["absent", "Absent"],
];
export const MEETING_LABEL = Object.fromEntries(MEETING_STATUS);

export function formatDate(d, withTime = false) {
  if (!d) return "—";
  return new Date(d).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : { year: "numeric" }),
  });
}

/** « il y a 3 j », « dans 2 h »… */
export function relative(d) {
  if (!d) return "";
  const diff = new Date(d).getTime() - Date.now();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (abs < 3600000) return rtf.format(Math.round(diff / 60000), "minute");
  if (abs < 86400000) return rtf.format(Math.round(diff / 3600000), "hour");
  return rtf.format(Math.round(diff / 86400000), "day");
}

/**
 * Lecture rapide d'une réponse de prospect, pour trier ce qui est urgent.
 * - « chaud »  : parle de rendez-vous, d'appel, de prix, de devis…
 * - « refus »  : pas intéressé, stop, désinscription…
 * - « reponse » : le reste (à lire).
 * Simple et volontairement prudent : un humain relit toujours.
 */
export function replySignal(text) {
  const t = String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (/pas interess|non merci|ne m'interesse pas|stop|desinscri|retirez|ne plus (me )?(contacter|ecrire)|pas besoin|unsubscribe/.test(t)) return "refus";
  if (/rendez-vous|rdv|appel|appelez|telephon|whatsapp|disponible|dispo |prix|tarif|cout|combien|devis|budget|interess|en savoir plus|plus d'info|rencontr|discuter|call/.test(t)) return "chaud";
  return "reponse";
}

export const SIGNAL = {
  chaud: { label: "Chaud", tone: "green" },
  reponse: { label: "À lire", tone: "accent" },
  refus: { label: "Refus", tone: "red" },
  formulaire: { label: "Demande site", tone: "green" },
};
