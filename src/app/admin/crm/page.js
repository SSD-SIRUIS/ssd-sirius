"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { STAGES, STAGE_LABEL, relative } from "@/lib/crm/constants";
import { crmApi, memberName, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "./_components/ProspectForm";

export default function PipelinePage() {
  const supabase = getSupabaseBrowser();
  const team = useTeam();
  const [rows, setRows] = useState(null);
  const [owner, setOwner] = useState("all");
  const [query, setQuery] = useState("");
  const [dragId, setDragId] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const [creating, setCreating] = useState(false);
  const [mail, setMail] = useState(null);
  const [runMsg, setRunMsg] = useState(null);
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("prospects")
      .select("id, name, company, stage, owner_id, next_action, next_action_at, last_contacted_at, last_reply_at, estimated_value, unsubscribed_at, updated_at")
      .order("updated_at", { ascending: false })
      .limit(1000);
    setRows(data || []);
  }, [supabase]);

  useEffect(() => {
    load();
    crmApi("/api/crm/email").then(setMail).catch(() => setMail({ error: true }));
  }, [load]);
  useRealtime(["prospects"], load, "pipeline");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows || []).filter(
      (r) =>
        (owner === "all" || (owner === "none" ? !r.owner_id : r.owner_id === owner)) &&
        (!q || `${r.name} ${r.company || ""}`.toLowerCase().includes(q))
    );
  }, [rows, owner, query]);

  async function moveTo(id, stage) {
    const row = rows.find((r) => r.id === id);
    if (!row || row.stage === stage) return;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, stage } : r)));
    const { error } = await supabase.from("prospects").update({ stage }).eq("id", id);
    if (error) {
      load();
      return;
    }
    await supabase.from("activities").insert({
      prospect_id: id,
      type: "statut",
      subject: `${STAGE_LABEL[row.stage]} → ${STAGE_LABEL[stage]}`,
      meta: { from: row.stage, to: stage },
    });
  }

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
  }

  const now = Date.now();

  return (
    <div className="crm-wide">
      <div className="admin-topbar">
        <h1 className="h3">Pipeline commercial</h1>
        <div className="crm-toolbar">
          <input type="search" placeholder="Rechercher un prospect" aria-label="Rechercher un prospect" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Filtrer par responsable" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="all">Tous les responsables</option>
            <option value="none">Non attribués</option>
            {team.map((m) => (
              <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || "Associé"}</option>
            ))}
          </select>
          <button className="btn btn--ghost btn--sm" onClick={runNow} disabled={running}>
            <Icon name={running ? "Loader2" : "RefreshCw"} className={running ? "spin" : undefined} />
            Lancer l'envoi
          </button>
          <button className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
            <Icon name="Plus" /> Prospect
          </button>
        </div>
      </div>

      {mail && !mail.error && (
        <p className="crm-status-line">
          <span><span className={`dot ${mail.smtp ? "dot--ok" : "dot--off"}`} />Envoi {mail.smtp ? `actif (${mail.from})` : "non configuré"}</span>
          <span><span className={`dot ${mail.imap ? "dot--ok" : "dot--off"}`} />Lecture des réponses {mail.imap ? "active" : "non configurée"}</span>
          <span>{mail.sentToday} / {mail.dailyCap} e-mails automatiques aujourd'hui</span>
        </p>
      )}
      {runMsg && <p className={`crm-msg ${runMsg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status" style={{ marginTop: -8, marginBottom: 18 }}>{runMsg.text}</p>}

      {rows === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : (
        <div className="kanban">
          {STAGES.map((s) => {
            const items = filtered.filter((r) => r.stage === s.id);
            const total = items.reduce((sum, r) => sum + (Number(r.estimated_value) || 0), 0);
            return (
              <section
                key={s.id}
                className="kanban__col"
                aria-label={s.label}
                data-over={overStage === s.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(s.id);
                }}
                onDragLeave={() => setOverStage((o) => (o === s.id ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOverStage(null);
                  const id = e.dataTransfer.getData("text/plain") || dragId;
                  if (id) moveTo(id, s.id);
                }}
              >
                <div className="kanban__head">
                  <span className={`stage stage--${s.tone}`}>{s.label}</span>
                  <span>
                    <strong>{items.length}</strong>
                    {total > 0 ? ` · ${total.toLocaleString("fr-FR")} F` : ""}
                  </span>
                </div>
                {items.length === 0 && <p className="kanban__empty">Glissez une carte ici</p>}
                {items.map((r) => {
                  const late = r.next_action_at && new Date(r.next_action_at).getTime() < now;
                  return (
                    <Link
                      key={r.id}
                      href={`/admin/crm/prospects/${r.id}`}
                      className="kanban__card"
                      draggable
                      data-dragging={dragId === r.id}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", r.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(r.id);
                      }}
                      onDragEnd={() => setDragId(null)}
                    >
                      <h3>{r.company || r.name}</h3>
                      {r.company && <p>{r.name}</p>}
                      <div className="kanban__meta">
                        <span>{memberName(team, r.owner_id)}</span>
                        {r.next_action_at && (
                          <span className={late ? "late" : undefined}>
                            {r.next_action || "Relance"} · {relative(r.next_action_at)}
                          </span>
                        )}
                        {r.last_reply_at && <span>Réponse {relative(r.last_reply_at)}</span>}
                        {r.unsubscribed_at && <span className="late">Désinscrit</span>}
                      </div>
                    </Link>
                  );
                })}
              </section>
            );
          })}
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
