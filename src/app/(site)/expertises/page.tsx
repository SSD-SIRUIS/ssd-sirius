import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { EXPERTISES, SCENES_EXPERTISE } from "@/site/contenu";
import { Scene3D } from "@/site/ui/Objets3D";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import SavoirFaire from "@/site/accueil/SavoirFaire";
import ContactAccueil from "@/site/accueil/ContactAccueil";

export const metadata: Metadata = balises({
  titre: "Services de développement logiciel au Mali | Sirius",
  description:
    "Applications mobiles, plateformes web, logiciels de gestion, intégration Mobile Money et automatisation : les services de développement de Sirius.",
  chemin: "/expertises",
});

export default function PageExpertises() {
  return (
    <>
      <EnTetePage
        surtitre="Expertises"
        titre={<>Quatre domaines. <span className="accent-serif text-bleu">Une</span> exigence.</>}
        chapeau="Nous concevons et développons les systèmes dont une organisation a besoin pour fonctionner : du portail public à l'outil du comptoir, en passant par l'application mobile et les échanges entre logiciels."
      />
      <section className="bg-white pb-24">
        <div className="conteneur">
          {EXPERTISES.map((e, i) => (
            <article key={e.id} id={e.id} className="grid scroll-mt-24 gap-10 border-t border-ligne py-14 md:py-20 lg:grid-cols-12 lg:gap-16">
              <Apparition className={`lg:col-span-5 ${i % 2 ? "lg:order-2" : ""}`}>
                <div className="group rounded-[28px] bg-[radial-gradient(120%_90%_at_50%_30%,#ffffff,#e9effc)] p-8">
                  <Scene3D id={e.id} alt={SCENES_EXPERTISE[e.id]} className="mx-auto max-w-md" />
                </div>
              </Apparition>
              <Apparition delai={0.08} className={`lg:col-span-7 ${i % 2 ? "lg:order-1" : ""}`}>
                <p className="chiffres text-[13px] font-semibold text-bleu">{e.numero}</p>
                <h2 className="mt-2 text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.05] tracking-[-0.035em]">{e.titre}</h2>
                <p className="mt-5 text-[20px] leading-snug tracking-[-0.015em]">{e.impact}</p>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {e.capacites.map((c) => (
                    <li key={c} className="flex gap-3 text-[16px] leading-snug text-encre/80"><Check className="mt-0.5 size-4 shrink-0 text-bleu" aria-hidden />{c}</li>
                  ))}
                </ul>
                <Link href={`/expertises/${e.id}`} className="lien-fleche mt-8 text-[17px]">
                  L&apos;expertise en détail <ArrowUpRight className="size-4" />
                </Link>
              </Apparition>
            </article>
          ))}
        </div>
      </section>
      <SavoirFaire />
      <ContactAccueil />
    </>
  );
}
