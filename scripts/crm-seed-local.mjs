// ------------------------------------------------------------------
// Données de test du CRM — Supabase LOCAL UNIQUEMENT (supabase start).
//
//   node scripts/crm-seed-local.mjs   (lit .env.crm.local)
//
// Crée deux comptes administrateurs de test (les deux associés) et
// quelques prospects fictifs. Refuse de tourner sur une autre base que
// 127.0.0.1 / localhost : ne jamais l'exécuter contre la base de l'entreprise.
//
// Comptes de test (locaux, sans valeur ailleurs) :
//   associe1@sirius.test / sirius-local-1
//   associe2@sirius.test / sirius-local-2
// ------------------------------------------------------------------
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.crm.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(url || "")) {
  console.error(`Refusé : NEXT_PUBLIC_SUPABASE_URL (${url}) n'est pas un Supabase local.`);
  process.exit(1);
}
const db = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const USERS = [
  { email: "associe1@sirius.test", password: "sirius-local-1", display_name: "Associé 1" },
  { email: "associe2@sirius.test", password: "sirius-local-2", display_name: "Associé 2" },
];

const ids = [];
for (const u of USERS) {
  let { data, error } = await db.auth.admin.createUser({ email: u.email, password: u.password, email_confirm: true });
  if (error) {
    const { data: list } = await db.auth.admin.listUsers();
    data = { user: list.users.find((x) => x.email === u.email) };
  }
  const id = data.user.id;
  ids.push(id);
  await db.from("profiles").upsert(
    { user_id: id, role: "admin", display_name: u.display_name, email: u.email },
    { onConflict: "user_id" }
  );
  console.log(`Compte admin : ${u.email}`);
}

const { count } = await db.from("prospects").select("id", { count: "exact", head: true });
if (!count) {
  await db.from("prospects").insert([
    { name: "Awa Diarra", email: "awa@boutique-exemple.test", company: "Boutique Exemple", city: "Bamako", sector: "Commerce", source: "dm", owner_id: ids[0] },
    { name: "Moussa Keïta", email: "moussa@clinique-exemple.test", company: "Clinique Exemple", city: "Bamako", sector: "Santé", source: "recommandation", stage: "contacte", owner_id: ids[1] },
    { name: "Fatoumata Coulibaly", email: "fatou@ecole-exemple.test", company: "École Exemple", city: "Ségou", sector: "Éducation", source: "import", stage: "en_discussion", owner_id: ids[0], next_action: "Envoyer la démo", next_action_at: new Date(Date.now() - 86400000).toISOString() },
    { name: "Ibrahim Touré", email: "ibrahim@transport-exemple.test", company: "Transport Exemple", city: "Kayes", sector: "Logistique", source: "manuel", stage: "proposition", estimated_value: 2500000, owner_id: ids[1] },
  ], { defaultToNull: false }).then(({ error }) => {
    if (error) throw error;
  });
  console.log("4 prospects fictifs créés.");
}
