import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EXPERTISES, SCENES_EXPERTISE } from "../contenu";
import { Scene3D } from "../ui/Objets3D";
import Apparition from "../ui/Apparition";

// Section 02 — Les quatre pôles, en grille asymétrique.
const DISPOSITION = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];
const PRINCIPALES = EXPERTISES.filter((e) => e.principal);
const SPECIALISEES = EXPERTISES.filter((e) => !e.principal);

export default function ExpertisesAccueil() {
  return (
    <section className="bg-doux py-28 md:py-40" aria-labelledby="expertises-titre">
      <div className="conteneur">
        <Apparition className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="surtitre">Expertises</p>
            <h2 id="expertises-titre" className="titre-section mt-3">
              Ce que nous <span className="accent-serif">concevons</span>.
            </h2>
          </div>
          <p className="chapeau max-w-xl">
            Quatre domaines et deux services spécialisés, une même exigence : comprendre le fonctionnement réel d&apos;une organisation, puis construire l&apos;outil qui le sert.
          </p>
        </Apparition>
        <ul className="mt-16 grid gap-4 lg:grid-cols-12">
          {PRINCIPALES.map((e, i) => (
            <Apparition as="li" key={e.id} delai={(i % 2) * 0.08} className={DISPOSITION[i]}>
              <Link href={`/expertises/${e.id}`} className="group flex h-full flex-col overflow-hidden rounded-[28px] bg-fond transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(10_92_255/0.35)]">
                <div className="relative flex h-60 items-center justify-center bg-[radial-gradient(120%_90%_at_50%_30%,var(--color-fond),var(--color-scene))] px-8 py-6 md:h-72">
                  <Scene3D id={e.id} alt={SCENES_EXPERTISE[e.id]} className="h-full w-full max-w-[420px]" />
                </div>
                <div className="flex flex-1 flex-col p-7 md:p-8">
                  <p className="chiffres text-[13px] font-semibold text-bleu">{e.numero}</p>
                  <h3 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.03em] md:text-[28px]">{e.titre}</h3>
                  <p className="mt-3 text-[17px] leading-relaxed text-gris">{e.impact}</p>
                  <span className="lien-fleche mt-auto pt-6 text-[15px]">
                    En savoir plus <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </Apparition>
          ))}
        </ul>
        {/* Les services spécialisés : une ligne, pas une carte de plus */}
        <Apparition className="mt-4 grid gap-4 md:grid-cols-2">
          {SPECIALISEES.map((e) => (
            <Link key={e.id} href={`/expertises/${e.id}`} className="group flex min-h-20 items-center justify-between gap-6 rounded-[22px] bg-fond px-7 py-5 transition-shadow duration-500 hover:shadow-[0_20px_40px_-24px_rgb(10_92_255/0.35)]">
              <span>
                <span className="chiffres text-[13px] font-semibold text-bleu">{e.numero}</span>
                <span className="mt-0.5 block text-[19px] font-semibold tracking-[-0.02em]">{e.titre}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-bleu transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </Apparition>
      </div>
    </section>
  );
}
