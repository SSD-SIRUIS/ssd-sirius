// ------------------------------------------------------------------
// CRM — utilitaires SERVEUR UNIQUEMENT (routes API).
// Ne jamais importer ce fichier depuis un composant client.
// ------------------------------------------------------------------
import { createClient } from "@supabase/supabase-js";
import { getSupabaseService } from "@/lib/supabase";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Client Supabase qui agit au nom de l'utilisateur (RLS appliqué). */
function clientForToken(token) {
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

function bearer(request) {
  const h = request.headers.get("authorization") || "";
  return h.toLowerCase().startsWith("bearer ") ? h.slice(7).trim() : "";
}

/**
 * Vérifie que la requête vient d'un admin connecté.
 * Renvoie { client, user, profile } ou { error, status }.
 */
export async function requireAdmin(request) {
  if (!url || !anonKey) return { error: "Supabase n'est pas configuré.", status: 503 };
  const token = bearer(request);
  if (!token) return { error: "Non connecté.", status: 401 };

  const client = clientForToken(token);
  const { data: userData, error } = await client.auth.getUser(token);
  if (error || !userData?.user) return { error: "Session expirée.", status: 401 };

  const { data: isAdmin } = await client.rpc("is_admin");
  if (!isAdmin) return { error: "Accès réservé aux administrateurs.", status: 403 };

  const { data: profile } = await client
    .from("profiles")
    .select("display_name, email")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  return { client, user: userData.user, profile: profile || {} };
}

/**
 * Pour le déclencheur planifié (Cloud Scheduler) : secret partagé + clé service.
 * Renvoie un client service_role, ou null si le secret ne correspond pas.
 */
export function clientForCron(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || bearer(request) !== secret) return null;
  return getSupabaseService();
}

export const CRM_CONFIG = {
  dailyCap: Number(process.env.CRM_DAILY_CAP || 30),
  maxPerRun: Number(process.env.CRM_MAX_PER_RUN || 8),
  // Heures d'envoi (heure de Bamako = UTC, toute l'année), jours ouvrés.
  windowStart: Number(process.env.CRM_SEND_HOUR_START || 8),
  windowEnd: Number(process.env.CRM_SEND_HOUR_END || 18),
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  // Variable serveur lue à l'exécution (les NEXT_PUBLIC_* sont figées au build).
  bookingUrl: process.env.CRM_BOOKING_URL || process.env.NEXT_PUBLIC_BOOKING_URL || "",
};

/** Sommes-nous dans la plage d'envoi (lun.–ven., heures ouvrées, UTC) ? */
export function inSendWindow(date = new Date()) {
  const day = date.getUTCDay();
  const hour = date.getUTCHours();
  return day >= 1 && day <= 5 && hour >= CRM_CONFIG.windowStart && hour < CRM_CONFIG.windowEnd;
}
