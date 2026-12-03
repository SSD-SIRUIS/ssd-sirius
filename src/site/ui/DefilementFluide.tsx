"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Défilement amorti sur ordinateur. Rien sur écran tactile (le défilement natif
// y est déjà parfait) ni si l'appareil demande moins d'animations.
export default function DefilementFluide() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: { offset: -56 } });
    let id = 0;
    const boucle = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}
