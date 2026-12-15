"use client";

// ------------------------------------------------------------------
// Prospects sans e-mail : on les contacte à la main, par WhatsApp ou
// téléphone, avec le message préparé. Le CRM ne fait que noter « contacté ».
// ------------------------------------------------------------------
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { whatsappStatus } from "@/lib/crm/constants";
import { useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "../_components/ProspectForm";
import ImportButton from "../_components/ImportButton";
import WhatsappActions from "../_components/WhatsappActions";

const FILTERS = [
  ["todo", "À contacter"],
  ["done", "Contactés"],
  ["all", "Tous"],
];

export default function WhatsappProspectsPage() {
  const supabase = getSupabaseBrowser();
  const team = useTeam();
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState("todo");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("prospects")
      .select("id, name, company, sector, city, phone, score, stage, tags, reason, angle, message, call_script, last_contacted_at")
      .eq("channel", "whatsapp")
      .order("score", { ascending: false, nullsFirst: false })
      .limit(2000);
    setRows((data || []).map((p) => ({ ...p, message: p.message ?? p.call_script, status: whatsappStatus(p) })));
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);
  useRealtime(["prospects"], load, "whatsapp");

  const isDone = (r) => !!r.last_contacted_at || r.status.id === "resultat";
  const counts = useMemo(
    () => ({ todo: (rows || []).filter((r) => !isDone(r)).length, done: (rows || []).filter(isDone).length, all: rows?.length || 0 }),
    [rows]
  );
  const shown = (rows || []).filter((r) => filter === "all" || (filter === "done" ? isDone(r) : !isDone(r)));

  return (
    <div className="crm-wide" style={{ maxWidth: 1100 }}>
      <div className="admin-topbar">
        <h1 className="h3">WhatsApp / téléphone {rows ? <span className="muted">({rows.length})</span> : null}</h1>
        <div className="crm-toolbar">
          <ImportButton team={team} onDone={load} />
          <button className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
            <Icon name="Plus" /> Prospect
          </button>
        </div>
      </div>
      <p className="crm-hint" style={{ marginTop: -16, marginBottom: 18 }}>
        « WhatsApp » ouvre la conversation avec le message déjà écrit : relisez, puis appuyez sur Envoyer. Cochez « Contacté » ensuite ; la suite se gère dans WhatsApp.
      </p>

      <div className="crm-tabs" role="group" aria-label="Filtrer">
        {FILTERS.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {l} · {counts[k]}
          </button>
        ))}
      </div>

      {rows === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : shown.length === 0 ? (
        <p className="muted">{filter === "todo" ? "Personne à contacter pour l'instant." : "Aucun prospect ici."}</p>
      ) : (
        <ul className="todo-list">
          {shown.map((r) => (
            <li key={r.id} className="todo-item">
              <div className="todo-item__main">
                <div className="todo-item__head">
                  <Link href={`/admin/crm/prospects/${r.id}`} className="todo-item__name">{r.company || r.name}</Link>
                  <span className={`stage stage--${r.status.tone}`}>{r.status.label}</span>
                  <span className="todo-item__meta">{[r.sector, r.city, r.score != null ? `score ${r.score}` : null].filter(Boolean).join(" · ")}</span>
                </div>
                {r.reason && <p className="todo-item__excerpt">{r.reason}</p>}
                {r.message ? (
                  <details className="todo-item__script">
                    <summary>Message à envoyer</summary>
                    <p>{r.message}</p>
                  </details>
                ) : (
                  <p className="todo-item__meta" style={{ marginTop: 6 }}>Pas encore de message : ajoutez-le dans la fiche.</p>
                )}
                <WhatsappActions prospect={r} onChanged={load} />
              </div>
            </li>
          ))}
        </ul>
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
