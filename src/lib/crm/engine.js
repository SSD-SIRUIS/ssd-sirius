// ------------------------------------------------------------------
// CRM — moteur des séquences automatiques et lecture des réponses.
// SERVEUR UNIQUEMENT. Appelé par /api/crm/cron (planifié ou bouton admin).
// ------------------------------------------------------------------
import { CRM_CONFIG } from "@/lib/crm/server";
import { mailConfigured, sendInternal, sendToProspect } from "@/lib/crm/mailer";
import { replySignal } from "@/lib/crm/constants";

const STOP_STAGES = ["gagne", "perdu", "sans_reponse"];

// Délai après le dernier e-mail avant de classer le prospect « Sans réponse ».
const CLOSE_AFTER_DAYS = Number(process.env.CRM_CLOSE_AFTER_DAYS || 5);

/** Étapes d'une inscription : celles du prospect, sinon celles de la séquence commune. */
async function stepsFor(client, enr) {
  const q = enr.sequence_id
    ? client.from("sequence_steps").select("position, delay_days, subject, body").eq("sequence_id", enr.sequence_id)
    : client.from("enrollment_steps").select("position, delay_days, subject, body").eq("enrollment_id", enr.id);
  const { data } = await q.order("position");
  return data || [];
}

/** Toutes les relances sont parties sans réponse : on clôt. */
async function closeWithoutReply(client, enr) {
  await client.from("enrollments").update({ status: "terminee", next_send_at: null }).eq("id", enr.id);
  const p = enr.prospects;
  if (p && ["a_contacter", "contacte"].includes(p.stage)) {
    await client.from("prospects").update({ stage: "sans_reponse" }).eq("id", p.id);
    await client.from("activities").insert({
      prospect_id: p.id,
      type: "statut",
      subject: "Contacté → Sans réponse",
      body: `Aucune réponse ${CLOSE_AFTER_DAYS} jours après la dernière relance.`,
      author_id: null,
      meta: { from: p.stage, to: "sans_reponse", auto: true },
    });
  }
}

function startOfDayUtc() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Nombre d'e-mails automatiques déjà envoyés aujourd'hui. */
export async function sentToday(client) {
  const { count } = await client
    .from("activities")
    .select("id", { count: "exact", head: true })
    .eq("type", "email_out")
    .eq("meta->>auto", "true")
    .gte("occurred_at", startOfDayUtc());
  return count ?? 0;
}

/**
 * Envoie les étapes de séquence arrivées à échéance, dans la limite du
 * plafond quotidien et du nombre maximal par passage.
 */
export async function runDueSequences(client) {
  const report = { sent: 0, skipped: 0, errors: [], capReached: false };
  if (!mailConfigured()) {
    report.errors.push("SMTP non configuré : aucun envoi.");
    return report;
  }

  const already = await sentToday(client);
  const budget = Math.min(CRM_CONFIG.maxPerRun, CRM_CONFIG.dailyCap - already);
  if (budget <= 0) {
    report.capReached = true;
    return report;
  }

  const { data: due, error } = await client
    .from("enrollments")
    .select("id, sequence_id, prospect_id, steps_sent, sequences(name, active), prospects(*)")
    .eq("status", "active")
    .lte("next_send_at", new Date().toISOString())
    .order("next_send_at", { ascending: true })
    .limit(budget * 2);
  if (error) {
    report.errors.push(error.message);
    return report;
  }

  for (const enr of due || []) {
    if (report.sent >= budget) {
      report.capReached = true;
      break;
    }
    const p = enr.prospects;
    // Séquence commune en pause : on attend. (Une séquence propre au prospect n'a pas de pause.)
    if (enr.sequence_id && !enr.sequences?.active) {
      report.skipped++;
      continue;
    }
    if (!p?.email || p.unsubscribed_at || STOP_STAGES.includes(p.stage)) {
      await client
        .from("enrollments")
        .update({ status: "arretee", next_send_at: null, last_error: "Prospect non joignable (désinscrit, clos ou sans e-mail)." })
        .eq("id", enr.id);
      report.skipped++;
      continue;
    }

    const steps = await stepsFor(client, enr);
    const step = steps[enr.steps_sent];
    if (!step) {
      await closeWithoutReply(client, enr);
      report.closed = (report.closed || 0) + 1;
      continue;
    }
    if (!step.subject?.trim() || !step.body?.trim()) {
      await client
        .from("enrollments")
        .update({ status: "arretee", next_send_at: null, last_error: `L'e-mail ${enr.steps_sent + 1} n'a pas d'objet ou de message : séquence mise en pause.` })
        .eq("id", enr.id);
      report.skipped++;
      continue;
    }

    // Réserve l'étape avant d'envoyer : si deux passages se chevauchent,
    // le second ne trouvera plus la ligne (steps_sent a changé).
    const { data: locked } = await client
      .from("enrollments")
      .update({ next_send_at: null })
      .eq("id", enr.id)
      .eq("steps_sent", enr.steps_sent)
      .eq("status", "active")
      .select("id");
    if (!locked?.length) continue;

    try {
      const sent = await sendToProspect(p, {
        subject: step.subject,
        body: step.body,
        senderName: process.env.MAIL_SENDER_NAME || "",
      });
      const now = new Date();
      const next = steps[enr.steps_sent + 1];

      await client.from("activities").insert({
        prospect_id: p.id,
        type: "email_out",
        subject: sent.subject,
        body: sent.body,
        author_id: null,
        meta: {
          auto: true,
          message_id: sent.messageId,
          sequence_id: enr.sequence_id,
          sequence: enr.sequences?.name || "Séquence personnalisée",
          step: step.position,
        },
      });
      await client
        .from("enrollments")
        .update({
          steps_sent: enr.steps_sent + 1,
          // Après le dernier e-mail, l'inscription reste active le temps du délai
          // de grâce : au passage suivant, elle sera close en « Sans réponse ».
          status: "active",
          next_send_at: new Date(
            now.getTime() + (next ? next.delay_days : CLOSE_AFTER_DAYS) * 86400000
          ).toISOString(),
          last_error: null,
        })
        .eq("id", enr.id);
      await client
        .from("prospects")
        .update({
          last_contacted_at: now.toISOString(),
          ...(p.stage === "a_contacter" ? { stage: "contacte" } : {}),
        })
        .eq("id", p.id);
      report.sent++;
    } catch (e) {
      await client
        .from("enrollments")
        .update({ status: "erreur", last_error: String(e.message).slice(0, 500) })
        .eq("id", enr.id);
      report.errors.push(`${p.email} : ${e.message}`);
    }
  }
  return report;
}

// ------------------------------------------------------------------
// Lecture des réponses (IMAP Hostinger)
// ------------------------------------------------------------------

export function imapConfigured() {
  return Boolean(process.env.IMAP_HOST && (process.env.IMAP_USER || process.env.SMTP_USER));
}

/**
 * Parcourt la boîte de réception depuis le dernier passage. Chaque message
 * dont l'expéditeur est un prospect est ajouté à son historique ; une vraie
 * réponse (pas un message automatique) arrête ses séquences et le passe
 * « En discussion ».
 */
export async function checkReplies(client) {
  const report = { scanned: 0, matched: 0, errors: [] };
  if (!imapConfigured()) return { ...report, skipped: "IMAP non configuré" };

  const { ImapFlow } = await import("imapflow");
  const { simpleParser } = await import("mailparser");

  const imap = new ImapFlow({
    host: process.env.IMAP_HOST,
    port: Number(process.env.IMAP_PORT || 993),
    secure: (process.env.IMAP_SECURE || "true") === "true",
    auth: {
      user: process.env.IMAP_USER || process.env.SMTP_USER,
      pass: process.env.IMAP_PASS || process.env.SMTP_PASS,
    },
    logger: false,
  });

  const { data: state } = await client.from("crm_state").select("value").eq("key", "imap").maybeSingle();
  let lastUid = Number(state?.value?.lastUid || 0);
  let uidValidity = state?.value?.uidValidity ?? null;

  try {
    await imap.connect();
    const lock = await imap.getMailboxLock("INBOX");
    try {
      const box = imap.mailbox;
      if (uidValidity !== null && String(box.uidValidity) !== String(uidValidity)) lastUid = 0;
      uidValidity = String(box.uidValidity);

      // Premier passage : on ne remonte que les 14 derniers jours.
      const range = lastUid > 0 ? { uid: `${lastUid + 1}:*` } : { since: new Date(Date.now() - 14 * 86400000) };

      for await (const msg of imap.fetch(range, { uid: true, envelope: true, source: true })) {
        if (msg.uid <= lastUid) continue;
        lastUid = Math.max(lastUid, msg.uid);
        report.scanned++;

        const fromAddr = msg.envelope?.from?.[0]?.address?.toLowerCase();
        if (!fromAddr) continue;

        const { data: prospect } = await client
          .from("prospects")
          .select("id, stage")
          .ilike("email", fromAddr.replace(/[%_\\]/g, "\\$&"))
          .maybeSingle();
        if (!prospect) continue;

        const parsed = await simpleParser(msg.source);
        const auto = String(parsed.headers.get("auto-submitted") || "no").toLowerCase() !== "no";
        const messageId = parsed.messageId || `imap-${uidValidity}-${msg.uid}`;
        const text = (parsed.text || "").split(/\n(?:Le .+a écrit|On .+wrote)\s*:/)[0].trim();

        const { error: insErr } = await client.from("activities").insert({
          prospect_id: prospect.id,
          type: "email_in",
          subject: parsed.subject || "(sans objet)",
          body: text.slice(0, 8000),
          author_id: null,
          occurred_at: (parsed.date || new Date()).toISOString(),
          meta: { message_id: messageId, auto_reply: auto, from: fromAddr },
        });
        if (insErr) continue; // déjà enregistré (message_id unique)
        report.matched++;

        if (!auto) {
          await client
            .from("enrollments")
            .update({ status: "repondu", next_send_at: null })
            .eq("prospect_id", prospect.id)
            .eq("status", "active");
          await client
            .from("prospects")
            .update({
              last_reply_at: (parsed.date || new Date()).toISOString(),
              ...(["a_contacter", "contacte", "sans_reponse"].includes(prospect.stage) ? { stage: "en_discussion" } : {}),
            })
            .eq("id", prospect.id);
        }
      }
    } finally {
      lock.release();
    }
    await imap.logout();
  } catch (e) {
    report.errors.push(`IMAP : ${e.message}`);
    try {
      imap.close();
    } catch {}
  }

  await client
    .from("crm_state")
    .upsert({ key: "imap", value: { lastUid, uidValidity, checkedAt: new Date().toISOString() } });
  return report;
}

// ------------------------------------------------------------------
// Alertes aux associés : une réponse de prospect ou une demande via le site
// -> un e-mail à chaque associé (profils admin ayant une adresse).
// ------------------------------------------------------------------

async function alertRecipients(client) {
  const extra = (process.env.CRM_ALERT_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  const { data } = await client.from("profiles").select("email").eq("role", "admin").not("email", "is", null);
  return [...new Set([...(data || []).map((p) => p.email), ...extra])];
}

export async function sendAlerts(client) {
  const report = { sent: 0, errors: [] };
  if (!mailConfigured()) return { ...report, skipped: "SMTP non configuré" };

  // Seulement les 2 derniers jours : pas de rafale au premier déploiement.
  const since = new Date(Date.now() - 2 * 86400000).toISOString();
  const { data: items, error } = await client
    .from("activities")
    .select("id, type, subject, body, meta, occurred_at, prospects(id, name, company, phone, owner_id)")
    .in("type", ["email_in", "formulaire"])
    .gte("occurred_at", since)
    .is("meta->>alerted", null)
    .order("occurred_at")
    .limit(20);
  if (error) return { ...report, errors: [error.message] };
  if (!items?.length) return report;

  const to = await alertRecipients(client);
  if (!to.length) return { ...report, skipped: "Aucun associé avec une adresse e-mail" };

  const { data: team } = await client.from("profiles").select("user_id, display_name");
  const nameOf = (id) => team?.find((m) => m.user_id === id)?.display_name || "personne";
  const base = CRM_CONFIG.siteUrl;
  const NL = String.fromCharCode(10);

  for (const a of items) {
    // Réserve l'alerte avant l'envoi (deux passages simultanés n'envoient qu'une fois).
    const { data: claimed } = await client
      .from("activities")
      .update({ meta: { ...(a.meta || {}), alerted: true } })
      .eq("id", a.id)
      .is("meta->>alerted", null)
      .select("id");
    if (!claimed?.length) continue;
    if (a.meta?.auto_reply) continue; // réponse automatique : pas d'alerte

    const p = a.prospects || {};
    const who = p.company && p.name && p.company !== p.name ? `${p.name} (${p.company})` : p.company || p.name || "Un prospect";
    const signal = a.type === "formulaire" ? "formulaire" : replySignal(`${a.subject} ${a.body}`);
    const title = {
      chaud: `Prospect chaud : ${who} a répondu`,
      formulaire: `Nouvelle demande via le site : ${who}`,
      refus: `Refus : ${who}`,
      reponse: `Réponse de ${who}`,
    }[signal];
    const excerpt = String(a.body || "").trim().slice(0, 1200);

    try {
      await sendInternal({
        to,
        subject: `[CRM] ${title}`,
        text: [
          title,
          "",
          `Responsable : ${nameOf(p.owner_id)}`,
          p.phone ? `Téléphone : ${p.phone}` : null,
          "",
          a.subject ? `Objet : ${a.subject}` : null,
          excerpt ? ["", excerpt, ""].join(NL) : null,
          `Ouvrir la fiche : ${base}/admin/crm/prospects/${p.id}`,
          `Tous les prospects e-mail : ${base}/admin/crm`,
          "",
          signal === "refus"
            ? "Pensez à passer le prospect en « Perdu » (ou à le désinscrire s'il le demande)."
            : "Répondez vous-même depuis la boîte mail, puis notez le résultat sur la fiche.",
        ]
          .filter((l) => l !== null)
          .join(NL),
      });
      report.sent++;
    } catch (e) {
      // On rend l'alerte au prochain passage.
      await client.from("activities").update({ meta: a.meta || {} }).eq("id", a.id);
      report.errors.push(`Alerte ${who} : ${e.message}`);
    }
  }
  return report;
}
