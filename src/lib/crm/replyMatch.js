// ------------------------------------------------------------------
// CRM — à quel prospect appartient un e-mail reçu ?
// SERVEUR UNIQUEMENT.
//
// Une réponse n'arrive pas toujours de l'adresse contactée : on écrit à
// contact@, le directeur répond depuis la sienne ou depuis son Gmail.
// Dans l'ordre :
//   1. même adresse ;
//   2. réponse à l'un de nos e-mails (en-têtes In-Reply-To / References) ;
//   3. même domaine d'entreprise, pour les prospects déjà contactés.
// Toute erreur de lecture est levée : mieux vaut ne rien envoyer que de
// relancer quelqu'un qui a répondu.
// ------------------------------------------------------------------

// Messageries grand public et plateformes : partager ce domaine ne veut rien dire.
const SHARED_DOMAINS =
  /^(gmail|googlemail|google|yahoo|ymail|outlook|hotmail|live|msn|icloud|me|mac|aol|proton|protonmail|gmx|zoho|zohomail|yandex|mail|orange|orangemali|wanadoo|free|sfr|laposte|afribone|ikatelnet|sotelma|malitel|cefib|facebook|facebookmail|instagram|linkedin|tiktok|youtube|whatsapp|wixsite|wordpress|blogspot|sites|business|hostinger)\./;

const escapeLike = (s) => s.replace(/[%_\\]/g, "\\$&");

function hostOf(url) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function rows({ data, error }) {
  if (error) throw new Error(error.message);
  return data || [];
}

/** Message envoyé par une machine (absence, rejet, notification), pas par une personne. */
export function isAutomatic(headers, fromAddr) {
  const h = (k) => String(headers.get(k) || "").toLowerCase();
  const submitted = h("auto-submitted");
  return (
    (submitted !== "" && submitted !== "no") ||
    headers.has("x-autoreply") ||
    headers.has("x-autorespond") ||
    /bulk|junk|auto_reply/.test(h("precedence")) ||
    /^(mailer-daemon|postmaster)@/.test(fromAddr)
  );
}

/** Identifiants des messages auxquels cet e-mail répond. */
export function threadIds(parsed) {
  const refs = [parsed.inReplyTo, ...[parsed.references || []].flat()];
  return [...new Set(refs.flatMap((r) => String(r || "").match(/<[^<>\s]+>/g) || []))];
}

/** Prospects concernés par un e-mail reçu : [{ id, stage }]. */
export async function findProspects(client, { fromAddr, refs, automatic, newsletter, ownDomain }) {
  const exact = rows(await client.from("prospects").select("id, stage").ilike("email", escapeLike(fromAddr)));
  if (exact.length) return exact;

  // Un message interne (transfert entre associés) n'est pas une réponse.
  const domain = fromAddr.split("@")[1] || "";
  if (!domain || domain === ownDomain) return [];

  if (refs.length) {
    const sent = rows(
      await client.from("activities").select("prospect_id").eq("type", "email_out").in("meta->>message_id", refs)
    );
    const ids = [...new Set(sent.map((a) => a.prospect_id))];
    if (ids.length) return rows(await client.from("prospects").select("id, stage").in("id", ids));
  }

  // Le domaine seul est un indice plus faible : ni robot, ni newsletter.
  if (automatic || newsletter || SHARED_DOMAINS.test(domain)) return [];
  const contacted = () =>
    client.from("prospects").select("id, stage, website").not("last_contacted_at", "is", null);
  const byEmail = rows(await contacted().ilike("email", `%@${escapeLike(domain)}`));
  const bySite = rows(await contacted().ilike("website", `%${escapeLike(domain)}%`)).filter(
    (p) => hostOf(p.website) === domain
  );
  return [...new Map([...byEmail, ...bySite].map((p) => [p.id, { id: p.id, stage: p.stage }])).values()];
}
