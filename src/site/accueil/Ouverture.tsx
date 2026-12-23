"use client";

// Ouverture de l'accueil, adaptée de l'« Aperture Scroll Hero » de 21st.dev
// (https://21st.dev/@deliverwebsitebypooja/components/aperture-scroll-hero) :
// une petite fenêtre est posée entre les deux moitiés du titre ; au défilement,
// les moitiés s'écartent et la fenêtre s'ouvre jusqu'à remplir l'écran.
// Ici, ce qu'elle révèle n'est pas un slogan : c'est la démonstration du visiteur,
// utilisable dès que la fenêtre est ouverte.

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  AnimatePresence,
  cubicBezier,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowDown, Maximize2 } from "lucide-react";
import Link from "next/link";
import LumiereBleue from "../ui/LumiereBleue";
import FenetreNavigateur from "../ui/FenetreNavigateur";
import { Demo } from "../demos/registre";
import { DEMOS_META, type IdDemo } from "../demos/meta";
import { PROFILS, type IdProfil } from "./profils";

const OUVERT_A = 0.55;
const ECRANS = 2.8;
const COURBE = cubicBezier(0.76, 0, 0.24, 1);
const ANNEAUX = ["size-16", "size-32", "size-56", "size-96", "size-[40rem]"];

type Encart = { top: number; right: number; bottom: number; left: number };

function useOuverture(scene: RefObject<HTMLElement | null>, fente: RefObject<HTMLElement | null>, ouverture: MotionValue<number>, cle: string) {
  const encart = useMotionValue<Encart | null>(null);
  useEffect(() => {
    const s = scene.current;
    const f = fente.current;
    if (!s || !f) return;
    const mesurer = () => {
      const a = s.getBoundingClientRect();
      const b = f.getBoundingClientRect();
      encart.set({ top: b.top - a.top, right: a.right - b.right, bottom: a.bottom - b.bottom, left: b.left - a.left });
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(s);
    ro.observe(f);
    return () => ro.disconnect();
  }, [scene, fente, encart, cle]);

  return useTransform(() => {
    const e = encart.get();
    if (!e) return "inset(50%)";
    const ferme = 1 - ouverture.get();
    return `inset(${e.top * ferme}px ${e.right * ferme}px ${e.bottom * ferme}px ${e.left * ferme}px round ${18 + 6 * ferme}px)`;
  });
}

export default function Ouverture({
  debut,
  fin,
  profilInitial = "entreprise",
  demoInitiale,
}: {
  debut: string;
  fin: string;
  profilInitial?: IdProfil;
  demoInitiale?: IdDemo;
}) {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const fente = useRef<HTMLSpanElement>(null);
  const reduit = useReducedMotion();
  const [profil, setProfil] = useState<IdProfil>(profilInitial);
  const [demo, setDemo] = useState<IdDemo>(demoInitiale ?? PROFILS.find((p) => p.id === profilInitial)!.demo);

  const choisirProfil = (p: IdProfil) => {
    setProfil(p);
    setDemo(PROFILS.find((x) => x.id === p)!.demo);
  };

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const plein = useMotionValue(1);
  const progression = reduit ? plein : scrollYProgress;
  const ouverture = useTransform(progression, [0, OUVERT_A], [0, 1], { ease: COURBE });
  const clip = useOuverture(scene, fente, ouverture, `${debut}${fin}`);
  const gaucheX = useTransform(ouverture, [0, 1], ["0vw", "-46vw"]);
  const droiteX = useTransform(ouverture, [0, 1], ["0vw", "46vw"]);
  const opaciteTitre = useTransform(ouverture, [0, 0.55], [1, 0]);
  const flouTitre = useTransform(ouverture, [0, 0.55], ["blur(0px)", "blur(10px)"]);
  const opaciteAnneaux = useTransform(ouverture, [0, 0.5], [1, 0]);
  const opaciteContenu = useTransform(progression, [0, OUVERT_A * 0.7, OUVERT_A, 1], [0, 0, 1, 1]);
  const yContenu = useTransform(progression, [0, OUVERT_A * 0.7, OUVERT_A], [60, 60, 0]);
  const echelle = useTransform(progression, [0, OUVERT_A * 0.7, OUVERT_A], [0.92, 0.92, 1]);
  const [revele, setRevele] = useState(false);
  useMotionValueEvent(opaciteContenu, "change", (v) => setRevele(v > 0.6));
  const ouvert = !!reduit || revele;
  const ligne = PROFILS.find((p) => p.id === profil)!.ligne;

  return (
    <section ref={section} className="relative bg-fond" style={{ height: reduit ? "auto" : `${ECRANS * 100}svh` }} aria-label="Accueil">
      {/* Ancre « Démonstrations » : le point où la fenêtre est grande ouverte */}
      <span id="demos" aria-hidden className="absolute left-0" style={{ top: reduit ? "100svh" : `${(ECRANS - 1) * OUVERT_A * 100 + 4}svh` }} />
      <div ref={scene} className={`${reduit ? "relative min-h-svh" : "sticky top-0 h-svh"} flex flex-col items-center justify-center overflow-hidden px-5`}>
        {/* Couche fermée : le titre, la phrase, le choix du profil */}
        <div className={`relative z-10 flex flex-col items-center text-center ${ouvert ? "pointer-events-none" : ""}`} aria-hidden={ouvert}>
          <motion.p style={{ opacity: opaciteTitre }} className="mb-6 text-[15px] font-medium text-gris">
            SSD Sirius · Logiciels, applications et plateformes sur mesure
          </motion.p>
          <h1 className="titre-geant flex flex-col items-center gap-3 !text-[clamp(46px,6.1vw,98px)] sm:flex-row sm:gap-[0.3em]">
            <motion.span style={{ x: gaucheX, opacity: opaciteTitre, filter: flouTitre }} className="whitespace-nowrap">
              {debut}
            </motion.span>
            <span ref={fente} aria-hidden className="h-16 w-32 shrink-0 sm:h-[0.82em] sm:w-[1.5em]" />
            <motion.span style={{ x: droiteX, opacity: opaciteTitre, filter: flouTitre }} className="whitespace-nowrap">
              {fin}
            </motion.span>
          </h1>
          <motion.div style={{ opacity: opaciteTitre }} className="mt-10 flex flex-col items-center">
            <p className="text-[15px] font-medium text-gris">Vous êtes</p>
            <ChoixProfil profil={profil} changer={choisirProfil} />
            <AnimatePresence mode="wait">
              <motion.p
                key={profil}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-4 max-w-md text-[17px] leading-snug text-gris"
              >
                {ligne}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>

        {!reduit && (
          <motion.p style={{ opacity: opaciteTitre }} className="absolute bottom-7 z-10 inline-flex items-center gap-2 text-[13px] text-gris">
            <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" />
            Faites défiler : votre outil s&apos;ouvre
          </motion.p>
        )}

        {/* La fenêtre : lumière bleue, puis la démonstration */}
        <motion.div style={reduit ? undefined : { clipPath: clip, WebkitClipPath: clip }} className={`${reduit ? "relative mt-10 w-full rounded-3xl" : "absolute inset-0"} overflow-hidden`}>
          <div className="absolute inset-0">
            <LumiereBleue />
          </div>
          <motion.div aria-hidden style={{ opacity: opaciteAnneaux }} className="absolute inset-0 flex items-center justify-center">
            {ANNEAUX.map((a) => (
              <span key={a} className={`absolute rounded-full border border-white/20 ${a}`} />
            ))}
            <span className="size-3 rounded-full bg-fond shadow-[0_0_24px_rgb(255_255_255/0.9)]" />
          </motion.div>

          <motion.div
            inert={!ouvert}
            style={{ opacity: opaciteContenu, y: yContenu, scale: echelle }}
            className="relative flex h-full flex-col items-center justify-center px-3 pb-4 pt-[68px] sm:px-6 sm:pb-6"
          >
            <div className="mb-3 flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2 text-white">
              <p className="text-[15px] font-medium text-white/85 sm:text-[17px]">
                Ne nous croyez pas sur parole. <span className="text-white">Essayez.</span>
              </p>
              <div className="flex items-center gap-1.5">
                <div className="flex rounded-full bg-white/12 p-1 backdrop-blur" role="tablist" aria-label="Démonstrations">
                  {DEMOS_META.map((d) => (
                    <button
                      key={d.id}
                      role="tab"
                      aria-selected={demo === d.id}
                      onClick={() => setDemo(d.id)}
                      className={`relative min-h-8 rounded-full px-3 text-[12.5px] font-medium transition-colors sm:px-3.5 sm:text-[13px] ${demo === d.id ? "text-encre" : "text-white/75 hover:text-white"}`}
                    >
                      {demo === d.id && <motion.span layoutId="demo-onglet" className="absolute inset-0 rounded-full bg-fond" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative">{d.court}</span>
                    </button>
                  ))}
                </div>
                <Link
                  href={`/demo/${demo}`}
                  aria-label="Voir la démonstration en grand"
                  className="hidden min-h-10 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-[#0b0b0f] hover:bg-white/90 sm:inline-flex"
                >
                  <Maximize2 className="size-4" /> Voir en grand
                </Link>
              </div>
            </div>
            <FenetreNavigateur
              adresse={`demo.sirius-mali.tech/${demo}`}
              className={`w-full max-w-[1240px] ${reduit ? "h-[78svh]" : "flex-1 max-h-[820px]"} min-h-[420px]`}
            >
              <AnimatePresence mode="wait">
                <motion.div key={demo} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <Demo id={demo} />
                </motion.div>
              </AnimatePresence>
            </FenetreNavigateur>
            {/* Au doigt, la démo occupe l'écran : un bouton visible pour reprendre la visite */}
            <div className="mt-3 flex justify-center gap-2 sm:hidden">
              <Link href={`/demo/${demo}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-[#0b0b0f]">
                <Maximize2 className="size-4" /> Voir en grand
              </Link>
              {!reduit && (
                <button
                  onClick={() => {
                    const el = section.current;
                    if (el) window.scrollTo({ top: el.offsetTop + el.offsetHeight, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/12 px-4 text-[14px] font-medium text-white backdrop-blur hover:bg-white/20"
                >
                  Continuer la visite <ArrowDown className="size-4" />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function ChoixProfil({ profil, changer }: { profil: IdProfil; changer: (p: IdProfil) => void }) {
  return (
    <div role="radiogroup" aria-label="Votre profil" className="mt-3 inline-flex flex-wrap justify-center gap-1 rounded-full bg-doux p-1.5">
      {PROFILS.map((p) => {
        const actif = p.id === profil;
        return (
          <button
            key={p.id}
            role="radio"
            aria-checked={actif}
            onClick={() => changer(p.id)}
            className={`relative min-h-11 rounded-full px-5 text-[15px] font-medium transition-colors ${actif ? "text-white" : "text-encre/70 hover:text-encre"}`}
          >
            {actif && <motion.span layoutId="profil-actif" className="absolute inset-0 rounded-full bg-bleu shadow-[0_8px_20px_-8px_rgb(10_92_255/0.8)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}
