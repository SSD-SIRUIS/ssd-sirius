"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { SOURCE_LABEL, STAGES, STAGE_LABEL, STAGE_TONE, formatDate, relative } from "@/lib/crm/constants";
import { memberName, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "../_components/ProspectForm";

// ------------------------------------------------------------------
// Import CSV : séparateur « , » ou « ; », première ligne = en-têtes.
// En-têtes reconnus (insensibles à la casse et aux accents) :
// nom, email, entreprise, telephone, poste, site, ville, secteur, etiquettes
// ------------------------------------------------------------------
const HEADER_MAP = {
  nom: "name", name: "name", contact: "name",
  email: "email", "e-mail": "email", mail: "email",
  entreprise: "company", societe: "company", company: "company",
  telephone: "phone", tel: "phone", phone: "phone",
  poste: "job_title", fonction: "job_title",
  site: "website", "site web": "website", website: "website",
  ville: "city", city: "city",
  secteur: "sector", sector: "sector",
  etiquettes: "tags", tags: "tags",
};

function parseCsv(text) {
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

const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

export default function ProspectsPage() {
  const supabase = getSupabaseBrowser();
  const team = useTeam();
  const fileRef = useRef(null);
  const [rows, setRows] = useState(null);
  const [sequences, setSequences] = useState([]);
  const [stage, setStage] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState(null);
  const [seqId, setSeqId] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("prospects")
      .select("id, name, email, company, stage, source, owner_id, city, next_action_at, last_contacted_at, unsubscribed_at, created_at")
      .order("created_at", { ascending: false })
      .limit(2000);
    setRows(data || []);
  }, [supabase]);

  useEffect(() => {
    load();
    supabase.from("sequences").select("id, name, active").order("created_at").then(({ data }) => {
      setSequences(data || []);
      if (data?.[0]) setSeqId(data[0].id);
    });
  }, [load, supabase]);
  useRealtime(["prospects"], load, "prospects");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows || []).filter(
      (r) =>
        (stage === "all" || r.stage === stage) &&
        (!q || `${r.name} ${r.company || ""} ${r.email || ""} ${r.city || ""}`.toLowerCase().includes(q))
    );
  }, [rows, stage, query]);

  function toggle(id) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  async function importCsv(file) {
    setMsg(null);
    const table = parseCsv(await file.text());
    if (table.length < 2) {
      setMsg({ ok: false, text: "Fichier vide ou sans ligne de données." });
      return;
    }
    const headers = table[0].map((h) => HEADER_MAP[norm(h)] || null);
    if (!headers.includes("name")) {
      setMsg({ ok: false, text: "Colonne « nom » introuvable dans la première ligne." });
      return;
    }
    const existing = new Set((rows || []).map((r) => (r.email || "").toLowerCase()).filter(Boolean));
    const seen = new Set();
    const toInsert = [];
    let dup = 0;
    for (const line of table.slice(1)) {
      const p = { source: "import", stage: "a_contacter" };
      headers.forEach((h, i) => {
        const v = (line[i] || "").trim();
        if (h && v) p[h] = h === "tags" ? v.split(/[|,]/).map((t) => t.trim()).filter(Boolean) : v;
      });
      if (!p.name) continue;
      const em = (p.email || "").toLowerCase();
      if (em && (existing.has(em) || seen.has(em))) { dup++; continue; }
      if (em) seen.add(em);
      toInsert.push(p);
    }
    if (toInsert.length) {
      const { error } = await supabase.from("prospects").insert(toInsert, { defaultToNull: false });
      if (error) {
        setMsg({ ok: false, text: error.message });
        return;
      }
    }
    setMsg({ ok: true, text: `${toInsert.length} prospect(s) importé(s)${dup ? `, ${dup} doublon(s) ignoré(s)` : ""}.` });
    load();
  }

  async function enroll() {
    if (!seqId || selected.size === 0) return;
    const { data: first } = await supabase
      .from("sequence_steps")
      .select("delay_days")
      .eq("sequence_id", seqId)
      .order("position")
      .limit(1)
      .maybeSingle();
    if (!first) {
      setMsg({ ok: false, text: "Cette séquence n'a aucune étape." });
      return;
    }
    const eligible = (rows || []).filter((r) => selected.has(r.id) && r.email && !r.unsubscribed_at);
    const at = new Date(Date.now() + first.delay_days * 86400000).toISOString();
    const { error } = await supabase.from("enrollments").upsert(
      eligible.map((r) => ({ sequence_id: seqId, prospect_id: r.id, next_send_at: at, status: "active" })),
      { onConflict: "sequence_id,prospect_id", ignoreDuplicates: true }
    );
    const skipped = selected.size - eligible.length;
    setMsg(
      error
        ? { ok: false, text: error.message }
        : {
            ok: true,
            text: `${eligible.length} prospect(s) ajouté(s) à la séquence${skipped ? ` (${skipped} sans e-mail ou désinscrit(s) écarté(s))` : ""}. Les déjà-inscrits sont inchangés.`,
          }
    );
    setSelected(new Set());
  }

  const allChecked = filtered.length > 0 && filtered.every((r) => selected.has(r.id));

  return (
    <div className="crm-wide">
      <div className="admin-topbar">
        <h1 className="h3">Prospects {rows ? <span className="muted">({rows.length})</span> : null}</h1>
        <div className="crm-toolbar">
          <input type="search" placeholder="Nom, entreprise, e-mail, ville" aria-label="Rechercher" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Filtrer par étape" value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="all">Toutes les étapes</option>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0]).finally(() => (e.target.value = ""))} />
          <button className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
            <Icon name="Download" /> Importer un CSV
          </button>
          <button className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
            <Icon name="Plus" /> Prospect
          </button>
        </div>
      </div>

      <p className="crm-hint" style={{ marginTop: -16, marginBottom: 18 }}>
        CSV : colonnes <code>nom</code>, <code>email</code>, <code>entreprise</code>, <code>telephone</code>, <code>poste</code>, <code>site</code>, <code>ville</code>, <code>secteur</code>, <code>etiquettes</code> (séparateur virgule ou point-virgule).
      </p>

      {selected.size > 0 && (
        <div className="panel crm-toolbar" style={{ padding: "10px 14px", marginBottom: 14 }}>
          <strong style={{ fontSize: 13.5 }}>{selected.size} sélectionné(s)</strong>
          <select aria-label="Séquence" value={seqId} onChange={(e) => setSeqId(e.target.value)}>
            {sequences.map((s) => (
              <option key={s.id} value={s.id}>{s.name}{s.active ? "" : " (en pause)"}</option>
            ))}
          </select>
          <button className="btn btn--primary btn--sm" onClick={enroll}>
            <Icon name="Send" /> Ajouter à la séquence
          </button>
          <button className="btn btn--ghost btn--sm" onClick={() => setSelected(new Set())}>Annuler</button>
        </div>
      )}
      {msg && <p className={`crm-msg ${msg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status" style={{ marginBottom: 14 }}>{msg.text}</p>}

      {rows === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : filtered.length === 0 ? (
        <p className="muted">Aucun prospect. Ajoutez-en un ou importez un fichier CSV.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    aria-label="Tout sélectionner"
                    checked={allChecked}
                    onChange={() => setSelected(allChecked ? new Set() : new Set(filtered.map((r) => r.id)))}
                  />
                </th>
                <th>Prospect</th>
                <th>Étape</th>
                <th>Responsable</th>
                <th>Source</th>
                <th>Dernier contact</th>
                <th>Prochaine relance</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>
                    <input type="checkbox" aria-label={`Sélectionner ${r.name}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                  </td>
                  <td>
                    <Link href={`/admin/crm/prospects/${r.id}`} style={{ color: "var(--text)", fontWeight: 510 }}>
                      {r.company || r.name}
                    </Link>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      {r.company ? r.name : ""}{r.company && r.email ? " · " : ""}{r.email || ""}
                      {r.unsubscribed_at ? " · désinscrit" : ""}
                    </div>
                  </td>
                  <td><span className={`stage stage--${STAGE_TONE[r.stage]}`}>{STAGE_LABEL[r.stage]}</span></td>
                  <td>{memberName(team, r.owner_id)}</td>
                  <td>{SOURCE_LABEL[r.source] || r.source}</td>
                  <td>{r.last_contacted_at ? relative(r.last_contacted_at) : "—"}</td>
                  <td>{r.next_action_at ? formatDate(r.next_action_at, true) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating && (
        <ProspectForm
          team={team}
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            load();
          }}
        />
      )}
    </div>
  );
}
