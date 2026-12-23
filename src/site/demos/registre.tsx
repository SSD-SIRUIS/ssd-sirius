"use client";

import dynamic from "next/dynamic";

// Les démonstrations (côté client, côté gestion), chargées seulement quand on en a besoin.
const Chargement = () => (
  <div className="grid h-full place-items-center bg-white">
    <span className="size-6 animate-spin rounded-full border-2 border-ligne border-t-bleu" />
  </div>
);

export const DemoGestion = dynamic(() => import("./gestion/DemoPharmacie"), { ssr: false, loading: Chargement });
export const DemoBoutique = dynamic(() => import("./boutique/DemoRestaurant"), { ssr: false, loading: Chargement });
export const DemoInstitution = dynamic(() => import("./institution/DemoEmploi"), { ssr: false, loading: Chargement });

export const DemoImmobilier = dynamic(() => import("./immobilier/DemoImmobilier"), { ssr: false, loading: Chargement });

import type { IdDemo } from "./meta";
export { DEMOS_META as DEMOS, type IdDemo } from "./meta";

export function Demo({ id }: { id: IdDemo }) {
  // Un écran de produit reste clair, même quand le site est en mode sombre.
  return (
    <div className="theme-clair contents">
      {id === "gestion" ? <DemoGestion /> : id === "boutique" ? <DemoBoutique /> : id === "immobilier" ? <DemoImmobilier /> : <DemoInstitution />}
    </div>
  );
}
