"use client";

// ------------------------------------------------------------------
// Fiche prospect : pourquoi lui, ce qu'on lui envoie (séquence d'e-mails
// ou message WhatsApp), le résultat, et l'historique.
// ------------------------------------------------------------------
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { ACTIVITY, CONSULTING_TAG, RESULTS, emailStatus, formatDate, phoneList, relative, waLink, whatsappStatus } from "@/lib/crm/constants";
import { memberName, useRealtime, useTeam } from "@/lib/crm/client";
import ProspectForm from "../../_components/ProspectForm";
import WhatsappActions from "../../_components/WhatsappActions";

export default function ProspectPage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = getSupabaseBrowser();
  const team = useTeam();

  const [p, setP] = useState(undefined);
  const [acts, setActs] = useState([]);
  const [enr, setEnr] = useState(null);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const [pr, ac, en] = await Promise.all([
      supabase.from("prospects").select("*").eq("id", id).maybeSingle(),
      supabase.from("activities").select("*").eq("prospect_id", id).order("occurred_at", { ascending: false }),
      supabase
        .from("enrollments")
        .select("*, sequences(name, sequence_steps(*)), enrollment_steps(*)")
        .eq("prospect_id", id)
        .order("created_at", { ascending: false })
        .limit(1),
    ]);
    setP(pr.data || null);
    setActs(ac.data || []);
    setEnr(en.data?.[0] || null);
  }, [supabase, id]);

  useEffect(() => {
    load();
  }, [load]);
  useRealtime(["prospects", "activities", "enrollments"], load, `prospect-${id}`);

  async function update(patch, activity) {
    const { error } = await supabase.from("prospects").update(patch).eq("id", id);
    if (error) return setMsg({ ok: false, text: error.message });
    if (activity) await supabase.from("activities").insert({ prospect_id: id, ...activity });
    load();
  }

  async function setResult(stage) {
    const label = RESULTS.find((r) => r.stage === stage)?.label;
    const back = p.channel === "email" ? (p.last_reply_at ? "en_discussion" : "contacte") : p.last_contacted_at ? "contacte" : "a_contacter";
    const next = p.stage === stage ? back : stage;
    await update({ stage: next }, { type: "statut", subject: next === stage ? `Résultat : ${label}` : "Résultat retiré", meta: { from: p.stage, to: next } });
    // Un résultat posé arrête les relances automatiques.
    if (next === stage && enr?.status === "active") {
      await supabase.from("enrollments").update({ status: "arretee", next_send_at: null }).eq("id", enr.id);
      load();
    }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!note.trim()) return;
    await supabase.from("activities").insert({ prospect_id: id, type: "note", body: note.trim() });
    setNote("");
    load();
  }

  async function remove() {
    if (!window.confirm(`Supprimer définitivement ${p.company || p.name} et tout son historique ? Cette action est irréversible.`)) return;
    await supabase.from("prospects").delete().eq("id", id);
    router.push(p.channel === "email" ? "/admin/crm" : "/admin/crm/whatsapp");
  }

  if (p === undefined) return <Icon name="Loader2" className="spin" width={24} height={24} />;
  if (p === null)
    return (
      <p className="muted">
        Prospect introuvable. <Link href="/admin/crm" style={{ textDecoration: "underline" }}>Retour à la liste</Link>
      </p>
    );

  const isEmail = p.channel === "email";
  const status = isEmail ? emailStatus(p, enr) : whatsappStatus(p);
  const phones = phoneList(p.phone);

  return (
    <div className="crm-wide" style={{ maxWidth: 1240 }}>
      <Link href={isEmail ? "/admin/crm" : "/admin/crm/whatsapp"} className="muted" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 14, minHeight: 32 }}>
        <Icon name="ArrowLeft" width={14} height={14} /> {isEmail ? "Prospects e-mail" : "WhatsApp / téléphone"}
      </Link>
      <div className="admin-topbar" style={{ alignItems: "flex-start" }}>
        <div>
          <h1 className="h3" style={{ fontSize: 22, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            {p.company || p.name} <span className={`stage stage--${status.tone}`}>{status.label}</span>
          </h1>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>
            {[p.sector, p.city, p.company && p.name !== p.company ? p.name : null].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="crm-toolbar">
          <button className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}>
            <Icon name="Pencil" /> Modifier
          </button>
        </div>
      </div>
      {msg && <p className={`crm-msg ${msg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status">{msg.text}</p>}

      <div className="crm-grid">
        <div>
          <section className="panel crm-card">
            <h2>Pourquoi lui {p.score != null && <span className="muted" style={{ fontWeight: 400 }}>· score {p.score} / 100</span>}</h2>
            <Block label="Faiblesse repérée" text={p.reason} />
            <Block label="Angle d'approche" text={p.angle} />
            <Block label="Justification du score" text={p.notes} />
            {!p.reason && !p.angle && !p.notes && <p className="muted" style={{ fontSize: 13.5 }}>Rien de renseigné. Cliquez « Modifier ».</p>}
          </section>

          {isEmail ? (
            <Sequence p={p} enr={enr} supabase={supabase} onSaved={load} />
          ) : (
            <MessageCard p={p} supabase={supabase} onSaved={load} />
          )}

          <section className="panel crm-card">
            <h2>Résultat</h2>
            <div className="crm-tabs" role="group" aria-label="Résultat" style={{ marginBottom: 0 }}>
              {RESULTS.map((r) => (
                <button key={r.stage} type="button" aria-pressed={p.stage === r.stage} onClick={() => setResult(r.stage)}>
                  {r.label}
                </button>
              ))}
            </div>
            <p className="crm-hint">
              {isEmail ? "Après une réponse : répondez depuis la boîte mail, puis notez le résultat ici." : "Notez le résultat une fois l'échange WhatsApp ou l'appel fait."}
            </p>
          </section>

          <section className="panel crm-card" aria-labelledby="hist">
            <h2 id="hist">Historique ({acts.length})</h2>
            <form onSubmit={addNote} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              <input
                aria-label="Ajouter une note"
                placeholder="Ajouter une note…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ flex: 1, minWidth: 0, height: 40, padding: "0 12px", border: "1px solid var(--line-2)", borderRadius: 8, background: "var(--bg)", color: "var(--text)", fontSize: 13.5 }}
              />
              <button className="btn btn--ghost btn--sm" disabled={!note.trim()}><Icon name="Plus" /> Note</button>
            </form>
            {acts.length === 0 ? (
              <p className="muted" style={{ fontSize: 13.5 }}>Aucun échange pour l'instant.</p>
            ) : (
              <ol className="timeline">
                {acts.map((a) => {
                  const def = ACTIVITY[a.type] || { label: a.type, icon: "FileText" };
                  const tone = a.type === "email_in" || a.type === "formulaire" ? " timeline__icon--in" : "";
                  return (
                    <li key={a.id}>
                      <span className={`timeline__icon${tone}`}><Icon name={def.icon} /></span>
                      <div>
                        <div className="timeline__head">
                          <strong>{def.label}</strong>
                          <span>{formatDate(a.occurred_at, true)}</span>
                          <span>{a.author_id ? memberName(team, a.author_id) : a.meta?.auto ? `E-mail ${a.meta.step} de la séquence` : "Automatique"}</span>
                          {a.meta?.sender && <span>Signé {a.meta.sender}</span>}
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
              <dd>
                {phones.length
                  ? phones.map((n) => (
                      <div key={n.intl}>
                        <a href={`tel:+${n.intl}`}>{n.display}</a>{" "}
                        {!p.tags?.includes("pas_whatsapp") && (
                          <a href={waLink(n.intl)} target="_blank" rel="noopener noreferrer" className="muted">WhatsApp</a>
                        )}
                      </div>
                    ))
                  : p.phone || "—"}
              </dd>
              <dt>Site</dt>
              <dd>{p.website ? <a href={p.website.startsWith("http") ? p.website : `https://${p.website}`} target="_blank" rel="noopener noreferrer">{p.website.replace(/^https?:\/\/(www\.)?/, "")}</a> : "—"}</dd>
              {Object.entries(p.links || {}).map(([k, v]) => (
                <LinkRow key={k} label={k} text={v} />
              ))}
              {p.media && (
                <>
                  <dt>Présence en ligne</dt>
                  <dd>{p.media}</dd>
                </>
              )}
              <dt>Responsable</dt>
              <dd>
                <select
                  aria-label="Responsable"
                  value={p.owner_id || ""}
                  onChange={(e) => update({ owner_id: e.target.value || null })}
                  style={{ height: 32, padding: "0 8px", borderRadius: 6, border: "1px solid var(--line-2)", background: "var(--bg)", color: "var(--text)" }}
                >
                  <option value="">Non attribué</option>
                  {team.map((m) => (
                    <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || "Associé"}</option>
                  ))}
                </select>
              </dd>
              {isEmail && (
                <>
                  <dt>Signature</dt>
                  <dd>
                    <select
                      aria-label="Signature"
                      value={p.tags?.includes(CONSULTING_TAG) ? "cofondateur" : "dev"}
                      onChange={(e) => {
                        const others = (p.tags || []).filter((t) => t !== CONSULTING_TAG);
                        update({ tags: e.target.value === "cofondateur" ? [...others, CONSULTING_TAG] : others });
                      }}
                      style={{ height: 32, padding: "0 8px", borderRadius: 6, border: "1px solid var(--line-2)", background: "var(--bg)", color: "var(--text)" }}
                    >
                      <option value="dev">Développeur (projet de dev)</option>
                      <option value="cofondateur">Cofondateur (conseil)</option>
                    </select>
                    <p className="crm-hint">Le responsable signe. Une fois le premier e-mail parti, le nom ne change plus.</p>
                  </dd>
                </>
              )}
              <dt>Ajouté</dt>
              <dd>{formatDate(p.created_at)}</dd>
            </dl>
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

function Block({ label, text }) {
  if (!text) return null;
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="muted" style={{ fontSize: 12.5 }}>{label}</div>
      <p className="timeline__body" style={{ marginTop: 2 }}>{text}</p>
    </div>
  );
}

/** Texte dont les adresses web deviennent des liens. */
function Linkified({ text }) {
  const parts = String(text).split(/(https?:\/\/[^\s;,]+)/g);
  return parts.map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part.replace(/^https?:\/\/(www\.)?/, "").slice(0, 48)}</a>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function LinkRow({ label, text }) {
  const names = { reseaux: "Réseaux", sources: "Sources", linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", autres: "Autres liens" };
  return (
    <>
      <dt>{names[label] || label}</dt>
      <dd><Linkified text={text} /></dd>
    </>
  );
}

/** Message WhatsApp / appel : modifiable, puis les boutons d'envoi. */
function MessageCard({ p, supabase, onSaved }) {
  const initial = p.message ?? p.call_script ?? "";
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(false);
  useEffect(() => setText(p.message ?? p.call_script ?? ""), [p.message, p.call_script]);

  async function save() {
    await supabase.from("prospects").update({ message: text.trim() || null }).eq("id", p.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
    onSaved();
  }

  return (
    <section className="panel crm-card">
      <h2>Message WhatsApp / appel</h2>
      <textarea
        aria-label="Message à envoyer"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Le message à envoyer à ce prospect…"
        style={{ width: "100%", minHeight: 170, padding: 12, border: "1px solid var(--line-2)", borderRadius: 8, background: "var(--bg)", color: "var(--text)", fontSize: 13.5, lineHeight: 1.55 }}
      />
      {text !== initial && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={save} style={{ marginTop: 6 }}>
          <Icon name="Check" /> Enregistrer le message
        </button>
      )}
      {saved && <span className="crm-msg crm-msg--ok" style={{ marginLeft: 10 }}>Enregistré.</span>}
      <WhatsappActions prospect={p} message={text} onChanged={onSaved} />
    </section>
  );
}

/**
 * Séquence d'e-mails du prospect. Les e-mails déjà partis sont en lecture
 * seule ; les suivants restent modifiables jusqu'à leur envoi.
 */
function Sequence({ p, enr, supabase, onSaved }) {
  const own = !enr?.sequence_id;
  const steps = [...((own ? enr?.enrollment_steps : enr?.sequences?.sequence_steps) || [])].sort((a, b) => a.position - b.position);
  const [open, setOpen] = useState(null);
  const [draft, setDraft] = useState({ subject: "", body: "" });
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    const { data } = await supabase
      .from("enrollments")
      .insert({ prospect_id: p.id, sequence_id: null, status: "arretee", next_send_at: null })
      .select("id")
      .single();
    if (data) await supabase.from("enrollment_steps").insert({ enrollment_id: data.id, position: 1, delay_days: 0, subject: "", body: "" });
    setBusy(false);
    onSaved();
  }

  async function addStep() {
    const last = steps[steps.length - 1];
    await supabase.from("enrollment_steps").insert({
      enrollment_id: enr.id,
      position: (last?.position || 0) + 1,
      delay_days: steps.length ? 4 : 0,
      subject: last?.subject ? `Re: ${last.subject.replace(/^Re:\s*/i, "")}` : "",
      body: "",
    });
    onSaved();
  }

  async function saveStep(st) {
    setBusy(true);
    await supabase.from("enrollment_steps").update({ subject: draft.subject, body: draft.body, delay_days: Number(draft.delay_days) || 0 }).eq("id", st.id);
    setBusy(false);
    setOpen(null);
    onSaved();
  }

  async function removeStep(st) {
    await supabase.from("enrollment_steps").delete().eq("id", st.id);
    setOpen(null);
    onSaved();
  }

  async function setStatus(status) {
    const patch = status === "active" ? { status, next_send_at: new Date().toISOString(), last_error: null } : { status, next_send_at: null };
    await supabase.from("enrollments").update(patch).eq("id", enr.id);
    onSaved();
  }

  if (!enr)
    return (
      <section className="panel crm-card">
        <h2>Séquence d'e-mails</h2>
        <p className="muted" style={{ fontSize: 13.5, marginBottom: 12 }}>Aucune séquence pour ce prospect.</p>
        <button className="btn btn--ghost btn--sm" onClick={create} disabled={busy || !!p.unsubscribed_at}>
          <Icon name="Plus" /> Écrire une séquence
        </button>
      </section>
    );

  const incomplete = steps.some((s) => !s.subject.trim() || !s.body.trim());
  let day = 0;

  return (
    <section className="panel crm-card">
      <h2>
        Séquence d'e-mails{" "}
        <span className="muted" style={{ fontWeight: 400 }}>
          · {Math.min(enr.steps_sent, steps.length)} / {steps.length} envoyé(s)
          {enr.status === "active" && enr.next_send_at && enr.steps_sent < steps.length ? ` · prochain ${relative(enr.next_send_at)}` : ""}
        </span>
      </h2>
      <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {steps.map((st, i) => {
          day += st.delay_days;
          const sent = i < enr.steps_sent;
          const editing = open === st.id;
          return (
            <li key={st.id} style={{ padding: "4px 0", borderTop: "1px solid var(--line)" }}>
              <button
                type="button"
                onClick={() => {
                  setOpen(editing ? null : st.id);
                  setDraft({ subject: st.subject, body: st.body, delay_days: st.delay_days });
                }}
                aria-expanded={editing}
                style={{ display: "flex", gap: 10, width: "100%", minHeight: 44, alignItems: "center", background: "none", border: 0, padding: 0, cursor: "pointer", color: "var(--text-2)", textAlign: "left", fontSize: 13.5 }}
              >
                <Icon name={sent ? "CheckCircle2" : "Clock"} width={16} height={16} style={{ flexShrink: 0, color: sent ? "var(--green)" : "var(--text-4)" }} />
                <span style={{ flexShrink: 0, width: 44, color: "var(--text-4)" }}>J+{day}</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{st.subject || <em className="muted">(objet vide)</em>}</span>
              </button>
              {editing &&
                (sent || !own ? (
                  <div className="crm-preview" style={{ margin: "4px 0 10px" }}>{st.body}</div>
                ) : (
                  <div style={{ margin: "4px 0 12px" }}>
                    <input
                      aria-label="Objet"
                      placeholder="Objet"
                      value={draft.subject}
                      onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                      style={{ width: "100%", height: 40, padding: "0 12px", border: "1px solid var(--line-2)", borderRadius: 8, background: "var(--bg)", color: "var(--text)", fontSize: 13.5 }}
                    />
                    <textarea
                      aria-label="Message"
                      placeholder="Message"
                      value={draft.body}
                      onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                      style={{ width: "100%", minHeight: 200, marginTop: 6, padding: 12, border: "1px solid var(--line-2)", borderRadius: 8, background: "var(--bg)", color: "var(--text)", fontSize: 13.5, lineHeight: 1.55 }}
                    />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 6 }}>
                      {i > 0 && (
                        <label style={{ fontSize: 13, color: "var(--text-3)" }}>
                          Jours après le précédent{" "}
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={draft.delay_days}
                            onChange={(e) => setDraft({ ...draft, delay_days: e.target.value })}
                            style={{ width: 64, height: 36, padding: "0 8px", border: "1px solid var(--line-2)", borderRadius: 8, background: "var(--bg)", color: "var(--text)" }}
                          />
                        </label>
                      )}
                      <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => saveStep(st)}>
                        <Icon name="Check" /> Enregistrer
                      </button>
                      <button type="button" className="btn btn--ghost btn--sm" style={{ color: "var(--red)" }} onClick={() => removeStep(st)}>
                        <Icon name="Trash2" /> Retirer
                      </button>
                    </div>
                  </div>
                ))}
            </li>
          );
        })}
      </ol>
      {enr.last_error && <p className="crm-msg crm-msg--err">{enr.last_error}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {own && steps.length < 10 && (
          <button className="btn btn--ghost btn--sm" onClick={addStep}>
            <Icon name="Plus" /> Ajouter un e-mail
          </button>
        )}
        {enr.status === "active" ? (
          <button className="btn btn--ghost btn--sm" onClick={() => setStatus("arretee")}>Mettre en pause</button>
        ) : ["arretee", "erreur"].includes(enr.status) && !p.unsubscribed_at && enr.steps_sent < steps.length ? (
          <button className="btn btn--primary btn--sm" onClick={() => setStatus("active")} disabled={incomplete} title={incomplete ? "Complétez l'objet et le message de chaque e-mail" : undefined}>
            <Icon name="Send" /> {enr.steps_sent ? "Reprendre l'envoi" : "Démarrer l'envoi"}
          </button>
        ) : null}
      </div>
      {incomplete && enr.status !== "active" && <p className="crm-hint">Complétez l'objet et le message de chaque e-mail avant de démarrer.</p>}
    </section>
  );
}
