"use client";

// Film 01 — « De la complexité à la clarté ».
// Plan 1 : de vrais objets (dossiers, documents, agendas, messages) flottent à
// plusieurs profondeurs ; la caméra avance. Plan 2 : ils sont aspirés vers un
// noyau. Plan 3 : la plateforme en sort, couchée en perspective, et se redresse
// face à nous. Plan 4 : les données se remplissent. Mesures en cqw (largeur de scène).

import { motion, useTransform, type MotionValue } from "motion/react";
import { LayoutDashboard, Users, FolderOpen, Settings } from "lucide-react";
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
  // Les objets qui reviennent devant : sécurité et validation.
  const finO = useTransform(p, [0.84, 0.92], [0, 1]);
  const finY = useTransform(p, [0.84, 1], ["4cqw", "0cqw"]);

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
        <div className="flex h-[3.4cqw] items-center gap-[0.6cqw] border-b border-ligne bg-[#f6f6f8] px-[1.4cqw]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-[0.8cqw] rounded-full" style={{ background: c }} />)}
          <span className="mx-auto flex h-[1.8cqw] w-[26cqw] items-center justify-center rounded-[0.5cqw] bg-white text-[0.95cqw] text-gris">app.votre-organisation.org</span>
        </div>
        <div className="absolute bottom-0 left-0 top-[3.4cqw] w-[14cqw] border-r border-ligne bg-[#fafafc] p-[1.2cqw]">
          <div className="mb-[1.6cqw] flex items-center gap-[0.6cqw]"><span className="size-[1.6cqw] rounded-[0.45cqw] bg-bleu" /><span className="text-[1.1cqw] font-semibold">Suivi</span></div>
          {[["Tableau de bord", LayoutDashboard], ["Dossiers", FolderOpen], ["Usagers", Users], ["Réglages", Settings]].map(([t, I], i) => {
            const Icone = I as typeof Users;
            return (
              <div key={t as string} className={`mb-[0.6cqw] flex items-center gap-[0.7cqw] rounded-[0.6cqw] px-[0.8cqw] py-[0.6cqw] text-[1cqw] ${i === 0 ? "bg-bleu-pale font-medium text-bleu" : "text-gris"}`}>
                <Icone className="size-[1.3cqw]" />{t as string}
              </div>
            );
          })}
        </div>
        {[{ x: 16, label: "Dossiers reçus", v: "1 248" }, { x: 39, label: "En traitement", v: "312" }, { x: 62, label: "Traités ce mois", v: "86 %" }].map((k, i) => (
          <Module key={k.label} p={p} debut={0.58 + i * 0.03} className="top-[6cqw] h-[10.5cqw] w-[21cqw]" x={k.x}>
            <p className="text-[1.15cqw] text-gris">{k.label}</p>
            <Nombre p={p} cible={k.v} />
          </Module>
        ))}
        <Module p={p} debut={0.64} className="top-[18.5cqw] h-[25cqw] w-[44cqw]" x={16}>
          <p className="text-[1.15cqw] text-gris">Demandes par semaine</p>
          <Courbe p={p} />
        </Module>
        <Module p={p} debut={0.67} className="top-[18.5cqw] h-[25cqw] w-[21cqw]" x={62}>
          <p className="text-[1.15cqw] text-gris">Dernières demandes</p>
          {["Validée", "Transmise", "À vérifier", "Validée"].map((s, i) => <Ligne key={i} p={p} i={i} statut={s} />)}
        </Module>
      </motion.div>

      {/* Ce qui revient au premier plan : la sécurité, la validation */}
      <motion.div style={{ opacity: finO, y: finY }} className="absolute bottom-[1cqw] left-[1.5cqw] w-[11cqw]">
        <Objet3D nom="bouclier" taille={180} className="h-auto w-full motion-safe:animate-flotte" />
      </motion.div>
      <motion.div style={{ opacity: finO, y: finY }} className="absolute right-[2cqw] top-[1.5cqw] w-[8cqw]">
        <Objet3D nom="coche" taille={140} className="h-auto w-full motion-safe:animate-flotte [animation-delay:-3s]" />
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
  const texte = useTransform(p, [0.72, 0.9], [0, n], { clamp: true });
  const affiche = useTransform(texte, (v) => `${Math.round(v).toLocaleString("fr-FR")}${suffixe}`);
  return <motion.p className="chiffres mt-[0.6cqw] text-[3cqw] font-semibold tracking-[-0.03em]">{affiche}</motion.p>;
}

function Courbe({ p }: { p: MotionValue<number> }) {
  const l = useTransform(p, [0.72, 0.92], [0, 1], { clamp: true });
  const aire = useTransform(p, [0.8, 0.95], [0, 1], { clamp: true });
  const d = "M0 34 C8 30 12 31 18 26 S30 24 36 20 S48 22 54 15 S66 12 72 9 S84 10 90 5";
  return (
    <svg viewBox="0 0 90 40" className="mt-[1cqw] h-[17cqw] w-full" preserveAspectRatio="none" aria-hidden>
      <motion.path d={`${d} V40 H0 Z`} fill="#0a5cff" style={{ opacity: useTransform(aire, [0, 1], [0, 0.1]) }} />
      <motion.path d={d} fill="none" stroke="#0a5cff" strokeWidth="1.4" vectorEffect="non-scaling-stroke" style={{ pathLength: l }} />
    </svg>
  );
}

function Ligne({ p, i, statut }: { p: MotionValue<number>; i: number; statut: string }) {
  const o = useTransform(p, [0.74 + i * 0.03, 0.79 + i * 0.03], [0, 1]);
  const couleur = statut === "Validée" ? "bg-succes/15 text-succes" : statut === "Transmise" ? "bg-bleu-pale text-bleu" : "bg-attention/15 text-[#9a5b00]";
  return (
    <motion.div style={{ opacity: o }} className="mt-[1cqw] flex items-center justify-between gap-[0.6cqw]">
      <span className="h-[0.8cqw] flex-1 rounded-full bg-ligne" />
      <span className={`rounded-full px-[0.7cqw] py-[0.2cqw] text-[0.95cqw] font-medium ${couleur}`}>{statut}</span>
    </motion.div>
  );
}
