import type { Metadata } from "next";
import Image from "next/image";
import { Compass, LifeBuoy, PenTool, ShieldCheck } from "lucide-react";
import { LEGAL, TEAM } from "@/data/site";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import PhraseDefilante from "@/site/accueil/PhraseDefilante";
import Echange from "@/site/accueil/Echange";

export const metadata: Metadata = {
  title: "Nous",
  description: "SSD Sirius Solutions Digitales : deux ingénieurs basés à Bamako qui conçoivent, développent et exploitent des logiciels pour l'Afrique de l'Ouest.",
  alternates: { canonical: "/a-propos" },
};

const VALEURS = [
  { Icone: Compass, titre: "Partir du terrain", texte: "Nous commençons par regarder comment vous travaillez vraiment, avant d'écrire la moindre ligne de code." },
  { Icone: PenTool, titre: "Faire simple", texte: "Un outil se juge à la première utilisation : des écrans clairs, des gestes évidents, rien de caché." },
  { Icone: ShieldCheck, titre: "Construire solide", texte: "Données protégées côté serveur, accès par rôle, sauvegardes : la fiabilité ne se voit pas, elle se construit." },
  { Icone: LifeBuoy, titre: "Rester après", texte: "La mise en ligne n'est pas la fin. Nous formons vos équipes et nous faisons évoluer l'outil avec vous." },
];

export default function PageNous() {
  return (
    <>
      <EnTetePage
        surtitre="Nous"
        titre={<>Deux ingénieurs. <span className="text-gris-clair">Une conviction.</span></>}
        chapeau="Les entreprises et les institutions d'Afrique de l'Ouest méritent des logiciels aussi bien faits que les meilleurs produits du monde, pensés pour la façon dont on travaille ici."
      />

      <section className="bg-white pb-8" aria-label="L'équipe">
        <div className="conteneur grid gap-4 md:grid-cols-2">
          {TEAM.map((m, i) => (
            <Apparition key={m.name} delai={i * 0.08} className="overflow-hidden rounded-[28px] bg-doux">
              <div className="relative aspect-[4/3.6] overflow-hidden bg-ligne">
                <Image src={m.photo} alt={`Portrait de ${m.name}`} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_25%]" />
              </div>
              <div className="p-7 md:p-9">
                <p className="text-[28px] font-semibold tracking-[-0.03em]">{m.name}</p>
                <p className="mt-1 text-[16px] font-medium text-bleu">
                  {m.role} · {m.focus}
                </p>
                <p className="mt-4 text-[17px] leading-relaxed text-encre/75">{m.bio}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ligne pt-5 text-[15px]">
                  <span className="text-gris">{m.education}</span>
                  {m.linkedin && (
                    <a href={m.linkedin} target="_blank" rel="noopener" className="lien-fleche" aria-label={`Profil LinkedIn de ${m.name}`}>
                      LinkedIn
                    </a>
                  )}
                </div>
              </div>
            </Apparition>
          ))}
        </div>
      </section>

      <PhraseDefilante texte="Nous avons construit Flash Market pour nous-mêmes avant de construire pour les autres. Nous savons ce que coûte un outil qui tombe en panne." accent={["Flash", "Market"]} />

      <section className="bg-doux py-24 md:py-36">
        <div className="conteneur">
          <Apparition>
            <p className="surtitre">Notre façon de travailler</p>
            <h2 className="titre-section mt-3 max-w-3xl">Ce qui guide chaque projet.</h2>
          </Apparition>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALEURS.map(({ Icone, titre, texte }, i) => (
              <Apparition as="li" key={titre} delai={i * 0.06} className="rounded-[24px] bg-white p-7">
                <span className="grid size-11 place-items-center rounded-2xl bg-bleu-pale text-bleu">
                  <Icone className="size-5" />
                </span>
                <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">{titre}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-gris">{texte}</p>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-24 md:py-32">
        <div className="conteneur grid gap-12 md:grid-cols-2 md:items-start">
          <Apparition>
            <h2 className="titre-moyen">Une entreprise malienne, immatriculée et joignable.</h2>
            <p className="chapeau mt-5">Basés à Bamako, présents à Paris, nous travaillons avec des organisations du Mali, du Sénégal, de Côte d&apos;Ivoire, de Guinée, du Burkina Faso et du Niger.</p>
          </Apparition>
          <Apparition delai={0.08}>
            <dl className="text-[16px]">
              {[
                ["Nom commercial", LEGAL.tradeName],
                ["Immatriculation", `RCCM ${LEGAL.rccm}`],
                ["Depuis le", LEGAL.rccmDate],
                ["Siège", LEGAL.address],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[150px_1fr] gap-4 border-t border-ligne py-4">
                  <dt className="text-gris">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Apparition>
        </div>
      </section>

      <Echange />
    </>
  );
}
