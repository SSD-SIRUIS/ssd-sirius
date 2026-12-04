"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type ImageGalerie = { src: string; legende: string };

// Galerie de captures : un ruban qui défile, et une visionneuse plein écran au clic.
export default function Galerie({ images, telephone }: { images: ImageGalerie[]; telephone: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const n = images.length;

  useEffect(() => {
    if (active === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((v) => (v! + 1) % n);
      if (e.key === "ArrowLeft") setActive((v) => (v! - 1 + n) % n);
    };
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", touche);
    return () => {
      document.body.style.overflow = avant;
      window.removeEventListener("keydown", touche);
    };
  }, [active, n]);

  return (
    <>
      <ul className="demo-defile -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0" data-lenis-prevent>
        {images.map((im, i) => (
          <li key={im.src} className={`shrink-0 snap-start ${telephone ? "w-[250px] md:w-[320px]" : "w-[88%] md:w-[860px]"}`}>
            <button onClick={() => setActive(i)} className="group block w-full text-left" aria-label={`Agrandir : ${im.legende}`}>
              <div className={`relative overflow-hidden bg-doux ring-1 ring-black/5 transition-transform duration-500 ease-[var(--ease-sortie)] group-hover:-translate-y-1 ${telephone ? "aspect-[945/2048] rounded-[2rem]" : "aspect-[16/10] rounded-2xl"}`}>
                <Image src={im.src} alt={im.legende} fill sizes={telephone ? "320px" : "(min-width: 768px) 860px, 88vw"} className="object-cover object-top" />
              </div>
              <p className="mt-3 text-[14px] leading-snug text-gris">{im.legende}</p>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={images[active].legende}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <button className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Fermer" onClick={() => setActive(null)}>
              <X className="size-5" />
            </button>
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`relative ${telephone ? "aspect-[945/2048] h-[80svh]" : "aspect-[16/10] w-full max-w-5xl"}`}
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={images[active].src} alt={images[active].legende} fill sizes="90vw" className={`object-contain ${telephone ? "rounded-[2rem]" : "rounded-xl"}`} />
            </motion.div>
            <p className="mt-4 text-center text-[15px] text-white/70">{images[active].legende} · {active + 1}/{n}</p>
            {n > 1 && (
              <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Image précédente" onClick={() => setActive((v) => (v! - 1 + n) % n)}>
                  <ChevronLeft className="size-5" />
                </button>
                <button className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Image suivante" onClick={() => setActive((v) => (v! + 1) % n)}>
                  <ChevronRight className="size-5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
