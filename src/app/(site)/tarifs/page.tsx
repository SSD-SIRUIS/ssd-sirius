import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import ContactSimple from "@/site/accueil/ContactSimple";
import { MAINTENANCE, OFFRES } from "@/site/contenu";

export const metadata: Metadata = balises({
  titre: "Tarifs : site web, application web et mobile au Mali | Sirius",
  description:
    "Prix de départ en FCFA : site web dès 200 000 FCFA, intégration dès 300 000 FCFA, application web dès 1 million, mobile dès 2 millions. Devis gratuit.",
  chemin: "/tarifs",
});

const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

// Page Tarifs minimaliste (16/12/2026) : les offres du moins cher au plus cher,
// la maintenance, trois règles simples, le contact. Plus d'équivalent en euros.
const REGLES = [
  { titre: "Un devis écrit, gratuit", texte: "Le prix exact, les étapes et les délais, avant tout engagement." },
  { titre: "Un paiement par étapes", texte: "Vous payez au fur et à mesure de l'avancement du projet." },
  { titre: "Des frais tiers à votre nom", texte: "Nom de domaine, hébergement et comptes des stores sont réglés directement aux fournisseurs." },
];

export default function PageTarifs() {
  const offres = [...OFFRES].sort((a, b) => a.apartir - b.apartir);
  return (
    <>
      <EnTetePage
        surtitre="Tarifs"
        titre={<>Nos <span className="text-bleu">tarifs.</span></>}
        chapeau="Des prix de départ en FCFA. Le prix exact est fixé dans un devis gratuit, avant tout engagement."
      />

      <section className="bg-fond pb-16" aria-label="Nos offres">
        <div className="conteneur grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offres.map((o, i) => (
            <Apparition key={o.id} delai={i * 0.05} className="flex flex-col rounded-[28px] bg-doux p-7">
              <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.03em]">{o.titre}</h2>
              <p className="mt-2 text-[15px] leading-snug text-gris">{o.pour}</p>
              <p className="mt-6 text-[13px] font-medium text-gris">À partir de</p>
              <p className="chiffres mt-1 text-[30px] font-semibold leading-none tracking-[-0.04em]">{fcfa(o.apartir)}</p>
              <ul className="mt-6 grid gap-2.5 border-t border-ligne pt-5">
                {o.inclus.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[15px] leading-snug">
                    <Check className="mt-0.5 size-4 shrink-0 text-bleu" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/contact" className="lien-fleche mt-auto min-h-11 pt-6 text-[15px]">
                Demander un devis <ArrowUpRight className="size-4" />
              </Link>
            </Apparition>
          ))}
        </div>

        <Apparition className="conteneur mt-4">
          <div className="flex flex-col gap-4 rounded-[28px] bg-doux p-7 md:flex-row md:items-center md:justify-between md:p-8">
            <div className="max-w-2xl">
              <h2 className="text-[22px] font-semibold tracking-[-0.03em]">Maintenance et suivi</h2>
              <p className="mt-1 text-[15px] leading-snug text-gris">{MAINTENANCE.texte}</p>
            </div>
            <p className="chiffres shrink-0 text-[26px] font-semibold tracking-[-0.03em]">
              <span className="text-[13px] font-medium tracking-normal text-gris">dès </span>
              {fcfa(MAINTENANCE.apartir)}
              <span className="text-[15px] font-medium tracking-normal text-gris"> / mois</span>
            </p>
          </div>
        </Apparition>
      </section>

      <section className="bg-fond pb-24 md:pb-32" aria-label="Bon à savoir">
        <ul className="conteneur grid gap-8 border-t border-ligne pt-10 md:grid-cols-3">
          {REGLES.map((r) => (
            <li key={r.titre}>
              <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{r.titre}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-gris">{r.texte}</p>
            </li>
          ))}
        </ul>
      </section>

      <ContactSimple />
    </>
  );
}
