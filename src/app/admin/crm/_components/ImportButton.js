"use client";

import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";
import { importProspectingCsv } from "@/lib/crm/importCsv";

/** Bouton « Importer un CSV » et compte rendu de l'import. */
export default function ImportButton({ team, onDone }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function run(file) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await importProspectingCsv(getSupabaseBrowser(), file, team);
      const parts = [
        `${r.created} prospect(s) ajouté(s)`,
        `${r.sequences} séquence(s) e-mail programmée(s)`,
        `${r.whatsapp} à contacter par WhatsApp / téléphone`,
      ];
      if (r.duplicates.length) parts.push(`${r.duplicates.length} déjà en base, ignoré(s) : ${r.duplicates.join(", ")}`);
      setMsg({ ok: r.errors.length === 0, text: parts.join(" · ") + "." + (r.errors.length ? ` Erreurs : ${r.errors.join(" ; ")}` : "") });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
    setBusy(false);
    onDone?.();
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".csv,text/csv"
        hidden
        onChange={(e) => e.target.files?.[0] && run(e.target.files[0]).finally(() => (e.target.value = ""))}
      />
      <button className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()} disabled={busy}>
        <Icon name={busy ? "Loader2" : "Upload"} className={busy ? "spin" : undefined} /> Importer un CSV
      </button>
      {msg && (
        <p className={`crm-msg ${msg.ok ? "crm-msg--ok" : "crm-msg--err"}`} role="status" style={{ flexBasis: "100%", margin: 0 }}>
          {msg.text}
        </p>
      )}
    </>
  );
}
