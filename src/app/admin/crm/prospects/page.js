"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { SOURCE_LABEL, STAGES, STAGE_LABEL, STAGE_TONE, formatDate, relative } from "@/lib/crm/constants";
import { memberName, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "../_components/ProspectForm";
import { importProspectingCsv } from "@/lib/crm/importCsv";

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
      .select("id, name, email, company, stage, source, owner_id, city, channel, score, next_action, next_action_at, last_contacted_at, unsubscribed_at, created_at")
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
    try {
      const r = await importProspectingCsv(supabase, file, team);
      const parts = [`${r.created} prospect(s) importé(s)`, `${r.sequences} séquence(s) programmée(s)`, `${r.calls} appel(s) à passer`];
      if (r.duplicates.length) parts.push(`${r.duplicates.length} doublon(s) ignoré(s) : ${r.duplicates.join(", ")}`);
      setMsg({ ok: r.errors.length === 0, text: parts.join(" · ") + "." + (r.errors.length ? ` Erreurs : ${r.errors.join(" ; ")}` : "") });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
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
        Importez ici le fichier de prospection du jour : chaque prospect avec e-mail reçoit sa propre séquence de 5 messages (J+0, 3, 7, 12, 20) ; ceux à joindre par téléphone arrivent dans « Appeler » pour aujourd'hui.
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
                      {r.channel !== "email" ? " · à appeler" : ""}
                      {r.score ? ` · score ${r.score}/10` : ""}
                    </div>
                  </td>
                  <td><span className={`stage stage--${STAGE_TONE[r.stage]}`}>{STAGE_LABEL[r.stage]}</span></td>
                  <td>{memberName(team, r.owner_id)}</td>
                  <td>{SOURCE_LABEL[r.source] || r.source}</td>
                  <td>{r.last_contacted_at ? relative(r.last_contacted_at) : "—"}</td>
                  <td>{r.next_action_at ? `${r.next_action || "Relancer"} · ${formatDate(r.next_action_at, true)}` : "—"}</td>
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
