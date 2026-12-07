"use client";

// Mécanique commune des deux films : un conteneur haut (≈ 300vh), une scène
// collée à l'écran, et une timeline pilotée par le défilement dans les deux sens.
// À l'arrêt du défilement, l'image reste où elle est. Aucun déclenchement autonome.
// Avec les animations réduites : la scène finale et toutes les légendes, sans mouvement.

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

export type EtapeFilm = { de: number; a: number; texte: string };

export default function FilmDefilant({
  id,
  surtitre,
  message,
  etapes,
  hauteur = 300,
  sombre = false,
  mention,
  children,
}: {
  id: string;
  surtitre: string;
  message: ReactNode;
  etapes: EtapeFilm[];
  hauteur?: number;
  sombre?: boolean;
  mention?: string;
  children: (p: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduit = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Un très léger amorti : la scène suit le doigt sans à-coups, sans jamais filer seule.
  const lisse = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  const fige = useMotionValue(1);
  const p = reduit ? fige : lisse;
  const fond = sombre ? "bg-nuit text-white" : "bg-fond text-encre";

  if (reduit) {
    return (
      <section className={`${fond} py-24`} aria-labelledby={`${id}-titre`}>
        <div className="conteneur">
          <p className="surtitre">{surtitre}</p>
          <h2 id={`${id}-titre`} className="titre-moyen mt-3 max-w-3xl">{message}</h2>
          <div className="theme-clair mx-auto mt-10 w-full max-w-[1100px]">{children(p)}</div>
          <ol className="mt-8 grid gap-3 md:grid-cols-2">
            {etapes.map((e) => <li key={e.texte} className={`text-[17px] ${sombre ? "text-white/70" : "text-gris"}`}>{e.texte}</li>)}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className={`relative ${fond}`} style={{ height: `${hauteur}vh` }} aria-labelledby={`${id}-titre`}>
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-4 pb-6 pt-20">
        <div className="w-full max-w-[1100px] text-center">
          <p className="surtitre">{surtitre}</p>
          <h2 id={`${id}-titre`} className="mx-auto mt-2 max-w-3xl text-[clamp(22px,2.6vw,36px)] font-semibold leading-tight tracking-[-0.03em]">
            {message}
          </h2>
        </div>
        <div className="relative mt-5 w-full max-w-[1100px]" style={{ width: "min(1100px, 100%, calc((100svh - 260px) * 16 / 9))" }}>
          <div className="theme-clair">{children(p)}</div>
          {mention && <p className={`absolute -bottom-1 right-2 translate-y-full pt-1 text-[11px] ${sombre ? "text-white/40" : "text-gris-clair"}`}>{mention}</p>}
        </div>
        <div className="relative mt-7 h-14 w-full max-w-2xl text-center" aria-live="polite">
          {etapes.map((e) => <Legende key={e.texte} p={p} etape={e} sombre={sombre} />)}
        </div>
        <Barre p={p} sombre={sombre} />
      </div>
    </section>
  );
}

function Legende({ p, etape, sombre }: { p: MotionValue<number>; etape: EtapeFilm; sombre: boolean }) {
  const d = 0.035;
  const o = useTransform(p, [etape.de - d, etape.de + d, etape.a - d, etape.a + d], [0, 1, 1, etape.a >= 1 ? 1 : 0]);
  const y = useTransform(p, [etape.de - d, etape.de + d], [10, 0]);
  return (
    <motion.p style={{ opacity: o, y }} className={`absolute inset-x-0 top-0 text-[17px] leading-snug md:text-[20px] ${sombre ? "text-white/80" : "text-encre/80"}`}>
      {etape.texte}
    </motion.p>
  );
}

function Barre({ p, sombre }: { p: MotionValue<number>; sombre: boolean }) {
  const x = useTransform(p, [0, 1], [0, 1]);
  return (
    <div aria-hidden className={`mt-2 h-[3px] w-40 overflow-hidden rounded-full ${sombre ? "bg-white/15" : "bg-ligne"}`}>
      <motion.div style={{ scaleX: x }} className="h-full origin-left rounded-full bg-bleu" />
    </div>
  );
}

