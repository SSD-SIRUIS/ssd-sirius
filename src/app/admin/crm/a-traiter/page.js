"use client";

// ------------------------------------------------------------------
// « À traiter » : l'écran du matin. Tout ce qui attend un associé,
// du plus urgent au moins urgent :
//   1. les réponses de prospects (chaudes en premier) et les demandes du site ;
//   2. les appels et actions prévus aujourd'hui ou en retard ;
//   3. les rendez-vous des prochaines 48 h ;
//   4. les envois en erreur.
// ------------------------------------------------------------------
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { SIGNAL, STAGE_LABEL, STAGE_TONE, formatDate, relative, replySignal } from "@/lib/crm/constants";
import { memberName, useRealtime, useTeam } from "@/lib/crm/client";

const CLOSED = ["gagne", "perdu"];
const SIGNAL_ORDER = { formulaire: 0, chaud: 0, reponse: 1, refus: 2 };

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}
function tomorrowNine() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}
function inDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
}
const waLink = (phone) => `https://wa.me/${String(phone).replace(/[^\d]/g, "")}`;

// Résultat d'un appel (ou d'une action) : ce qu'on enregistre et où va le prospect.
// `from` : étapes depuis lesquelles le prospect avance (on ne le fait jamais reculer).
const OUTCOMES = [
  { id: "injoignable", label: "Pas de réponse", subject: "Appel sans réponse", next: ["Rappeler", 1] },
  { id: "interesse", label: "Intéressé", subject: "Appel : intéressé", stage: "en_discussion", from: ["a_contacter", "contacte", "sans_reponse"], next: ["Relancer", 2], stop: true },
  { id: "rdv", label: "Rendez-vous pris", subject: "Appel : rendez-vous pris", stage: "rdv", from: ["a_contacter", "contacte", "sans_reponse", "en_discussion"], stop: true },
  { id: "pas_interesse", label: "Pas intéressé", subject: "Appel : pas intéressé", stage: "perdu", from: ["a_contacter", "contacte", "sans_reponse", "en_discussion", "rdv", "proposition"], stop: true },
  { id: "autre", label: "Autre (juste noter)" },
];

export default function TodoPage() {
  const supabase = getSupabaseBrowser();
  const team = useTeam();
  const [me, setMe] = useState(null);
  const [scope, setScope] = useState("moi");
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(null);
  const [outcomeFor, setOutcomeFor] = useState(null);
  const [callNote, setCallNote] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMe(data.user?.id || null));
  }, [supabase]);

  const load = useCallback(async () => {
    const [rep, act, mtg, err] = await Promise.all([
      supabase
        .from("prospects")
        .select("id, name, company, stage, owner_id, phone, email, last_reply_at, last_contacted_at")
        .not("last_reply_at", "is", null)
        .not("stage", "in", `(${CLOSED.join(",")})`)
        .order("last_reply_at", { ascending: false })
        .limit(200),
      supabase
        .from("prospects")
        .select("id, name, company, stage, owner_id, phone, channel, score, reason, call_script, next_action, next_action_at")
        .not("next_action_at", "is", null)
        .lte("next_action_at", endOfToday())
        .not("stage", "in", `(${CLOSED.join(",")})`)
        .order("next_action_at")
        .limit(200),
      supabase
        .from("meetings")
        .select("id, starts_at, duration_min, location_url, agenda, prospects(id, name, company, owner_id)")
        .eq("status", "prevu")
        .gte("starts_at", new Date(Date.now() - 12 * 3600000).toISOString())
        .lte("starts_at", new Date(Date.now() + 48 * 3600000).toISOString())
        .order("starts_at"),
      supabase
        .from("enrollments")
        .select("id, last_error, prospects(id, name, company, owner_id)")
        .eq("status", "erreur")
        .limit(50),
    ]);

    // Réponses pas encore traitées : le prospect a écrit après notre dernier contact.
    const waiting = (rep.data || []).filter(
      (p) => !p.last_contacted_at || new Date(p.last_reply_at) > new Date(p.last_contacted_at)
    );
    let lastMsg = {};
    if (waiting.length) {
      const { data: msgs } = await supabase
        .from("activities")
        .select("prospect_id, type, subject, body, occurred_at, meta")
        .in("prospect_id", waiting.map((p) => p.id))
        .in("type", ["email_in", "formulaire"])
        .order("occurred_at", { ascending: false })
        .limit(500);
      for (const m of msgs || []) {
        if (m.meta?.auto_reply || lastMsg[m.prospect_id]) continue;
        lastMsg[m.prospect_id] = m;
      }
    }
    const replies = waiting
      .map((p) => {
        const m = lastMsg[p.id];
        const signal = m?.type === "formulaire" ? "formulaire" : replySignal(`${m?.subject || ""}\n${m?.body || ""}`);
        return { ...p, msg: m, signal };
      })
      .sort((a, b) => SIGNAL_ORDER[a.signal] - SIGNAL_ORDER[b.signal] || new Date(b.last_reply_at) - new Date(a.last_reply_at));

    setData({ replies, actions: act.data || [], meetings: mtg.data || [], errors: err.data || [] });
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);
  useRealtime(["prospects", "activities", "meetings", "enrollments"], load, "todo");

  async function note(prospectId, subject, type = "note") {
    await supabase.from("activities").insert({ prospect_id: prospectId, type, subject, author_id: me });
  }

  async function handled(p) {
    setBusy(p.id);
    await supabase.from("prospects").update({ last_contacted_at: new Date().toISOString() }).eq("id", p.id);
    await note(p.id, "Réponse traitée");
    setBusy(null);
    load();
  }
  async function actionDone(p, o) {
    setBusy(p.id);
    const text = callNote.trim() || null;
    if (o.id === "autre") {
      await supabase.from("prospects").update({ next_action: null, next_action_at: null }).eq("id", p.id);
      await supabase.from("activities").insert({ prospect_id: p.id, type: "note", subject: `Fait : ${p.next_action || "action"}`, body: text, author_id: me });
    } else {
      const now = new Date().toISOString();
      const patch = o.next ? { next_action: o.next[0], next_action_at: inDays(o.next[1]) } : { next_action: null, next_action_at: null };
      if (o.id !== "injoignable") patch.last_contacted_at = now;
      const move = o.stage && o.from.includes(p.stage);
      if (move) patch.stage = o.stage;
      await supabase.from("prospects").update(patch).eq("id", p.id);
      await supabase.from("activities").insert({ prospect_id: p.id, type: "appel", subject: o.subject, body: text, author_id: me, meta: { outcome: o.id } });
      if (move) {
        await supabase.from("activities").insert({
          prospect_id: p.id,
          type: "statut",
          subject: `${STAGE_LABEL[p.stage]} → ${STAGE_LABEL[o.stage]}`,
          author_id: me,
          meta: { from: p.stage, to: o.stage },
        });
      }
      // On parle désormais de vive voix : les e-mails automatiques s'arrêtent.
      if (o.stop) {
        await supabase.from("enrollments").update({ status: "arretee", next_send_at: null }).eq("prospect_id", p.id).eq("status", "active");
      }
    }
    setOutcomeFor(null);
    setCallNote("");
    setBusy(null);
    load();
  }
  async function postpone(p) {
    setBusy(p.id);
    await supabase.from("prospects").update({ next_action_at: tomorrowNine() }).eq("id", p.id);
    setBusy(null);
    load();
  }

  const mine = (ownerId) => scope === "tous" || !ownerId || ownerId === me;
  const replies = data?.replies.filter((p) => mine(p.owner_id)) || [];
  const actions = data?.actions.filter((p) => mine(p.owner_id)) || [];
  const meetings = data?.meetings.filter((m) => mine(m.prospects?.owner_id)) || [];
  const errors = data?.errors.filter((e) => mine(e.prospects?.owner_id)) || [];
  const hot = replies.filter((r) => r.signal === "chaud" || r.signal === "formulaire").length;
  const total = replies.length + actions.length + meetings.length + errors.length;

  const label = (p) => p.company || p.name;
  const owner = (id) => (scope === "tous" ? ` · ${memberName(team, id)}` : "");

  return (
    <div className="crm-wide">
      <div className="admin-topbar">
        <h1 className="h3">À traiter</h1>
        <div className="crm-tabs" role="group" aria-label="Afficher" style={{ margin: 0 }}>
          <button type="button" aria-pressed={scope === "moi"} onClick={() => setScope("moi")}>Mes prospects</button>
          <button type="button" aria-pressed={scope === "tous"} onClick={() => setScope("tous")}>Toute l'équipe</button>
        </div>
      </div>

      {data === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : (
        <>
          <p className="todo-summary">
            {total === 0
              ? "Rien en attente. Les nouvelles réponses apparaissent ici d'elles-mêmes."
              : [
                  hot && `${hot} prospect${hot > 1 ? "s" : ""} chaud${hot > 1 ? "s" : ""}`,
                  replies.length && `${replies.length} réponse${replies.length > 1 ? "s" : ""} à traiter`,
                  actions.length && `${actions.length} appel${actions.length > 1 ? "s" : ""} ou action${actions.length > 1 ? "s" : ""} aujourd'hui`,
                  meetings.length && `${meetings.length} rendez-vous sous 48 h`,
                  errors.length && `${errors.length} envoi${errors.length > 1 ? "s" : ""} en erreur`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
          </p>

          {/* 1. Réponses */}
          <section className="todo-section" aria-labelledby="todo-replies">
            <h2 id="todo-replies"><Icon name="Inbox" /> Réponses à traiter <span>{replies.length}</span></h2>
            {replies.length === 0 ? (
              <p className="todo-empty">Aucune réponse en attente.</p>
            ) : (
              <ul className="todo-list">
                {replies.map((p) => (
                  <li key={p.id} className="todo-item" data-signal={p.signal}>
                    <div className="todo-item__main">
                      <div className="todo-item__head">
                        <span className={`stage stage--${SIGNAL[p.signal].tone}`}>{SIGNAL[p.signal].label}</span>
                        <Link href={`/admin/crm/prospects/${p.id}`} className="todo-item__name">{label(p)}</Link>
                        <span className="todo-item__meta">
                          {relative(p.last_reply_at)}{owner(p.owner_id)}
                        </span>
                      </div>
                      {p.msg && (
                        <p className="todo-item__excerpt">
                          {p.msg.subject && <strong>{p.msg.subject} — </strong>}
                          {String(p.msg.body || "").slice(0, 280)}
                        </p>
                      )}
                    </div>
                    <div className="todo-item__actions">
                      {p.phone && (
                        <a className="btn btn--ghost btn--sm" href={`tel:${p.phone}`}><Icon name="Phone" /> Appeler</a>
                      )}
                      <Link className="btn btn--ghost btn--sm" href={`/admin/crm/prospects/${p.id}`}>Ouvrir</Link>
                      <button type="button" className="btn btn--primary btn--sm" disabled={busy === p.id} onClick={() => handled(p)}>
                        <Icon name="Check" /> Traité
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 2. Appels et actions du jour */}
          <section className="todo-section" aria-labelledby="todo-actions">
            <h2 id="todo-actions"><Icon name="Phone" /> Appels et actions du jour <span>{actions.length}</span></h2>
            {actions.length === 0 ? (
              <p className="todo-empty">Rien de prévu aujourd'hui.</p>
            ) : (
              <ul className="todo-list">
                {actions.map((p) => {
                  const late = new Date(p.next_action_at) < new Date(new Date().setHours(0, 0, 0, 0));
                  return (
                    <li key={p.id} className="todo-item">
                      <div className="todo-item__main">
                        <div className="todo-item__head">
                          <span className={`stage stage--${STAGE_TONE[p.stage]}`}>{STAGE_LABEL[p.stage]}</span>
                          <Link href={`/admin/crm/prospects/${p.id}`} className="todo-item__name">{label(p)}</Link>
                          <span className={`todo-item__meta${late ? " late" : ""}`}>
                            {p.next_action || "Relancer"} · {late ? `en retard (${formatDate(p.next_action_at)})` : formatDate(p.next_action_at, true)}
                            {p.score ? ` · score ${p.score}/10` : ""}
                            {owner(p.owner_id)}
                          </span>
                        </div>
                        {p.reason && <p className="todo-item__excerpt">{p.reason}</p>}
                        {p.call_script && (
                          <details className="todo-item__script">
                            <summary>Script d'appel</summary>
                            <p>{p.call_script}</p>
                          </details>
                        )}
                      </div>
                      <div className="todo-item__actions">
                        {p.phone && (
                          <>
                            <a className="btn btn--ghost btn--sm" href={`tel:${p.phone}`}><Icon name="Phone" /> {p.phone}</a>
                            <a className="btn btn--ghost btn--sm" href={waLink(p.phone)} target="_blank" rel="noopener noreferrer">
                              <Icon name="MessageCircle" /> WhatsApp
                            </a>
                          </>
                        )}
                        <button type="button" className="btn btn--ghost btn--sm" disabled={busy === p.id} onClick={() => postpone(p)}>
                          Demain
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={busy === p.id}
                          aria-expanded={outcomeFor === p.id}
                          onClick={() => {
                            setOutcomeFor(outcomeFor === p.id ? null : p.id);
                            setCallNote("");
                          }}
                        >
                          <Icon name="Check" /> Fait
                        </button>
                      </div>
                      {outcomeFor === p.id && (
                        <div className="todo-outcome">
                          <label htmlFor={`call-note-${p.id}`}>Ce qui s'est dit (facultatif)</label>
                          <input
                            id={`call-note-${p.id}`}
                            value={callNote}
                            onChange={(e) => setCallNote(e.target.value)}
                            placeholder="Ex. : rappeler le directeur jeudi, intéressé par la prise de rendez-vous"
                          />
                          <p className="todo-outcome__q">Résultat de l'appel :</p>
                          <div className="todo-outcome__choices">
                            {OUTCOMES.map((o) => (
                              <button
                                key={o.id}
                                type="button"
                                className="btn btn--ghost btn--sm"
                                data-outcome={o.id}
                                disabled={busy === p.id}
                                onClick={() => actionDone(p, o)}
                              >
                                {o.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* 3. Rendez-vous */}
          <section className="todo-section" aria-labelledby="todo-meetings">
            <h2 id="todo-meetings"><Icon name="Video" /> Rendez-vous sous 48 h <span>{meetings.length}</span></h2>
            {meetings.length === 0 ? (
              <p className="todo-empty">Aucun rendez-vous d'ici après-demain.</p>
            ) : (
              <ul className="todo-list">
                {meetings.map((m) => (
                  <li key={m.id} className="todo-item">
                    <div className="todo-item__main">
                      <div className="todo-item__head">
                        <Link href={`/admin/crm/prospects/${m.prospects?.id}`} className="todo-item__name">{m.prospects && label(m.prospects)}</Link>
                        <span className="todo-item__meta">
                          {formatDate(m.starts_at, true)} ({relative(m.starts_at)}) · {m.duration_min} min{owner(m.prospects?.owner_id)}
                        </span>
                      </div>
                      {m.agenda && <p className="todo-item__excerpt">{m.agenda}</p>}
                    </div>
                    <div className="todo-item__actions">
                      {m.location_url && (
                        <a className="btn btn--ghost btn--sm" href={m.location_url} target="_blank" rel="noopener noreferrer">
                          <Icon name="Video" /> Rejoindre
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4. Erreurs d'envoi (n'apparaît que s'il y en a) */}
          {errors.length > 0 && (
            <section className="todo-section" aria-labelledby="todo-errors">
              <h2 id="todo-errors"><Icon name="BellRing" /> Envois en erreur <span>{errors.length}</span></h2>
              <ul className="todo-list">
                {errors.map((e) => (
                  <li key={e.id} className="todo-item">
                    <div className="todo-item__main">
                      <div className="todo-item__head">
                        <Link href={`/admin/crm/prospects/${e.prospects?.id}`} className="todo-item__name">{e.prospects && label(e.prospects)}</Link>
                      </div>
                      <p className="todo-item__excerpt">{e.last_error || "Erreur inconnue"}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
