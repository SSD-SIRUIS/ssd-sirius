"use client";

// ------------------------------------------------------------------
// Import du fichier de prospection du jour (produit par Claude Desktop).
//
// Format : CSV UTF-8, séparateur « ; » (ou « , »), première ligne = en-têtes,
// textes multilignes entre guillemets. En-têtes reconnus, insensibles à la
// casse et aux accents :
//   nom, entreprise, poste, email, telephone, ville, pays, secteur, site,
//   linkedin, facebook, instagram, youtube, tiktok, autres_liens, medias,
//   canal (email | telephone | les_deux), score (1-10), pourquoi,
//   script_appel, objet_1 … objet_5, message_1 … message_5, etiquettes
//
// Pour chaque ligne :
// - doublon (même e-mail, même site ou même entreprise) -> ignoré ;
// - prospect créé, attribué à tour de rôle aux associés ;
// - e-mail + messages rédigés -> séquence propre programmée (J+0, 3, 7, 12, 20) ;
// - canal téléphone -> action « Appeler » pour aujourd'hui.
// ------------------------------------------------------------------
import { IMPORT_DELAYS } from "@/lib/crm/constants";

const FIELDS = {
  nom: "name", name: "name", contact: "name",
  entreprise: "company", societe: "company", company: "company",
  poste: "job_title", fonction: "job_title",
  email: "email", "e-mail": "email", mail: "email",
  telephone: "phone", tel: "phone", phone: "phone", whatsapp: "phone",
  ville: "city", city: "city",
  pays: "country", country: "country",
  secteur: "sector", sector: "sector",
  site: "website", "site web": "website", website: "website",
  medias: "media", media: "media", audience: "media",
  canal: "channel", channel: "channel",
  score: "score",
  pourquoi: "reason", raison: "reason", signal: "reason",
  script_appel: "call_script", "script d'appel": "call_script", script: "call_script",
  etiquettes: "tags", tags: "tags",
  linkedin: "links:linkedin", facebook: "links:facebook", instagram: "links:instagram",
  youtube: "links:youtube", tiktok: "links:tiktok", autres_liens: "links:autres", liens: "links:autres",
};
for (let n = 1; n <= 5; n++) {
  FIELDS[`objet_${n}`] = `subject:${n}`;
  FIELDS[`message_${n}`] = `body:${n}`;
}

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

const host = (url) => {
  try {
    return new URL(/^https?:\/\//.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

export function parseCsv(text) {
  text = text.replace(/^﻿/, "");
  const firstLine = text.split(/\r?\n/)[0] || "";
  const sep = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ";" : ",";
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim()));
}

function channelOf(v) {
  const x = norm(v);
  if (/deux|both/.test(x)) return "les_deux";
  if (/tel|appel|phone|whatsapp/.test(x)) return "telephone";
  return "email";
}

/** Prochain créneau d'appel : aujourd'hui 9 h, ou maintenant s'il est plus tard. */
function callSlot() {
  const d = new Date();
  const nine = new Date(d);
  nine.setHours(9, 0, 0, 0);
  return (d > nine ? d : nine).toISOString();
}

/**
 * Importe le fichier. Renvoie un rapport :
 * { created, sequences, calls, duplicates: [noms], errors: [messages] }
 */
export async function importProspectingCsv(supabase, file, team = []) {
  const table = parseCsv(await file.text());
  if (table.length < 2) throw new Error("Fichier vide ou sans ligne de données.");

  const headers = table[0].map((h) => FIELDS[norm(h).replace(/\s+/g, "_")] || FIELDS[norm(h)] || null);
  if (!headers.includes("name") && !headers.includes("company")) {
    throw new Error("Colonnes « nom » ou « entreprise » introuvables dans la première ligne.");
  }

  // Doublons : contre la base entière, pas seulement l'écran.
  const { data: known } = await supabase.from("prospects").select("email, website, company").limit(10000);
  const emails = new Set(), sites = new Set(), companies = new Set();
  for (const k of known || []) {
    if (k.email) emails.add(k.email.toLowerCase());
    if (k.website) sites.add(host(k.website));
    if (k.company) companies.add(norm(k.company));
  }

  // Répartition entre les associés nommés seulement (pas le compte commun contact@).
  const owners = team.filter((m) => m.display_name).map((m) => m.user_id);
  const batch = new Date().toISOString().slice(0, 10);
  const report = { created: 0, sequences: 0, calls: 0, duplicates: [], errors: [] };
  let turn = 0;

  for (const line of table.slice(1)) {
    const p = { source: "import", stage: "a_contacter", import_batch: batch, links: {}, tags: [] };
    const msgs = {};
    headers.forEach((h, i) => {
      const v = (line[i] || "").trim();
      if (!h || !v) return;
      if (h.startsWith("links:")) p.links[h.slice(6)] = v;
      else if (h.startsWith("subject:") || h.startsWith("body:")) {
        const [kind, n] = h.split(":");
        (msgs[n] ??= {})[kind] = v;
      } else if (h === "tags") p.tags = v.split(/[|,]/).map((t) => t.trim()).filter(Boolean);
      else if (h === "channel") p.channel = channelOf(v);
      else if (h === "score") {
        const s = parseInt(v, 10);
        if (s >= 1 && s <= 10) p.score = s;
      } else p[h] = v;
    });

    p.name = p.name || p.company;
    if (!p.name) continue;
    if (p.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email)) delete p.email;
    if (!p.channel) p.channel = p.email ? "email" : "telephone";
    if (p.channel === "email" && !p.email) p.channel = "telephone";

    const label = p.company || p.name;
    const em = (p.email || "").toLowerCase();
    const site = p.website ? host(p.website) : "";
    const comp = p.company ? norm(p.company) : "";
    if ((em && emails.has(em)) || (site && sites.has(site)) || (comp && companies.has(comp))) {
      report.duplicates.push(label);
      continue;
    }

    if (owners.length) p.owner_id = owners[turn++ % owners.length];
    const needsCall = p.channel !== "email" && p.phone;
    if (needsCall) {
      p.next_action = "Appeler";
      p.next_action_at = callSlot();
    }

    const { data: created, error } = await supabase.from("prospects").insert(p).select("id").single();
    if (error) {
      report.errors.push(`${label} : ${error.message}`);
      continue;
    }
    report.created++;
    if (em) emails.add(em);
    if (site) sites.add(site);
    if (comp) companies.add(comp);
    if (needsCall) report.calls++;

    // Séquence propre au prospect : seulement les étapes complètes, dans l'ordre.
    const steps = [1, 2, 3, 4, 5]
      .map((n) => msgs[n])
      .filter((m) => m?.subject && m?.body)
      .map((m, i) => ({ position: i + 1, delay_days: IMPORT_DELAYS[i] ?? 5, subject: m.subject, body: m.body }));

    if (p.email && p.channel !== "telephone" && steps.length) {
      const { data: enr, error: e1 } = await supabase
        .from("enrollments")
        .insert({ prospect_id: created.id, sequence_id: null, status: "active", next_send_at: new Date().toISOString() })
        .select("id")
        .single();
      if (e1) {
        report.errors.push(`${label} (séquence) : ${e1.message}`);
        continue;
      }
      const { error: e2 } = await supabase
        .from("enrollment_steps")
        .insert(steps.map((s) => ({ ...s, enrollment_id: enr.id })));
      if (e2) {
        // Une séquence sans étapes ne doit pas rester active.
        await supabase.from("enrollments").delete().eq("id", enr.id);
        report.errors.push(`${label} (messages) : ${e2.message}`);
        continue;
      }
      report.sequences++;
    }
  }
  return report;
}
