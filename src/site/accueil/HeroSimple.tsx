"use client";

// Bloc 1 — Le héros (refonte minimaliste du 16/12/2026) : une phrase, un bouton,
// et de vrais projets livrés en guise d'image. Aucune animation décorative.

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { CTA_PRINCIPAL } from "../ui/liens";

const sortie = [0.16, 1, 0.3, 1] as const;

export default function HeroSimple() {
  const reduit = useReducedMotion();
  const entree = (delai: number) =>
    reduit ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, ease: sortie, delay: delai } };

  return (
    <section className="overflow-hidden bg-fond pt-32 md:pt-44" aria-labelledby="hero-titre">
      <div className="conteneur text-center">
        <motion.p {...entree(0)} className="surtitre">
          SSD Sirius · Entreprise malienne
        </motion.p>
        <motion.h1 {...entree(0.06)} id="hero-titre" className="titre-hero mx-auto mt-4 max-w-4xl text-balance">
          Sites et logiciels sur mesure pour les entreprises du Mali.
        </motion.h1>
        <motion.p {...entree(0.12)} className="chapeau mx-auto mt-6 max-w-2xl text-balance">
          Nous concevons, développons et maintenons votre site, votre application ou votre logiciel de gestion. Une équipe de deux ingénieurs, un seul interlocuteur.
        </motion.p>
        <motion.div {...entree(0.18)} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
          <Link href={CTA_PRINCIPAL.href} className="bouton bouton-bleu">
            {CTA_PRINCIPAL.label} <ArrowRight className="size-4" />
          </Link>
          <Link href="/realisations" className="lien-fleche min-h-11 text-[17px]">
            Voir nos réalisations
          </Link>
        </motion.div>
      </div>

      {/* Un seul produit réel, seul dans son cadre (16/12/2026) : superposer deux projets
          différents laissait croire que l'un était la version mobile de l'autre. */}
      <motion.div
        {...(reduit ? {} : { initial: { opacity: 0, y: 60 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.2, ease: sortie, delay: 0.3 } })}
        className="mx-auto mt-16 max-w-[1100px] px-5 md:mt-24 md:px-8"
      >
        <div className="overflow-hidden rounded-t-2xl bg-fond shadow-[0_40px_100px_-40px_rgb(12_18_32/0.45)] ring-1 ring-black/5">
          <div className="flex h-7 items-center gap-1.5 bg-doux px-3">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-3 hidden text-[12px] text-gris sm:inline">mk-auto.store</span>
          </div>
          <div className="relative aspect-[16/10]">
            <Image src="/realisations/mk-auto/site-ordi.jpg" alt="Site de MK Auto réalisé par Sirius : page d'accueil" fill priority sizes="(min-width: 1100px) 1100px, 100vw" className="object-cover object-top" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
