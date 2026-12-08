// ------------------------------------------------------------------
// CRM — envoi d'e-mails par le SMTP de la boîte Hostinger.
// SERVEUR UNIQUEMENT.
//
// Choix délibérés pour la délivrabilité de la prospection :
// - texte brut, sans pixel de suivi ni lien raccourci ;
// - format d'un e-mail de personne à personne : nom de l'expéditeur seul,
//   pas d'en-tête List-Unsubscribe ni de lien de désinscription (signaux
//   d'envoi de masse qui envoient le message dans l'onglet Promotions de
//   Gmail, constaté le 2026-12-08) ;
// - sortie par simple réponse : toute réponse arrête les relances.
// (Le lien en un clic n'est exigé par Gmail qu'au-delà de 5 000 envois/jour.)
// ------------------------------------------------------------------
import nodemailer from "nodemailer";
import { CRM_CONFIG } from "@/lib/crm/server";
import { renderTemplate, templateVars } from "@/lib/crm/template";

let transport = null;

// Modifiable sans redéploiement par la variable MAIL_SIGNATURE (« \n » = retour à la ligne).
export const DEFAULT_SIGNATURE =
  "Développeur chez Sirius, sites web, applications et logiciels sur mesure\nBamako · sirius-mali.tech";

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);
}

function getTransport() {
  if (transport) return transport;
  const port = Number(process.env.SMTP_PORT || 465);
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

/** Adresse brute de MAIL_FROM (« Nom <adresse> » ou « adresse »). */
export function fromAddress() {
  const from = process.env.MAIL_FROM || "";
  const m = from.match(/<([^>]+)>/);
  return (m ? m[1] : from).trim();
}

export function unsubscribeUrl(token) {
  return `${CRM_CONFIG.siteUrl}/api/crm/desinscription?t=${token}`;
}

/**
 * Rend puis envoie un e-mail à un prospect.
 * Renvoie { messageId, subject, body } (texte tel qu'envoyé, sans le pied).
 */
export async function sendToProspect(prospect, { subject, body, senderName }) {
  if (!mailConfigured()) {
    throw new Error("SMTP non configuré : renseignez SMTP_HOST, SMTP_USER, SMTP_PASS et MAIL_FROM.");
  }
  if (!prospect.email) throw new Error("Ce prospect n'a pas d'adresse e-mail.");
  if (prospect.unsubscribed_at) throw new Error("Ce prospect s'est désinscrit : envoi bloqué.");

  const vars = templateVars(prospect, { senderName, bookingUrl: CRM_CONFIG.bookingUrl });
  const finalSubject = renderTemplate(subject, vars).trim();
  const finalBody = renderTemplate(body, vars).trim();

  // Signature : dit qui écrit et ce que fait Sirius (le nom vient du corps, {{expediteur}}).
  const signature = (process.env.MAIL_SIGNATURE || DEFAULT_SIGNATURE).replace(/\\n/g, "\n");
  const text = `${finalBody}\n${signature}\n\nSi ce n'est pas le sujet, répondez simplement « non » et je ne vous écrirai plus.\n`;

  const address = fromAddress();
  const from = senderName ? `"${senderName.replace(/"/g, "")}" <${address}>` : process.env.MAIL_FROM;

  const info = await getTransport().sendMail({
    from,
    to: prospect.email,
    subject: finalSubject,
    text,
  });

  return { messageId: info.messageId, subject: finalSubject, body: finalBody };
}

/** E-mail interne (alertes aux associés). Texte brut, sans pied de désinscription. */
export async function sendInternal({ to, subject, text }) {
  if (!mailConfigured()) throw new Error("SMTP non configuré.");
  return getTransport().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
    headers: { "Auto-Submitted": "auto-generated" },
  });
}
