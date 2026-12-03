"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Demo, DEMOS, type IdDemo } from "@/site/demos/registre";
import FenetreNavigateur from "@/site/ui/FenetreNavigateur";

export default function PleinEcran({ id, variante }: { id: IdDemo; variante?: string }) {
  const d = DEMOS.find((x) => x.id === id)!;
  return (
    <section className="flex min-h-svh flex-col bg-doux pt-14">
      <div className="conteneur flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <Link href="/#demos" className="inline-flex items-center gap-1.5 text-[13px] text-gris hover:text-encre">
            <ArrowLeft className="size-3.5" /> Toutes les démonstrations
          </Link>
          <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">{d.titre}</h1>
        </div>
        <div className="flex gap-1.5">
          {DEMOS.map((x) => (
            <Link
              key={x.id}
              href={`/demo/${x.id}`}
              className={`rounded-full px-3.5 py-2 text-[13px] font-medium ${x.id === id ? "bg-encre text-white" : "bg-white text-encre hover:bg-ligne"}`}
            >
              {x.court}
            </Link>
          ))}
        </div>
      </div>
      <div className="conteneur flex-1 pb-6">
        <FenetreNavigateur adresse={`demo.sirius-mali.tech/${id}`} className="h-[calc(100svh-150px)] min-h-[560px]">
          <Demo id={id} variante={variante} />
        </FenetreNavigateur>
      </div>
    </section>
  );
}
