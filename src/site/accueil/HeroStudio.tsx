"use client";

// Section 01 — Hero. Le message et les boutons sont rendus tout de suite, en HTML ;
// la scène 3D arrive ensuite, sans jamais bloquer la lecture. Sans WebGL ou avec
// les animations réduites, une composition fixe prend le relais.

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { CTA_PRINCIPAL } from "../ui/liens";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

function webglDisponible() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroStudio() {
  const reduit = useReducedMotion();
  const [mode, setMode] = useState<"attente" | "3d" | "fixe">("attente");
  useEffect(() => {
    // On laisse d'abord le navigateur peindre le texte, puis on charge la scène.
    const id = window.setTimeout(() => setMode(webglDisponible() ? "3d" : "fixe"), 120);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section className="relative overflow-hidden bg-white" aria-labelledby="hero-titre">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_78%_45%,#eaf1ff_0%,rgba(234,241,255,0)_70%)]" />
      <div className="conteneur relative grid min-h-[100svh] items-center gap-6 pb-16 pt-28 lg:grid-cols-[1.05fr_1fr] lg:pb-10 lg:pt-20">
        <div className="relative z-10 order-2 lg:order-1">
          <p className="animate-monte text-[15px] font-medium text-gris">SSD Sirius · Studio d&apos;ingénierie numérique · Bamako</p>
          <h1 id="hero-titre" className="titre-hero mt-5 animate-monte [animation-delay:80ms]">
            Des systèmes numériques conçus pour les <span className="accent-serif text-bleu">organisations</span> qui font avancer les choses.
          </h1>
          <p className="chapeau mt-7 max-w-xl animate-monte [animation-delay:160ms]">
            Nous concevons et développons des plateformes web, des applications mobiles et des logiciels métier qui structurent les opérations et accompagnent les ambitions des organisations.
          </p>
          <div className="mt-10 flex flex-wrap gap-3 animate-monte [animation-delay:240ms]">
            <Link href="/expertises" className="bouton bouton-bleu !min-h-12 !px-6">
              Découvrir nos expertises <ArrowRight className="size-4" />
            </Link>
            <Link href={CTA_PRINCIPAL.href} className="bouton bouton-contour !min-h-12 !px-6">
              {CTA_PRINCIPAL.label}
            </Link>
          </div>
        </div>

        <div className="relative order-1 h-[300px] sm:h-[400px] lg:order-2 lg:h-[640px]">
          {mode === "3d" && <Scene3D immobile={!!reduit} />}
          {mode === "fixe" && <CompositionFixe />}
        </div>
      </div>
    </section>
  );
}

// Repli sans WebGL : la même architecture en trois couches, dessinée à plat.
function CompositionFixe() {
  const plan = (y: number, k: number) => (
    <g key={y} transform={`translate(0 ${y})`}>
      <path d="M200 0 L380 90 L200 180 L20 90 Z" fill="#eaf1ff" fillOpacity="0.7" stroke="#0a5cff" strokeOpacity="0.35" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${150 + i * 50 - k * 10} ${60 + i * 25} l40 20 l-40 20 l-40 -20 Z`} fill={i === k ? "#0a5cff" : "#fff"} stroke="#c9d6f5" />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 400 520" className="absolute inset-0 m-auto h-full w-full" aria-hidden>
      {[0, 150, 300].map((y, i) => plan(y, i))}
      <path d="M200 150 V300 M240 170 V320 M160 170 V320" stroke="#0a5cff" strokeOpacity="0.45" />
    </svg>
  );
}
