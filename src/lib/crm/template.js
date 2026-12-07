// ------------------------------------------------------------------
// CRM — rendu des modèles d'e-mail. Partagé client (aperçu) et serveur.
// Variables : {{prenom}} {{nom}} {{entreprise}} {{poste}} {{ville}}
//             {{lien_rdv}} {{expediteur}}
// ------------------------------------------------------------------

export const TEMPLATE_VARS = [
  ["prenom", "Prénom du contact"],
  ["nom", "Nom complet"],
  ["entreprise", "Entreprise"],
  ["poste", "Poste"],
  ["ville", "Ville"],
  ["lien_rdv", "Lien de réservation"],
  ["expediteur", "Votre nom"],
];

export function templateVars(prospect, { senderName = "", bookingUrl = "" } = {}) {
  const name = (prospect?.name || "").trim();
  return {
    prenom: name.split(/\s+/)[0] || "",
    nom: name,
    entreprise: prospect?.company || "votre entreprise",
    poste: prospect?.job_title || "",
    ville: prospect?.city || "",
    lien_rdv: bookingUrl || "",
    expediteur: senderName || "L'équipe Sirius",
  };
}

export function renderTemplate(text, vars) {
  return String(text || "").replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (m, key) => {
    const k = key.toLowerCase();
    return k in vars ? vars[k] : m;
  });
}
