"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase";

const EMPTY = {
  company: "",
  name: "",
  email: "",
  phone: "",
  website: "",
  city: "Bamako",
  sector: "",
  score: "",
  reason: "",
  angle: "",
  message: "",
  notes: "",
  owner_id: "",
};

/**
 * Création / modification d'un prospect, en fenêtre.
 * Le canal se déduit tout seul : une adresse e-mail -> liste e-mail,
 * sinon -> liste WhatsApp / téléphone.
 */
export default function ProspectForm({ initial, team, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    initial ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, initial[k] ?? ""])) } : EMPTY
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const clean = (v) => String(v).trim() || null;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const supabase = getSupabaseBrowser();
    const email = clean(form.email);
    const row = {
      company: clean(form.company),
      name: clean(form.name) || clean(form.company),
      email,
      phone: clean(form.phone),
      website: clean(form.website),
      city: clean(form.city),
      sector: clean(form.sector),
      score: form.score === "" ? null : Math.max(0, Math.min(100, Number(form.score))),
      reason: clean(form.reason),
      angle: clean(form.angle),
      message: clean(form.message),
      notes: clean(form.notes),
      owner_id: form.owner_id || null,
      channel: email ? "email" : "whatsapp",
    };
    const q = initial?.id
      ? supabase.from("prospects").update(row).eq("id", initial.id).select().single()
      : supabase.from("prospects").insert({ ...row, source: "manuel" }).select().single();
    const { data, error } = await q;
    setBusy(false);
    if (error) {
      setErr(error.code === "23505" ? "Un prospect avec cette adresse e-mail existe déjà." : error.message);
      return;
    }
    onSaved?.(data);
  }

  return (
    <div className="crm-modal" role="dialog" aria-modal="true" aria-labelledby="prospect-form-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="panel crm-modal__box" onSubmit={submit}>
        <h2 id="prospect-form-title" className="h3" style={{ marginBottom: 6 }}>
          {initial?.id ? "Modifier le prospect" : "Nouveau prospect"}
        </h2>
        <p className="crm-hint" style={{ marginBottom: 16 }}>
          Avec une adresse e-mail, il rejoint la liste e-mail ; sans, la liste WhatsApp / téléphone.
        </p>
        <div className="form-row">
          <div className="field">
            <label htmlFor="pf-company">Entreprise *</label>
            <input id="pf-company" required value={form.company} onChange={set("company")} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="pf-name">Contact (si connu)</label>
            <input id="pf-name" value={form.name} onChange={set("name")} />
          </div>
          <div className="field">
            <label htmlFor="pf-email">E-mail</label>
            <input id="pf-email" type="email" value={form.email} onChange={set("email")} />
          </div>
          <div className="field">
            <label htmlFor="pf-phone">Téléphone / WhatsApp</label>
            <input id="pf-phone" value={form.phone} onChange={set("phone")} placeholder="+223 …" />
          </div>
          <div className="field">
            <label htmlFor="pf-web">Site web</label>
            <input id="pf-web" value={form.website} onChange={set("website")} placeholder="https://" />
          </div>
          <div className="field">
            <label htmlFor="pf-city">Ville / quartier</label>
            <input id="pf-city" value={form.city} onChange={set("city")} />
          </div>
          <div className="field">
            <label htmlFor="pf-sector">Secteur</label>
            <input id="pf-sector" value={form.sector} onChange={set("sector")} placeholder="Agence immobilière, vente auto…" />
          </div>
          <div className="field">
            <label htmlFor="pf-score">Score (sur 100)</label>
            <input id="pf-score" type="number" min="0" max="100" value={form.score} onChange={set("score")} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="pf-reason">Faiblesse repérée</label>
          <textarea id="pf-reason" value={form.reason} onChange={set("reason")} style={{ minHeight: 70 }} />
        </div>
        <div className="field">
          <label htmlFor="pf-angle">Angle d'approche</label>
          <textarea id="pf-angle" value={form.angle} onChange={set("angle")} style={{ minHeight: 70 }} />
        </div>
        <div className="field">
          <label htmlFor="pf-message">Message WhatsApp / appel</label>
          <textarea id="pf-message" value={form.message} onChange={set("message")} style={{ minHeight: 110 }} />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="pf-owner">Responsable</label>
            <select id="pf-owner" value={form.owner_id} onChange={set("owner_id")}>
              <option value="">Non attribué</option>
              {team.map((m) => (
                <option key={m.user_id} value={m.user_id}>{m.display_name || m.email || "Associé"}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pf-notes">Notes</label>
          <textarea id="pf-notes" value={form.notes} onChange={set("notes")} style={{ minHeight: 70 }} />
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
