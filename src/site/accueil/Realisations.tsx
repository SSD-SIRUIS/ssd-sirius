"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import Apparition from "../ui/Apparition";

export type CarteProjet = {
  slug: string;
  titre: string;
  categorie: string;
  phrase: string;
  lien?: string;
  libelleLien?: string;
  visuel: { type: "telephone" | "ecran" | "image"; src: string; fond?: string };
};

// Les réalisations livrées : une grande composition, de vraies captures, et le service correspondant.
// MaliLink ouvre la grille (plateforme nationale) : Flash Market reste une réalisation parmi d'autres.
export default function Realisations({ projets, mode = "accueil" }: { projets: CarteProjet[]; mode?: "accueil" | "page" }) {
  const [phare, ...autres] = projets;
  const page = mode === "page";
  return (
    <section className={`bg-white ${page ? "pb-28 pt-4 md:pb-36" : "py-28 md:py-40"}`} aria-labelledby={page ? undefined : "real-titre"} aria-label={page ? "Réalisations livrées" : undefined}>
      <div className="conteneur">
        {!page && (
          <Apparition className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="surtitre">Réalisations</p>
              <h2 id="real-titre" className="titre-section mt-3 max-w-3xl">
                Des solutions conçues pour des <span className="accent-serif">besoins concrets</span>.
              </h2>
            </div>
            <Link href="/realisations" className="lien-fleche text-[17px]">
              Voir nos réalisations <ArrowUpRight className="size-4" />
            </Link>
          </Apparition>
        )}
        <div className={`${page ? "" : "mt-14"} grid gap-4 md:grid-cols-2`}>
          {phare && <Carte projet={phare} className="md:col-span-2" grand titre={page ? "h2" : "h3"} />}
          {autres.map((p) => <Carte key={p.slug} projet={p} titre={page ? "h2" : "h3"} />)}
        </div>
      </div>
    </section>
  );
}

function Carte({ projet, className = "", grand = false, titre: Titre = "h3" }: { projet: CarteProjet; className?: string; grand?: boolean; titre?: "h2" | "h3" }) {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const halo = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgb(10 92 255 / 0.14), transparent 70%)`;
  return (
    <Apparition className={className}>
      <div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          x.set(e.clientX - r.left);
          y.set(e.clientY - r.top);
        }}
        onPointerLeave={() => {
          x.set(-400);
          y.set(-400);
        }}
        className="group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-doux"
      >
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-10" style={{ background: halo }} />
        <Visuel projet={projet} grand={grand} />
        <div className="relative z-20 flex flex-1 flex-col px-7 pb-7 pt-6">
          <p className="text-[13px] font-medium text-gris">{projet.categorie}</p>
          <Titre className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">{projet.titre}</Titre>
          <p className="mt-2 text-[16px] leading-relaxed text-gris">{projet.phrase}</p>
          {/* Même ordre partout : la fiche d'abord, le produit en ligne ensuite. */}
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 text-[15px]">
            <Link href={`/realisations/${projet.slug}`} className="lien-fleche min-h-11">
              Voir le projet <ArrowUpRight className="size-4" />
            </Link>
            {projet.lien && (
              <a href={projet.lien} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1 font-medium text-encre/70 hover:text-encre">
                {projet.libelleLien || "Voir en ligne"} <ArrowUpRight className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Apparition>
  );
}

function Visuel({ projet, grand }: { projet: CarteProjet; grand: boolean }): ReactNode {
  const v = projet.visuel;
  if (v.type === "telephone") {
    return (
      <div className={`relative flex items-end justify-center overflow-hidden ${grand ? "h-80 md:h-[520px]" : "h-80"}`} style={{ background: v.fond }}>
        <div className={`relative translate-y-10 rounded-[2.6rem] bg-[#1a1a1d] p-[9px] shadow-2xl transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:translate-y-6 ${grand ? "w-[200px] md:w-[280px]" : "w-[200px]"}`}>
          <div className="relative aspect-[945/2048] overflow-hidden rounded-[2.1rem] bg-black">
            <Image src={v.src} alt={`${projet.titre}, capture de l'application`} fill sizes="300px" className="object-cover object-top" />
          </div>
        </div>
      </div>
    );
  }
  if (v.type === "ecran") {
    return (
      <div className={`relative flex items-end justify-center overflow-hidden px-8 pt-10 ${grand ? "h-80 md:h-[520px] md:pt-14" : "h-80"}`} style={{ background: v.fond }}>
        <div className={`relative w-full translate-y-4 ${grand ? "max-w-4xl" : "max-w-xl"} overflow-hidden rounded-t-xl bg-white shadow-2xl ring-1 ring-black/5 transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:translate-y-1`}>
          <div className="flex h-6 items-center gap-1 bg-[#f1f1f4] px-2.5">
            <span className="size-2 rounded-full bg-[#ff5f57]" />
            <span className="size-2 rounded-full bg-[#febc2e]" />
            <span className="size-2 rounded-full bg-[#28c840]" />
          </div>
          <div className="relative aspect-[16/10]">
            <Image src={v.src} alt={`${projet.titre}, capture du site`} fill sizes={grand ? "(min-width: 1024px) 900px, 100vw" : "600px"} className="object-cover object-top" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${grand ? "h-80 md:h-[520px]" : "h-80"}`}>
      <Image src={v.src} alt={`${projet.titre}, visuel du projet`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-1000 ease-[var(--ease-sortie)] group-hover:scale-[1.04]" />
    </div>
  );
}
