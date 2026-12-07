import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import ContactAccueil from "@/site/accueil/ContactAccueil";
import { EUROS_PAR_FCFA, EXPERTISES, FACTEURS_PRIX, MAINTENANCE, OFFRES } from "@/site/contenu";

export const metadata: Metadata = balises({
  titre: "Tarifs : site web, application web et mobile au Mali | Sirius",
  description:
    "Prix indicatifs en FCFA : intégration dès 300 000 FCFA, site web dès 500 000 FCFA, application web dès 1,5 million, mobile dès 2 millions. Devis gratuit.",
  chemin: "/tarifs",
});

const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;
// Arrondi à 50 € : un ordre de grandeur rond, pas une conversion au centime.
const euros = (n: number) => `${(Math.round((n * EUROS_PAR_FCFA) / 50) * 50).toLocaleString("fr-FR")} €`;

export default function PageTarifs() {
  return (
    <>
      <EnTetePage
        surtitre="Tarifs"
        titre={<>Des prix clairs, <span className="accent-serif text-bleu">adaptés</span> au Mali.</>}
        chapeau="Voici nos prix de départ pour chaque type de projet. Le montant exact dépend de votre besoin : il est fixé dans une proposition écrite, gratuite, avant tout engagement."
      />

      <section className="bg-fond pb-20" aria-label="Nos offres">
        <div className="conteneur grid gap-4 md:grid-cols-2">
          {OFFRES.map((o, i) => (
            <Apparition key={o.id} delai={(i % 2) * 0.06} className="flex flex-col rounded-[28px] bg-doux p-8 md:p-10">
              <h2 className="text-[26px] font-semibold tracking-[-0.03em]">{o.titre}</h2>
              <p className="mt-2 text-[16px] leading-snug text-gris">{o.pour}</p>
              <p className="mt-8 text-[14px] font-medium text-gris">À partir de</p>
              <p className="chiffres mt-1 text-[clamp(32px,3.4vw,44px)] font-semibold leading-none tracking-[-0.04em]">{fcfa(o.apartir)}</p>
              <p className="chiffres mt-2 text-[15px] text-gris">soit environ {euros(o.apartir)}</p>
              <ul className="mt-8 grid gap-3 border-t border-ligne pt-6">
                {o.inclus.map((x) => (
                  <li key={x} className="flex gap-3 text-[16px] leading-snug">
                    <Check className="mt-0.5 size-4 shrink-0 text-bleu" />
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[15px] leading-snug text-gris">Par exemple : {o.exemples}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-8">
                <Link href="/contact" className="bouton bouton-bleu">
                  Demander un devis
                </Link>
                {o.services.map((id) => (
                  <Link key={id} href={`/expertises/${id}`} className="lien-fleche text-[15px]">
                    {EXPERTISES.find((e) => e.id === id)!.court} <ArrowUpRight className="size-4" />
                  </Link>
                ))}
              </div>
            </Apparition>
          ))}
        </div>

        <Apparition className="conteneur mt-4">
          <div className="flex flex-col gap-6 rounded-[28px] bg-sombre p-8 text-white md:flex-row md:items-center md:justify-between md:p-10">
            <div className="max-w-xl">
              <h2 className="text-[24px] font-semibold tracking-[-0.03em]">Maintenance et suivi</h2>
              <p className="mt-2 text-[16px] leading-snug text-white/70">{MAINTENANCE.texte}</p>
            </div>
            <div className="shrink-0 md:text-right">
              <p className="text-[14px] text-white/60">À partir de</p>
              <p className="chiffres mt-1 text-[32px] font-semibold leading-none tracking-[-0.03em]">
                {fcfa(MAINTENANCE.apartir)} <span className="text-[17px] font-medium text-white/60">/ mois</span>
              </p>
              <p className="chiffres mt-2 text-[15px] text-white/60">soit environ {euros(MAINTENANCE.apartir)} par mois</p>
            </div>
          </div>
        </Apparition>
      </section>

      <section className="bg-doux py-24">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-4">
            <h2 className="titre-moyen">Ce qui fait varier le prix</h2>
            <p className="mt-4 text-[17px] leading-[1.6] text-gris">
              Les prix de départ correspondent à un projet simple et bien délimité. Le cadrage sert justement à chiffrer votre projet au plus juste.
            </p>
          </Apparition>
          <ul className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
            {FACTEURS_PRIX.map((f, i) => (
              <Apparition as="li" key={f.titre} delai={(i % 2) * 0.06} className="border-t border-ligne pt-6">
                <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{f.titre}</h3>
                <p className="mt-2 text-[16px] leading-[1.6] text-gris">{f.texte}</p>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-fond py-24">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-4">
            <h2 className="titre-moyen">Bon à savoir</h2>
          </Apparition>
          <Apparition delai={0.06} className="lg:col-span-8">
            <ul className="grid gap-6 text-[17px] leading-[1.6] text-encre/80">
              <li><strong className="font-semibold text-encre">Une proposition écrite avant de commencer.</strong> Périmètre, étapes, livrables et prix : vous savez ce que vous payez avant tout engagement.</li>
              <li><strong className="font-semibold text-encre">Un paiement par étapes.</strong> L&apos;échéancier suit l&apos;avancement du projet ; il est précisé dans la proposition.</li>
              <li><strong className="font-semibold text-encre">Des frais tiers à part.</strong> Nom de domaine, hébergement, comptes développeur des stores et commissions de l&apos;agrégateur de paiement restent à votre nom et sont réglés directement aux fournisseurs.</li>
              <li><strong className="font-semibold text-encre">Les prix sont en francs CFA.</strong> L&apos;équivalent en euros est donné à titre indicatif, à la parité fixe de 655,957 FCFA pour 1 €.</li>
            </ul>
            <Link href="/approche" className="lien-fleche mt-8 text-[16px]">
              Notre façon de travailler <ArrowUpRight className="size-4" />
            </Link>
          </Apparition>
        </div>
      </section>

      <ContactAccueil titre="Un projet en tête ? Demandez votre devis." />
    </>
  );
}
