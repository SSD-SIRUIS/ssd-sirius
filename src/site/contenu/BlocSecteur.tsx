import Link from "next/link";
import { ArrowUpRight, Check, Play } from "lucide-react";
import { EXPERTISES, OBJETS_SECTEUR, type Secteur } from "./index";
import { Composition3D } from "../ui/Objets3D";
import Apparition from "../ui/Apparition";

// Un secteur : ses enjeux, ce que nous pouvons construire, et de quoi le vérifier.
export default function BlocSecteur({ s, i, detail = false }: { s: Secteur; i: number; detail?: boolean }) {
  // Sur la page Secteurs, chaque secteur est une section (h2) ; sur l'accueil, il suit le h2 de la section.
  const Titre = detail ? "h2" : "h3";
  const SousTitre = detail ? "h3" : "h4";
  const inverse = i % 2 === 1;
  return (
    <article id={s.id} className="scroll-mt-24 grid gap-10 border-t border-ligne py-14 md:py-20 lg:grid-cols-12 lg:gap-16">
      <Apparition className={`lg:col-span-5 ${inverse ? "lg:order-2" : ""}`}>
        <p className="chiffres text-[13px] font-semibold text-bleu">{String(i + 1).padStart(2, "0")}</p>
        <Titre className="mt-2 text-[clamp(28px,3.2vw,44px)] font-semibold leading-[1.05] tracking-[-0.035em]">{s.titre}</Titre>
        <p className="mt-2 text-[15px] text-gris">{s.pour}</p>
        <p className="mt-6 text-[20px] leading-snug tracking-[-0.015em]">{s.accroche}</p>
        <div className="group mt-8 rounded-[24px] bg-[radial-gradient(120%_90%_at_50%_30%,var(--color-fond),var(--color-scene))] px-6 py-4">
          <Composition3D objets={OBJETS_SECTEUR[s.id]} className="mx-auto max-w-[300px]" />
        </div>
      </Apparition>
      <Apparition delai={0.08} className={`lg:col-span-7 ${inverse ? "lg:order-1" : ""}`}>
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <SousTitre className="text-[14px] font-semibold uppercase tracking-[0.06em] text-gris">Les enjeux</SousTitre>
            <ul className="mt-4 space-y-3">
              {s.enjeux.map((e) => <li key={e} className="border-l-2 border-ligne pl-4 text-[17px] leading-snug">{e}</li>)}
            </ul>
          </div>
          <div>
            <SousTitre className="text-[14px] font-semibold uppercase tracking-[0.06em] text-gris">Ce que nous construisons</SousTitre>
            <ul className="mt-4 space-y-3">
              {s.solutions.map((e) => (
                <li key={e} className="flex gap-3 text-[17px] leading-snug">
                  <Check className="mt-0.5 size-4 shrink-0 text-bleu" aria-hidden /> {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          {s.demo && (
            <Link href={s.demo.href} className="bouton bouton-noir">
              <Play className="size-4" /> {s.demo.label}
            </Link>
          )}
          {!detail && (
            <Link href={`/secteurs#${s.id}`} className="lien-fleche px-2 text-[15px]">
              Le détail du secteur <ArrowUpRight className="size-4" />
            </Link>
          )}
        </div>
        {s.demo && <p className="mt-3 text-[13px] text-gris">Démonstration interactive, avec des données fictives.</p>}
        {s.realisations && (
          <p className="mt-5 text-[15px] text-gris">
            Déjà réalisé :{" "}
            {s.realisations.map((r, j) => (
              <span key={r.href}>
                {j > 0 && ", "}
                <Link href={r.href} className="font-medium text-encre underline-offset-4 hover:text-bleu hover:underline">{r.label}</Link>
              </span>
            ))}
          </p>
        )}
        <p className="mt-2 text-[15px] text-gris">
          Nos services pour ce secteur :{" "}
          {s.services.map((id, j) => {
            const e = EXPERTISES.find((x) => x.id === id)!;
            return (
              <span key={id}>
                {j > 0 && ", "}
                <Link href={`/expertises/${id}`} className="font-medium text-encre underline-offset-4 hover:text-bleu hover:underline">{e.court}</Link>
              </span>
            );
          })}
        </p>
      </Apparition>
    </article>
  );
}
