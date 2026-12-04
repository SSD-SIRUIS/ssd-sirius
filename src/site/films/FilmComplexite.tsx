"use client";

// Film 01 — « De la complexité à la clarté ».
// Des documents, formulaires, tableaux et messages épars convergent vers leur
// place ; une plateforme se forme autour d'eux, ses modules se relient, puis le
// tableau de bord se remplit. Toutes les mesures sont en cqw (largeur de la scène).

import { motion, useTransform, type MotionValue } from "motion/react";
import { FileText, ClipboardList, Table2, MessageSquare, LayoutDashboard, Users, FolderOpen, Settings } from "lucide-react";
import FilmDefilant, { type EtapeFilm } from "./FilmDefilant";

const ETAPES: EtapeFilm[] = [
  { de: 0, a: 0.2, texte: "Des documents, des formulaires, des tableaux. Partout, et nulle part." },
  { de: 0.2, a: 0.5, texte: "Chaque information rejoint sa place." },
  { de: 0.5, a: 0.76, texte: "Les modules se relient : une demande suit son chemin, sans ressaisie." },
  { de: 0.76, a: 1, texte: "Une plateforme lisible, du terrain jusqu'à la direction." },
];

type Frag = { type: "doc" | "form" | "table" | "msg"; x: number; y: number; r: number; fx: number; fy: number };
// Position de départ (éparpillée) et point d'arrivée (centre d'un module), en cqw.
const FRAGMENTS: Frag[] = [
  { type: "doc", x: 4, y: 6, r: -14, fx: 31, fy: 16 },
  { type: "form", x: 30, y: 2, r: 9, fx: 55, fy: 16 },
  { type: "table", x: 70, y: 4, r: -6, fx: 79, fy: 16 },
  { type: "msg", x: 84, y: 22, r: 12, fx: 77, fy: 30 },
  { type: "doc", x: 2, y: 34, r: 8, fx: 77, fy: 38 },
  { type: "table", x: 22, y: 40, r: -10, fx: 41, fy: 36 },
  { type: "form", x: 50, y: 42, r: 15, fx: 77, fy: 46 },
  { type: "msg", x: 44, y: 20, r: -18, fx: 41, fy: 42 },
  { type: "doc", x: 76, y: 42, r: -4, fx: 31, fy: 16 },
  { type: "form", x: 14, y: 18, r: 20, fx: 55, fy: 16 },
];

export default function FilmComplexite() {
  return (
    <FilmDefilant
      id="film-complexite"
      surtitre="Plateformes et processus"
      message={<>Nous concevons des plateformes numériques qui structurent vos opérations, vos données et vos <span className="accent-serif text-bleu">processus</span>.</>}
      etapes={ETAPES}
      hauteur={320}
      mention="Illustration, données fictives"
    >
      {(p) => <Scene p={p} />}
    </FilmDefilant>
  );
}

function Scene({ p }: { p: MotionValue<number> }) {
  const cadre = useTransform(p, [0.42, 0.58], [0, 1]);
  const cadreS = useTransform(p, [0.42, 0.58], [0.96, 1]);
  const fond = useTransform(p, [0, 0.5], ["#f5f5f7", "#eef3ff"]);
  return (
    <motion.div style={{ background: fond }} className="relative aspect-video w-full overflow-hidden rounded-[22px] ring-1 ring-black/5 [container-type:inline-size]" role="img" aria-label="Animation : des documents épars s'organisent en une plateforme numérique cohérente">
      {/* La plateforme qui se forme */}
      <motion.div style={{ opacity: cadre, scale: cadreS }} className="absolute left-[6cqw] top-[4cqw] h-[48.25cqw] w-[88cqw] overflow-hidden rounded-[1.6cqw] bg-white shadow-[0_2cqw_5cqw_-2cqw_rgb(6_26_77/0.25)] ring-1 ring-black/5">
        <div className="flex h-[3.4cqw] items-center gap-[0.6cqw] border-b border-ligne bg-[#f6f6f8] px-[1.4cqw]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-[0.8cqw] rounded-full" style={{ background: c }} />)}
          <span className="mx-auto h-[1.6cqw] w-[24cqw] rounded-[0.5cqw] bg-white" />
        </div>
        <div className="absolute bottom-0 left-0 top-[3.4cqw] w-[14cqw] border-r border-ligne bg-[#fafafc] p-[1.2cqw]">
          <div className="mb-[1.6cqw] h-[1.4cqw] w-[8cqw] rounded-full bg-encre" />
          {[LayoutDashboard, FolderOpen, Users, Settings].map((I, i) => (
            <div key={i} className={`mb-[0.8cqw] flex items-center gap-[0.8cqw] rounded-[0.6cqw] px-[0.8cqw] py-[0.6cqw] ${i === 0 ? "bg-bleu-pale text-bleu" : "text-gris"}`}>
              <I className="size-[1.4cqw]" />
              <span className={`h-[0.8cqw] rounded-full ${i === 0 ? "bg-bleu" : "bg-ligne"}`} style={{ width: `${[6, 5, 6.5, 4.5][i]}cqw` }} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Modules : trois indicateurs, une courbe, une file de dossiers */}
      {[{ x: 22, label: "Dossiers reçus", v: "1 248" }, { x: 46, label: "En traitement", v: "312" }, { x: 70, label: "Traités ce mois", v: "86 %" }].map((k, i) => (
        <Module key={k.label} p={p} debut={0.46 + i * 0.03} className="top-[10.5cqw] h-[11cqw] w-[21cqw]" x={k.x}>
          <p className="text-[1.15cqw] text-gris">{k.label}</p>
          <Nombre p={p} cible={k.v} />
        </Module>
      ))}
      <Module p={p} debut={0.52} className="top-[24cqw] h-[25cqw] w-[45cqw]" x={22}>
        <p className="text-[1.15cqw] text-gris">Demandes par semaine</p>
        <Courbe p={p} />
      </Module>
      <Module p={p} debut={0.55} className="top-[24cqw] h-[25cqw] w-[21cqw]" x={70}>
        <p className="text-[1.15cqw] text-gris">Dernières demandes</p>
        {["Validée", "Transmise", "À vérifier", "Validée"].map((s, i) => <Ligne key={i} p={p} i={i} statut={s} />)}
      </Module>

      {/* Les liaisons entre modules */}
      <svg viewBox="0 0 100 56.25" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {["M32.5 21.5 V24", "M56.5 21.5 C56.5 23 60 23 72 24", "M67 36 H70", "M80.5 21.5 V24"].map((d, i) => (
          <Trait key={d} p={p} d={d} debut={0.6 + i * 0.03} />
        ))}
      </svg>

      {/* Les fragments épars */}
      {FRAGMENTS.map((f, i) => <Fragment key={i} f={f} p={p} i={i} />)}
    </motion.div>
  );
}

function Fragment({ f, p, i }: { f: Frag; p: MotionValue<number>; i: number }) {
  const depart = 0.14 + i * 0.012;
  const fin = 0.42 + i * 0.008;
  const k = useTransform(p, [depart, fin], [0, 1], { ease: (t) => 1 - Math.pow(1 - t, 3) });
  const derive = useTransform(p, [0, depart], [0, 1]);
  const x = useTransform([k, derive], ([a, d]: number[]) => `${f.x + (f.fx - 5 - f.x) * a + Math.sin(i * 1.7) * 1.2 * d * (1 - a)}cqw`);
  const y = useTransform([k, derive], ([a, d]: number[]) => `${f.y + (f.fy - 3 - f.y) * a + Math.cos(i * 1.3) * 1.2 * d * (1 - a)}cqw`);
  const rotate = useTransform(k, [0, 1], [f.r, 0]);
  const scale = useTransform(k, [0, 0.8, 1], [1, 0.8, 0.5]);
  const opacity = useTransform(p, [fin - 0.04, fin + 0.04], [1, 0]);
  return (
    <motion.div style={{ x, y, rotate, scale, opacity }} className="absolute left-0 top-0 w-[10cqw] rounded-[0.8cqw] bg-white p-[0.9cqw] shadow-[0_1cqw_2.4cqw_-1cqw_rgb(0_0_0/0.25)] ring-1 ring-black/5">
      <Contenu type={f.type} />
    </motion.div>
  );
}

function Contenu({ type }: { type: Frag["type"] }) {
  const Icone = { doc: FileText, form: ClipboardList, table: Table2, msg: MessageSquare }[type];
  return (
    <>
      <Icone className="mb-[0.6cqw] size-[1.6cqw] text-gris" />
      {type === "table" ? (
        <div className="grid grid-cols-3 gap-[0.3cqw]">{Array.from({ length: 9 }, (_, j) => <span key={j} className="h-[0.7cqw] rounded-[0.2cqw] bg-ligne" />)}</div>
      ) : type === "form" ? (
        <div className="space-y-[0.5cqw]">{[0, 1, 2].map((j) => <span key={j} className="block h-[1.1cqw] rounded-[0.3cqw] border border-ligne" />)}</div>
      ) : type === "msg" ? (
        <div className="space-y-[0.4cqw]"><span className="block h-[1.2cqw] w-[70%] rounded-full bg-ligne" /><span className="ml-auto block h-[1.2cqw] w-[60%] rounded-full bg-bleu-pale" /></div>
      ) : (
        <div className="space-y-[0.45cqw]">{[90, 100, 75, 85].map((w, j) => <span key={j} className="block h-[0.55cqw] rounded-full bg-ligne" style={{ width: `${w}%` }} />)}</div>
      )}
    </>
  );
}

function Module({ p, debut, x, className, children }: { p: MotionValue<number>; debut: number; x: number; className: string; children: React.ReactNode }) {
  const o = useTransform(p, [debut, debut + 0.06], [0, 1]);
  const y = useTransform(p, [debut, debut + 0.06], ["1.2cqw", "0cqw"]);
  return (
    <motion.div style={{ opacity: o, y, left: `${x}cqw` }} className={`absolute rounded-[1cqw] bg-white p-[1.3cqw] ring-1 ring-ligne ${className}`}>
      {children}
    </motion.div>
  );
}

function Nombre({ p, cible }: { p: MotionValue<number>; cible: string }) {
  const n = parseFloat(cible.replace(/\s/g, ""));
  const suffixe = cible.includes("%") ? " %" : "";
  const texte = useTransform(p, [0.76, 0.95], [0, n], { clamp: true });
  const affiche = useTransform(texte, (v) => `${Math.round(v).toLocaleString("fr-FR")}${suffixe}`);
  return <motion.p className="chiffres mt-[0.6cqw] text-[3cqw] font-semibold tracking-[-0.03em]">{affiche}</motion.p>;
}

function Courbe({ p }: { p: MotionValue<number> }) {
  const l = useTransform(p, [0.78, 0.97], [0, 1], { clamp: true });
  const aire = useTransform(p, [0.85, 0.98], [0, 1], { clamp: true });
  const d = "M0 34 C8 30 12 31 18 26 S30 24 36 20 S48 22 54 15 S66 12 72 9 S84 10 90 5";
  return (
    <svg viewBox="0 0 90 40" className="mt-[1cqw] h-[17cqw] w-full" preserveAspectRatio="none" aria-hidden>
      <motion.path d={`${d} V40 H0 Z`} fill="#0a5cff" style={{ opacity: useTransform(aire, [0, 1], [0, 0.1]) }} />
      <motion.path d={d} fill="none" stroke="#0a5cff" strokeWidth="1.4" vectorEffect="non-scaling-stroke" style={{ pathLength: l }} />
    </svg>
  );
}

function Ligne({ p, i, statut }: { p: MotionValue<number>; i: number; statut: string }) {
  const o = useTransform(p, [0.8 + i * 0.03, 0.85 + i * 0.03], [0, 1]);
  const couleur = statut === "Validée" ? "bg-succes/15 text-succes" : statut === "Transmise" ? "bg-bleu-pale text-bleu" : "bg-attention/15 text-[#9a5b00]";
  return (
    <motion.div style={{ opacity: o }} className="mt-[1cqw] flex items-center justify-between gap-[0.6cqw]">
      <span className="h-[0.8cqw] flex-1 rounded-full bg-ligne" />
      <span className={`rounded-full px-[0.7cqw] py-[0.2cqw] text-[0.95cqw] font-medium ${couleur}`}>{statut}</span>
    </motion.div>
  );
}

function Trait({ p, d, debut }: { p: MotionValue<number>; d: string; debut: number }) {
  const l = useTransform(p, [debut, debut + 0.08], [0, 1], { clamp: true });
  return <motion.path d={d} fill="none" stroke="#0a5cff" strokeWidth="0.35" strokeLinecap="round" style={{ pathLength: l }} />;
}
