"use client";

// Formulaire de contact (cahier des charges §10, audit du 04/12/2026) : trois champs obligatoires
// (nom, e-mail, projet) ; type de projet, téléphone, organisation et budget restent facultatifs.
// Envoi par Formspree depuis le navigateur, archivage pour l'espace admin.

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { envoyerAFormspree, normaliserLead, validerLead } from "@/lib/lead";
import { BESOINS, BUDGETS, DELAI_REPONSE } from "../contenu";

type Champs = { name: string; email: string; phone: string; company: string; message: string; website: string };
const VIDE: Champs = { name: "", email: "", phone: "", company: "", message: "", website: "" };

export default function FormulaireContact({ sombre = false }: { sombre?: boolean }) {
  const [f, setF] = useState<Champs>(VIDE);
  const [besoin, setBesoin] = useState("");
  const [budget, setBudget] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok" | "erreur">("repos");
  const [erreur, setErreur] = useState("");
  const maj = (k: keyof Champs) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (f.website) return setEtat("ok");
    const entete = [besoin && `Type de projet : ${besoin}`, budget && `Budget indicatif : ${budget}`].filter(Boolean).join("\n");
    const donnees = { ...f, message: entete ? `${entete}\n\n${f.message}` : f.message };
    const lead = normaliserLead(donnees);
    const probleme = validerLead({ ...lead, message: f.message.trim() });
    if (probleme) {
      setErreur(probleme);
      return setEtat("erreur");
    }
    setEtat("envoi");
    setErreur("");
    try {
      await envoyerAFormspree(lead);
      fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...donnees, archive_only: true }), keepalive: true }).catch(() => {});
    } catch {
      try {
        const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(donnees) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Envoi impossible pour le moment.");
      } catch (err) {
        setErreur((err as Error).message);
        return setEtat("erreur");
      }
    }
    setEtat("ok");
    setF(VIDE);
    setBesoin("");
    setBudget("");
  }

  const champ = "mt-2 block w-full rounded-2xl border-0 bg-doux px-4 py-3.5 text-[17px] text-encre outline-none ring-1 ring-transparent transition placeholder:text-gris-clair focus:bg-white focus:ring-2 focus:ring-bleu";
  const etiquette = "block text-[14px] font-medium text-encre/80";

  return (
    <div className={`relative rounded-[28px] bg-white p-6 text-encre md:p-9 ${sombre ? "" : "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_24px_60px_-30px_rgb(0_0_0/0.25)]"}`}>
      <AnimatePresence mode="wait">
        {etat === "ok" ? (
          <motion.div key="ok" role="status" tabIndex={-1} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex min-h-[460px] flex-col items-center justify-center text-center">
            <span className="grid size-16 place-items-center rounded-full bg-succes text-white">
              <Check className="size-8" strokeWidth={2.5} />
            </span>
            <h3 className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">Message reçu.</h3>
            <p className="mt-2 max-w-sm text-[17px] text-gris">Merci. Nous lisons chaque demande et nous vous répondons {DELAI_REPONSE}, par e-mail ou par téléphone, pour fixer un premier échange.</p>
            <button type="button" onClick={() => setEtat("repos")} className="bouton bouton-contour mt-8">
              Écrire un autre message
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={envoyer} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={etiquette}>
                Nom et prénom
                <input className={champ} value={f.name} onChange={maj("name")} autoComplete="name" required />
              </label>
              <label className={etiquette}>
                Organisation <span className="font-normal text-gris">(facultatif)</span>
                <input className={champ} value={f.company} onChange={maj("company")} autoComplete="organization" />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={etiquette}>
                Adresse e-mail
                <input className={champ} type="email" inputMode="email" value={f.email} onChange={maj("email")} autoComplete="email" required />
              </label>
              <label className={etiquette}>
                Téléphone ou WhatsApp <span className="font-normal text-gris">(facultatif)</span>
                <input className={champ} type="tel" inputMode="tel" value={f.phone} onChange={maj("phone")} autoComplete="tel" placeholder="+223 …" />
              </label>
            </div>
            <fieldset>
              <legend className={etiquette}>Type de projet <span className="font-normal text-gris">(facultatif)</span></legend>
              <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2" role="radiogroup">
                {BESOINS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={besoin === b}
                    onClick={() => setBesoin(besoin === b ? "" : b)}
                    className={`min-h-11 rounded-full px-3.5 text-[14px] font-medium transition-colors sm:px-4 sm:text-[15px] ${besoin === b ? "bg-bleu text-white" : "bg-doux text-encre/80 hover:bg-ligne"}`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className={etiquette}>
              Votre projet
              <textarea className={`${champ} min-h-52 resize-y leading-relaxed`} rows={7} value={f.message} onChange={maj("message")} placeholder="Votre activité, ce que l'outil doit permettre, qui l'utilisera et, si vous le connaissez, le calendrier souhaité." required />
            </label>
            <label className={etiquette}>
              Budget indicatif <span className="font-normal text-gris">(facultatif)</span>
              <span className="relative block">
                <select className={`${champ} appearance-none pr-11 ${budget ? "" : "text-gris-clair"}`} value={budget} onChange={(e) => setBudget(e.target.value)}>
                  <option value="">Choisir une fourchette</option>
                  {BUDGETS.map((b) => <option key={b} value={b} className="text-encre">{b}</option>)}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 mt-1 size-5 -translate-y-1/2 text-gris" />
              </span>
            </label>
            <div className="absolute -left-[9999px]" aria-hidden>
              <label>
                Site web
                <input tabIndex={-1} autoComplete="off" value={f.website} onChange={maj("website")} />
              </label>
            </div>
            {etat === "erreur" && erreur && (
              <p role="alert" className="rounded-2xl bg-alerte/10 px-4 py-3 text-[15px] text-alerte">
                {erreur}
              </p>
            )}
            <button type="submit" disabled={etat === "envoi"} aria-busy={etat === "envoi"} className="bouton bouton-bleu !min-h-14 w-full !text-[17px] disabled:opacity-70">
              {etat === "envoi" ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> Envoi…
                </>
              ) : (
                "Envoyer la demande"
              )}
            </button>
            <p className="text-[13px] leading-relaxed text-gris">
              Réponse {DELAI_REPONSE}. Vos informations servent uniquement à répondre à votre demande. Elles sont transmises par e-mail via Formspree et conservées dans notre espace de suivi.{" "}
              <Link href="/mentions-legales#donnees" className="underline underline-offset-2 hover:text-encre">En savoir plus</Link>.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
