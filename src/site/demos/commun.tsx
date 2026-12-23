"use client";

import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, X } from "lucide-react";

// ------------------------------------------------------------------
// Outils partagés par les trois démonstrations.
// Tout est local : aucune donnée n'est envoyée ni enregistrée.
// ------------------------------------------------------------------

export const fcfa = (n: number) => `${Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ")} F`;
export const nombre = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");

export const ressort = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;
export const doux = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;

/** Un nombre qui roule jusqu'à sa nouvelle valeur. */
export function NombreAnime({
  valeur,
  format = nombre,
  className = "",
  depuisZero = true,
}: {
  valeur: number;
  format?: (n: number) => string;
  className?: string;
  /** Compter depuis zéro à la première apparition (tableaux de bord) ou partir directement de la valeur (totaux). */
  depuisZero?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const precedent = useRef(depuisZero ? 0 : valeur);
  const visible = useInView(ref, { once: true });
  const reduit = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !visible) return;
    if (reduit) {
      el.textContent = format(valeur);
      precedent.current = valeur;
      return;
    }
    const c = animate(precedent.current, valeur, {
      duration: precedent.current === 0 ? 1.4 : 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    });
    precedent.current = valeur;
    return () => c.stop();
  }, [valeur, visible, format, reduit]);
  return (
    <span ref={ref} className={`chiffres ${className}`}>
      {format(depuisZero ? 0 : valeur)}
    </span>
  );
}

/** Bandeau honnête : ce sont des données fictives. */
export function BadgeDemo({ sombre = false }: { sombre?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${
        sombre ? "bg-white/10 text-white/80" : "bg-bleu-pale text-bleu"
      }`}
    >
      <span className="size-1.5 shrink-0 rounded-full bg-current" />
      Démo · données fictives
    </span>
  );
}

/** Vrai quand la démonstration occupe toute la page (/demo/…), faux quand elle est présentée dans une fenêtre. */
export const PleinePage = createContext(false);

/** La seule barre au-dessus d'une démonstration : retour, choix de l'écran, contact. */
export function BarreDemo({ children }: { children: ReactNode }) {
  const plein = useContext(PleinePage);
  if (!plein)
    return (
      <div className="flex items-center justify-between gap-2 border-b border-ligne bg-white px-3 py-2 @xl:px-4">
        <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
        {children}
      </div>
    );
  return (
    <div className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-1 border-b border-ligne bg-white py-1.5 pl-1 pr-2 @3xl:grid-cols-[1fr_auto_1fr] @3xl:gap-3 @3xl:px-4">
      <div className="flex items-center gap-3">
        <Link href="/realisations#demos" aria-label="Toutes les démonstrations" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-[14px] font-medium text-gris hover:text-encre @6xl:px-2">
          <ArrowLeft className="size-[18px]" /> <span className="hidden @6xl:inline">Toutes les démos</span>
        </Link>
        <span className="hidden @4xl:inline-flex"><BadgeDemo /></span>
      </div>
      <div className="flex min-w-0 justify-center">{children}</div>
      <Link href="/contact" className="hidden min-h-10 items-center justify-self-end whitespace-nowrap rounded-full bg-bleu px-4 text-[14px] font-medium text-white hover:bg-bleu-fonce @3xl:inline-flex">
        Parler de votre projet
      </Link>
    </div>
  );
}

// ---- Notifications éphémères, à l'intérieur de la démo ----
type Toast = { id: number; texte: string; ton?: "succes" | "alerte" | "info" };
const ToastCtx = createContext<(texte: string, ton?: Toast["ton"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastZone({ children }: { children: ReactNode }) {
  const [liste, setListe] = useState<Toast[]>([]);
  const pousser = useCallback((texte: string, ton: Toast["ton"] = "succes") => {
    const id = Date.now() + Math.random();
    setListe((l) => [...l.slice(-2), { id, texte, ton }]);
    setTimeout(() => setListe((l) => l.filter((t) => t.id !== id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={pousser}>
      {children}
      <div className="pointer-events-none absolute inset-x-0 top-14 z-40 flex flex-col items-center gap-2 px-4" aria-live="polite">
        <AnimatePresence>
          {liste.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={ressort}
              className="flex max-w-sm items-center gap-2.5 rounded-2xl bg-encre/92 px-4 py-3 text-[13px] text-white shadow-2xl backdrop-blur-xl"
            >
              <span
                className={`grid size-5 shrink-0 place-items-center rounded-full ${
                  t.ton === "alerte" ? "bg-alerte" : t.ton === "info" ? "bg-bleu" : "bg-succes"
                }`}
              >
                {t.ton === "alerte" ? <span className="text-[11px] font-bold">!</span> : <Check className="size-3" strokeWidth={3} />}
              </span>
              {t.texte}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Panneau qui glisse depuis la droite (grand écran) ou le bas (petit écran), dans la démo. */
export function Panneau({
  ouvert,
  fermer,
  titre,
  children,
  largeur = "max-w-md",
}: {
  ouvert: boolean;
  fermer: () => void;
  titre: string;
  children: ReactNode;
  largeur?: string;
}) {
  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Fermer" className="absolute inset-0 bg-encre/25 backdrop-blur-[2px]" onClick={fermer} />
          <motion.div
            role="dialog"
            aria-label={titre}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
            className={`absolute inset-x-0 bottom-0 flex max-h-[88%] flex-col rounded-t-3xl bg-white shadow-2xl @3xl:inset-y-3 @3xl:left-auto @3xl:right-3 @3xl:max-h-none @3xl:w-full @3xl:rounded-3xl ${largeur}`}
          >
            <div className="flex items-center justify-between border-b border-ligne px-5 py-4">
              <p className="text-[15px] font-semibold">{titre}</p>
              <button onClick={fermer} aria-label="Fermer" className="grid size-9 place-items-center rounded-full bg-doux hover:bg-ligne">
                <X className="size-4" />
              </button>
            </div>
            <div className="demo-defile flex-1 p-5" data-lenis-prevent>
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Interrupteur à pilule glissante, utilisé pour basculer les variantes d'une démo. */
export function Interrupteur<T extends string>({
  options,
  valeur,
  changer,
  sombre = false,
  id,
}: {
  /** court : le libellé affiché quand la place manque. */
  options: { id: NoInfer<T>; label: string; court?: string }[];
  valeur: T;
  changer: (v: NoInfer<T>) => void;
  sombre?: boolean;
  id: string;
}) {
  return (
    <div role="tablist" className={`relative inline-flex rounded-full p-1 ${sombre ? "bg-white/10" : "bg-doux"}`}>
      {options.map((o) => {
        const actif = o.id === valeur;
        return (
          <button
            key={o.id}
            role="tab"
            aria-selected={actif}
            onClick={() => changer(o.id)}
            className={`relative z-10 min-h-9 whitespace-nowrap rounded-full px-3 text-[13px] @xl:px-3.5 font-medium transition-colors ${
              actif ? (sombre ? "text-encre" : "text-encre") : sombre ? "text-white/70 hover:text-white" : "text-gris hover:text-encre"
            }`}
          >
            {actif && (
              <motion.span
                layoutId={`interrupteur-${id}`}
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
                transition={ressort}
              />
            )}
            {o.court ? <><span className="@3xl:hidden">{o.court}</span><span className="hidden @3xl:inline">{o.label}</span></> : o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Courbe qui se dessine, pour les tableaux de bord. */
export function Courbe({ valeurs, couleur = "var(--color-bleu)", hauteur = 120 }: { valeurs: number[]; couleur?: string; hauteur?: number }) {
  const l = 600;
  const max = Math.max(...valeurs) * 1.15;
  const pts = valeurs.map((v, i) => [(i / (valeurs.length - 1)) * l, hauteur - (v / max) * hauteur] as const);
  // Courbe lissée (Catmull-Rom vers Bézier)
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  const id = `degrade-${couleur.replace(/[^a-z]/gi, "")}`;
  return (
    <svg viewBox={`0 0 ${l} ${hauteur}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={couleur} stopOpacity="0.22" />
          <stop offset="100%" stopColor={couleur} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`${d} L ${l} ${hauteur} L 0 ${hauteur} Z`}
        fill={`url(#${id})`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.6 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke={couleur}
        strokeWidth={2.5}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

/** Carte d'indicateur clé. */
export function Indicateur({
  libelle,
  valeur,
  format,
  ton = "neutre",
  note,
}: {
  libelle: string;
  valeur: number;
  format?: (n: number) => string;
  ton?: "neutre" | "alerte" | "attention" | "succes";
  note?: string;
}) {
  const couleur =
    ton === "alerte" ? "text-alerte" : ton === "attention" ? "text-attention" : ton === "succes" ? "text-succes" : "text-encre";
  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_2px_8px_-4px_rgb(0_0_0/0.08)]">
      <p className="text-[12px] text-gris">{libelle}</p>
      <p className={`mt-1.5 text-[22px] font-semibold tracking-[-0.03em] @3xl:text-[26px] ${couleur}`}>
        <NombreAnime valeur={valeur} format={format} />
      </p>
      {note && <p className="mt-1 text-[11.5px] text-gris">{note}</p>}
    </div>
  );
}

/** Pastille d'état. */
export function Pastille({ ton, children }: { ton: "succes" | "alerte" | "attention" | "info" | "neutre"; children: ReactNode }) {
  const styles = {
    succes: "bg-succes/10 text-succes",
    alerte: "bg-alerte/10 text-alerte",
    attention: "bg-attention/12 text-[#b45309]",
    info: "bg-bleu-pale text-bleu",
    neutre: "bg-doux text-gris",
  }[ton];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11.5px] font-medium ${styles}`}>{children}</span>;
}

/** Générateur pseudo-aléatoire reproductible, pour des données fictives stables. */
export function hasard(graine: number) {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const OPERATEURS = [
  { id: "orange", nom: "Orange Money", couleur: "#ff7900" },
  { id: "wave", nom: "Wave", couleur: "#1dc8f2" },
  { id: "moov", nom: "Moov Money", couleur: "#0057a8" },
  { id: "mtn", nom: "MTN MoMo", couleur: "#ffcb05" },
] as const;
