import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ------------------------------------------------------------------
// Désinscription de la prospection.
// GET  : page de confirmation (un simple clic de robot anti-spam qui
//        « visite » le lien ne désinscrit pas la personne).
// POST : désinscription effective — bouton de la page ou désinscription
//        en un clic des messageries (RFC 8058, List-Unsubscribe-Post).
// ------------------------------------------------------------------

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function page(title, text, form = "") {
  return new NextResponse(
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title} — Sirius</title>
<style>
  :root{color-scheme:light dark;--bg:#fff;--text:#111;--muted:#666;--line:#e5e5e5;--btn:#111;--btn-text:#fff}
  @media (prefers-color-scheme:dark){:root{--bg:#0b0b0c;--text:#f2f2f2;--muted:#9a9a9a;--line:#2a2a2a;--btn:#f2f2f2;--btn-text:#111}}
  body{margin:0;min-height:100dvh;display:grid;place-items:center;background:var(--bg);color:var(--text);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px}
  main{max-width:440px;text-align:center;border:1px solid var(--line);border-radius:18px;padding:36px 28px}
  h1{font-size:1.35rem;margin:0 0 10px}p{color:var(--muted);margin:0}
  button{margin-top:22px;min-height:44px;padding:0 22px;border:0;border-radius:999px;background:var(--btn);color:var(--btn-text);font:inherit;cursor:pointer}
  a{color:inherit}
</style></head><body><main><h1>${title}</h1><p>${text}</p>${form}</main></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}

export async function GET(request) {
  const t = new URL(request.url).searchParams.get("t") || "";
  if (!UUID_RE.test(t)) return page("Lien invalide", "Ce lien de désinscription n'est pas reconnu.");
  return page(
    "Ne plus recevoir nos messages",
    "Confirmez pour ne plus recevoir d'e-mails de prospection de Sirius.",
    `<form method="post" action="/api/crm/desinscription?t=${t}"><button type="submit">Confirmer la désinscription</button></form>`
  );
}

export async function POST(request) {
  const t = new URL(request.url).searchParams.get("t") || "";
  if (!UUID_RE.test(t)) return page("Lien invalide", "Ce lien de désinscription n'est pas reconnu.");

  const client = getSupabaseServer();
  const { data, error } = client ? await client.rpc("crm_unsubscribe", { p_token: t }) : { data: false };
  if (error || !data) {
    return page(
      "Désinscription impossible",
      'Le lien n\'a pas pu être traité. Répondez simplement « stop » à notre e-mail, nous vous retirerons à la main.'
    );
  }
  return page("C'est fait", "Vous ne recevrez plus d'e-mails de prospection de notre part. Merci et bonne continuation.");
}
