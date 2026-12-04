"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { BarChart3, ChevronDown, Download, FileCheck2, Globe2, History, MapPin, Search, ShieldCheck, UserRound, Users } from "lucide-react";
import { BadgeDemo, Courbe, Indicateur, Interrupteur, Panneau, Pastille, ToastZone, nombre, ressort, useToast } from "../commun";
import { Objet3D } from "../../ui/Objets3D";
import { MOIS, PAYS, candidatsPour, offresPour, statsPour, type Candidat, type Offre, type Pays } from "./donnees";

type Espace = "public" | "institution";

export default function DemoInstitution({ paysInitial = "ml" }: { paysInitial?: string }) {
  return (
    <ToastZone>
      <Contenu paysInitial={paysInitial} />
    </ToastZone>
  );
}

function Contenu({ paysInitial }: { paysInitial: string }) {
  const [paysId, setPaysId] = useState(PAYS.some((p) => p.id === paysInitial) ? paysInitial : "ml");
  const pays = PAYS.find((p) => p.id === paysId)!;
  const [espace, setEspace] = useState<Espace>("public");
  const [vue, setVue] = useState<"tableau" | "candidats">("tableau");
  const [ajouts, setAjouts] = useState<Record<string, Candidat[]>>({});
  const [journalAjouts, setJournalAjouts] = useState<Record<string, Candidat["journal"]>>({});

  const candidats = useMemo(() => {
    const base = candidatsPour(pays).map((c) => ({ ...c, journal: [...c.journal, ...(journalAjouts[c.id] || [])] }));
    return [...(ajouts[pays.id] || []).map((c) => ({ ...c, journal: [...c.journal, ...(journalAjouts[c.id] || [])] })), ...base];
  }, [pays, ajouts, journalAjouts]);

  const postuler = (offre: Offre, nom: string) => {
    const c: Candidat = {
      id: `${pays.id}-n${Date.now()}`,
      nom,
      age: 24,
      region: offre.region,
      diplome: "Candidature en ligne",
      competences: [offre.secteur],
      statut: "Nouveau",
      journal: [{ quand: "À l'instant", qui: "Le candidat", action: `Candidature au poste « ${offre.titre} » (${offre.employeur})` }],
    };
    setAjouts((a) => ({ ...a, [pays.id]: [c, ...(a[pays.id] || [])] }));
  };

  const tracer = (id: string, action: string) =>
    setJournalAjouts((j) => ({ ...j, [id]: [...(j[id] || []), { quand: "À l'instant", qui: "Vous (démonstration)", action }] }));

  return (
    <div className="@container relative flex h-full flex-col overflow-hidden bg-[#fbfbfd] text-encre">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ligne bg-white px-4 py-2.5 @3xl:px-6">
        <div className="flex items-center gap-2.5">
          <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ChoixPays pays={pays} changer={setPaysId} />
          <Interrupteur
            id="institution-espace"
            options={[
              { id: "public", label: "Côté candidat" },
              { id: "institution", label: "Côté agence" },
            ]}
            valeur={espace}
            changer={setEspace}
          />
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {espace === "public" ? (
          <motion.div key={`public-${pays.id}`} className="relative min-h-0 flex-1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
            <SitePublic pays={pays} postuler={postuler} versAgence={() => { setEspace("institution"); setVue("candidats"); }} />
          </motion.div>
        ) : (
          <motion.div key="institution" className="relative flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
            <div className="flex items-center gap-1 border-b border-ligne bg-white px-4 @3xl:px-6">
              {(
                [
                  ["tableau", "Tableau de bord", BarChart3],
                  ["candidats", "Candidats", Users],
                ] as const
              ).map(([id, label, Icone]) => (
                <button key={id} onClick={() => setVue(id)} className={`relative flex min-h-11 items-center gap-1.5 px-3 text-[13px] ${vue === id ? "font-medium text-encre" : "text-gris hover:text-encre"}`}>
                  <Icone className="size-4" />
                  {label}
                  {vue === id && <motion.span layoutId="inst-onglet" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-bleu" transition={ressort} />}
                </button>
              ))}
              <span className="ml-auto hidden items-center gap-2 text-[12.5px] font-medium text-gris @2xl:inline-flex">
                <LogoTremplin taille={24} /> Tremplin Jeunes · espace agence
              </span>
            </div>
            <div className="demo-defile min-h-0 flex-1 p-4 @3xl:p-6" data-lenis-prevent>
              <AnimatePresence mode="wait">
                <motion.div key={vue} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {vue === "tableau" ? <Tableau pays={pays} nouveaux={(ajouts[pays.id] || []).length} /> : <Candidats candidats={candidats} tracer={tracer} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChoixPays({ pays, changer }: { pays: Pays; changer: (id: string) => void }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOuvert((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        className="flex min-h-9 items-center gap-1.5 rounded-full bg-doux px-3.5 text-[13px] font-medium hover:bg-ligne"
      >
        <Globe2 className="size-4 text-bleu" />
        {pays.nom}
        <ChevronDown className={`size-3.5 transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {ouvert && (
          <>
            <button aria-label="Fermer" className="fixed inset-0 z-30 cursor-default" onClick={() => setOuvert(false)} />
            <motion.ul
              role="listbox"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="absolute right-0 z-40 mt-1.5 w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_20px_40px_-12px_rgb(0_0_0/0.25)]"
            >
              {PAYS.map((p) => (
                <li key={p.id}>
                  <button
                    role="option"
                    aria-selected={p.id === pays.id}
                    onClick={() => {
                      changer(p.id);
                      setOuvert(false);
                    }}
                    className={`flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-left text-[13px] ${p.id === pays.id ? "bg-bleu-pale font-medium text-bleu" : "hover:bg-doux"}`}
                  >
                    {p.nom}
                    <span className="text-[11.5px] text-gris">{p.regions.length} régions</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------ tableau de bord
function Tableau({ pays, nouveaux }: { pays: Pays; nouveaux: number }) {
  const s = useMemo(() => statsPour(pays), [pays]);
  const toast = useToast();
  const max = s.parRegion[0].inscrits;
  const [toutes, setToutes] = useState(false);
  const regions = toutes ? s.parRegion : s.parRegion.slice(0, 7);

  const exporter = () => {
    const lignes = [["Région", "Inscrits", "Placements", "Taux de placement"], ...s.parRegion.map((r) => [r.region, r.inscrits, r.placements, `${((r.placements / r.inscrits) * 100).toFixed(1)} %`])];
    const csv = "﻿" + lignes.map((l) => l.join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-emploi-jeunes-${pays.id}-demonstration.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Rapport exporté (fichier de démonstration)", "info");
  };

  // Anneau des secteurs
  let cumul = 0;
  const couleurs = ["#0a5cff", "#3b7dff", "#6c9dff", "#9dbcff", "#c6d8ff", "#dfe9ff", "#eef3ff"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] text-gris">Vue nationale · {pays.nom}</p>
          <p className="text-[22px] font-semibold tracking-[-0.03em]">Insertion des jeunes, en temps réel</p>
        </div>
        <button onClick={exporter} className="flex min-h-10 items-center gap-2 rounded-full bg-encre px-4 text-[13px] font-medium text-white hover:bg-[#2a2a30]">
          <Download className="size-4" /> Exporter le rapport
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
        <Indicateur libelle="Jeunes inscrits" valeur={s.inscrits + nouveaux} note={`${pays.regions.length} régions`} />
        <Indicateur libelle="Offres actives" valeur={s.offres} />
        <Indicateur libelle="Placements" valeur={s.placements} ton="succes" note={`${((s.placements / s.inscrits) * 100).toFixed(1).replace(".", ",")} % des inscrits`} />
        <Indicateur libelle="Part de jeunes femmes" valeur={s.femmes * 100} format={(n) => `${n.toFixed(1).replace(".", ",")} %`} />
      </div>
      <div className="grid gap-3 @4xl:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <div className="flex items-baseline justify-between">
            <p className="text-[14px] font-semibold">Inscrits par région</p>
            <p className="text-[11.5px] text-gris">placements en bleu foncé</p>
          </div>
          <ul className="mt-4 space-y-2.5">
            <AnimatePresence initial={false}>
              {regions.map((r, i) => (
                <motion.li key={`${pays.id}-${r.region}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-[110px_1fr_56px] items-center gap-3 text-[12.5px]">
                  <span className="truncate">{r.region}</span>
                  <div className="relative h-3 overflow-hidden rounded-full bg-doux">
                    <motion.div className="absolute inset-y-0 left-0 rounded-full bg-[#9dbcff]" initial={{ width: 0 }} animate={{ width: `${(r.inscrits / max) * 100}%` }} transition={{ duration: 0.9, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }} />
                    <motion.div className="absolute inset-y-0 left-0 rounded-full bg-bleu" initial={{ width: 0 }} animate={{ width: `${(r.placements / max) * 100}%` }} transition={{ duration: 0.9, delay: 0.15 + i * 0.04, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                  <span className="chiffres text-right text-gris">{nombre(r.inscrits)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {s.parRegion.length > 7 && (
            <button onClick={() => setToutes((t) => !t)} className="mt-3 min-h-9 text-[12.5px] font-medium text-bleu">
              {toutes ? "Réduire" : `Voir les ${s.parRegion.length} régions`}
            </button>
          )}
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <p className="text-[14px] font-semibold">Nouvelles inscriptions</p>
            <div className="mt-3 h-24" key={pays.id}>
              <Courbe valeurs={s.parMois} hauteur={96} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-gris">
              {MOIS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <svg viewBox="0 0 42 42" className="size-28 shrink-0 -rotate-90" key={pays.id}>
              {s.parSecteur.map((x, i) => {
                const debut = cumul;
                cumul += x.part;
                return (
                  <motion.circle
                    key={x.secteur}
                    cx="21"
                    cy="21"
                    r="15.9155"
                    fill="none"
                    stroke={couleurs[i]}
                    strokeWidth="6"
                    strokeDasharray={`${x.part * 100 - 0.6} ${100 - x.part * 100 + 0.6}`}
                    strokeDashoffset={-debut * 100}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                  />
                );
              })}
            </svg>
            <ul className="min-w-0 flex-1 space-y-1 text-[12px]">
              {s.parSecteur.slice(0, 5).map((x, i) => (
                <li key={x.secteur} className="flex items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: couleurs[i] }} />
                  <span className="flex-1 truncate">{x.secteur}</span>
                  <span className="chiffres text-gris">{Math.round(x.part * 100)} %</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="grid gap-3 @3xl:grid-cols-3">
        {[
          { icone: ShieldCheck, titre: "Accès par rôle", texte: "Agents, superviseurs et direction voient chacun ce qui les concerne." },
          { icone: History, titre: "Tout est tracé", texte: "Chaque action sur un dossier est horodatée et signée." },
          { icone: FileCheck2, titre: "Rapports en un clic", texte: "Les chiffres du bailleur ou du ministère, sans ressaisie." },
        ].map((b) => (
          <div key={b.titre} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <b.icone className="size-5 text-bleu" />
            <p className="mt-2 text-[13.5px] font-semibold">{b.titre}</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-gris">{b.texte}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ candidats
function Candidats({ candidats, tracer }: { candidats: Candidat[]; tracer: (id: string, action: string) => void }) {
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState<string>("Tous");
  const [choisi, setChoisi] = useState<string | null>(null);
  const toast = useToast();
  const liste = candidats.filter((c) => (statut === "Tous" || c.statut === statut) && `${c.nom} ${c.region} ${c.diplome}`.toLowerCase().includes(recherche.toLowerCase()));
  const candidat = candidats.find((c) => c.id === choisi) || null;
  const ton = (s: Candidat["statut"]) => (s === "Placé" ? "succes" : s === "Entretien" ? "info" : s === "Formation" ? "attention" : "neutre") as "succes" | "info" | "attention" | "neutre";

  return (
    <div>
      <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
        <label className="flex min-h-11 flex-1 items-center gap-2 rounded-xl bg-white px-3 shadow-[0_0_0_1px_rgb(0_0_0/0.07)] focus-within:shadow-[0_0_0_2px_var(--color-bleu)]">
          <Search className="size-4 text-gris" />
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Nom, région, diplôme" aria-label="Rechercher un candidat" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
        </label>
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]" data-lenis-prevent>
          {["Tous", "Nouveau", "Entretien", "Formation", "Placé"].map((s) => (
            <button key={s} onClick={() => setStatut(s)} className={`min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-medium ${statut === s ? "bg-encre text-white" : "bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-doux"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-4 overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
        <AnimatePresence initial={false}>
          {liste.map((c) => (
            <motion.li key={c.id} layout initial={{ opacity: 0, backgroundColor: "rgb(234 241 255)" }} animate={{ opacity: 1, backgroundColor: "rgb(255 255 255)" }} transition={{ duration: 1 }} className="border-b border-ligne last:border-0">
              <button onClick={() => setChoisi(c.id)} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left hover:bg-doux/60">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-doux text-[12px] font-semibold text-gris">
                  {c.nom.split(" ").map((x) => x[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium">{c.nom}</p>
                  <p className="truncate text-[11.5px] text-gris">
                    {c.age} ans · {c.region} · {c.diplome}
                  </p>
                </div>
                <Pastille ton={ton(c.statut)}>{c.statut}</Pastille>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <Panneau ouvert={!!candidat} fermer={() => setChoisi(null)} titre="Dossier du candidat">
        {candidat && (
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-full bg-bleu-pale text-[16px] font-semibold text-bleu">
                {candidat.nom.split(" ").map((x) => x[0]).join("")}
              </span>
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.02em]">{candidat.nom}</p>
                <p className="flex items-center gap-1 text-[12.5px] text-gris">
                  <MapPin className="size-3.5" /> {candidat.region} · {candidat.age} ans
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-2 text-[12.5px]">
              <div className="rounded-xl bg-doux p-3">
                <dt className="text-gris">Formation</dt>
                <dd className="mt-0.5 font-medium">{candidat.diplome}</dd>
              </div>
              <div className="rounded-xl bg-doux p-3">
                <dt className="text-gris">Statut</dt>
                <dd className="mt-1">
                  <Pastille ton={ton(candidat.statut)}>{candidat.statut}</Pastille>
                </dd>
              </div>
            </dl>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {candidat.competences.map((k) => (
                <span key={k} className="rounded-full bg-white px-2.5 py-1 text-[12px] shadow-[0_0_0_1px_rgb(0_0_0/0.08)]">
                  {k}
                </span>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2 text-[13px] font-semibold">
              <History className="size-4 text-bleu" /> Journal du dossier
            </p>
            <ol className="relative mt-3 space-y-4 border-l border-ligne pl-5">
              <AnimatePresence initial={false}>
                {candidat.journal.map((j, i) => (
                  <motion.li key={`${i}-${j.action}`} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="relative text-[12.5px]">
                    <span className="absolute -left-[25px] top-1 size-2.5 rounded-full border-2 border-white bg-bleu shadow-[0_0_0_1px_var(--color-bleu)]" />
                    <p className="font-medium">{j.action}</p>
                    <p className="text-gris">
                      {j.qui} · {j.quand}
                    </p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  tracer(candidat.id, "Entretien planifié pour la semaine prochaine");
                  toast("Entretien planifié, action tracée au journal", "info");
                }}
                className="min-h-11 rounded-full bg-bleu text-[13px] font-medium text-white hover:bg-bleu-fonce"
              >
                Planifier un entretien
              </button>
              <button
                onClick={() => {
                  tracer(candidat.id, "Dossier transmis à un employeur partenaire");
                  toast("Dossier transmis, action tracée au journal", "info");
                }}
                className="min-h-11 rounded-full bg-doux text-[13px] font-medium hover:bg-ligne"
              >
                Transmettre
              </button>
            </div>
          </div>
        )}
      </Panneau>
    </div>
  );
}

// ------------------------------------------------------------------ site public
const NUIT = "#0b2e6f";
const AMBRE = "#f5a524";

export function LogoTremplin({ taille = 36 }: { taille?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[28%]" style={{ width: taille, height: taille, background: NUIT }}>
      <svg viewBox="0 0 24 24" width={taille * 0.6} height={taille * 0.6} aria-hidden>
        <path d="M4 18h5v-4h5v-4h6" fill="none" stroke={AMBRE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19.5" cy="5.5" r="2.2" fill="#fff" />
      </svg>
    </span>
  );
}

const couleurEmployeur = (nom: string) => ["#0a5cff", "#0a8f5a", "#e5484d", "#7c3aed", "#0891b2", "#f59e0b", "#db2777", "#334155"][[...nom].reduce((a, c) => a + c.charCodeAt(0), 0) % 8];
const initiales = (nom: string) => nom.split(" ").map((m) => m[0]).join("").slice(0, 2).toUpperCase();
const MISSIONS: Record<string, string[]> = {
  Numérique: ["Développer et maintenir des écrans web", "Corriger les anomalies remontées par les utilisateurs", "Documenter le code avec l'équipe"],
  Agriculture: ["Accompagner les producteurs sur le terrain", "Suivre les parcelles et les rendements", "Former aux bonnes pratiques"],
  BTP: ["Organiser le chantier au quotidien", "Encadrer les équipes et les sous-traitants", "Contrôler la qualité et la sécurité"],
  Commerce: ["Prospecter et fidéliser les clients", "Tenir les stocks et la caisse", "Rendre compte des ventes"],
  Santé: ["Accueillir et accompagner les patients", "Assurer les soins de base", "Tenir les dossiers à jour"],
  Énergie: ["Installer des kits solaires", "Assurer la maintenance préventive", "Conseiller les clients sur l'usage"],
  Transport: ["Livrer les commandes dans les délais", "Entretenir le véhicule", "Tenir le carnet de bord"],
};

function SitePublic({ pays, postuler, versAgence }: { pays: Pays; postuler: (o: Offre, nom: string) => void; versAgence: () => void }) {
  const offres = useMemo(() => offresPour(pays), [pays]);
  const stats = useMemo(() => statsPour(pays), [pays]);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("Toutes");
  const [secteur, setSecteur] = useState<string | null>(null);
  const [offre, setOffre] = useState<Offre | null>(null);
  const [envoyes, setEnvoyes] = useState<string[]>([]);
  const [nom, setNom] = useState("");
  const liste = offres.filter(
    (o) => (region === "Toutes" || o.region === region) && (!secteur || o.secteur === secteur) && `${o.titre} ${o.employeur} ${o.secteur}`.toLowerCase().includes(q.toLowerCase()),
  );
  const regionsAvecOffres = Array.from(new Set(offres.map((o) => o.region)));
  const parSecteur = Array.from(new Set(offres.map((o) => o.secteur))).map((s) => ({ s, n: offres.filter((o) => o.secteur === s).length }));
  // Défile à l'intérieur de la démo seulement, jamais la page qui l'entoure.
  const allerAuxOffres = () => {
    const cible = document.getElementById("tremplin-offres");
    const boite = cible?.closest(".demo-defile");
    if (!cible || !boite) return;
    boite.scrollTo({ top: boite.scrollTop + cible.getBoundingClientRect().top - boite.getBoundingClientRect().top - 8, behavior: "smooth" });
  };

  return (
    <div className="demo-defile h-full bg-white" data-lenis-prevent>
      {/* Barre du portail */}
      <div className="flex items-center justify-between gap-3 border-b border-ligne px-4 py-3 @3xl:px-10">
        <div className="flex items-center gap-2.5">
          <LogoTremplin />
          <div>
            <p className="text-[16px] font-bold leading-tight tracking-[-0.02em]" style={{ color: NUIT }}>Tremplin Jeunes</p>
            <p className="text-[11.5px] text-gris">Portail public de l&apos;emploi · {pays.nom}</p>
          </div>
        </div>
        <nav className="hidden items-center gap-6 text-[13.5px] text-encre/75 @4xl:flex">
          <span className="font-semibold" style={{ color: NUIT }}>Offres</span>
          <span>Formations</span>
          <span>Employeurs</span>
          <span>Conseils</span>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden min-h-10 items-center rounded-full px-4 text-[13px] font-medium ring-1 ring-ligne @2xl:inline-flex">Se connecter</span>
          <span className="inline-flex min-h-10 items-center rounded-full px-4 text-[13px] font-semibold" style={{ background: AMBRE, color: NUIT }}>Créer mon profil</span>
        </div>
      </div>

      {/* Bandeau d'accueil */}
      <section className="relative overflow-hidden px-4 pb-10 pt-9 text-white @3xl:px-10 @3xl:pb-14 @3xl:pt-12" style={{ background: `radial-gradient(90% 120% at 85% 10%, #1d4fb0 0%, ${NUIT} 55%)` }}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden>
          <defs><pattern id="tremplin-grille" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#tremplin-grille)" />
        </svg>
        <div className="relative grid items-center gap-8 @4xl:grid-cols-[1.3fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium text-white/85">
              <span className="size-1.5 rounded-full" style={{ background: AMBRE }} /> {nombre(offres.length * 41)} offres vérifiées ce mois-ci
            </span>
            <h2 className="mt-4 max-w-xl text-[clamp(26px,4cqw,44px)] font-bold leading-[1.05] tracking-[-0.035em]">
              Votre premier emploi <span style={{ color: AMBRE }}>commence ici.</span>
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/75">Offres vérifiées, stages et formations qualifiantes, près de chez vous.</p>
            <div className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 text-encre shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] @2xl:flex-row">
              <label className="flex min-h-12 flex-1 items-center gap-2 px-2">
                <Search className="size-4 text-gris" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Métier, entreprise, secteur" aria-label="Rechercher une offre" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
              </label>
              <label className="flex min-h-12 items-center gap-2 rounded-xl bg-doux px-3">
                <MapPin className="size-4 text-gris" />
                <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Région" className="bg-transparent text-[13.5px] outline-none">
                  <option>Toutes</option>
                  {regionsAvecOffres.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <button onClick={allerAuxOffres} className="min-h-12 rounded-xl px-6 text-[14px] font-semibold" style={{ background: AMBRE, color: NUIT }}>Rechercher</button>
            </div>
          </div>
          <div className="relative mx-auto hidden aspect-square w-full max-w-[300px] @4xl:block" aria-hidden>
            <div className="absolute inset-[12%] rounded-full blur-3xl" style={{ background: `${AMBRE}33` }} />
            <Objet3D nom="valise" taille={260} className="absolute left-[18%] top-[16%] w-[64%] motion-safe:animate-flotte" />
            <Objet3D nom="graphique" taille={120} className="absolute left-[2%] top-[4%] w-[30%] motion-safe:animate-flotte [animation-delay:-2s]" />
            <Objet3D nom="coche" taille={120} className="absolute bottom-[6%] right-[2%] w-[28%] motion-safe:animate-flotte [animation-delay:-4s]" />
          </div>
        </div>
        <dl className="relative mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-6">
          {[["Jeunes inscrits", stats.inscrits], ["Offres publiées", stats.offres], ["Embauches", stats.placements]].map(([l, v]) => (
            <div key={l as string}>
              <dd className="chiffres text-[clamp(20px,2.6cqw,30px)] font-bold tracking-[-0.03em]">{nombre(v as number)}</dd>
              <dt className="text-[12px] text-white/65">{l as string}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Secteurs */}
      <section className="px-4 pt-8 @3xl:px-10">
        <p className="text-[15px] font-semibold" style={{ color: NUIT }}>Parcourir par secteur</p>
        <div className="mt-3 grid grid-cols-2 gap-2 @2xl:grid-cols-4 @5xl:grid-cols-7">
          {parSecteur.map(({ s, n }) => (
            <button
              key={s}
              onClick={() => { setSecteur(secteur === s ? null : s); allerAuxOffres(); }}
              className={`flex min-h-16 flex-col justify-between rounded-2xl p-3 text-left transition-colors ${secteur === s ? "text-white" : "bg-doux hover:bg-ligne"}`}
              style={secteur === s ? { background: NUIT } : undefined}
            >
              <span className="text-[13.5px] font-semibold">{s}</span>
              <span className={`text-[12px] ${secteur === s ? "text-white/70" : "text-gris"}`}>{n * 41} offres</span>
            </button>
          ))}
        </div>
      </section>

      {/* Offres */}
      <section id="tremplin-offres" className="scroll-mt-2 px-4 py-8 @3xl:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[15px] font-semibold" style={{ color: NUIT }}>Offres récentes</p>
          <p className="text-[12.5px] text-gris">
            {liste.length} offre{liste.length > 1 ? "s" : ""}{secteur ? ` · ${secteur}` : ""}{region !== "Toutes" ? ` · ${region}` : ""}
            {(secteur || region !== "Toutes" || q) && (
              <button onClick={() => { setSecteur(null); setRegion("Toutes"); setQ(""); }} className="ml-2 font-medium underline underline-offset-2">Tout afficher</button>
            )}
          </p>
        </div>
        <ul className="mt-3 grid gap-3 @3xl:grid-cols-2">
          <AnimatePresence initial={false}>
            {liste.map((o) => (
              <motion.li key={o.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <button onClick={() => setOffre(o)} className="flex w-full gap-3 rounded-2xl bg-white p-4 text-left ring-1 ring-ligne transition-shadow hover:shadow-[0_14px_30px_-18px_rgb(11_46_111/0.45)]">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl text-[14px] font-bold text-white" style={{ background: couleurEmployeur(o.employeur) }}>{initiales(o.employeur)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[15px] font-semibold tracking-[-0.02em]">{o.titre}</span>
                      {o.publiee === "Aujourd'hui" && <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: `${AMBRE}26`, color: "#8a5a00" }}>Nouveau</span>}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-gris">{o.employeur} · {o.region}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px]">
                      <span className="rounded-full bg-doux px-2 py-0.5 font-medium">{o.contrat}</span>
                      <span className="rounded-full bg-doux px-2 py-0.5">{o.secteur}</span>
                      <span className="ml-auto text-gris">{envoyes.includes(o.id) ? <span className="font-medium text-succes">Candidature envoyée</span> : o.publiee}</span>
                    </span>
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      {/* Employeurs */}
      <section className="mx-4 mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl p-6 @3xl:mx-10 @3xl:flex-row @3xl:items-center" style={{ background: `${AMBRE}1f` }}>
        <div>
          <p className="text-[17px] font-bold tracking-[-0.02em]" style={{ color: NUIT }}>Vous recrutez&nbsp;?</p>
          <p className="mt-1 text-[13.5px] text-encre/70">Publiez une offre : l&apos;agence vérifie l&apos;employeur et vous transmet les candidatures.</p>
        </div>
        <span className="inline-flex min-h-11 items-center rounded-full px-5 text-[13.5px] font-semibold text-white" style={{ background: NUIT }}>Publier une offre</span>
      </section>
      <div className="flex justify-center pb-8"><BadgeDemo /></div>

      {/* Fiche de l'offre et candidature */}
      <Panneau ouvert={!!offre} fermer={() => setOffre(null)} titre="Détail de l'offre">
        {offre && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postuler(offre, nom.trim() || "Jeune candidat");
              setEnvoyes((l) => [...l, offre.id]);
              setOffre(null);
            }}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl text-[14px] font-bold text-white" style={{ background: couleurEmployeur(offre.employeur) }}>{initiales(offre.employeur)}</span>
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.02em]">{offre.titre}</p>
                <p className="text-[13px] text-gris">{offre.employeur} · {offre.region}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 text-[12px]">
              <span className="rounded-full bg-doux px-2.5 py-1 font-medium">{offre.contrat}</span>
              <span className="rounded-full bg-doux px-2.5 py-1">{offre.secteur}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-succes/10 px-2.5 py-1 font-medium text-succes"><ShieldCheck className="size-3.5" />Employeur vérifié</span>
            </div>
            <p className="mt-5 text-[13px] font-semibold">Vos missions</p>
            <ul className="mt-2 space-y-1.5 text-[13.5px] text-encre/80">
              {(MISSIONS[offre.secteur] || MISSIONS.Commerce).map((m) => <li key={m} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: AMBRE }} />{m}</li>)}
            </ul>
            {envoyes.includes(offre.id) ? (
              <p className="mt-6 rounded-xl bg-succes/10 p-3 text-center text-[13.5px] font-medium text-succes">Vous avez déjà postulé à cette offre.</p>
            ) : (
              <>
                <label htmlFor="nom-demo" className="mt-6 block text-[13px] font-semibold">Votre nom</label>
                <div className="mt-2 flex min-h-12 items-center gap-2 rounded-xl bg-doux px-3 focus-within:shadow-[inset_0_0_0_1.5px_#0b2e6f]">
                  <UserRound className="size-4 text-gris" />
                  <input id="nom-demo" value={nom} onChange={(e) => setNom(e.target.value.slice(0, 40))} placeholder="Prénom et nom" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
                </div>
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-gris-clair/70 p-3 text-[12.5px] text-gris"><FileCheck2 className="size-4" />CV joint depuis votre profil (démonstration).</div>
                <button type="submit" className="mt-5 min-h-12 w-full rounded-full text-[15px] font-semibold" style={{ background: AMBRE, color: NUIT }}>Envoyer ma candidature</button>
                <p className="mt-2 text-center text-[11.5px] text-gris">Démonstration : rien n&apos;est envoyé ni enregistré.</p>
              </>
            )}
          </form>
        )}
      </Panneau>
      <AnimatePresence>
        {envoyes.length > 0 && (
          <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={ressort} className="sticky bottom-4 z-10 mx-auto mb-4 flex w-fit items-center gap-3 rounded-full py-2 pl-4 pr-2 text-[13px] text-white shadow-2xl" style={{ background: NUIT }}>
            Candidature reçue par l&apos;agence
            <button onClick={versAgence} className="min-h-9 rounded-full px-3.5 text-[12.5px] font-semibold" style={{ background: AMBRE, color: NUIT }}>
              Voir côté agence
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
