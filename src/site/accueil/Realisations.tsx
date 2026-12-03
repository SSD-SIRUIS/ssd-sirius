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

export type ProjetSecteur = { slug: string; titre: string; categorie: string; etat: string; resume?: string };

// Les réalisations : des produits en ligne, vérifiables, puis les solutions en préparation.
// Sur la page Réalisations, l'en-tête est porté par la page (mode « page ») et les résumés s'affichent.
export default function Realisations({ projets, secteurs, mode = "accueil" }: { projets: CarteProjet[]; secteurs: ProjetSecteur[]; mode?: "accueil" | "page" }) {
  const [phare, ...autres] = projets;
  const page = mode === "page";
  return (
    <section className={`bg-white ${page ? "pb-28 pt-4 md:pb-40" : "py-28 md:py-40"}`} aria-labelledby={page ? undefined : "real-titre"} aria-label={page ? "Produits en ligne" : undefined}>
      <div className="conteneur">
        {!page && <Apparition className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="surtitre">Réalisations</p>
            <h2 id="real-titre" className="titre-section mt-3 max-w-3xl">
              En ligne. Vérifiable. Aujourd&apos;hui.
            </h2>
          </div>
          <Link href="/realisations" className="lien-fleche text-[17px]">
            Toutes les réalisations <ArrowUpRight className="size-4" />
          </Link>
        </Apparition>}

        <div className={`${page ? "" : "mt-14"} grid gap-4 md:grid-cols-12`}>
          {phare && <Carte projet={phare} className="md:col-span-5 md:row-span-2" grand />}
          {autres.map((p, i) => (
            <Carte key={p.slug} projet={p} className={i === 0 ? "md:col-span-7" : i === 1 ? "md:col-span-7" : "md:col-span-6"} />
          ))}
        </div>

        <Apparition className="mt-20">
          <h3 className={page ? "titre-moyen" : "text-[24px] font-semibold tracking-[-0.03em]"}>Solutions par secteur, en préparation</h3>
          <p className="mt-2 max-w-2xl text-[17px] text-gris">Des projets que nous étudions ou développons, présentés avec leur état réel.</p>
        </Apparition>
        <ul className="mt-6 divide-y divide-ligne border-y border-ligne">
          {secteurs.map((s) => (
            <li key={s.slug}>
              <Link href={`/realisations/${s.slug}`} className="group flex min-h-16 items-center gap-4 py-4">
                <span className="flex-1">
                  <span className="block text-[19px] font-semibold tracking-[-0.02em] group-hover:text-bleu">{s.titre}</span>
                  {page && s.resume && <span className="mt-0.5 block text-[15px] text-gris">{s.resume}</span>}
                </span>
                <span className="hidden flex-1 text-[15px] text-gris md:block">{s.categorie}</span>
                <span className="rounded-full bg-doux px-3 py-1 text-[13px] font-medium text-gris">{s.etat}</span>
                <ArrowUpRight className="size-4 text-gris transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bleu" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Carte({ projet, className = "", grand = false }: { projet: CarteProjet; className?: string; grand?: boolean }) {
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
          <h3 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">{projet.titre}</h3>
          <p className="mt-2 text-[16px] leading-relaxed text-gris">{projet.phrase}</p>
          <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-5 text-[15px]">
            {projet.lien && (
              <a href={projet.lien} target="_blank" rel="noopener" className="lien-fleche">
                {projet.libelleLien || "Voir en ligne"} <ArrowUpRight className="size-4" />
              </a>
            )}
            <Link href={`/realisations/${projet.slug}`} className="inline-flex items-center gap-1 font-medium text-encre/70 hover:text-encre">
              La fiche du projet
            </Link>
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
      <div className={`relative flex items-end justify-center overflow-hidden ${grand ? "h-[420px] md:h-[560px]" : "h-72"}`} style={{ background: v.fond }}>
        <div className={`relative translate-y-10 rounded-[2.6rem] bg-[#1a1a1d] p-[9px] shadow-2xl transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:translate-y-6 ${grand ? "w-[260px] md:w-[290px]" : "w-[190px]"}`}>
          <div className="relative aspect-[945/2048] overflow-hidden rounded-[2.1rem] bg-black">
            <Image src={v.src} alt={`${projet.titre}, capture de l'application`} fill sizes="300px" className="object-cover object-top" />
          </div>
        </div>
      </div>
    );
  }
  if (v.type === "ecran") {
    return (
      <div className="relative flex h-72 items-end justify-center overflow-hidden px-8 pt-10" style={{ background: v.fond }}>
        <div className="relative w-full max-w-xl translate-y-4 overflow-hidden rounded-t-xl bg-white shadow-2xl ring-1 ring-black/5 transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:translate-y-1">
          <div className="flex h-6 items-center gap-1 bg-[#f1f1f4] px-2.5">
            <span className="size-2 rounded-full bg-[#ff5f57]" />
            <span className="size-2 rounded-full bg-[#febc2e]" />
            <span className="size-2 rounded-full bg-[#28c840]" />
          </div>
          <div className="relative aspect-[16/10]">
            <Image src={v.src} alt={`${projet.titre}, capture du site`} fill sizes="600px" className="object-cover object-top" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="relative h-72 overflow-hidden">
      <Image src={v.src} alt={projet.titre} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-1000 ease-[var(--ease-sortie)] group-hover:scale-[1.04]" />
    </div>
  );
}
