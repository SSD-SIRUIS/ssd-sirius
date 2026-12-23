import { NextResponse } from "next/server";
import { clientForCron, inSendWindow, requireAdmin, CRM_CONFIG } from "@/lib/crm/server";
import { checkReplies, runDueSequences, sendAlerts, sentToday } from "@/lib/crm/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ------------------------------------------------------------------
// Passage du CRM : lit les réponses (IMAP) puis envoie les étapes dues.
//
// - Planifié (Cloud Scheduler, toutes les 15 min) :
//     GET/POST avec « Authorization: Bearer $CRON_SECRET ».
//     Respecte la plage d'envoi (lun.–ven., heures ouvrées).
// - Bouton « Lancer maintenant » de l'admin : jeton de session admin,
//     ignore la plage horaire mais garde le plafond quotidien.
// ------------------------------------------------------------------

async function handle(request) {
  let client = clientForCron(request);
  let manual = false;
  if (!client) {
    const auth = await requireAdmin(request);
    if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
    client = auth.client;
    manual = true;
  }

  const replies = await checkReplies(client);
  const alerts = await sendAlerts(client); // à toute heure, même hors plage d'envoi
  // Réponses illisibles : on n'envoie rien, sous peine de relancer quelqu'un
  // qui a déjà répondu. Les étapes dues partiront au prochain passage réussi.
  let send;
  if (replies.errors.length) send = { sent: 0, skipped: 0, errors: ["Envois suspendus : réponses non vérifiées."], blocked: true };
  else if (manual || inSendWindow()) send = await runDueSequences(client);
  else send = { sent: 0, skipped: 0, errors: [], outsideWindow: true };

  return NextResponse.json({
    ok: true,
    manual,
    replies,
    alerts,
    send,
    sentToday: await sentToday(client),
    dailyCap: CRM_CONFIG.dailyCap,
  });
}

export const GET = handle;
export const POST = handle;
