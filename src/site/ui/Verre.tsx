"use client";

// Liquid Glass de SSD Sirius, réservé aux éléments qui le méritent (environ 10 % du site).
// - VerreFiltre : le filtre SVG de réfraction. Chromium l'applique à l'arrière-plan du verre
//   (légère déformation) ; ailleurs, le verre garde son flou, sans la déformation.
// - La lumière : une seule source qui suit le pointeur. Les reflets et les liserés de tous
//   les verres se déplacent avec elle, comme sous une vraie lampe.
// Les classes .verre, .verre-clair, .verre-sombre sont dans site.css.

import { useEffect } from "react";

export default function VerreFiltre() {
  useEffect(() => {
    const racine = document.documentElement;
    // Réfraction : seulement là où backdrop-filter accepte un filtre SVG (Chromium).
    const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
    if (nav.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand))) racine.classList.add("verre-refracte");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let image = 0;
    let x = 0.3;
    let y = 0.1;
    const appliquer = () => {
      image = 0;
      racine.style.setProperty("--lumiere-x", `${(x * 100).toFixed(1)}%`);
      racine.style.setProperty("--lumiere-y", `${(y * 100).toFixed(1)}%`);
      racine.style.setProperty("--lumiere-angle", `${(Math.atan2(y - 0.5, x - 0.5) * 180) / Math.PI + 90}deg`);
    };
    const bouger = (e: PointerEvent) => {
      x = e.clientX / window.innerWidth;
      y = e.clientY / window.innerHeight;
      if (!image) image = requestAnimationFrame(appliquer);
    };
    window.addEventListener("pointermove", bouger, { passive: true });
    return () => {
      window.removeEventListener("pointermove", bouger);
      cancelAnimationFrame(image);
    };
  }, []);

  return (
    <svg aria-hidden width="0" height="0" className="pointer-events-none absolute">
      <filter id="verre-refraction" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="bruit" />
        <feGaussianBlur in="bruit" stdDeviation="2" result="doux" />
        <feDisplacementMap in="SourceGraphic" in2="doux" scale="22" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
