import { NextResponse } from "next/server";
import { requireAdmin, CRM_CONFIG } from "@/lib/crm/server";
import { fromAddress, mailConfigured, sendToProspect } from "@/lib/crm/mailer";
import { imapConfigured, sentToday } from "@/lib/crm/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** État de la messagerie du CRM (affiché dans l'admin). */
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { data: state } = await auth.client.from("crm_state").select("value").eq("key", "imap").maybeSingle();
  return NextResponse.json({
    smtp: mailConfigured(),
    imap: imapConfigured(),
    imapError: state?.value?.error || null,
    from: fromAddress(),
    bookingUrl: CRM_CONFIG.bookingUrl,
    dailyCap: CRM_CONFIG.dailyCap,
    sentToday: await sentToday(auth.client),
    senderName: auth.profile.display_name || "",
  });
}

/** Envoi manuel d'un e-mail depuis la fiche d'un prospect. */
export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const subject = String(body.subject || "").trim().slice(0, 300);
  const text = String(body.body || "").trim().slice(0, 20000);
  if (!body.prospect_id || !subject || !text) {
    return NextResponse.json({ error: "Objet et message sont obligatoires." }, { status: 422 });
  }

  const { client, user, profile } = auth;
  const { data: prospect } = await client.from("prospects").select("*").eq("id", body.prospect_id).maybeSingle();
  if (!prospect) return NextResponse.json({ error: "Prospect introuvable." }, { status: 404 });

  const senderName = profile.display_name || process.env.MAIL_SENDER_NAME || "";
  try {
    const sent = await sendToProspect(prospect, { subject, body: text, senderName });
    const now = new Date().toISOString();
    await client.from("activities").insert({
      prospect_id: prospect.id,
      type: "email_out",
      subject: sent.subject,
      body: sent.body,
      author_id: user.id,
      meta: { auto: false, sender: senderName, message_id: sent.messageId },
    });
    await client
      .from("prospects")
      .update({
        last_contacted_at: now,
        ...(prospect.stage === "a_contacter" ? { stage: "contacte" } : {}),
      })
      .eq("id", prospect.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
