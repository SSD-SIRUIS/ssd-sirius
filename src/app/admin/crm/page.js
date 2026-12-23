"use client";

// ------------------------------------------------------------------
// Prospects e-mail : la seule liste suivie par le CRM.
// Chaque prospect a sa séquence ; ceux qui ont répondu remontent en haut.
// ------------------------------------------------------------------
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { emailStatus, relative } from "@/lib/crm/constants";
import { crmApi, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "./_components/ProspectForm";
import ImportButton from "./_components/ImportButton";

const FILTERS = [
  ["all", "Tous"],
  ["repondu", "Ont répondu"],
  ["sequence", "En séquence"],
  ["sans_reponse", "Sans réponse"],
  ["autres", "Autres"],
];
const ORDER = { repondu: 0, erreur: 1, sequence: 2, pause: 3, resultat: 4, sans_reponse: 5, stop: 6 };

/** Nombre d'étapes d'une inscription (séquence propre ou commune). */
const stepCount = (e) => e?.enrollment_steps?.[0]?.count || e?.sequences?.sequence_steps?.[0]?.count || 0;

export default function EmailProspectsPage() {
  const supabase = getSupabaseBrowser();
  const team = useTeam();
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [mail, setMail] = useState(null);
  const [runMsg, setRunMsg] = useState(null);
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    const [pr, en] = await Promise.all([
      supabase
        .from("prospects")
        .select("id, name, company, email, sector, score, stage, last_contacted_at, last_reply_at, unsubscribed_at, created_at")
        .eq("channel", "email")
        .limit(2000),
      supabase
        .from("enrollments")
        .select("id, prospect_id, status, steps_sent, next_send_at, created_at, enrollment_steps(count), sequences(sequence_steps(count))")
        .order("created_at")
        .limit(4000),
    ]);
    const enrOf = {};
    for (const e of en.data || []) enrOf[e.prospect_id] = e; // la plus récente gagne
    setRows(
      (pr.data || []).map((p) => {
        const enr = enrOf[p.id] || null;
        return { ...p, enr, status: emailStatus(p, enr) };
      })
    );
  }, [supabase]);

  useEffect(() => {
    load();
    crmApi("/api/crm/email").then(setMail).catch(() => setMail({ error: true }));
  }, [load]);
  useRealtime(["prospects", "enrollments"], load, "emails");

  const counts = useMemo(() => {
    const c = { all: 0, repondu: 0, sequence: 0, sans_reponse: 0, autres: 0 };
    for (const r of rows || []) {
      c.all++;
      c[c[r.status.id] !== undefined && r.status.id !== "all" ? r.status.id : "autres"]++;
    }
    return c;
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const main = ["repondu", "sequence", "sans_reponse"];
    return (rows || [])
      .filter((r) => filter === "all" || (filter === "autres" ? !main.includes(r.status.id) : r.status.id === filter))
      .filter((r) => !q || `${r.company || ""} ${r.name} ${r.email || ""} ${r.sector || ""}`.toLowerCase().includes(q))
      .sort((a, b) => (ORDER[a.status.id] ?? 9) - (ORDER[b.status.id] ?? 9) || (b.score || 0) - (a.score || 0));
  }, [rows, filter, query]);

  async function runNow() {
    setRunning(true);
    setRunMsg(null);
    try {
      const r = await crmApi("/api/crm/cron", { method: "POST" });
      const parts = [`${r.send.sent} e-mail(s) envoyé(s)`];
      if (r.replies?.matched) parts.push(`${r.replies.matched} réponse(s) enregistrée(s)`);
      if (r.send.capReached) parts.push("plafond du jour atteint");
      const errs = [...(r.send.errors || []), ...(r.replies?.errors || [])];
      setRunMsg({ ok: errs.length === 0, text: parts.join(" · ") + (errs.length ? ` — ${errs.join(" ; ")}` : "") });
      setMail((m) => (m ? { ...m, sentToday: r.sentToday } : m));
    } catch (e) {
      setRunMsg({ ok: false, text: e.message });
    }
    setRunning(false);
    load();
  }

  return (
    <div className="crm-wide">
      <div className="admin-topbar">
        <h1 className="h3">Prospects e-mail {rows ? <span className="muted">({rows.length})</span> : null}</h1>
        <div className="crm-toolbar">
          <input type="search" placeholder="Rechercher" aria-label="Rechercher un prospect" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn btn--ghost btn--sm" onClick={runNow} disabled={running}>
            <Icon name={running ? "Loader2" : "RefreshCw"} className={running ? "spin" : undefined} /> Envoyer maintenant
          </button>
          <ImportButton team={team} onDone={load} />
          <button className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
            <Icon name="Plus" /> Prospect
          </button>
        </div>
      </div>

      {mail && !mail.error && (
        <p className="crm-status-line">
          <span><span className={`dot ${mail.smtp ? "dot--ok" : "dot--off"}`} />Envoi {mail.smtp ? "actif" : "non configuré"}</span>
          <span><span className={`dot ${mail.imap && !mail.imapError ? "dot--ok" : "dot--off"}`} />Lecture des réponses {!mail.imap ? "non configurée" : mail.imapError ? "en panne, envois suspendus" : "active"}</span>
          <span>{mail.sentToday} / {mail.dailyCap} e-mails envoyés aujourd'hui</span>
        </p>
      )}
      {runMsg && <p className={`crm-msg ${runMsg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status" style={{ marginTop: -8, marginBottom: 18 }}>{runMsg.text}</p>}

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
        <p className="muted">{rows.length ? "Aucun prospect dans ce filtre." : "Aucun prospect e-mail. Importez votre liste (CSV)."}</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Prospect</th>
                <th>Score</th>
                <th>Statut</th>
                <th>Séquence</th>
                <th>Dernier e-mail</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => {
                const total = stepCount(r.enr);
                return (
                  <tr key={r.id}>
                    <td>
                      <Link href={`/admin/crm/prospects/${r.id}`} style={{ color: "var(--text)", fontWeight: 510 }}>
                        {r.company || r.name}
                      </Link>
                      <div className="muted" style={{ fontSize: 12.5 }}>{[r.sector, r.email].filter(Boolean).join(" · ")}</div>
                    </td>
                    <td>{r.score ?? "—"}</td>
                    <td><span className={`stage stage--${r.status.tone}`}>{r.status.label}</span></td>
                    <td style={{ fontSize: 12.5 }}>
                      {r.enr ? (
                        <>
                          {Math.min(r.enr.steps_sent, total || r.enr.steps_sent)} / {total || "?"} envoyé(s)
                          {r.enr.status === "active" && r.enr.next_send_at && r.enr.steps_sent < total && (
                            <div className="muted">prochain {relative(r.enr.next_send_at)}</div>
                          )}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td style={{ fontSize: 12.5 }}>
                      {r.last_reply_at ? <strong style={{ color: "var(--accent)" }}>Réponse {relative(r.last_reply_at)}</strong> : r.last_contacted_at ? relative(r.last_contacted_at) : "—"}
                    </td>
                  </tr>
                );
              })}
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
