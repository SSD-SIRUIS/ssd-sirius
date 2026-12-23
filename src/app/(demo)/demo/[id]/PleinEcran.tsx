"use client";

import { Demo, DEMOS, type IdDemo } from "@/site/demos/registre";
import { PleinePage } from "@/site/demos/commun";

export default function PleinEcran({ id }: { id: IdDemo }) {
  const d = DEMOS.find((x) => x.id === id)!;
  return (
    <PleinePage.Provider value>
      <h1 className="sr-only">Démonstration : {d.titre}</h1>
      <div className="relative h-full"><Demo id={id} /></div>
    </PleinePage.Provider>
  );
}
