// ------------------------------------------------------------------
// CRM — envoi d'e-mails par le SMTP de la boîte Hostinger.
// SERVEUR UNIQUEMENT.
//
// Choix délibérés pour la délivrabilité de la prospection :
// - texte brut, sans pixel de suivi ni lien raccourci ;
// - en-têtes List-Unsubscribe (lien + désinscription en un clic, RFC 8058) ;
// - pied de message avec lien de désinscription lisible.
// ------------------------------------------------------------------
import nodemailer from "nodemailer";
import { CRM_CONFIG } from "@/lib/crm/server";
import { renderTemplate, templateVars } from "@/lib/crm/template";

let transport = null;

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

  const unsub = unsubscribeUrl(prospect.unsubscribe_token);
  const text = `${finalBody}\n\n--\nSirius — sirius-mali.tech\nPour ne plus recevoir de messages de notre part : ${unsub}\n`;

  const address = fromAddress();
  const from = senderName ? `"${senderName.replace(/"/g, "")} — Sirius" <${address}>` : process.env.MAIL_FROM;

  const info = await getTransport().sendMail({
    from,
    to: prospect.name ? `"${prospect.name.replace(/"/g, "")}" <${prospect.email}>` : prospect.email,
    replyTo: address,
    subject: finalSubject,
    text,
    headers: {
      "List-Unsubscribe": `<${unsub}>, <mailto:${address}?subject=desinscription>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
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
