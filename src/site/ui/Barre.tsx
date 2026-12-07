"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Marque } from "./Marque";
import { CTA_PRINCIPAL, NAVIGATION } from "./liens";
import BoutonMode from "./BoutonMode";

export default function Barre() {
  const chemin = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);

  useEffect(() => setOuvert(false), [chemin]);
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 8);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);
  useEffect(() => {
    if (!ouvert) return;
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => {
      document.documentElement.style.overflow = avant;
      window.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-fond focus:px-4 focus:py-2"
      >
        Aller au contenu
      </a>
      {/* Au défilement, la barre devient une pilule de verre qui flotte au-dessus de la page */}
      <header className="fixed inset-x-0 top-0 z-50 px-2.5 pt-2 sm:px-4">
        <nav
          className={`mx-auto flex h-12 max-w-[1240px] items-center justify-between rounded-full pl-4 pr-1.5 transition-[background-color,box-shadow] duration-500 sm:pl-5 ${
            defile || ouvert ? "verre verre-epais" : ""
          }`}
          aria-label="Navigation principale"
        >
          <Link href="/" aria-label="SSD Sirius, accueil" className="flex min-h-11 items-center">
            <Marque />
          </Link>
          <ul className="hidden items-center gap-0.5 lg:flex">
            {NAVIGATION.map((l) => {
              const actif = chemin.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={actif ? "page" : undefined}
                    className={`rounded-full px-3 py-2 text-[14px] transition-colors lg:px-4 ${
                      actif ? "text-encre" : "text-encre/70 hover:text-encre"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-1 sm:gap-2">
            <BoutonMode />
            <Link href={CTA_PRINCIPAL.href} className="bouton bouton-bleu !min-h-9 !px-4 !text-[14px]">
              <span className="hidden sm:inline">{CTA_PRINCIPAL.label}</span>
              <span className="sm:hidden">Contact</span>
            </Link>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full lg:hidden"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={ouvert}
              onClick={() => setOuvert((v) => !v)}
            >
              <span className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 h-[1.5px] w-5 bg-sombre transition-transform duration-300 ${ouvert ? "top-1.5 rotate-45" : "top-0"}`}
                />
                <span
                  className={`absolute left-0 h-[1.5px] w-5 bg-sombre transition-transform duration-300 ${ouvert ? "top-1.5 -rotate-45" : "top-3"}`}
                />
              </span>
            </button>
          </div>
        </nav>
        <AnimatePresence>
          {ouvert && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "100svh" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
              className="-mx-2.5 mt-2 overflow-hidden bg-fond/95 backdrop-blur-2xl sm:-mx-4 lg:hidden"
            >
              <ul className="conteneur pt-6">
                {[{ href: "/", label: "Accueil" }, ...NAVIGATION].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.04, duration: 0.4 }}
                  >
                    <Link href={l.href} onClick={() => setOuvert(false)} className="block py-2.5 text-[28px] font-semibold tracking-[-0.03em]">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
