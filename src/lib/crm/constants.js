// ------------------------------------------------------------------
// CRM — libellés et petites fonctions partagés (client et serveur).
//
// Deux listes :
// - « e-mail »   : le CRM envoie la séquence et suit les réponses ;
// - « whatsapp » : pas d'e-mail, on contacte à la main (WhatsApp ou appel)
//                  avec le message préparé ; le CRM note juste « contacté ».
// ------------------------------------------------------------------

// Écart en jours entre deux e-mails d'une séquence importée :
// J+0, J+3, J+7, J+12, J+20.
export const IMPORT_DELAYS = [0, 3, 4, 5, 8];

// Étiquette d'un prospect « conseil » : l'e-mail est signé « Cofondateur »
// au lieu de « Développeur » (projets de développement, par défaut).
export const CONSULTING_TAG = "consulting";

export function senderTitle(prospect) {
  return prospect?.tags?.includes(CONSULTING_TAG) ? "Cofondateur de Sirius" : "Développeur chez Sirius";
}

// Résultat posé à la main après une réponse ou un échange WhatsApp.
export const RESULTS = [
  { stage: "rdv", label: "Intéressé", tone: "green" },
  { stage: "gagne", label: "Client", tone: "green" },
  { stage: "perdu", label: "Pas intéressé", tone: "red" },
];
const RESULT_OF = Object.fromEntries(RESULTS.map((r) => [r.stage, r]));

/**
 * Statut lisible d'un prospect e-mail, à partir de sa fiche et de sa
 * séquence (la plus récente). Renvoie { id, label, tone }.
 */
export function emailStatus(p, enr) {
  if (p.unsubscribed_at) return { id: "stop", label: "Désinscrit", tone: "red" };
  if (RESULT_OF[p.stage]) return { id: "resultat", ...RESULT_OF[p.stage] };
  if (p.last_reply_at || p.stage === "en_discussion") return { id: "repondu", label: "A répondu", tone: "accent" };
  if (enr?.status === "erreur") return { id: "erreur", label: "Erreur d'envoi", tone: "red" };
  if (enr?.status === "active") return { id: "sequence", label: "En séquence", tone: "blue" };
  if (p.stage === "sans_reponse" || enr?.status === "terminee") return { id: "sans_reponse", label: "Sans réponse", tone: "neutral" };
  if (enr) return { id: "pause", label: "En pause", tone: "yellow" };
  return { id: "pause", label: "Pas de séquence", tone: "yellow" };
}

/** Statut d'un prospect WhatsApp / téléphone. */
export function whatsappStatus(p) {
  if (RESULT_OF[p.stage]) return { id: "resultat", ...RESULT_OF[p.stage] };
  if (p.tags?.includes("a_verifier")) return { id: "verifier", label: "À vérifier", tone: "yellow" };
  if (p.last_contacted_at) return { id: "contacte", label: "Contacté", tone: "blue" };
  if (p.tags?.includes("pas_whatsapp")) return { id: "a_contacter", label: "À contacter (SMS / appel)", tone: "neutral" };
  return { id: "a_contacter", label: "À contacter", tone: "neutral" };
}

// ------------------------------------------------------------------
// Téléphones
// ------------------------------------------------------------------

/**
 * Découpe un champ téléphone (« +223 77 80 97 87 / +223 61 76 79 73 »,
 * « 76 56 65 15 », « 00223 76 33 61 81 »…) en numéros utilisables.
 * Un numéro à 8 chiffres sans indicatif est considéré malien (+223).
 */
export function phoneList(text) {
  return String(text || "")
    .split(/[\/;,]| ou /)
    .map((part) => {
      let digits = part.replace(/\(.*?\)/g, "").replace(/[^\d+]/g, "");
      if (digits.startsWith("00")) digits = "+" + digits.slice(2);
      const bare = digits.replace(/\D/g, "");
      if (bare.length < 8) return null;
      const intl = digits.startsWith("+") ? bare : bare.length === 8 ? "223" + bare : bare;
      // Affichage : +223 77 80 97 87
      const local = intl.startsWith("223") ? intl.slice(3).replace(/(\d{2})(?=\d)/g, "$1 ") : intl.slice(-9);
      return { intl, display: intl.startsWith("223") ? `+223 ${local}` : `+${intl}` };
    })
    .filter(Boolean);
}

/** Lien WhatsApp qui ouvre la conversation avec le message déjà écrit. */
export function waLink(intl, text) {
  return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/**
 * Lien SMS avec le message pré-rempli. « ?&body= » est compris à la fois
 * par Android et par l'iPhone.
 */
export function smsLink(intl, text) {
  return `sms:+${intl}${text ? `?&body=${encodeURIComponent(text)}` : ""}`;
}

// ------------------------------------------------------------------
// Historique
// ------------------------------------------------------------------

export const ACTIVITY = {
  note: { label: "Note", icon: "FileText" },
  email_out: { label: "E-mail envoyé", icon: "Send" },
  email_in: { label: "E-mail reçu", icon: "Inbox" },
  appel: { label: "Contact WhatsApp, SMS ou appel", icon: "Phone" },
  objection: { label: "Objection", icon: "MessageCircle" },
  relance: { label: "Relance planifiée", icon: "BellRing" },
  rdv: { label: "Rendez-vous", icon: "Video" },
  statut: { label: "Changement de statut", icon: "Workflow" },
  formulaire: { label: "Demande via le site", icon: "Globe" },
  desinscription: { label: "Désinscription", icon: "X" },
};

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
 * Lecture rapide d'une réponse de prospect, pour l'alerte aux associés.
 * - « chaud »  : parle de rendez-vous, d'appel, de prix, de devis…
 * - « refus »  : pas intéressé, stop, désinscription…
 * - « reponse » : le reste (à lire).
 */
export function replySignal(text) {
  const t = String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  if (/pas interess|non merci|ne m'interesse pas|stop|desinscri|retirez|ne plus (me )?(contacter|ecrire)|pas besoin|unsubscribe|^\s*non\b/.test(t)) return "refus";
  if (/rendez-vous|rdv|appel|appelez|telephon|whatsapp|disponible|dispo |prix|tarif|cout|combien|devis|budget|interess|en savoir plus|plus d'info|rencontr|discuter|call/.test(t)) return "chaud";
  return "reponse";
}
