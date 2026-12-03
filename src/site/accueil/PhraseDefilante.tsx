"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

// Une phrase qui s'allume mot à mot au rythme du défilement.
export default function PhraseDefilante({ texte, accent = [] }: { texte: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const mots = texte.split(" ");
  return (
    <section className="bg-white py-[18vh]">
      <p ref={ref} className="conteneur titre-section !max-w-[1100px] flex flex-wrap gap-x-[0.24em]">
        {mots.map((m, i) => (
          <Mot key={i} progression={scrollYProgress} debut={i / mots.length} fin={(i + 1) / mots.length} bleu={accent.includes(m.replace(/[.,]/g, ""))}>
            {m}
          </Mot>
        ))}
      </p>
    </section>
  );
}

function Mot({ children, progression, debut, fin, bleu }: { children: string; progression: MotionValue<number>; debut: number; fin: number; bleu: boolean }) {
  const opacite = useTransform(progression, [debut, fin], [0.14, 1]);
  return (
    <motion.span style={{ opacity: opacite }} className={bleu ? "text-bleu" : ""}>
      {children}
    </motion.span>
  );
}
