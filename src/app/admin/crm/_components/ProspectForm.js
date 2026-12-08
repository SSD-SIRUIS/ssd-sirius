"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase";
import { CHANNELS, SOURCES, STAGES } from "@/lib/crm/constants";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  company: "",
  job_title: "",
  website: "",
  city: "Bamako",
  sector: "",
  source: "manuel",
  channel: "email",
  stage: "a_contacter",
  owner_id: "",
  estimated_value: "",
  tags: "",
  notes: "",
};

/** Formulaire de création / modification d'un prospect, en fenêtre. */
export default function ProspectForm({ initial, team, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...EMPTY,
          ...Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, v ?? ""])),
          tags: (initial.tags || []).join(", "),
        }
      : EMPTY
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const supabase = getSupabaseBrowser();
    const row = {
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      company: form.company.trim() || null,
      job_title: form.job_title.trim() || null,
      website: form.website.trim() || null,
      city: form.city.trim() || null,
      sector: form.sector.trim() || null,
      source: form.source,
      channel: form.channel || "email",
      stage: form.stage,
      owner_id: form.owner_id || null,
      estimated_value: form.estimated_value === "" ? null : Number(form.estimated_value),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: form.notes.trim() || null,
    };
    const q = initial?.id
      ? supabase.from("prospects").update(row).eq("id", initial.id).select().single()
      : supabase.from("prospects").insert(row).select().single();
    const { data, error } = await q;
    setBusy(false);
    if (error) {
      setErr(
        error.code === "23505" ? "Un prospect avec cette adresse e-mail existe déjà." : error.message
      );
      return;
    }
    onSaved?.(data);
  }

  return (
    <div className="crm-modal" role="dialog" aria-modal="true" aria-labelledby="prospect-form-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="panel crm-modal__box" onSubmit={submit}>
        <h2 id="prospect-form-title" className="h3" style={{ marginBottom: 18 }}>
          {initial?.id ? "Modifier le prospect" : "Nouveau prospect"}
        </h2>
        <div className="form-row">
          <div className="field">
            <label htmlFor="pf-name">Nom du contact *</label>
            <input id="pf-name" required value={form.name} onChange={set("name")} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="pf-company">Entreprise</label>
            <input id="pf-company" value={form.company} onChange={set("company")} />
          </div>
          <div className="field">
            <label htmlFor="pf-email">E-mail</label>
            <input id="pf-email" type="email" value={form.email} onChange={set("email")} />
          </div>
          <div className="field">
            <label htmlFor="pf-phone">Téléphone</label>
            <input id="pf-phone" value={form.phone} onChange={set("phone")} />
          </div>
          <div className="field">
            <label htmlFor="pf-job">Poste</label>
            <input id="pf-job" value={form.job_title} onChange={set("job_title")} />
          </div>
          <div className="field">
            <label htmlFor="pf-web">Site web</label>
            <input id="pf-web" value={form.website} onChange={set("website")} placeholder="https://" />
          </div>
          <div className="field">
            <label htmlFor="pf-city">Ville</label>
            <input id="pf-city" value={form.city} onChange={set("city")} />
          </div>
          <div className="field">
            <label htmlFor="pf-sector">Secteur</label>
            <input id="pf-sector" value={form.sector} onChange={set("sector")} placeholder="Commerce, santé, école…" />
          </div>
          <div className="field">
            <label htmlFor="pf-stage">Étape</label>
            <select id="pf-stage" value={form.stage} onChange={set("stage")}>
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pf-source">Source</label>
            <select id="pf-source" value={form.source} onChange={set("source")}>
              {SOURCES.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pf-channel">Canal à privilégier</label>
            <select id="pf-channel" value={form.channel} onChange={set("channel")}>
              {CHANNELS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pf-owner">Responsable</label>
            <select id="pf-owner" value={form.owner_id} onChange={set("owner_id")}>
              <option value="">Non attribué</option>
              {team.map((m) => (
                <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || "Associé"}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pf-value">Valeur estimée (FCFA)</label>
            <input id="pf-value" type="number" min="0" step="1000" value={form.estimated_value} onChange={set("estimated_value")} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="pf-tags">Étiquettes (séparées par des virgules)</label>
          <input id="pf-tags" value={form.tags} onChange={set("tags")} placeholder="e-commerce, priorité" />
        </div>
        <div className="field">
          <label htmlFor="pf-notes">Notes</label>
          <textarea id="pf-notes" value={form.notes} onChange={set("notes")} style={{ minHeight: 90 }} />
        </div>
        {err && <p className="crm-msg crm-msg--err" role="alert">{err}</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>Annuler</button>
          <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
            {busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
