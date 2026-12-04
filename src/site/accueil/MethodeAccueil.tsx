"use client";

// Section 07 — Méthode et qualité : six étapes reliées par une ligne qui se
// remplit au défilement ; chaque étape s'active quand la ligne l'atteint.

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { ETAPES, GARANTIES } from "../contenu";
import Apparition from "../ui/Apparition";

export default function MethodeAccueil({ complet = false }: { complet?: boolean }) {
  const liste = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: liste, offset: ["start 70%", "end 55%"] });
  const echelle = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [actives, setActives] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActives(Math.ceil(v * ETAPES.length + 0.001)));

  return (
    <section className="bg-doux py-28 md:py-40" aria-labelledby="methode-titre">
      <div className="conteneur grid gap-16 lg:grid-cols-12">
        <Apparition className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="surtitre">Méthode et qualité</p>
            <h2 id="methode-titre" className="titre-section mt-3">
              Un projet conduit, <span className="accent-serif">pas subi</span>.
            </h2>
            <p className="chapeau mt-5">Six étapes, chacune validée avec vous avant de passer à la suivante. Vous savez toujours où en est votre projet.</p>
            {!complet && (
              <Link href="/approche" className="lien-fleche mt-8 text-[17px]">
                Notre approche en détail <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>
        </Apparition>

        <ol ref={liste} className="relative lg:col-span-7">
          <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-ligne" />
          <motion.span aria-hidden style={{ scaleY: echelle }} className="absolute bottom-6 left-[19px] top-6 w-px origin-top bg-bleu" />
          {ETAPES.map((e, i) => {
            const active = i < actives;
            return (
              <li key={e.numero} className="relative grid grid-cols-[40px_1fr] gap-5 pb-12 last:pb-0">
                <span className={`chiffres relative z-10 grid size-10 place-items-center rounded-full text-[13px] font-semibold transition-colors duration-500 ${active ? "bg-bleu text-white" : "bg-white text-gris ring-1 ring-ligne"}`}>
                  {e.numero}
                </span>
                <div className={`rounded-[22px] bg-white p-6 transition-[box-shadow,opacity] duration-500 md:p-7 ${active ? "opacity-100 shadow-[0_20px_40px_-28px_rgb(6_26_77/0.35)]" : "opacity-60"}`}>
                  <h3 className="text-[21px] font-semibold tracking-[-0.02em]">{e.titre}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-gris">{e.texte}</p>
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-bleu-pale px-3 py-1 text-[13px] font-medium text-bleu">{e.livrable}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="conteneur mt-24">
        <Apparition>
          <h3 className="titre-moyen max-w-2xl">Ce qui est déjà en place sur nos produits en service.</h3>
        </Apparition>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GARANTIES.map((g, i) => (
            <Apparition as="li" key={g.titre} delai={(i % 3) * 0.06} className="rounded-[22px] bg-white p-6">
              <ShieldCheck className="size-5 text-bleu" aria-hidden />
              <h4 className="mt-4 text-[18px] font-semibold tracking-[-0.02em]">{g.titre}</h4>
              <p className="mt-1.5 text-[15px] leading-relaxed text-gris">{g.texte}</p>
            </Apparition>
          ))}
        </ul>
      </div>
    </section>
  );
}
