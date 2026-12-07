// ------------------------------------------------------------------
// CRM — moteur des séquences automatiques et lecture des réponses.
// SERVEUR UNIQUEMENT. Appelé par /api/crm/cron (planifié ou bouton admin).
// ------------------------------------------------------------------
import { CRM_CONFIG } from "@/lib/crm/server";
import { mailConfigured, sendToProspect } from "@/lib/crm/mailer";

const STOP_STAGES = ["gagne", "perdu"];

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
    if (!enr.sequences?.active) {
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

    const { data: steps } = await client
      .from("sequence_steps")
      .select("position, delay_days, subject, body")
      .eq("sequence_id", enr.sequence_id)
      .order("position");
    const step = steps?.[enr.steps_sent];
    if (!step) {
      await client.from("enrollments").update({ status: "terminee", next_send_at: null }).eq("id", enr.id);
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
          sequence: enr.sequences?.name,
          step: step.position,
        },
      });
      await client
        .from("enrollments")
        .update({
          steps_sent: enr.steps_sent + 1,
          status: next ? "active" : "terminee",
          next_send_at: next ? new Date(now.getTime() + next.delay_days * 86400000).toISOString() : null,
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
              ...(["a_contacter", "contacte"].includes(prospect.stage) ? { stage: "en_discussion" } : {}),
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
