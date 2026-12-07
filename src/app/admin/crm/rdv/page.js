"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { MEETING_STATUS, formatDate, relative } from "@/lib/crm/constants";
import { useRealtime } from "@/lib/crm/client";

export default function MeetingsPage() {
  const supabase = getSupabaseBrowser();
  const [rows, setRows] = useState(null);
  const [view, setView] = useState("upcoming");

  const load = useCallback(async () => {
    const now = new Date().toISOString();
    let q = supabase.from("meetings").select("*, prospects(id, name, company)");
    q = view === "upcoming" ? q.gte("starts_at", now).order("starts_at") : q.lt("starts_at", now).order("starts_at", { ascending: false });
    const { data } = await q.limit(200);
    setRows(data || []);
  }, [supabase, view]);

  useEffect(() => {
    load();
  }, [load]);
  useRealtime(["meetings"], load, "meetings");

  async function update(id, patch) {
    await supabase.from("meetings").update(patch).eq("id", id);
    load();
  }

  return (
    <>
      <div className="admin-topbar">
        <h1 className="h3">Rendez-vous</h1>
        <div className="crm-tabs" role="group" aria-label="Période" style={{ margin: 0 }}>
          <button type="button" aria-pressed={view === "upcoming"} onClick={() => setView("upcoming")}>À venir</button>
          <button type="button" aria-pressed={view === "past"} onClick={() => setView("past")}>Passés</button>
        </div>
      </div>
      <p className="crm-hint" style={{ marginTop: -16, marginBottom: 20 }}>
        Planifiez un rendez-vous depuis la fiche d'un prospect. Après la visio, passez-le en « Fait » et notez le résultat.
      </p>

      {rows === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : rows.length === 0 ? (
        <p className="muted">{view === "upcoming" ? "Aucun rendez-vous à venir." : "Aucun rendez-vous passé."}</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Prospect</th>
                <th>Visio</th>
                <th>Statut</th>
                <th>Résultat</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <div style={{ color: "var(--text)" }}>{formatDate(m.starts_at, true)}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{relative(m.starts_at)} · {m.duration_min} min</div>
                  </td>
                  <td>
                    <Link href={`/admin/crm/prospects/${m.prospects?.id}`} style={{ color: "var(--text)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                      {m.prospects?.company || m.prospects?.name}
                    </Link>
                    {m.agenda && <div className="muted" style={{ fontSize: 12.5, whiteSpace: "pre-wrap" }}>{m.agenda}</div>}
                  </td>
                  <td>
                    {m.location_url ? (
                      <a className="btn btn--ghost btn--sm" href={m.location_url} target="_blank" rel="noopener noreferrer">
                        <Icon name="Video" /> Rejoindre
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <select aria-label="Statut" value={m.status} onChange={(e) => update(m.id, { status: e.target.value })} style={{ width: "auto", padding: "6px 10px" }}>
                      {MEETING_STATUS.map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ minWidth: 220 }}>
                    <input
                      aria-label="Résultat du rendez-vous"
                      defaultValue={m.outcome || ""}
                      placeholder="Ex. : devis à envoyer"
                      onBlur={(e) => e.target.value !== (m.outcome || "") && update(m.id, { outcome: e.target.value || null })}
                      style={{ width: "100%", height: 34, padding: "0 10px", border: "1px solid var(--line-2)", borderRadius: 6, background: "var(--bg)", color: "var(--text)" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
