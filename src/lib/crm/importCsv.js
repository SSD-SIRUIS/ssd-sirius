"use client";

// ------------------------------------------------------------------
// Import d'une liste de prospects (CSV UTF-8, séparateur « , » ou « ; »,
// première ligne = en-têtes, textes multilignes entre guillemets).
//
// En-têtes reconnus (casse et accents ignorés) :
//   nom, entreprise, segment/secteur, ville_quartier/ville, site_web,
//   reseaux_sociaux, email_pro/email, telephone_whatsapp_pro/telephone,
//   source_contacts, presence_digitale, faiblesse_opportunite,
//   angle_approche, score (sur 100), justification_score,
//   message_whatsapp/message, objet_1 … objet_5, message_1 … message_5,
//   etiquettes (ex. « a_verifier » ; « consulting » = signé « Cofondateur »)
//
// Règle unique : une adresse e-mail -> liste « e-mail », séquence
// programmée avec les objets/messages fournis (J+0, 3, 7, 12, 20) ;
// pas d'e-mail -> liste « WhatsApp / téléphone », avec son message.
// Doublons (même e-mail, même site ou même nom) ignorés.
// ------------------------------------------------------------------
import { IMPORT_DELAYS, phoneList } from "@/lib/crm/constants";

const FIELDS = {
  nom: "name", name: "name", contact: "name",
  entreprise: "company", societe: "company", company: "company",
  poste: "job_title", fonction: "job_title",
  email: "email", "e-mail": "email", mail: "email", email_pro: "email",
  telephone: "phone", tel: "phone", phone: "phone", whatsapp: "phone", telephone_whatsapp_pro: "phone",
  ville: "city", city: "city", ville_quartier: "city",
  pays: "country", country: "country",
  secteur: "sector", sector: "sector", segment: "sector",
  site: "website", site_web: "website", website: "website",
  medias: "media", media: "media", audience: "media", presence_digitale: "media",
  score: "score",
  pourquoi: "reason", raison: "reason", signal: "reason", faiblesse_opportunite: "reason", faiblesse: "reason",
  angle: "angle", angle_approche: "angle",
  justification_score: "notes", notes: "notes",
  message: "message", message_whatsapp: "message", script_appel: "message", script: "message",
  etiquettes: "tags", tags: "tags",
  reseaux_sociaux: "links:reseaux", source_contacts: "links:sources",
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
  const sep = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ";" : ",";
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

/** Première adresse valide d'un champ qui peut en contenir plusieurs. */
function firstEmail(v) {
  return (String(v).match(/[^@\s;,()]+@[^@\s;,()]+\.[a-z]{2,}/i) || [])[0] || null;
}

/** Première URL ou premier domaine d'un champ « site ». */
function firstSite(v) {
  return String(v).trim().split(/\s+/)[0] || null;
}

/**
 * Importe le fichier. Renvoie un rapport :
 * { created, sequences, whatsapp, duplicates: [noms], errors: [messages] }
 */
export async function importProspectingCsv(supabase, file, team = []) {
  const table = parseCsv(await file.text());
  if (table.length < 2) throw new Error("Fichier vide ou sans ligne de données.");

  const headers = table[0].map((h) => FIELDS[norm(h).replace(/[\s-]+/g, "_")] || FIELDS[norm(h)] || null);
  if (!headers.includes("name") && !headers.includes("company")) {
    throw new Error("Colonne « nom » ou « entreprise » introuvable dans la première ligne.");
  }

  // Doublons : contre la base entière, pas seulement l'écran.
  const { data: known } = await supabase.from("prospects").select("name, email, website, company, owner_id").limit(10000);
  const emails = new Set(), sites = new Set(), names = new Set();
  for (const k of known || []) {
    if (k.email) emails.add(k.email.toLowerCase());
    if (k.website) sites.add(host(k.website));
    if (k.company) names.add(norm(k.company));
    if (k.name) names.add(norm(k.name));
  }

  // Répartition entre les associés nommés seulement (pas le compte commun contact@).
  // Chaque import est partagé à parts égales, canal par canal (40 prospects :
  // 20 chacun), quel que soit le passé. En cas d'égalité, le suivant va à celui
  // qui a le moins de prospects au total. Le responsable signe les e-mails.
  const named = team.filter((m) => m.display_name);
  const owners = named.map((m) => m.user_id);
  const total = Object.fromEntries(owners.map((id) => [id, (known || []).filter((k) => k.owner_id === id).length]));
  const share = {};
  const count = (channel, id) => share[`${channel}:${id}`] || 0;
  const nextOwner = (channel) =>
    [...owners].sort((a, b) => count(channel, a) - count(channel, b) || total[a] - total[b])[0];

  // Un nom d'associé écrit en dur suivrait mal la répartition : on met la variable.
  const fullNames = named.map((m) => m.display_name.trim()).filter((n) => n.includes(" "));
  const neutral = (body) => fullNames.reduce((t, n) => t.replaceAll(n, "{{expediteur}}"), body);
  const batch = new Date().toISOString().slice(0, 10);
  const report = { created: 0, sequences: 0, whatsapp: 0, duplicates: [], errors: [] };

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
      else if (h === "score") {
        let s = parseInt(v, 10);
        if (s >= 1 && s <= 10 && !v.includes("/100")) s *= 10; // ancien format sur 10
        if (s >= 0 && s <= 100) p.score = s;
      } else p[h] = v;
    });

    p.name = p.name || p.company;
    if (!p.name) continue;
    p.company = p.company || p.name;
    p.email = p.email ? firstEmail(p.email) : null;
    if (p.website) p.website = firstSite(p.website);
    if (p.phone) {
      const nums = phoneList(p.phone);
      p.phone = nums.length ? nums.map((n) => n.display).join(" / ") : p.phone;
    }
    p.channel = p.email ? "email" : "whatsapp";

    const label = p.company;
    const em = (p.email || "").toLowerCase();
    const site = p.website ? host(p.website) : "";
    const nm = norm(p.company);
    if ((em && emails.has(em)) || (site && sites.has(site)) || names.has(nm)) {
      report.duplicates.push(label);
      continue;
    }

    if (owners.length) p.owner_id = nextOwner(p.channel);

    const { data: created, error } = await supabase.from("prospects").insert(p).select("id").single();
    if (error) {
      report.errors.push(`${label} : ${error.message}`);
      continue;
    }
    report.created++;
    if (p.owner_id) {
      share[`${p.channel}:${p.owner_id}`] = count(p.channel, p.owner_id) + 1;
      total[p.owner_id]++;
    }
    if (em) emails.add(em);
    if (site) sites.add(site);
    names.add(nm);
    if (p.channel === "whatsapp") {
      report.whatsapp++;
      continue;
    }

    // Séquence propre au prospect : seulement les étapes complètes, dans l'ordre.
    const steps = [1, 2, 3, 4, 5]
      .map((n) => msgs[n])
      .filter((m) => m?.subject && m?.body)
      .map((m, i) => ({ position: i + 1, delay_days: IMPORT_DELAYS[i] ?? 5, subject: m.subject, body: neutral(m.body) }));
    if (!steps.length) continue;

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
  return report;
}
