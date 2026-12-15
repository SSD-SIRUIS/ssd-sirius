"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { formatDate, phoneList, smsLink, waLink } from "@/lib/crm/constants";

/**
 * Boutons d'un prospect à joindre à la main : WhatsApp ou SMS (message
 * déjà écrit, il ne reste qu'à appuyer sur Envoyer), appel, copie du
 * message, et les cases « Pas sur WhatsApp » et « Contacté ».
 */
export default function WhatsappActions({ prospect: p, message, onChanged }) {
  const supabase = getSupabaseBrowser();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const phones = phoneList(p.phone);
  const text = message ?? p.message ?? "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  async function setContacted(done) {
    setBusy(true);
    const now = new Date().toISOString();
    await supabase
      .from("prospects")
      .update(
        done
          ? { last_contacted_at: now, ...(p.stage === "a_contacter" ? { stage: "contacte" } : {}) }
          : { last_contacted_at: null, ...(p.stage === "contacte" ? { stage: "a_contacter" } : {}) }
      )
      .eq("id", p.id);
    if (done) {
      await supabase.from("activities").insert({ prospect_id: p.id, type: "appel", subject: "Contacté (WhatsApp, SMS ou appel)", body: text || null });
    }
    setBusy(false);
    onChanged?.();
  }

  // « Pas sur WhatsApp » : on ne propose plus que le SMS et l'appel.
  const noWa = !!p.tags?.includes("pas_whatsapp");
  async function toggleNoWa(on) {
    const tags = (p.tags || []).filter((t) => t !== "pas_whatsapp");
    await supabase.from("prospects").update({ tags: on ? [...tags, "pas_whatsapp"] : tags }).eq("id", p.id);
    onChanged?.();
  }

  async function verified() {
    await supabase.from("prospects").update({ tags: (p.tags || []).filter((t) => t !== "a_verifier") }).eq("id", p.id);
    onChanged?.();
  }

  return (
    <div className="wa-actions">
      {phones.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Aucun numéro enregistré.</span>}
      {phones.map((n) => (
        <span key={n.intl} className="wa-actions__phone">
          <span className="wa-actions__num">{n.display}</span>
          {!noWa && (
            <a className="btn btn--primary btn--sm" href={waLink(n.intl, text)} target="_blank" rel="noopener noreferrer">
              <Icon name="MessageCircle" /> WhatsApp
            </a>
          )}
          <a className={`btn btn--${noWa ? "primary" : "ghost"} btn--sm`} href={smsLink(n.intl, text)}>
            <Icon name="Smartphone" /> SMS
          </a>
          <a className="btn btn--ghost btn--sm" href={`tel:+${n.intl}`}>
            <Icon name="Phone" /> Appeler
          </a>
        </span>
      ))}
      <span className="wa-actions__phone">
        {text && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
            <Icon name={copied ? "Check" : "Copy"} /> {copied ? "Copié" : "Copier le message"}
          </button>
        )}
        {p.tags?.includes("a_verifier") && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={verified}>
            <Icon name="BadgeCheck" /> Contact vérifié
          </button>
        )}
        <label className="wa-actions__done">
          <input type="checkbox" checked={noWa} onChange={(e) => toggleNoWa(e.target.checked)} />
          Pas sur WhatsApp
        </label>
        <label className="wa-actions__done">
          <input type="checkbox" checked={!!p.last_contacted_at} disabled={busy} onChange={(e) => setContacted(e.target.checked)} />
          {p.last_contacted_at ? `Contacté le ${formatDate(p.last_contacted_at)}` : "Contacté"}
        </label>
      </span>
    </div>
  );
}
