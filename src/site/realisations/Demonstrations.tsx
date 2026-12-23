import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Apparition from "@/site/ui/Apparition";
import { DEMOS_META } from "@/site/demos/meta";

// Les démonstrations à essayer, à part des projets livrés : ce sont des simulations, et c'est dit.
// Une démo ajoutée dans meta.ts (avec son aperçu dans public/demos/apercus) apparaît ici toute seule, la plus récente en premier.
export default function Demonstrations() {
  return (
    <section id="demos" className="scroll-mt-14 bg-fond pb-28 md:pb-36" aria-labelledby="demos-titre">
      <div className="conteneur">
        <Apparition>
          <p className="surtitre">Démonstrations</p>
          <h2 id="demos-titre" className="titre-section mt-3 max-w-3xl">
            Essayez avant de nous parler.
          </h2>
          <p className="chapeau mt-5 max-w-2xl">
            Des simulations complètes, secteur par secteur. Les entreprises sont fictives, mais tout fonctionne : cliquez, réservez, écrivez.
          </p>
        </Apparition>
        <ul className="mt-14 grid gap-4 md:grid-cols-2">
          {[...DEMOS_META].reverse().map((d) => (
            <Apparition as="li" key={d.id}>
              <Link href={`/demo/${d.id}`} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-doux">
                <div className="px-6 pt-6 md:px-8 md:pt-8">
                  <div className="relative aspect-[1188/691] overflow-hidden rounded-xl bg-fond shadow-xl ring-1 ring-black/5 transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:-translate-y-1">
                    <Image src={`/demos/apercus/${d.id}.jpg`} alt={`Démonstration ${d.titre}, écran d'accueil`} fill sizes="(min-width: 768px) 560px, 88vw" className="object-cover object-top" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-7 pb-7 pt-6">
                  <p className="text-[13px] font-medium text-gris">Simulation</p>
                  <h3 className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">{d.titre}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-gris">{d.phrase}</p>
                  <span className="lien-fleche mt-auto min-h-11 pt-5 text-[15px]">
                    Essayer la démo <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </Link>
            </Apparition>
          ))}
        </ul>
      </div>
    </section>
  );
}
