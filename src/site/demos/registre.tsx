"use client";

import dynamic from "next/dynamic";

// Les trois démonstrations, chargées seulement quand on en a besoin.
const Chargement = () => (
  <div className="grid h-full place-items-center bg-white">
    <span className="size-6 animate-spin rounded-full border-2 border-ligne border-t-bleu" />
  </div>
);

export const DemoGestion = dynamic(() => import("./gestion/DemoGestion"), { ssr: false, loading: Chargement });
export const DemoBoutique = dynamic(() => import("./boutique/DemoBoutique"), { ssr: false, loading: Chargement });
export const DemoInstitution = dynamic(() => import("./institution/DemoInstitution"), { ssr: false, loading: Chargement });

import type { IdDemo } from "./meta";
export { DEMOS_META as DEMOS, type IdDemo } from "./meta";

export function Demo({ id, variante }: { id: IdDemo; variante?: string }) {
  if (id === "gestion") return <DemoGestion varianteInitiale={variante === "ecole" ? "ecole" : "pharmacie"} />;
  if (id === "boutique") return <DemoBoutique modeInitial={variante === "boutique" ? "boutique" : "cafe"} />;
  return <DemoInstitution />;
}
