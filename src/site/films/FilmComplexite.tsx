"use client";

// Film 01 — « De la complexité à la clarté ».
// Plan 1 : de vrais objets (dossiers, documents, agendas, messages) flottent à
// plusieurs profondeurs ; la caméra avance. Plan 2 : ils sont aspirés vers un
// noyau. Plan 3 : la plateforme en sort, couchée en perspective, et se redresse
// face à nous. Plan 4 : les données se remplissent, puis une nouvelle demande
// arrive en direct et un dossier passe de « À vérifier » à « Validée ».
// Mesures en cqw (largeur de scène). Données fictives mais cohérentes entre elles :
// les 12 semaines du graphique totalisent les 1 248 demandes du trimestre.

import { motion, useTransform, type MotionValue } from "motion/react";
import { LayoutDashboard, Inbox, Users, MapPin, ChartColumn, Settings, Search, Plus, ArrowUpRight, ArrowDownRight, Bell } from "lucide-react";
import FilmDefilant, { type EtapeFilm } from "./FilmDefilant";
import { Objet3D, type NomObjet } from "../ui/Objets3D";

const ETAPES: EtapeFilm[] = [
  { de: 0, a: 0.22, texte: "Des dossiers, des formulaires, des tableaux. Partout, et nulle part." },
  { de: 0.22, a: 0.46, texte: "Nous rassemblons chaque information au même endroit." },
  { de: 0.46, a: 0.72, texte: "Une plateforme prend forme : chaque demande suit son chemin." },
  { de: 0.72, a: 1, texte: "Une vue claire, du terrain jusqu'à la direction." },
];

// Départ en cqw, profondeur z (0 = devant, 1 = loin), rotation de départ.
type Obj = { nom: NomObjet; x: number; y: number; z: number; r: number };
const OBJETS: Obj[] = [
  { nom: "dossier", x: 9, y: 8, z: 0.15, r: -12 },
  { nom: "fichier-texte", x: 28, y: 30, z: 0.55, r: 10 },
  { nom: "calendrier", x: 76, y: 6, z: 0.35, r: 9 },
  { nom: "discussion", x: 84, y: 33, z: 0.1, r: -8 },
  { nom: "carnet", x: 58, y: 9, z: 0.8, r: -16 },
  { nom: "calculatrice", x: 4, y: 36, z: 0.45, r: 14 },
  { nom: "courrier", x: 64, y: 38, z: 0.6, r: 6 },
  { nom: "fichier", x: 40, y: 4, z: 0.9, r: 18 },
  { nom: "graphique", x: 18, y: 18, z: 0.85, r: -6 },
  { nom: "cadenas", x: 47, y: 40, z: 0.25, r: -14 },
];
const CENTRE = { x: 50, y: 25 };

export default function FilmComplexite() {
  return (
    <FilmDefilant
      id="film-complexite"
      surtitre="Plateformes et processus"
      message={<>Nous concevons des plateformes numériques qui structurent vos opérations, vos données et vos <span className="accent-serif text-bleu">processus</span>.</>}
      etapes={ETAPES}
      hauteur={340}
      mention="Illustration, données fictives"
    >
      {(p) => <Scene p={p} />}
    </FilmDefilant>
  );
}

function Scene({ p }: { p: MotionValue<number> }) {
  // La « caméra » avance dans le nuage d'objets, puis se stabilise.
  const camera = useTransform(p, [0, 0.24], [0.92, 1.06]);
  const fond = useTransform(p, [0, 0.45, 1], ["#f3f4f8", "#e9effc", "#eef3ff"]);
  // Le noyau qui aspire les objets.
  const noyauS = useTransform(p, [0.16, 0.3, 0.42, 0.48], [0, 1, 1.15, 1.5]);
  const noyauO = useTransform(p, [0.16, 0.24, 0.42, 0.48], [0, 1, 1, 0]);
  const halo = useTransform(p, [0.2, 0.42, 0.52], [0, 0.9, 0]);
  // La plateforme se redresse.
  const plateO = useTransform(p, [0.44, 0.52], [0, 1]);
  const plateX = useTransform(p, [0.44, 0.7], [58, 0], { ease: (t) => 1 - Math.pow(1 - t, 3) });
  const plateS = useTransform(p, [0.44, 0.7], [0.55, 1], { ease: (t) => 1 - Math.pow(1 - t, 3) });
  const plateY = useTransform(p, [0.44, 0.7], ["8cqw", "0cqw"]);
  const rotateX = useTransform(plateX, (v) => `${v}deg`);

  return (
    <motion.div style={{ background: fond }} className="relative aspect-video w-full overflow-hidden rounded-[22px] ring-1 ring-black/5 [container-type:inline-size] [perspective:140cqw]" role="img" aria-label="Animation : des documents épars sont rassemblés et deviennent une plateforme numérique cohérente">
      <motion.div style={{ opacity: halo }} className="absolute inset-0 bg-[radial-gradient(28%_40%_at_50%_45%,rgb(10_92_255/0.35),transparent_70%)]" />

      {/* Plan 1-2 : les objets, à plusieurs profondeurs */}
      <motion.div style={{ scale: camera }} className="absolute inset-0">
        {OBJETS.map((o, i) => <Objet key={o.nom} o={o} p={p} i={i} />)}
      </motion.div>

      {/* Le noyau */}
      <motion.div style={{ scale: noyauS, opacity: noyauO }} className="absolute left-[44cqw] top-[19cqw] w-[12cqw]">
        <Objet3D nom="sphere" taille={220} className="h-auto w-full" />
      </motion.div>

      {/* Plan 3-4 : la plateforme */}
      <motion.div
        style={{ opacity: plateO, scale: plateS, y: plateY, rotateX, transformOrigin: "50% 100%" }}
        className="absolute left-[8cqw] top-[4cqw] h-[46cqw] w-[84cqw] overflow-hidden rounded-[1.6cqw] bg-white shadow-[0_3cqw_6cqw_-2cqw_rgb(6_26_77/0.35)] ring-1 ring-black/5"
      >
        <Plateforme p={p} />
      </motion.div>
    </motion.div>
  );
}

function Objet({ o, p, i }: { o: Obj; p: MotionValue<number>; i: number }) {
  const taille = 11 - o.z * 5.5; // cqw
  const depart = 0.2 + o.z * 0.06 + i * 0.006;
  const fin = 0.42 + i * 0.004;
  const k = useTransform(p, [depart, fin], [0, 1], { ease: (t) => t * t * t });
  // Avant l'aspiration : une dérive lente, plus ample devant (parallaxe).
  const derive = useTransform(p, [0, depart], [0, 1]);
  const ampl = 3 * (1 - o.z) + 0.8;
  const x = useTransform([k, derive], ([a, d]: number[]) => `${o.x + Math.sin(i * 1.9) * ampl * d + (CENTRE.x - taille / 2 - o.x) * a}cqw`);
  const y = useTransform([k, derive], ([a, d]: number[]) => `${o.y + Math.cos(i * 1.4) * ampl * 0.6 * d + (CENTRE.y - taille / 2 - o.y) * a}cqw`);
  const rotate = useTransform([k, derive], ([a, d]: number[]) => o.r * (1 - a) + 8 * Math.sin(i) * d * (1 - a));
  const scale = useTransform(k, [0, 0.7, 1], [1, 0.75, 0.1]);
  const opacity = useTransform(p, [0, 0.05, fin - 0.03, fin], [0.4 + 0.6 * (1 - o.z), 1, 1, 0]);
  const flou = o.z > 0.6 ? `blur(${((o.z - 0.6) * 1.2).toFixed(2)}cqw)` : undefined;
  return (
    <motion.div style={{ x, y, rotate, scale, opacity, width: `${taille}cqw`, zIndex: Math.round((1 - o.z) * 10) }} className="absolute left-0 top-0">
      <div style={{ filter: flou }}>
        <Objet3D nom={o.nom} taille={200} className="h-auto w-full" />
      </div>
    </motion.div>
  );
}

// ——— L'écran final : un vrai tableau de bord de suivi des demandes ———

const SEMAINES = ["S37", "S38", "S39", "S40", "S41", "S42", "S43", "S44", "S45", "S46", "S47", "S48"];
const RECUES = [78, 84, 81, 92, 97, 95, 104, 110, 108, 121, 136, 142]; // total : 1 248
const TRAITEES = [70, 79, 80, 85, 93, 94, 98, 104, 107, 113, 122, 128];

type Statut = "Nouvelle" | "Validée" | "Transmise" | "À vérifier";
const DEMANDES: { nom: string; init: string; objet: string; antenne: string; statut: Statut; quand: string; teinte: string }[] = [
  { nom: "Aminata Traoré", init: "AT", objet: "Inscription", antenne: "Kayes", statut: "Nouvelle", quand: "À l'instant", teinte: "#0a5cff" },
  { nom: "Moussa Coulibaly", init: "MC", objet: "Renouvellement", antenne: "Bamako", statut: "Validée", quand: "il y a 12 min", teinte: "#5d6474" },
  { nom: "Fatoumata Keïta", init: "FK", objet: "Attestation", antenne: "Ségou", statut: "À vérifier", quand: "il y a 34 min", teinte: "#12a150" },
  { nom: "Ibrahim Diarra", init: "ID", objet: "Inscription", antenne: "Sikasso", statut: "Transmise", quand: "il y a 1 h", teinte: "#9a5b00" },
  { nom: "Kadiatou Sangaré", init: "KS", objet: "Réclamation", antenne: "Mopti", statut: "Validée", quand: "il y a 2 h", teinte: "#6e56cf" },
];
const RANG = 3.85; // hauteur d'une ligne de la liste, en cqw

function Plateforme({ p }: { p: MotionValue<number> }) {
  return (
    <>
      {/* Barre du navigateur */}
      <div className="flex h-[3.4cqw] items-center gap-[0.6cqw] border-b border-ligne bg-[#f6f6f8] px-[1.4cqw]">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-[0.8cqw] rounded-full" style={{ background: c }} />)}
        <span className="mx-auto flex h-[1.8cqw] w-[26cqw] items-center justify-center rounded-[0.5cqw] bg-white text-[0.95cqw] text-gris">suivi.votre-organisation.ml</span>
      </div>

      {/* Barre latérale */}
      <div className="absolute bottom-0 left-0 top-[3.4cqw] flex w-[14cqw] flex-col border-r border-ligne bg-[#fafafc] p-[1.2cqw]">
        <div className="mb-[1.6cqw] flex items-center gap-[0.7cqw]">
          <span className="grid size-[2cqw] place-items-center rounded-[0.5cqw] bg-bleu text-[1cqw] font-bold text-white">S</span>
          <span className="leading-tight">
            <span className="block text-[1.1cqw] font-semibold">Suivi</span>
            <span className="block text-[0.8cqw] text-gris">Direction régionale</span>
          </span>
        </div>
        {([["Tableau de bord", LayoutDashboard, ""], ["Demandes", Inbox, "312"], ["Usagers", Users, ""], ["Antennes", MapPin, "5"], ["Rapports", ChartColumn, ""], ["Réglages", Settings, ""]] as const).map(([t, Icone, n], i) => (
          <div key={t} className={`mb-[0.35cqw] flex items-center gap-[0.7cqw] rounded-[0.6cqw] px-[0.8cqw] py-[0.55cqw] text-[1cqw] ${i === 0 ? "bg-bleu-pale font-medium text-bleu" : "text-gris"}`}>
            <Icone className="size-[1.2cqw] shrink-0" />{t}
            {n && <span className="chiffres ml-auto rounded-full bg-white px-[0.5cqw] text-[0.8cqw] text-gris ring-1 ring-ligne">{n}</span>}
          </div>
        ))}
        <div className="mt-auto flex items-center gap-[0.7cqw] border-t border-ligne pt-[1cqw]">
          <span className="grid size-[2.2cqw] shrink-0 place-items-center rounded-full bg-encre text-[0.85cqw] font-semibold text-white">AD</span>
          <span className="leading-tight">
            <span className="block text-[0.95cqw] font-medium">Awa Diallo</span>
            <span className="block text-[0.8cqw] text-gris">Cheffe de service</span>
          </span>
        </div>
      </div>

      {/* En-tête de la page */}
      <Apparait p={p} debut={0.55} x={15.6} className="top-[4.5cqw] flex h-[4cqw] w-[66.8cqw] items-center gap-[1cqw]">
        <div className="mr-auto leading-tight">
          <p className="text-[1.65cqw] font-semibold tracking-[-0.03em]">Tableau de bord</p>
          <p className="text-[0.9cqw] text-gris">4e trimestre · du 7 septembre au 29 novembre 2026</p>
        </div>
        <span className="flex h-[2.4cqw] w-[15cqw] items-center gap-[0.6cqw] rounded-[0.7cqw] bg-doux px-[0.9cqw] text-[0.9cqw] text-gris-clair">
          <Search className="size-[1cqw]" />Rechercher un dossier
        </span>
        <span className="relative grid size-[2.4cqw] place-items-center rounded-[0.7cqw] ring-1 ring-ligne">
          <Bell className="size-[1.1cqw] text-gris" />
          <Pastille p={p} />
        </span>
        <span className="flex h-[2.4cqw] items-center gap-[0.4cqw] rounded-[0.7cqw] bg-bleu px-[1cqw] text-[0.95cqw] font-medium text-white">
          <Plus className="size-[1cqw]" />Nouvelle demande
        </span>
      </Apparait>

      {/* Indicateurs */}
      <Indicateur p={p} debut={0.58} x={15.6} titre="Demandes reçues" valeur={1248} tendance="+12 % vs T3" fleche="haut">
        <MiniCourbe p={p} />
      </Indicateur>
      <Indicateur p={p} debut={0.6} x={32.6} titre="En traitement" valeur={312} tendance="dont 41 en attente de pièces">
        <Repartition p={p} />
      </Indicateur>
      <Indicateur p={p} debut={0.62} x={49.6} titre="Délai moyen" valeur={4.2} decimales={1} suffixe=" j" tendance="−1,3 j vs T3" fleche="bas">
        <span className="rounded-full bg-doux px-[0.6cqw] py-[0.15cqw] text-[0.75cqw] text-gris">Objectif 5 j</span>
      </Indicateur>
      <Indicateur p={p} debut={0.64} x={66.6} titre="Dans les délais" valeur={86} suffixe=" %" tendance="+4 pts vs T3" fleche="haut">
        <Jauge p={p} />
      </Indicateur>

      {/* Graphique */}
      <Carte p={p} debut={0.66} x={15.6} className="top-[19.4cqw] h-[25cqw] w-[38.6cqw]">
        <div className="flex items-center gap-[1cqw]">
          <p className="mr-auto text-[1.1cqw] font-semibold">Demandes par semaine</p>
          <span className="flex items-center gap-[0.4cqw] text-[0.85cqw] text-gris"><span className="size-[0.75cqw] rounded-[0.2cqw] bg-bleu" />Reçues</span>
          <span className="flex items-center gap-[0.4cqw] text-[0.85cqw] text-gris"><span className="h-[0.2cqw] w-[1.1cqw] rounded-full bg-encre" />Traitées</span>
        </div>
        <Graphique p={p} />
      </Carte>

      {/* Dernières demandes */}
      <Carte p={p} debut={0.68} x={55.6} className="top-[19.4cqw] h-[25cqw] w-[26.8cqw]">
        <div className="flex items-center">
          <p className="mr-auto text-[1.1cqw] font-semibold">Dernières demandes</p>
          <span className="flex items-center gap-[0.2cqw] text-[0.85cqw] font-medium text-bleu">Tout voir<ArrowUpRight className="size-[0.9cqw]" /></span>
        </div>
        <Liste p={p} />
      </Carte>
    </>
  );
}

function Apparait({ p, debut, x, className, children }: { p: MotionValue<number>; debut: number; x: number; className: string; children: React.ReactNode }) {
  const o = useTransform(p, [debut, debut + 0.06], [0, 1]);
  const y = useTransform(p, [debut, debut + 0.06], ["1cqw", "0cqw"]);
  return <motion.div style={{ opacity: o, y, left: `${x}cqw` }} className={`absolute ${className}`}>{children}</motion.div>;
}

function Carte(props: { p: MotionValue<number>; debut: number; x: number; className: string; children: React.ReactNode }) {
  return <Apparait {...props} className={`rounded-[1cqw] bg-white p-[1.3cqw] shadow-[0_0.4cqw_1.2cqw_-0.6cqw_rgb(10_30_80/0.12)] ring-1 ring-ligne ${props.className}`} />;
}

function Indicateur({ p, debut, x, titre, valeur, decimales = 0, suffixe = "", tendance, fleche, children }: {
  p: MotionValue<number>; debut: number; x: number; titre: string; valeur: number; decimales?: number; suffixe?: string; tendance: string; fleche?: "haut" | "bas"; children: React.ReactNode;
}) {
  const v = useTransform(p, [0.72, 0.88], [0, valeur], { clamp: true });
  const texte = useTransform(v, (n) => `${n.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales })}${suffixe}`);
  const tendO = useTransform(p, [0.85, 0.9], [0, 1]);
  const Fleche = fleche === "bas" ? ArrowDownRight : ArrowUpRight;
  return (
    <Carte p={p} debut={debut} x={x} className="top-[9.6cqw] h-[8.6cqw] w-[15.8cqw]">
      <p className="text-[0.95cqw] text-gris">{titre}</p>
      <motion.p className="chiffres mt-[0.6cqw] text-[2.3cqw] font-semibold leading-none tracking-[-0.03em]">{texte}</motion.p>
      <motion.p style={{ opacity: tendO }} className={`mt-[0.7cqw] flex items-center gap-[0.2cqw] whitespace-nowrap text-[0.8cqw] font-medium ${fleche ? "text-succes" : "text-gris"}`}>
        {fleche && <Fleche className="size-[0.9cqw]" />}{tendance}
      </motion.p>
      <div className="absolute right-[1.2cqw] top-[1.1cqw]">{children}</div>
    </Carte>
  );
}

function Pastille({ p }: { p: MotionValue<number> }) {
  const s = useTransform(p, [0.88, 0.91], [0, 1], { clamp: true });
  return <motion.span style={{ scale: s }} className="absolute right-[0.35cqw] top-[0.35cqw] size-[0.6cqw] rounded-full bg-alerte ring-[0.15cqw] ring-white" />;
}

function MiniCourbe({ p }: { p: MotionValue<number> }) {
  const l = useTransform(p, [0.74, 0.88], [0, 1], { clamp: true });
  const pts = RECUES.map((v, i) => `${(i / 11) * 60},${24 - ((v - 70) / 80) * 22}`).join(" ");
  return (
    <svg viewBox="-2 -2 64 28" className="h-[2.2cqw] w-[5cqw]" aria-hidden>
      <motion.polyline points={pts} fill="none" stroke="#0a5cff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: l }} />
    </svg>
  );
}

function Repartition({ p }: { p: MotionValue<number> }) {
  // 312 dossiers : 168 en instruction, 103 en validation, 41 en attente de pièces.
  const parts: [number, string][] = [[168, "#0a5cff"], [103, "#9cc0ff"], [41, "#f59e0b"]];
  const k = useTransform(p, [0.74, 0.88], [0, 1], { clamp: true });
  return (
    <motion.div style={{ scaleX: k }} className="flex h-[0.7cqw] w-[5cqw] origin-left gap-[0.15cqw] overflow-hidden rounded-full">
      {parts.map(([n, c]) => <span key={c} style={{ flex: n, background: c }} className="h-full" />)}
    </motion.div>
  );
}

function Jauge({ p }: { p: MotionValue<number> }) {
  const l = useTransform(p, [0.72, 0.88], [0, 0.86], { clamp: true });
  return (
    <svg viewBox="0 0 36 36" className="size-[3cqw] -rotate-90" aria-hidden>
      <circle cx="18" cy="18" r="14" fill="none" stroke="#e8e8ed" strokeWidth="5" />
      <motion.circle cx="18" cy="18" r="14" fill="none" stroke="#12a150" strokeWidth="5" strokeLinecap="round" style={{ pathLength: l }} />
    </svg>
  );
}

// Graphique en barres (reçues) et courbe (traitées). Repère : x 30→356, y 160 (0) → 10 (160).
const GX = 30, GL = 326, GY = 160, GH = 150, MAX = 160;
const yDe = (v: number) => GY - (v / MAX) * GH;
const pas = GL / 12;

function Graphique({ p }: { p: MotionValue<number> }) {
  const l = useTransform(p, [0.76, 0.9], [0, 1], { clamp: true });
  const bulle = useTransform(p, [0.9, 0.93], [0, 1], { clamp: true });
  const ligne = TRAITEES.map((v, i) => `${i ? "L" : "M"}${(GX + pas * i + pas / 2).toFixed(1)} ${yDe(v).toFixed(1)}`).join(" ");
  const xDernier = GX + pas * 11 + pas / 2;
  return (
    <svg viewBox="0 0 360 182" className="mt-[1cqw] block w-full" aria-hidden>
      {[0, 40, 80, 120, 160].map((v) => (
        <g key={v}>
          <line x1={GX} x2={356} y1={yDe(v)} y2={yDe(v)} stroke="#e8e8ed" strokeWidth="1" strokeDasharray={v ? "3 4" : undefined} />
          <text x={GX - 6} y={yDe(v) + 3.5} textAnchor="end" fontSize="9.5" fill="#a1a1a6" className="chiffres">{v}</text>
        </g>
      ))}
      {RECUES.map((v, i) => <Barre key={i} p={p} i={i} v={v} />)}
      {SEMAINES.map((s, i) => (
        <text key={s} x={GX + pas * i + pas / 2} y={GY + 15} textAnchor="middle" fontSize="9.5" fill={i === 11 ? "#0b0b0f" : "#a1a1a6"} fontWeight={i === 11 ? 600 : 400}>{s}</text>
      ))}
      <motion.path d={ligne} fill="none" stroke="#0b0b0f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: l }} />
      <motion.g style={{ opacity: bulle }}>
        <circle cx={xDernier} cy={yDe(128)} r="3.6" fill="#fff" stroke="#0b0b0f" strokeWidth="2" />
        <rect x={xDernier - 150} y={yDe(142) - 4} width="136" height="40" rx="7" fill="#0b0b0f" />
        <text x={xDernier - 140} y={yDe(142) + 10} fontSize="9.5" fill="#a1a1a6">Semaine 48</text>
        <text x={xDernier - 140} y={yDe(142) + 26} fontSize="10.5" fill="#fff" fontWeight={600} className="chiffres">142 reçues · 128 traitées</text>
      </motion.g>
    </svg>
  );
}

function Barre({ p, i, v }: { p: MotionValue<number>; i: number; v: number }) {
  const h = useTransform(p, [0.72 + i * 0.008, 0.8 + i * 0.008], [0, 1], { clamp: true });
  const largeur = pas * 0.5;
  return (
    <motion.rect
      x={GX + pas * i + (pas - largeur) / 2}
      y={yDe(v)}
      width={largeur}
      height={GY - yDe(v)}
      rx="3"
      fill="#0a5cff"
      fillOpacity={i === 11 ? 1 : 0.2}
      style={{ scaleY: h, transformBox: "fill-box", transformOrigin: "50% 100%" }}
    />
  );
}

// La liste : quatre demandes, puis une nouvelle arrive en tête et pousse les autres.
function Liste({ p }: { p: MotionValue<number> }) {
  const decale = useTransform(p, [0.875, 0.915], [-RANG, 0], { clamp: true });
  return (
    <div className="relative mt-[0.8cqw] overflow-hidden" style={{ height: `${RANG * 5}cqw` }}>
      {DEMANDES.map((d, i) => <LigneDemande key={d.nom} p={p} i={i} d={d} decale={decale} />)}
    </div>
  );
}

function LigneDemande({ p, i, d, decale }: { p: MotionValue<number>; i: number; d: (typeof DEMANDES)[number]; decale: MotionValue<number> }) {
  const nouvelle = i === 0;
  const o = useTransform(p, nouvelle ? [0.915, 0.94] : [0.72 + i * 0.025, 0.77 + i * 0.025], [0, 1], { clamp: true });
  const y = useTransform(decale, (v) => `${i * RANG + (nouvelle ? 0 : v)}cqw`);
  const surligne = useTransform(p, [0.915, 0.94, 1], [0, 1, 0.55], { clamp: true });
  const bascule = useTransform(p, [0.94, 0.97], [0, 1], { clamp: true });
  const avant = useTransform(bascule, (b) => 1 - b);
  return (
    <motion.div style={{ opacity: o, y, height: `${RANG}cqw` }} className="absolute inset-x-0 top-0 flex items-center gap-[0.8cqw] border-b border-ligne/70 px-[0.5cqw]">
      {nouvelle && <motion.span style={{ opacity: surligne }} className="absolute inset-0 -z-0 rounded-[0.6cqw] bg-bleu-pale" />}
      <span className="relative grid shrink-0 place-items-center rounded-full text-[0.8cqw] font-semibold text-white" style={{ background: d.teinte, height: `${RANG - 1.5}cqw`, width: `${RANG - 1.5}cqw` }}>{d.init}</span>
      <span className="relative min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[0.95cqw] font-medium">{d.nom}</span>
        <span className="block truncate text-[0.8cqw] text-gris">{d.objet} · {d.antenne}</span>
      </span>
      <span className="relative flex flex-col items-end gap-[0.25cqw] leading-none">
        {d.statut === "À vérifier" ? (
          <span className="relative">
            <motion.span style={{ opacity: avant }} className="block"><Puce statut="À vérifier" /></motion.span>
            <motion.span style={{ opacity: bascule }} className="absolute right-0 top-0"><Puce statut="Validée" /></motion.span>
          </span>
        ) : <Puce statut={d.statut} />}
        <span className="text-[0.72cqw] text-gris-clair">{d.quand}</span>
      </span>
    </motion.div>
  );
}

function Puce({ statut }: { statut: Statut }) {
  const c = statut === "Validée" ? "bg-succes/12 text-succes" : statut === "Transmise" ? "bg-doux text-gris" : statut === "Nouvelle" ? "bg-bleu text-white" : "bg-attention/15 text-[#9a5b00]";
  return <span className={`inline-block whitespace-nowrap rounded-full px-[0.65cqw] py-[0.25cqw] text-[0.78cqw] font-medium ${c}`}>{statut}</span>;
}
