"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import {
  ACTIVITY,
  ENROLLMENT_LABEL,
  MEETING_STATUS,
  OBJECTIONS,
  OBJECTION_LABEL,
  SOURCE_LABEL,
  CHANNEL_LABEL,
  STAGES,
  STAGE_LABEL,
  formatDate,
  relative,
} from "@/lib/crm/constants";
import { TEMPLATE_VARS, renderTemplate, templateVars } from "@/lib/crm/template";
import { crmApi, memberName, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "../../_components/ProspectForm";

const TABS = [
  ["note", "Note"],
  ["email", "E-mail"],
  ["appel", "Appel"],
  ["objection", "Objection"],
  ["relance", "Relance"],
];

/** Valeur d'un <input type="datetime-local"> pour une date donnée. */
function localInput(d) {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
}

export default function ProspectPage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = getSupabaseBrowser();
  const team = useTeam();

  const [p, setP] = useState(undefined);
  const [acts, setActs] = useState([]);
  const [enrs, setEnrs] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [sequences, setSequences] = useState([]);
  const [mail, setMail] = useState(null);
  const [editing, setEditing] = useState(false);

  const [tab, setTab] = useState("note");
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("prix");
  const [when, setWhen] = useState(() => localInput(Date.now() + 3 * 86400000));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const [mtg, setMtg] = useState({ at: localInput(Date.now() + 86400000), duration: 30, url: "", agenda: "" });
  const [seqId, setSeqId] = useState("");

  const load = useCallback(async () => {
    const [pr, ac, en, me] = await Promise.all([
      supabase.from("prospects").select("*").eq("id", id).maybeSingle(),
      supabase.from("activities").select("*").eq("prospect_id", id).order("occurred_at", { ascending: false }),
      supabase.from("enrollments").select("*, sequences(name), enrollment_steps(*)").eq("prospect_id", id).order("created_at"),
      supabase.from("meetings").select("*").eq("prospect_id", id).order("starts_at", { ascending: false }),
    ]);
    setP(pr.data || null);
    setActs(ac.data || []);
    setEnrs(en.data || []);
    setMeetings(me.data || []);
  }, [supabase, id]);

  useEffect(() => {
    load();
    supabase.from("sequences").select("id, name").order("created_at").then(({ data }) => {
      setSequences(data || []);
      if (data?.[0]) setSeqId(data[0].id);
    });
    crmApi("/api/crm/email").then(setMail).catch(() => {});
  }, [load, supabase]);
  useRealtime(["prospects", "activities", "enrollments", "meetings"], load, `prospect-${id}`);

  async function addActivity(row) {
    const { error } = await supabase.from("activities").insert({ prospect_id: id, ...row });
    if (error) throw error;
  }

  async function updateProspect(patch, activity) {
    const { error } = await supabase.from("prospects").update(patch).eq("id", id);
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    if (activity) await addActivity(activity);
    load();
  }

  async function changeStage(stage) {
    if (stage === p.stage) return;
    await updateProspect(
      { stage, ...(stage === "perdu" ? {} : { lost_reason: null }) },
      { type: "statut", subject: `${STAGE_LABEL[p.stage]} → ${STAGE_LABEL[stage]}`, meta: { from: p.stage, to: stage } }
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (tab === "email") {
        await crmApi("/api/crm/email", { method: "POST", body: { prospect_id: id, subject, body: text } });
        setSubject("");
        setMsg({ ok: true, text: "E-mail envoyé et ajouté à l'historique." });
      } else if (tab === "relance") {
        const at = new Date(when).toISOString();
        await updateProspect(
          { next_action: text.trim() || "Relancer", next_action_at: at },
          { type: "relance", subject: text.trim() || "Relancer", meta: { due_at: at } }
        );
        setMsg({ ok: true, text: "Relance planifiée." });
      } else if (tab === "objection") {
        await addActivity({ type: "objection", category, subject: OBJECTION_LABEL[category], body: text.trim() || null });
      } else {
        if (!text.trim()) throw new Error("Le texte est vide.");
        await addActivity({ type: tab, body: text.trim() });
        if (tab === "appel") await supabase.from("prospects").update({ last_contacted_at: new Date().toISOString() }).eq("id", id);
      }
      setText("");
      load();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
    setBusy(false);
  }

  async function clearNextAction() {
    await updateProspect({ next_action: null, next_action_at: null });
  }

  async function addMeeting(e) {
    e.preventDefault();
    const starts_at = new Date(mtg.at).toISOString();
    const { error } = await supabase.from("meetings").insert({
      prospect_id: id,
      starts_at,
      duration_min: Number(mtg.duration) || 30,
      location_url: mtg.url.trim() || null,
      agenda: mtg.agenda.trim() || null,
    });
    if (error) {
      setMsg({ ok: false, text: error.message });
      return;
    }
    await addActivity({
      type: "rdv",
      subject: `Visio prévue le ${formatDate(starts_at, true)}`,
      body: mtg.agenda.trim() || null,
      meta: { starts_at, url: mtg.url.trim() || null },
    });
    if (["a_contacter", "contacte", "en_discussion"].includes(p.stage)) {
      await supabase.from("prospects").update({ stage: "rdv" }).eq("id", id);
    }
    setMtg((m) => ({ ...m, url: "", agenda: "" }));
    load();
  }

  async function setMeeting(mid, patch) {
    await supabase.from("meetings").update(patch).eq("id", mid);
    load();
  }

  async function enroll() {
    const { data: first } = await supabase.from("sequence_steps").select("delay_days").eq("sequence_id", seqId).order("position").limit(1).maybeSingle();
    if (!first) {
      setMsg({ ok: false, text: "Cette séquence n'a aucune étape." });
      return;
    }
    const { error } = await supabase.from("enrollments").upsert(
      {
        sequence_id: seqId,
        prospect_id: id,
        status: "active",
        steps_sent: 0,
        last_error: null,
        next_send_at: new Date(Date.now() + first.delay_days * 86400000).toISOString(),
      },
      { onConflict: "sequence_id,prospect_id" }
    );
    if (error) setMsg({ ok: false, text: error.message });
    load();
  }

  async function setEnrollment(eid, status) {
    const patch = status === "active" ? { status, next_send_at: new Date().toISOString(), last_error: null } : { status, next_send_at: null };
    await supabase.from("enrollments").update(patch).eq("id", eid);
    load();
  }

  async function remove() {
    if (!window.confirm(`Supprimer définitivement ${p.name} et tout son historique ? Cette action est irréversible.`)) return;
    await supabase.from("prospects").delete().eq("id", id);
    router.push("/admin/crm/prospects");
  }

  if (p === undefined) return <Icon name="Loader2" className="spin" width={24} height={24} />;
  if (p === null)
    return (
      <p className="muted">
        Prospect introuvable. <Link href="/admin/crm/prospects" style={{ textDecoration: "underline" }}>Retour à la liste</Link>
      </p>
    );

  const vars = templateVars(p, { senderName: mail?.senderName, bookingUrl: mail?.bookingUrl });
  const late = p.next_action_at && new Date(p.next_action_at) < new Date();

  return (
    <div className="crm-wide" style={{ maxWidth: 1240 }}>
      <Link href="/admin/crm" className="muted" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 14 }}>
        <Icon name="ArrowLeft" width={14} height={14} /> Pipeline
      </Link>
      <div className="admin-topbar" style={{ alignItems: "flex-start" }}>
        <div>
          <h1 className="h3" style={{ fontSize: 22 }}>{p.company || p.name}</h1>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>
            {[p.company ? p.name : null, p.job_title, p.city].filter(Boolean).join(" · ")}
            {p.unsubscribed_at && <span style={{ color: "var(--red)" }}> · désinscrit le {formatDate(p.unsubscribed_at)}</span>}
          </p>
        </div>
        <div className="crm-toolbar">
          <select aria-label="Étape" value={p.stage} onChange={(e) => changeStage(e.target.value)}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
          <select aria-label="Responsable" value={p.owner_id || ""} onChange={(e) => updateProspect({ owner_id: e.target.value || null })}>
            <option value="">Non attribué</option>
            {team.map((m) => (
              <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || "Associé"}</option>
            ))}
          </select>
          <button className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}>
            <Icon name="Pencil" /> Modifier
          </button>
        </div>
      </div>

      {p.stage === "perdu" && (
        <div className="field" style={{ maxWidth: 520 }}>
          <label htmlFor="lost">Raison de la perte</label>
          <input id="lost" defaultValue={p.lost_reason || ""} onBlur={(e) => e.target.value !== (p.lost_reason || "") && updateProspect({ lost_reason: e.target.value || null })} />
        </div>
      )}

      <div className="crm-grid">
        <div>
          <form className="panel crm-card" onSubmit={submit}>
            <div className="crm-tabs" role="group" aria-label="Type d'action">
              {TABS.map(([k, l]) => (
                <button key={k} type="button" aria-pressed={tab === k} onClick={() => { setTab(k); setMsg(null); }}>
                  {l}
                </button>
              ))}
            </div>

            {tab === "email" && (
              <>
                {!p.email && <p className="crm-msg crm-msg--err">Ce prospect n'a pas d'adresse e-mail.</p>}
                {mail && !mail.smtp && <p className="crm-msg crm-msg--err">Envoi non configuré (variables SMTP_* et MAIL_FROM).</p>}
                <div className="field">
                  <label htmlFor="em-subject">Objet</label>
                  <input id="em-subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                </div>
              </>
            )}
            {tab === "objection" && (
              <div className="field">
                <label htmlFor="obj-cat">Objection</label>
                <select id="obj-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {OBJECTIONS.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
            )}
            {tab === "relance" && (
              <div className="field">
                <label htmlFor="rel-when">Date de relance</label>
                <input id="rel-when" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} required />
              </div>
            )}
            <div className="field">
              <label htmlFor="act-text">
                {tab === "email" ? "Message" : tab === "relance" ? "Action à faire" : tab === "objection" ? "Ce qu'a dit le prospect, et votre réponse" : tab === "appel" ? "Compte rendu de l'appel" : "Note"}
              </label>
              <textarea id="act-text" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: tab === "email" ? 200 : 100 }} required={tab === "email" || tab === "note" || tab === "appel"} />
            </div>
            {tab === "email" && (
              <>
                <div className="crm-vars" aria-label="Variables">
                  {TEMPLATE_VARS.map(([k, l]) => (
                    <button key={k} type="button" title={l} onClick={() => setText((t) => `${t}{{${k}}}`)}>{`{{${k}}}`}</button>
                  ))}
                </div>
                {(text || subject) && (
                  <details style={{ marginBottom: 14 }}>
                    <summary className="muted" style={{ cursor: "pointer", fontSize: 13 }}>Aperçu</summary>
                    <div className="crm-preview" style={{ marginTop: 8 }}>
                      <strong>{renderTemplate(subject, vars)}</strong>
                      {"\n\n"}
                      {renderTemplate(text, vars)}
                    </div>
                  </details>
                )}
              </>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn--primary btn--sm" disabled={busy || (tab === "email" && (!p.email || !!p.unsubscribed_at))}>
                {busy ? <Icon name="Loader2" className="spin" /> : <Icon name={tab === "email" ? "Send" : "Plus"} />}
                {tab === "email" ? "Envoyer" : "Ajouter"}
              </button>
            </div>
            {msg && <p className={`crm-msg ${msg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status">{msg.text}</p>}
          </form>

          <section className="panel crm-card" aria-labelledby="hist">
            <h2 id="hist">Historique ({acts.length})</h2>
            {acts.length === 0 ? (
              <p className="muted" style={{ fontSize: 13.5 }}>Aucun échange pour l'instant.</p>
            ) : (
              <ol className="timeline">
                {acts.map((a) => {
                  const def = ACTIVITY[a.type] || { label: a.type, icon: "FileText" };
                  const tone = a.type === "email_in" || a.type === "formulaire" ? " timeline__icon--in" : a.type === "objection" ? " timeline__icon--obj" : "";
                  return (
                    <li key={a.id}>
                      <span className={`timeline__icon${tone}`}><Icon name={def.icon} /></span>
                      <div>
                        <div className="timeline__head">
                          <strong>{def.label}</strong>
                          <span>{formatDate(a.occurred_at, true)}</span>
                          <span>
                            {a.author_id ? memberName(team, a.author_id) : a.meta?.auto ? `Séquence « ${a.meta.sequence || ""} », étape ${a.meta.step}` : "Automatique"}
                          </span>
                          {a.meta?.auto_reply && <span>Réponse automatique</span>}
                        </div>
                        {a.subject && <div style={{ marginTop: 4, fontSize: 13.5, color: "var(--text)" }}>{a.subject}</div>}
                        {a.body && <div className="timeline__body">{a.body}</div>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        <aside>
          <section className="panel crm-card">
            <h2>Coordonnées</h2>
            <dl className="crm-kv">
              <dt>E-mail</dt>
              <dd>{p.email ? <a href={`mailto:${p.email}`}>{p.email}</a> : "—"}</dd>
              <dt>Téléphone</dt>
              <dd>{p.phone ? <a href={`tel:${p.phone}`}>{p.phone}</a> : "—"}</dd>
              <dt>Site</dt>
              <dd>{p.website ? <a href={p.website.startsWith("http") ? p.website : `https://${p.website}`} target="_blank" rel="noopener noreferrer">{p.website}</a> : "—"}</dd>
              <dt>Secteur</dt>
              <dd>{p.sector || "—"}</dd>
              <dt>Canal</dt>
              <dd>{CHANNEL_LABEL[p.channel] || "—"}</dd>
              <dt>Score</dt>
              <dd>{p.score ? `${p.score} / 10` : "—"}</dd>
              {Object.entries(p.links || {}).map(([k, v]) => (
                <LinkRow key={k} label={k} url={v} />
              ))}
              {p.media && (
                <>
                  <dt>Médias</dt>
                  <dd>{p.media}</dd>
                </>
              )}
              <dt>Source</dt>
              <dd>{SOURCE_LABEL[p.source] || p.source}</dd>
              <dt>Valeur</dt>
              <dd>{p.estimated_value ? `${Number(p.estimated_value).toLocaleString("fr-FR")} FCFA` : "—"}</dd>
              <dt>Étiquettes</dt>
              <dd>{p.tags?.length ? p.tags.join(", ") : "—"}</dd>
              <dt>Créé</dt>
              <dd>{formatDate(p.created_at)}</dd>
            </dl>
            {p.reason && (
              <div style={{ marginTop: 14 }}>
                <div className="muted" style={{ fontSize: 12.5 }}>Pourquoi ce prospect</div>
                <p className="timeline__body" style={{ marginTop: 4 }}>{p.reason}</p>
              </div>
            )}
            {p.notes && <p className="timeline__body" style={{ marginTop: 14 }}>{p.notes}</p>}
          </section>

          {p.call_script && (
            <section className="panel crm-card">
              <h2>Script d'appel</h2>
              <p className="timeline__body" style={{ marginTop: 0 }}>{p.call_script}</p>
            </section>
          )}

          <section className="panel crm-card">
            <h2>Prochaine action</h2>
            {p.next_action_at ? (
              <>
                <p style={{ fontSize: 13.5, color: late ? "var(--red)" : "var(--text-2)" }}>
                  {p.next_action || "Relancer"} — {formatDate(p.next_action_at, true)} ({relative(p.next_action_at)})
                </p>
                <button className="btn btn--ghost btn--sm" style={{ marginTop: 10 }} onClick={clearNextAction}>
                  <Icon name="Check" /> Fait
                </button>
              </>
            ) : (
              <p className="muted" style={{ fontSize: 13.5 }}>Aucune. Planifiez-en une avec l'onglet « Relance ».</p>
            )}
          </section>

          <section className="panel crm-card">
            <h2>Séquences</h2>
            {enrs.length === 0 && <p className="muted" style={{ fontSize: 13.5, marginBottom: 12 }}>Ce prospect n'est dans aucune séquence.</p>}
            {enrs.map((e) => (
              <div key={e.id} style={{ fontSize: 13.5, paddingBottom: 10, marginBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <div style={{ color: "var(--text)" }}>{e.sequences?.name || "Séquence personnalisée"}</div>
                <div className="muted" style={{ fontSize: 12.5 }}>
                  {ENROLLMENT_LABEL[e.status]} · {e.steps_sent}
                  {e.enrollment_steps?.length ? ` / ${e.enrollment_steps.length}` : ""} e-mail(s) envoyé(s)
                  {e.status === "active" && e.next_send_at
                    ? e.enrollment_steps?.length && e.steps_sent >= e.enrollment_steps.length
                      ? ` · classé « Sans réponse » ${relative(e.next_send_at)} sans réponse`
                      : ` · prochain ${relative(e.next_send_at)}`
                    : ""}
                </div>
                {e.enrollment_steps?.length > 0 && (
                  <StepsEditor enrollment={e} supabase={supabase} onSaved={load} />
                )}
                {e.last_error && <div className="crm-msg crm-msg--err" style={{ marginTop: 4 }}>{e.last_error}</div>}
                <div style={{ marginTop: 6 }}>
                  {e.status === "active" ? (
                    <button className="btn btn--ghost btn--sm" onClick={() => setEnrollment(e.id, "arretee")}>Arrêter</button>
                  ) : e.status !== "terminee" && !p.unsubscribed_at ? (
                    <button className="btn btn--ghost btn--sm" onClick={() => setEnrollment(e.id, "active")}>Reprendre</button>
                  ) : null}
                </div>
              </div>
            ))}
            {p.email && !p.unsubscribed_at && sequences.length > 0 && (
              <div className="crm-toolbar">
                <select aria-label="Séquence" value={seqId} onChange={(e) => setSeqId(e.target.value)} style={{ flex: 1, minWidth: 0 }}>
                  {sequences.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <button className="btn btn--ghost btn--sm" onClick={enroll}>Inscrire</button>
              </div>
            )}
          </section>

          <section className="panel crm-card">
            <h2>Rendez-vous</h2>
            {meetings.map((m) => (
              <div key={m.id} style={{ fontSize: 13.5, paddingBottom: 10, marginBottom: 10, borderBottom: "1px solid var(--line)" }}>
                <div style={{ color: "var(--text)" }}>{formatDate(m.starts_at, true)} · {m.duration_min} min</div>
                {m.location_url && (
                  <a href={m.location_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12.5, textDecoration: "underline" }}>
                    Rejoindre la visio
                  </a>
                )}
                {m.agenda && <div className="muted" style={{ fontSize: 12.5, whiteSpace: "pre-wrap" }}>{m.agenda}</div>}
                <select aria-label="Statut du rendez-vous" value={m.status} onChange={(e) => setMeeting(m.id, { status: e.target.value })} style={{ marginTop: 6, height: 32, padding: "0 8px", borderRadius: 6, border: "1px solid var(--line-2)", background: "var(--bg)", color: "var(--text)" }}>
                  {MEETING_STATUS.map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
            ))}
            <form onSubmit={addMeeting}>
              <div className="field">
                <label htmlFor="m-at">Date et heure</label>
                <input id="m-at" type="datetime-local" value={mtg.at} onChange={(e) => setMtg({ ...mtg, at: e.target.value })} required />
              </div>
              <div className="field">
                <label htmlFor="m-url">Lien visio (Meet, Cal.com…)</label>
                <input id="m-url" type="url" placeholder="https://meet.google.com/…" value={mtg.url} onChange={(e) => setMtg({ ...mtg, url: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="m-agenda">Ordre du jour</label>
                <textarea id="m-agenda" value={mtg.agenda} onChange={(e) => setMtg({ ...mtg, agenda: e.target.value })} style={{ minHeight: 70 }} />
              </div>
              <button className="btn btn--ghost btn--sm"><Icon name="Video" /> Planifier</button>
            </form>
          </section>

          <button className="btn btn--ghost btn--sm" style={{ marginTop: 16, color: "var(--red)" }} onClick={remove}>
            <Icon name="Trash2" /> Supprimer le prospect
          </button>
        </aside>
      </div>

      {editing && (
        <ProspectForm
          initial={p}
          team={team}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            load();
          }}
        />
      )}
    </div>
  );
}

/** Ligne « réseau » de la fiche : libellé lisible + lien cliquable. */
function LinkRow({ label, url }) {
  const names = { linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", autres: "Autres liens" };
  const href = /^https?:\/\//.test(url) ? url : `https://${url}`;
  return (
    <>
      <dt>{names[label] || label}</dt>
      <dd>
        {/^\S+$/.test(url) ? (
          <a href={href} target="_blank" rel="noopener noreferrer">{url.replace(/^https?:\/\/(www\.)?/, "")}</a>
        ) : (
          url
        )}
      </dd>
    </>
  );
}

/**
 * Messages d'une séquence personnalisée : ceux déjà partis sont en lecture
 * seule, les suivants restent modifiables jusqu'à leur envoi.
 */
function StepsEditor({ enrollment, supabase, onSaved }) {
  const steps = [...enrollment.enrollment_steps].sort((a, b) => a.position - b.position);
  const [open, setOpen] = useState(null);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [saving, setSaving] = useState(false);
  let day = 0;

  async function save(step) {
    setSaving(true);
    await supabase.from("enrollment_steps").update({ subject: draft.subject, body: draft.body }).eq("id", step.id);
    setSaving(false);
    setOpen(null);
    onSaved();
  }

  return (
    <ol style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
      {steps.map((st, i) => {
        day += st.delay_days;
        const sent = i < enrollment.steps_sent;
        const editing = open === st.id;
        return (
          <li key={st.id} style={{ padding: "6px 0", borderTop: "1px dashed var(--line)" }}>
            <button
              type="button"
              onClick={() => {
                setOpen(editing ? null : st.id);
                setDraft({ subject: st.subject, body: st.body });
              }}
              aria-expanded={editing}
              style={{ display: "flex", gap: 8, width: "100%", minHeight: 32, alignItems: "center", background: "none", border: 0, padding: 0, cursor: "pointer", color: "var(--text-2)", textAlign: "left", fontSize: 12.5 }}
            >
              <Icon name={sent ? "CheckCircle2" : "Clock"} width={14} height={14} style={{ flexShrink: 0, color: sent ? "var(--green)" : "var(--text-4)" }} />
              <span style={{ flexShrink: 0, color: "var(--text-4)" }}>J+{day}</span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{st.subject}</span>
            </button>
            {editing &&
              (sent ? (
                <div className="crm-preview" style={{ marginTop: 6, fontSize: 12.5 }}>{st.body}</div>
              ) : (
                <div style={{ marginTop: 6 }}>
                  <input
                    aria-label="Objet"
                    value={draft.subject}
                    onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                    style={{ width: "100%", height: 34, padding: "0 10px", border: "1px solid var(--line-2)", borderRadius: 6, background: "var(--bg)", color: "var(--text)", fontSize: 13 }}
                  />
                  <textarea
                    aria-label="Message"
                    value={draft.body}
                    onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                    style={{ width: "100%", minHeight: 160, marginTop: 6, padding: 10, border: "1px solid var(--line-2)", borderRadius: 6, background: "var(--bg)", color: "var(--text)", fontSize: 13, lineHeight: 1.5 }}
                  />
                  <button type="button" className="btn btn--ghost btn--sm" disabled={saving} onClick={() => save(st)} style={{ marginTop: 6 }}>
                    <Icon name="Check" /> Enregistrer ce message
                  </button>
                </div>
              ))}
          </li>
        );
      })}
    </ol>
  );
}
