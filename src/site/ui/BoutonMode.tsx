"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { CLE_MODE } from "./mode";

type Mode = "clair" | "sombre";

// Bascule clair / sombre. Le mode initial est posé avant le rendu par modeSiteScript.
export default function BoutonMode({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const lire = () => setMode(document.documentElement.getAttribute("data-mode") === "sombre" ? "sombre" : "clair");
    lire();
    const obs = new MutationObserver(lire);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => obs.disconnect();
  }, []);

  function basculer() {
    const suivant: Mode = mode === "sombre" ? "clair" : "sombre";
    document.documentElement.setAttribute("data-mode", suivant);
    try {
      localStorage.setItem(CLE_MODE, suivant);
    } catch {
      /* stockage indisponible : le choix vaut pour la visite */
    }
  }

  const sombre = mode === "sombre";
  return (
    <button
      type="button"
      onClick={basculer}
      aria-label={sombre ? "Passer en mode clair" : "Passer en mode sombre"}
      title={sombre ? "Mode clair" : "Mode sombre"}
      className={`grid size-11 place-items-center rounded-full text-encre/70 transition-colors hover:text-encre ${className}`}
    >
      {mode === null ? <span className="size-[18px]" /> : sombre ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}
