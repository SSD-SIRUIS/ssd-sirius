"use client";

// Section 01 — Le grand héros (validé le 04/12). Un panneau monumental qui flotte devant
// un fond flou, une typographie XXL, et un cadran d'ingénierie autour d'un globe tourné
// vers l'Afrique (voir Instrument.tsx). Profondeur : le panneau s'incline légèrement sous
// le pointeur, le cadran flotte devant lui, une étiquette en verre flotte devant le cadran.

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { CTA_PRINCIPAL } from "../ui/liens";
import Instrument from "./Instrument";

const sortie = [0.16, 1, 0.3, 1] as const;


const u = (id: string, w: number, h: number) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;

// Le globe au cœur du cadran (Unsplash), et sa légende en verre.
const photo = { id: "1626695436755-3e288720849c", legende: ["Afrique de l'Ouest", "Conçus pour vos réalités"] };

export default function HeroStudio() {
  const section = useRef<HTMLElement>(null);
  const reduit = useReducedMotion();

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const ressortPointeur = { stiffness: 120, damping: 20, mass: 0.6 };
  const sx = useSpring(px, ressortPointeur);
  const sy = useSpring(py, ressortPointeur);
  const rotY = useTransform(sx, [0, 1], [2.2, -2.2]);
  const rotX = useTransform(sy, [0, 1], [-1.6, 1.6]);
  const produitsX = useTransform(sx, [0, 1], [-14, 14]);
  const produitsY = useTransform(sy, [0, 1], [-10, 10]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const recul = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const descente = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const bouger = (e: React.PointerEvent) => {
    if (reduit || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const quitter = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <section ref={section} onPointerMove={bouger} onPointerLeave={quitter} className="relative overflow-hidden bg-[#dcdee4]" aria-labelledby="hero-titre">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <img src={u(photo.id, 200, 125)} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-45 blur-[70px] grayscale-[0.4]" />
        <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_80%_70%,rgb(10_92_255/0.28),transparent_70%),radial-gradient(50%_50%_at_10%_10%,rgb(255_255_255/0.7),transparent_70%)]" />
        <div className="grain absolute inset-0" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-2.5 pb-3 pt-[68px] sm:px-4 sm:pb-5 lg:px-6" style={{ perspective: "1800px" }}>
        <motion.div
          initial={reduit ? false : { opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, ease: sortie }}
          style={reduit ? undefined : { rotateX: rotX, rotateY: rotY, scale: recul, y: descente }}
          className="relative flex min-h-[calc(100svh-80px)] flex-col overflow-hidden rounded-[26px] bg-[#f4f4f6] shadow-[0_0_0_1px_rgb(255_255_255/0.8),0_2px_4px_rgb(12_18_32/0.06),0_50px_120px_-40px_rgb(12_18_32/0.55)] sm:rounded-[36px] lg:min-h-[max(640px,calc(100svh-92px))]"
        >
          <div className="relative z-30 flex items-center justify-between gap-4 px-5 pt-5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-encre/55 sm:px-8 sm:pt-7 lg:px-12">
            <span>SSD Sirius · Développement logiciel</span>
            <span className="hidden md:inline">Bamako · 12°39′ N, 8°00′ O</span>
            <span className="hidden sm:inline">Afrique de l&apos;Ouest</span>
          </div>

          <h1 id="hero-titre" className="relative z-20 mt-8 px-5 font-bold text-white mix-blend-difference sm:mt-10 sm:px-8 lg:mt-12 lg:px-12" style={{ fontSize: "clamp(36px, 5.2vw, 88px)", lineHeight: 0.96, letterSpacing: "-0.05em" }}>
            {["Développement de logiciels", "et applications sur mesure", "au Mali."].map((ligne, i) => (
              <span key={ligne} className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={reduit ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1.1, ease: sortie, delay: 0.25 + i * 0.09 }}>
                  {ligne}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={reduit ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: sortie, delay: 0.6 }}
            className="relative z-30 mt-6 px-5 sm:px-8 lg:absolute lg:bottom-10 lg:left-0 lg:mt-0 lg:max-w-[430px] lg:px-12"
          >
            <p className="text-[16px] leading-relaxed text-encre/70 sm:text-[17px]">
              Nous concevons des applications mobiles, plateformes web et logiciels de gestion adaptés aux entreprises du Mali et de l&apos;Afrique de l&apos;Ouest. De la conception à la mise en ligne, nous prenons en charge votre projet de bout en bout.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href={CTA_PRINCIPAL.href} className="bouton bouton-bleu !min-h-12 !px-6 !text-[16px]">
                {CTA_PRINCIPAL.label} <ArrowRight className="size-4" />
              </Link>
              <Link href="/realisations" className="verre bouton !min-h-12 !px-6 !text-[16px] text-encre">
                Nos réalisations
              </Link>
            </div>
          </motion.div>

            <div className="relative z-10 mx-auto mt-10 w-[min(100%,560px)] px-4 pb-8 lg:absolute lg:right-[-2%] lg:top-1/2 lg:mt-0 lg:w-[min(48%,720px)] lg:-translate-y-[44%] lg:px-0 lg:pb-0">
              <motion.div
                initial={reduit ? false : { opacity: 0, scale: 0.86, rotate: -18 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.6, ease: sortie, delay: 0.15 }}
                style={reduit ? undefined : { x: produitsX, y: produitsY }}
              >
                <Instrument photo={photo.id} />
              </motion.div>
              <motion.div
                initial={reduit ? false : { opacity: 0, y: 14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: sortie, delay: 1.1 }}
                className="verre absolute bottom-[4%] left-[2%] z-50 rounded-2xl px-4 py-3 lg:bottom-[2%] lg:left-[-4%]"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-encre/55">{photo.legende[0]}</p>
                <p className="mt-0.5 text-[14.5px] font-semibold tracking-[-0.01em] text-encre">{photo.legende[1]}</p>
              </motion.div>
            </div>

          <span aria-hidden className="absolute bottom-6 right-6 z-30 hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/80 mix-blend-difference lg:flex">
            Défiler <ArrowDown className="size-3.5" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
