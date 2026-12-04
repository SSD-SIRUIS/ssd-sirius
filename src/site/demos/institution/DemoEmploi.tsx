"use client";

// Démonstration « Tremplin Jeunes » (agence d'emploi fictive) : deux écrans seulement.
// Côté candidat : la page d'accueil du portail. Côté agence : son tableau de bord.
// Une candidature envoyée côté candidat arrive aussitôt côté agence.
// Photos : Unsplash. Régions réelles, chiffres et personnes inventés.

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowRight, Check, MapPin, Search } from "lucide-react";
import { BadgeDemo, Courbe, Interrupteur, NombreAnime, ToastZone, nombre, ressort, useToast } from "../commun";
import { MOIS, PAYS, statsPour, type Pays } from "./donnees";

const NUIT = "#0b2e6f";
const NUIT_PROFOND = "#071d47";
const AMBRE = "#f5a524";
const u = (id: string, w: number, h = w) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;

const SECTEURS_PHOTO = [
  { nom: "Bureau et numérique", cle: ["Numérique"], photo: "1758876201901-68f8f413bf4c" },
  { nom: "BTP et énergie", cle: ["BTP", "Énergie"], photo: "1621905251918-48416bd8575a" },
  { nom: "Agriculture", cle: ["Agriculture"], photo: "1741874299706-2b8e16839aaa" },
  { nom: "Santé", cle: ["Santé"], photo: "1576091160399-112ba8d25d1d" },
];

// Quatre offres, chacune chez un employeur qui a du sens pour le métier.
type Offre = { titre: string; employeur: string; sigle: string; teinte: string; contrat: string; region: number };
const OFFRES: Offre[] = [
  { titre: "Développeur web junior", employeur: "Tech Avenir", sigle: "TA", teinte: "#0b2e6f", contrat: "CDD 12 mois", region: 0 },
  { titre: "Installateur solaire", employeur: "SolairePro", sigle: "SP", teinte: "#b45309", contrat: "Stage qualifiant", region: 1 },
  { titre: "Aide-soignant", employeur: "Clinique Espérance", sigle: "CE", teinte: "#0e7490", contrat: "CDI", region: 0 },
  { titre: "Technicien agricole", employeur: "Coopérative Kènè", sigle: "CK", teinte: "#0a8f5a", contrat: "CDI", region: 3 },
];

type Candidature = {
  id: string;
  nom: string;
  age: number;
  diplome: string;
  poste: string;
  photo?: string;
  quand: string;
  statut: "Nouvelle" | "Entretien" | "Embauchée";
  enDirect?: boolean;
};
const CANDIDATURES: Candidature[] = [
  { id: "c1", nom: "Aïssata Coulibaly", age: 24, diplome: "Licence en informatique", poste: "Développeur web junior", photo: "1573497160825-0d94a2724d40", quand: "il y a 1 h", statut: "Nouvelle" },
  { id: "c2", nom: "Mariam Diallo", age: 23, diplome: "BTS électrotechnique", poste: "Installateur solaire", photo: "1573497019418-b400bb3ab074", quand: "il y a 3 h", statut: "Nouvelle" },
  { id: "c3", nom: "Kadiatou Sanogo", age: 25, diplome: "Master en agronomie", poste: "Technicien agricole", photo: "1612214495858-4f32b96155a7", quand: "hier", statut: "Entretien" },
  { id: "c4", nom: "Rokia Traoré", age: 27, diplome: "Licence en gestion", poste: "Assistant comptable", photo: "1573497491207-618cc224f243", quand: "il y a 2 jours", statut: "Embauchée" },
];

export default function DemoEmploi() {
  const [cote, setCote] = useState<"candidat" | "agence">("candidat");
  const [paysId, setPaysId] = useState("ml");
  const pays = PAYS.find((p) => p.id === paysId)!;
  const [candidatures, setCandidatures] = useState<Candidature[]>(CANDIDATURES);
  const [envoyees, setEnvoyees] = useState<string[]>([]);

  const postuler = (o: Offre) => {
    setEnvoyees((e) => [...e, o.titre]);
    setCandidatures((l) => [
      { id: `n${Date.now()}`, nom: "Vous (démonstration)", age: 24, diplome: "CV déposé en ligne", poste: o.titre, quand: "à l'instant", statut: "Nouvelle", enDirect: true },
      ...l,
    ]);
  };

  return (
    <ToastZone>
      <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
        <div className="flex items-center justify-between gap-2 border-b border-ligne bg-white px-3 py-2 @xl:px-4">
          <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
          <Interrupteur
            id="emploi-cote"
            options={[
              { id: "candidat", label: "Côté candidat" },
              { id: "agence", label: "Côté agence" },
            ]}
            valeur={cote}
            changer={setCote}
          />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cote} className="relative min-h-0 flex-1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            {cote === "candidat" ? (
              <Accueil pays={pays} envoyees={envoyees} postuler={postuler} voirAgence={() => setCote("agence")} />
            ) : (
              <Tableau pays={pays} changerPays={setPaysId} candidatures={candidatures} setCandidatures={setCandidatures} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </ToastZone>
  );
}

function Logo({ taille = 36 }: { taille?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[28%]" style={{ width: taille, height: taille, background: NUIT }}>
      <svg viewBox="0 0 24 24" width={taille * 0.6} height={taille * 0.6} aria-hidden>
        <path d="M4 18h5v-4h5v-4h6" fill="none" stroke={AMBRE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19.5" cy="5.5" r="2.2" fill="#fff" />
      </svg>
    </span>
  );
}


// ============================================================ côté candidat
function Accueil({ pays, envoyees, postuler, voirAgence }: { pays: Pays; envoyees: string[]; postuler: (o: Offre) => void; voirAgence: () => void }) {
  const toast = useToast();
  const stats = useMemo(() => statsPour(pays), [pays]);
  const parSecteur = (cles: string[]) => Math.round(stats.offres * stats.parSecteur.filter((s) => cles.includes(s.secteur)).reduce((a, s) => a + s.part, 0));
  const derniere = envoyees[envoyees.length - 1];

  return (
    <div className="demo-defile h-full" data-lenis-prevent>
      {/* Accueil sombre, à l'identité de l'agence */}
      <div style={{ background: `radial-gradient(120% 90% at 85% 0%, #17489e 0%, ${NUIT} 45%, ${NUIT_PROFOND} 100%)` }} className="text-white">
        <header className="flex items-center justify-between gap-3 px-4 py-3.5 @3xl:px-10">
          <div className="flex items-center gap-2.5">
            <Logo taille={34} />
            <div className="leading-tight">
              <p className="text-[15px] font-bold tracking-[-0.02em]">Tremplin Jeunes</p>
              <p className="text-[11.5px] text-white/60">Agence pour l&apos;emploi des jeunes · {pays.nom}</p>
            </div>
          </div>
          <nav className="hidden items-center gap-7 text-[13.5px] text-white/70 @4xl:flex">
            <span className="font-semibold text-white">Offres</span>
            <span>Formations</span>
            <span>Employeurs</span>
          </nav>
          <span className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full bg-white px-4 text-[13px] font-semibold" style={{ color: NUIT }}>Mon espace</span>
        </header>

        <section className="grid items-center gap-8 px-4 pb-12 pt-6 @3xl:grid-cols-[1.1fr_1fr] @3xl:gap-12 @3xl:px-10 @3xl:pb-16 @3xl:pt-10">
          <div>
            <p className="text-[12.5px] font-semibold" style={{ color: AMBRE }}>{nombre(stats.offres)} offres ouvertes cette semaine</p>
            <h2 className="mt-3 text-[clamp(30px,4.4cqw,54px)] font-bold leading-[1.02] tracking-[-0.045em]">
              Ton premier emploi <span style={{ color: AMBRE }}>commence ici.</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">Des offres vérifiées par nos conseillers, dans toutes les régions. Tu postules en un geste, on t&apos;accompagne jusqu&apos;à l&apos;embauche.</p>
            <div className="mt-7 flex max-w-lg flex-col gap-2 rounded-2xl bg-white p-2 text-encre shadow-[0_24px_60px_-24px_rgb(0_0_0/0.6)] @xl:flex-row @xl:items-center">
              <label className="flex min-h-12 flex-1 items-center gap-2.5 px-3">
                <Search className="size-[18px] text-gris" />
                <input placeholder="Métier, compétence…" aria-label="Métier ou compétence" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
              </label>
              <span className="flex min-h-12 items-center gap-2 border-ligne px-3 text-[14px] text-gris @xl:border-l"><MapPin className="size-4" />{pays.regions[0]}</span>
              <span className="inline-flex min-h-12 items-center justify-center rounded-xl px-5 text-[14px] font-semibold" style={{ background: AMBRE, color: NUIT_PROFOND }}>Rechercher</span>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-[28px]">
              <img src={u("1573496527892-904f897eb744", 900, 760)} alt="Une jeune femme souriante dans un bureau" className="aspect-[9/8] w-full object-cover object-top" />
            </div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...ressort, delay: 0.25 }} className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-4 text-encre shadow-[0_24px_50px_-18px_rgb(0_0_0/0.55)] @3xl:-left-8 @3xl:bottom-10">
              <span className="grid size-10 place-items-center rounded-full bg-succes text-white"><Check className="size-5" strokeWidth={3} /></span>
              <div>
                <p className="text-[13px] font-semibold">Embauchée en 3 semaines</p>
                <p className="text-[12px] text-gris">Assistante comptable · {pays.capitale}</p>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* Offres du jour */}
      <section className="px-4 pt-14 @3xl:px-10">
        <div className="flex items-end justify-between">
          <h3 className="text-[22px] font-bold tracking-[-0.03em]">Offres publiées aujourd&apos;hui</h3>
          <span className="hidden items-center gap-1 text-[13px] font-semibold @xl:inline-flex" style={{ color: NUIT }}>Toutes les offres <ArrowRight className="size-4" /></span>
        </div>
        <ul className="mt-5 grid grid-cols-1 gap-3 @4xl:grid-cols-2">
          {OFFRES.map((o) => {
            const fait = envoyees.includes(o.titre);
            return (
              <li key={o.titre} className="flex min-w-0 items-center gap-3 rounded-[22px] @xl:gap-4 border border-ligne p-4 transition-shadow hover:shadow-[0_12px_30px_-16px_rgb(0_0_0/0.25)]">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-[14px] font-bold text-white" style={{ background: o.teinte }}>{o.sigle}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">{o.titre}</p>
                  <p className="truncate text-[12.5px] text-gris">{o.employeur} · {pays.regions[o.region]}</p>
                  <span className="mt-1.5 inline-flex rounded-full bg-doux px-2 py-0.5 text-[11.5px] font-medium text-encre/75">{o.contrat}</span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { if (!fait) { postuler(o); toast(`Candidature envoyée à ${o.employeur}`); } }}
                  className="min-h-11 shrink-0 rounded-full px-4 text-[13px] font-semibold transition-colors"
                  style={fait ? { background: "#e7f6ee", color: "#067a46" } : { background: NUIT, color: "#fff" }}
                >
                  {fait ? "Envoyée" : "Postuler"}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Secteurs */}
      <section className="px-4 pt-14 @3xl:px-10">
        <h3 className="text-[22px] font-bold tracking-[-0.03em]">Par secteur</h3>
        <ul className="mt-5 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          {SECTEURS_PHOTO.map((s) => (
            <li key={s.nom} className="group relative overflow-hidden rounded-[22px]">
              <img src={u(s.photo, 600, 700)} alt="" className="aspect-[6/7] w-full object-cover transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-white">
                <p className="text-[15px] font-semibold leading-tight">{s.nom}</p>
                <p className="mt-0.5 text-[12px] text-white/75">{parSecteur(s.cle)} offres</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Employeurs */}
      <section className="px-4 py-14 @3xl:px-10">
        <div className="grid overflow-hidden rounded-[28px] text-white @3xl:grid-cols-2" style={{ background: NUIT }}>
          <div className="flex flex-col justify-center p-7 @3xl:p-12">
            <p className="text-[12.5px] font-semibold" style={{ color: AMBRE }}>Employeurs</p>
            <p className="mt-2 text-[clamp(22px,2.6cqw,30px)] font-bold leading-tight tracking-[-0.03em]">Vous recrutez&nbsp;? Publiez votre offre, nous présélectionnons les profils.</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/70">Gratuit pour les entreprises et les coopératives. Réponse de nos conseillers sous 48 h.</p>
            <span className="mt-6 inline-flex min-h-12 w-fit items-center gap-2 rounded-full px-5 text-[14px] font-semibold" style={{ background: AMBRE, color: NUIT_PROFOND }}>Publier une offre <ArrowRight className="size-4" /></span>
          </div>
          <img src={u("1688841747582-41097036109d", 900, 640)} alt="Un ingénieur en tenue de chantier" className="aspect-[4/3] h-full w-full object-cover @3xl:aspect-auto" />
        </div>
      </section>

      <footer className="border-t border-ligne px-4 py-6 text-[12.5px] text-gris @3xl:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Logo taille={22} /> Tremplin Jeunes · {pays.regions.length} antennes régionales</span>
          <span>Accueil du lundi au vendredi, 8 h – 17 h</span>
        </div>
      </footer>

      <AnimatePresence>
        {derniere && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={ressort} className="sticky bottom-4 z-30 mx-4 mb-4 @3xl:ml-auto @3xl:mr-6 @3xl:w-[400px]">
            <div className="rounded-3xl p-5 text-white shadow-2xl" style={{ background: NUIT_PROFOND }}>
              <p className="text-[12.5px] text-white/60">Candidature envoyée</p>
              <p className="mt-1 text-[18px] font-bold tracking-[-0.02em]">{derniere}</p>
              <p className="mt-1 text-[13px] text-white/75">Un conseiller étudie ton profil et te rappelle sous 72 h.</p>
              <button onClick={voirAgence} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[13.5px] font-semibold" style={{ color: NUIT }}>
                Voir ce que reçoit l&apos;agence <ArrowRight className="size-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================ côté agence
function Tableau({
  pays,
  changerPays,
  candidatures,
  setCandidatures,
}: {
  pays: Pays;
  changerPays: (id: string) => void;
  candidatures: Candidature[];
  setCandidatures: React.Dispatch<React.SetStateAction<Candidature[]>>;
}) {
  const toast = useToast();
  const s = useMemo(() => statsPour(pays), [pays]);
  const nouvelles = candidatures.filter((c) => c.statut === "Nouvelle").length;
  const regions = s.parRegion.slice(0, 6);
  const maxRegion = regions[0].inscrits;
  const avancer = (c: Candidature) => {
    setCandidatures((l) => l.map((x) => (x.id === c.id ? { ...x, statut: x.statut === "Nouvelle" ? "Entretien" : "Embauchée", enDirect: false } : x)));
    toast(c.statut === "Nouvelle" ? `${c.nom.split(" ")[0]} est convoqué(e) en entretien, par SMS` : "Embauche confirmée : le placement est ajouté au rapport");
  };

  return (
    <div className="flex h-full">
      <aside className="hidden w-60 shrink-0 flex-col p-4 text-white @4xl:flex" style={{ background: NUIT_PROFOND }}>
        <div className="flex items-center gap-2.5 px-1">
          <Logo taille={34} />
          <div className="leading-tight">
            <p className="text-[14px] font-bold tracking-[-0.02em]">Tremplin Jeunes</p>
            <p className="text-[11.5px] text-white/55">Espace agence</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1 text-[13.5px]" aria-label="Menu (aperçu)">
          {["Tableau de bord", "Candidatures", "Offres", "Employeurs", "Rapports"].map((l, i) => (
            <span key={l} className={`flex min-h-10 items-center justify-between rounded-xl px-3 ${i === 0 ? "bg-white/12 font-semibold" : "text-white/55"}`}>
              {l}
              {i === 1 && nouvelles > 0 && <span className="chiffres rounded-full px-1.5 text-[11px] font-bold" style={{ background: AMBRE, color: NUIT_PROFOND }}>{nouvelles}</span>}
            </span>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 rounded-2xl bg-white/8 p-2.5">
          <span className="grid size-9 place-items-center rounded-full text-[12px] font-bold" style={{ background: AMBRE, color: NUIT_PROFOND }}>MS</span>
          <div className="leading-tight">
            <p className="text-[12.5px] font-semibold">Mariétou Sy</p>
            <p className="text-[11px] text-white/55">Conseillère emploi</p>
          </div>
        </div>
      </aside>

      <div className="demo-defile min-w-0 flex-1 bg-[#f5f6f9] p-4 @3xl:p-8" data-lenis-prevent>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[13px] text-gris">Vue nationale</p>
            <h2 className="text-[clamp(22px,2.6cqw,30px)] font-bold tracking-[-0.035em]">L&apos;emploi des jeunes, en direct</h2>
          </div>
          <label className="flex min-h-10 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
            <span className="text-gris">Pays</span>
            <select value={pays.id} onChange={(e) => changerPays(e.target.value)} className="bg-transparent font-semibold outline-none" aria-label="Choisir le pays de la démonstration">
              {PAYS.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          {[
            { l: "Jeunes inscrits", v: s.inscrits, f: nombre, n: `${pays.regions.length} régions couvertes` },
            { l: "Offres ouvertes", v: s.offres, f: nombre, n: "vérifiées par un conseiller" },
            { l: "Jeunes en emploi", v: s.placements, f: nombre, n: `${Math.round((s.placements / s.inscrits) * 100)} % des inscrits` },
            { l: "Part de jeunes femmes", v: s.femmes * 100, f: (x: number) => `${Math.round(x)} %`, n: "parmi les inscrits" },
          ].map((k) => (
            <div key={k.l} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05)] @3xl:p-5">
              <p className="text-[12.5px] text-gris">{k.l}</p>
              <p className="mt-1.5 text-[clamp(20px,2.3cqw,28px)] font-bold tracking-[-0.03em]" style={{ color: NUIT }}>
                <NombreAnime key={`${pays.id}-${k.l}`} valeur={k.v} format={k.f} />
              </p>
              <p className="mt-1 truncate text-[11.5px] text-gris">{k.n}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 @5xl:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <p className="text-[14px] font-semibold">Inscriptions par mois</p>
            <div className="mt-5 h-40" key={pays.id}><Courbe valeurs={s.parMois} couleur={NUIT} hauteur={160} /></div>
            <div className="mt-2 flex justify-between text-[11px] text-gris">{MOIS.map((m) => <span key={m}>{m}</span>)}</div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <p className="text-[14px] font-semibold">Inscrits par région</p>
            <ul className="mt-4 space-y-3">
              {regions.map((r, i) => (
                <li key={`${pays.id}-${r.region}`} className="grid grid-cols-[96px_1fr_48px] items-center gap-3 text-[12.5px]">
                  <span className="truncate">{r.region}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-doux">
                    <motion.span className="block h-full rounded-full" style={{ background: i === 0 ? NUIT : "#9db3dc" }} initial={{ width: 0 }} animate={{ width: `${(r.inscrits / maxRegion) * 100}%` }} transition={{ ...ressort, delay: i * 0.05 }} />
                  </span>
                  <span className="chiffres text-right text-gris">{nombre(r.inscrits)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <p className="text-[14px] font-semibold">Candidatures à traiter</p>
          <ul className="mt-2 divide-y divide-ligne">
            <AnimatePresence initial={false}>
              {candidatures.map((c) => (
                <motion.li layout key={c.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 py-3">
                  {c.photo ? (
                    <img src={u(c.photo, 120)} alt="" className="size-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-full text-[13px] font-bold" style={{ background: AMBRE, color: NUIT_PROFOND }}>Vous</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13.5px] font-semibold">
                      <span className="truncate">{c.nom}</span>
                      {c.enDirect && <span className="shrink-0 rounded-full px-1.5 py-px text-[10.5px] font-bold" style={{ background: AMBRE, color: NUIT_PROFOND }}>Nouveau</span>}
                    </p>
                    <p className="truncate text-[12px] text-gris">{c.poste} · {c.diplome}{c.photo ? ` · ${c.age} ans` : ""}</p>
                  </div>
                  <span className="hidden text-[12px] text-gris @3xl:block">{c.quand}</span>
                  {c.statut === "Embauchée" ? (
                    <span className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-[#e7f6ee] px-3 text-[12.5px] font-semibold text-[#067a46]"><Check className="size-3.5" strokeWidth={3} />Embauché(e)</span>
                  ) : (
                    <button onClick={() => avancer(c)} className="min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold" style={c.statut === "Nouvelle" ? { background: NUIT, color: "#fff" } : { background: "#e8eefb", color: NUIT }}>
                      {c.statut === "Nouvelle" ? "Convoquer" : "Confirmer l'embauche"}
                    </button>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </div>
  );
}
