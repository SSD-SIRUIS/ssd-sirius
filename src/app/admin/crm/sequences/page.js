"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { TEMPLATE_VARS, renderTemplate, templateVars } from "@/lib/crm/template";
import { crmApi } from "@/lib/crm/client";

const SAMPLE = { name: "Aminata Traoré", company: "Boutique Exemple", job_title: "Gérante", city: "Bamako" };

export default function SequencesPage() {
  const supabase = getSupabaseBrowser();
  const [list, setList] = useState(null);
  const [current, setCurrent] = useState(null);
  const [steps, setSteps] = useState([]);
  const [stats, setStats] = useState({});
  const [mail, setMail] = useState(null);
  const [msg, setMsg] = useState(null);
  const [preview, setPreview] = useState(null);

  const loadList = useCallback(async () => {
    const [{ data: seqs }, { data: enrs }] = await Promise.all([
      supabase.from("sequences").select("*").order("created_at"),
      supabase.from("enrollments").select("sequence_id, status"),
    ]);
    const s = {};
    for (const e of enrs || []) {
      s[e.sequence_id] ??= { active: 0, repondu: 0, total: 0 };
      s[e.sequence_id].total++;
      if (e.status === "active") s[e.sequence_id].active++;
      if (e.status === "repondu") s[e.sequence_id].repondu++;
    }
    setStats(s);
    setList(seqs || []);
    return seqs || [];
  }, [supabase]);

  const open = useCallback(
    async (seq) => {
      setCurrent(seq);
      setMsg(null);
      setPreview(null);
      const { data } = await supabase.from("sequence_steps").select("*").eq("sequence_id", seq.id).order("position");
      setSteps(data || []);
    },
    [supabase]
  );

  useEffect(() => {
    loadList().then((seqs) => seqs[0] && open(seqs[0]));
    crmApi("/api/crm/email").then(setMail).catch(() => {});
  }, [loadList, open]);

  async function createSequence() {
    const { data, error } = await supabase
      .from("sequences")
      .insert({ name: "Nouvelle séquence", active: false })
      .select()
      .single();
    if (error) return setMsg({ ok: false, text: error.message });
    await loadList();
    open(data);
    setSteps([{ position: 1, delay_days: 0, subject: "", body: "", _new: true }]);
  }

  function patchStep(i, patch) {
    setSteps((s) => s.map((st, j) => (j === i ? { ...st, ...patch } : st)));
  }

  async function save() {
    setMsg(null);
    const clean = steps.filter((s) => s.subject.trim() && s.body.trim());
    if (clean.length !== steps.length) return setMsg({ ok: false, text: "Chaque étape doit avoir un objet et un message." });

    const { error: e1 } = await supabase
      .from("sequences")
      .update({ name: current.name.trim() || "Séquence", description: current.description || null, active: current.active })
      .eq("id", current.id);
    if (e1) return setMsg({ ok: false, text: e1.message });

    // On réécrit les étapes : plus simple et sûr que de réordonner en place.
    const { error: e2 } = await supabase.from("sequence_steps").delete().eq("sequence_id", current.id);
    if (e2) return setMsg({ ok: false, text: e2.message });
    const { error: e3 } = await supabase.from("sequence_steps").insert(
      clean.map((s, i) => ({
        sequence_id: current.id,
        position: i + 1,
        delay_days: Math.max(0, Math.min(90, Number(s.delay_days) || 0)),
        subject: s.subject.trim(),
        body: s.body.trim(),
      }))
    );
    if (e3) return setMsg({ ok: false, text: e3.message });
    await loadList();
    await open(current);
    setMsg({ ok: true, text: "Séquence enregistrée." });
  }

  async function removeSequence() {
    const n = stats[current.id]?.total || 0;
    if (!window.confirm(`Supprimer « ${current.name} »${n ? ` et ses ${n} inscription(s)` : ""} ? L'historique des e-mails déjà envoyés est conservé.`)) return;
    await supabase.from("sequences").delete().eq("id", current.id);
    setCurrent(null);
    setSteps([]);
    const seqs = await loadList();
    if (seqs[0]) open(seqs[0]);
  }

  const vars = templateVars(SAMPLE, { senderName: mail?.senderName, bookingUrl: mail?.bookingUrl || "https://cal.com/sirius" });
  let cumul = 0;

  return (
    <div className="crm-wide" style={{ maxWidth: 1240 }}>
      <div className="admin-topbar">
        <h1 className="h3">Séquences d'e-mails</h1>
        <button className="btn btn--primary btn--sm" onClick={createSequence}>
          <Icon name="Plus" /> Séquence
        </button>
      </div>

      <p className="crm-hint" style={{ marginTop: -16, marginBottom: 20, maxWidth: 760 }}>
        Une séquence envoie ses étapes une à une, en texte brut, aux heures ouvrées (lun.–ven.), dans la limite de {mail?.dailyCap ?? "…"} e-mails par jour.
        Elle s'arrête dès que le prospect répond (quoi qu'il écrive) ou passe en « Gagné » / « Perdu ». Une phrase de sortie (« répondez simplement non ») est ajoutée en bas de chaque e-mail.
      </p>

      {list === null ? (
        <Icon name="Loader2" className="spin" width={24} height={24} />
      ) : (
        <div className="crm-grid" style={{ gridTemplateColumns: "minmax(220px, 300px) minmax(0, 1fr)" }}>
          <nav className="panel crm-card" aria-label="Séquences">
            {list.length === 0 && <p className="muted" style={{ fontSize: 13.5 }}>Aucune séquence.</p>}
            {list.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => open(s)}
                aria-current={current?.id === s.id ? "true" : undefined}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 12px",
                  minHeight: 44,
                  marginBottom: 4,
                  border: 0,
                  borderRadius: 8,
                  cursor: "pointer",
                  background: current?.id === s.id ? "var(--bg-hover)" : "none",
                  color: "var(--text)",
                }}
              >
                <div style={{ fontSize: 13.5, fontWeight: 510 }}>{s.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {s.active ? "Active" : "En pause"} · {stats[s.id]?.active || 0} en cours · {stats[s.id]?.repondu || 0} réponse(s)
                </div>
              </button>
            ))}
          </nav>

          {current && (
            <div>
              <div className="panel crm-card">
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="sq-name">Nom</label>
                    <input id="sq-name" value={current.name} onChange={(e) => setCurrent({ ...current, name: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="sq-active">État</label>
                    <select id="sq-active" value={current.active ? "1" : "0"} onChange={(e) => setCurrent({ ...current, active: e.target.value === "1" })}>
                      <option value="1">Active : les envois partent</option>
                      <option value="0">En pause : aucun envoi</option>
                    </select>
                  </div>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor="sq-desc">Description</label>
                  <input id="sq-desc" value={current.description || ""} onChange={(e) => setCurrent({ ...current, description: e.target.value })} />
                </div>
              </div>

              {steps.map((st, i) => {
                cumul += Number(st.delay_days) || 0;
                return (
                  <div key={i} className="panel crm-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <h2 style={{ margin: 0 }}>Étape {i + 1} <span className="muted" style={{ fontWeight: 400 }}>· jour {cumul}</span></h2>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPreview(preview === i ? null : i)}>Aperçu</button>
                        {steps.length > 1 && (
                          <button type="button" className="btn btn--ghost btn--sm" aria-label={`Supprimer l'étape ${i + 1}`} onClick={() => setSteps((s) => s.filter((_, j) => j !== i))}>
                            <Icon name="Trash2" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="form-row" style={{ gridTemplateColumns: "140px 1fr" }}>
                      <div className="field">
                        <label htmlFor={`st-delay-${i}`}>{i === 0 ? "Délai (jours)" : "Jours après la précédente"}</label>
                        <input id={`st-delay-${i}`} type="number" min="0" max="90" value={st.delay_days} onChange={(e) => patchStep(i, { delay_days: e.target.value })} />
                      </div>
                      <div className="field">
                        <label htmlFor={`st-subj-${i}`}>Objet</label>
                        <input id={`st-subj-${i}`} value={st.subject} onChange={(e) => patchStep(i, { subject: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor={`st-body-${i}`}>Message</label>
                      <textarea id={`st-body-${i}`} value={st.body} onChange={(e) => patchStep(i, { body: e.target.value })} style={{ minHeight: 180 }} />
                    </div>
                    <div className="crm-vars">
                      {TEMPLATE_VARS.map(([k, l]) => (
                        <button key={k} type="button" title={l} onClick={() => patchStep(i, { body: `${st.body}{{${k}}}` })}>{`{{${k}}}`}</button>
                      ))}
                    </div>
                    {preview === i && (
                      <div className="crm-preview">
                        <strong>{renderTemplate(st.subject, vars)}</strong>
                        {"\n\n"}
                        {renderTemplate(st.body, vars)}
                        {"\nDéveloppeur chez Sirius, sites web, applications et logiciels sur mesure\nBamako · sirius-mali.tech\n\nSi ce n'est pas le sujet, répondez simplement « non » et je ne vous écrirai plus."}
                      </div>
                    )}
                  </div>
                );
              })}

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setSteps((s) => [...s, { position: s.length + 1, delay_days: 3, subject: "", body: "" }])}
                >
                  <Icon name="Plus" /> Ajouter une étape
                </button>
                <button type="button" className="btn btn--primary btn--sm" onClick={save}>
                  <Icon name="Check" /> Enregistrer
                </button>
                <button type="button" className="btn btn--ghost btn--sm" style={{ marginLeft: "auto", color: "var(--red)" }} onClick={removeSequence}>
                  <Icon name="Trash2" /> Supprimer
                </button>
              </div>
              {msg && <p className={`crm-msg ${msg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status">{msg.text}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
