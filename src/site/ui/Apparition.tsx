"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Apparition douce à l'entrée dans l'écran : montée légère et netteté qui revient.
export default function Apparition({
  children,
  delai = 0,
  className = "",
  y = 28,
  as = "div",
}: {
  children: ReactNode;
  delai?: number;
  className?: string;
  y?: number;
  as?: "div" | "li" | "section" | "p" | "h2";
}) {
  const reduit = useReducedMotion();
  const Composant = motion[as] as typeof motion.div;
  return (
    <Composant
      className={className}
      initial={reduit ? false : { opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay: delai, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Composant>
  );
}
