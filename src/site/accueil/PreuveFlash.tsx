"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useRef, useState, type ReactNode } from "react";

const ETAPES = [
  { image: "/realisations/flash-market/05-accueil.jpg", titre: "Découvrir", texte: "Annonces récentes, boutiques, catégories : tout est à portée de pouce." },
  { image: "/realisations/flash-market/01-recherche.jpg", titre: "Chercher près de chez soi", texte: "Une recherche qui tient compte du quartier et de la catégorie." },
  { image: "/realisations/flash-market/03-choix-operateur.jpg", titre: "Payer par mobile money", texte: "Le pays, l'opérateur, puis la confirmation : sans quitter l'application." },
  { image: "/realisations/flash-market/06-espace-pro.jpg", titre: "Piloter son activité", texte: "Les vendeurs suivent leurs vues, leurs contacts et leurs commandes." },
];

// Flash Market raconté de bout en bout : le téléphone reste fixe, les étapes défilent.
export default function PreuveFlash({ qr }: { qr: ReactNode }) {
  const [actif, setActif] = useState(0);
  return (
    <section className="relative bg-nuit text-white" aria-labelledby="preuve-titre">
      <div className="conteneur pt-28 md:pt-40">
        <p className="surtitre !text-[#6ea0ff]">La preuve</p>
        <h2 id="preuve-titre" className="titre-section mt-3 max-w-4xl">
          Flash Market. Conçue, développée et exploitée par nous.
        </h2>
        <p className="chapeau mt-5 max-w-2xl !text-white/60">
          Notre propre application, en ligne sur l&apos;App Store et Google Play, utilisée chaque jour au Mali.
        </p>
      </div>

      <div className="conteneur grid gap-10 pb-28 pt-16 md:grid-cols-2 md:gap-20 md:pb-40">
        {/* Téléphone fixe (grand écran) */}
        <div className="hidden md:block">
          <div className="sticky top-[12vh] flex h-[76vh] items-center justify-center">
            <Telephone>
              <AnimatePresence initial={false}>
                <motion.div key={actif} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <Image src={ETAPES[actif].image} alt={`Flash Market : ${ETAPES[actif].titre.toLowerCase()}`} fill sizes="340px" className="object-cover object-top" />
                </motion.div>
              </AnimatePresence>
            </Telephone>
            <div aria-hidden className="pointer-events-none absolute inset-x-10 bottom-[8%] -z-0 h-40 rounded-full bg-[#0a5cff] opacity-30 blur-[90px]" />
          </div>
        </div>
        <ol>
          {ETAPES.map((e, i) => (
            <Etape key={e.titre} index={i} actif={actif === i} surVisible={() => setActif(i)} {...e} />
          ))}
          <li className="pt-10 md:pt-24">{qr}</li>
        </ol>
      </div>
    </section>
  );
}

function Etape({ index, titre, texte, image, actif, surVisible }: { index: number; titre: string; texte: string; image: string; actif: boolean; surVisible: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const vu = useInView(ref, { margin: "-45% 0px -45% 0px" });
  if (vu && !actif) queueMicrotask(surVisible);
  return (
    <li ref={ref} className="flex flex-col justify-center py-10 md:min-h-[70vh] md:py-0">
      <motion.div animate={{ opacity: actif ? 1 : 0.32 }} transition={{ duration: 0.5 }} className="hidden md:block">
        <p className="chiffres text-[15px] font-medium text-[#6ea0ff]">0{index + 1}</p>
        <h3 className="titre-moyen mt-3">{titre}</h3>
        <p className="mt-4 max-w-md text-[19px] leading-relaxed text-white/60">{texte}</p>
      </motion.div>
      {/* Petit écran : chaque étape porte sa capture */}
      <div className="md:hidden">
        <p className="chiffres text-[15px] font-medium text-[#6ea0ff]">0{index + 1}</p>
        <h3 className="titre-moyen mt-2">{titre}</h3>
        <p className="mt-3 text-[17px] leading-relaxed text-white/60">{texte}</p>
        <div className="mt-8 flex justify-center">
          <Telephone petit>
            <Image src={image} alt={`Flash Market : ${titre.toLowerCase()}`} fill sizes="260px" className="object-cover object-top" />
          </Telephone>
        </div>
      </div>
    </li>
  );
}

function Telephone({ children, petit = false }: { children: ReactNode; petit?: boolean }) {
  return (
    <div className={`relative z-10 rounded-[3.1rem] bg-[#1a1a1d] p-[11px] shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_50px_100px_-30px_rgb(10_92_255/0.45)] ${petit ? "w-[250px]" : "w-[min(330px,30vw)]"}`}>
      <div className="relative aspect-[945/2048] overflow-hidden rounded-[2.5rem] bg-black">
        {children}
        <span aria-hidden className="absolute left-1/2 top-2.5 z-10 h-[26px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}
