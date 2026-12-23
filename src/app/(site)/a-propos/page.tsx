import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { LEGAL, TEAM } from "@/data/site";
import EnTetePage from "@/site/ui/EnTetePage";
import Apparition from "@/site/ui/Apparition";
import ContactSimple from "@/site/accueil/ContactSimple";

export const metadata: Metadata = balises({
  titre: "Sirius – Agence de développement logiciel au Mali",
  description:
    "SSD Sirius, agence malienne de développement logiciel : deux ingénieurs logiciels, leur parcours et leur méthode en quatre étapes.",
  chemin: "/a-propos",
});

// Page À propos minimaliste (16/12/2026) : l'équipe, la méthode en 4 étapes
// (elle remplace la page Approche, redirigée ici), l'entreprise, le contact.
const METHODE = [
  { titre: "On vous écoute", texte: "Un premier échange gratuit, en visio ou par téléphone, pour comprendre votre activité et votre besoin." },
  { titre: "On vous montre avant de construire", texte: "Vous recevez un devis clair et des maquettes de vos écrans. Rien n'est développé sans votre accord." },
  { titre: "On construit et on teste avec vous", texte: "Vous suivez l'avancement et vous essayez l'outil avec vos équipes avant la mise en ligne. Nos points se font en visio." },
  { titre: "On met en ligne et on reste", texte: "Formation de vos équipes en visio, puis maintenance : corrections, sécurité et évolutions, avec le même interlocuteur." },
];

export default function PageAPropos() {
  return (
    <>
      <EnTetePage
        surtitre="À propos"
        titre={<>Deux ingénieurs, <span className="text-bleu">un seul interlocuteur.</span></>}
        chapeau="SSD Sirius conçoit et fait évoluer des sites, des applications et des logiciels de gestion pour les entreprises du Mali et de l'Afrique de l'Ouest."
      />

      <section className="bg-fond pb-24 md:pb-32" aria-labelledby="titre-equipe">
        <div className="conteneur">
          <h2 id="titre-equipe" className="sr-only">Les deux fondateurs de Sirius</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {TEAM.map((m, i) => (
              <Apparition key={m.name} delai={i * 0.08} className="overflow-hidden rounded-[28px] bg-doux">
                <div className="relative aspect-[4/3.6] overflow-hidden bg-ligne">
                  <Image src={m.photo} alt={`Portrait de ${m.name}`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_25%]" />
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
        </div>
      </section>

      <section className="bg-doux py-24 md:py-32" aria-labelledby="titre-methode">
        <div className="conteneur">
          <Apparition>
            <p className="surtitre">Notre méthode</p>
            <h2 id="titre-methode" className="titre-section mt-3 max-w-3xl">Quatre étapes, sans surprise.</h2>
          </Apparition>
          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {METHODE.map(({ titre, texte }, i) => (
              <Apparition as="li" key={titre} delai={i * 0.06} className="rounded-[24px] bg-fond p-7">
                <span className="chiffres grid size-10 place-items-center rounded-full bg-bleu text-[15px] font-semibold text-white">{i + 1}</span>
                <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">{titre}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-gris">{texte}</p>
              </Apparition>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-fond py-24 md:py-32">
        <div className="conteneur grid gap-12 md:grid-cols-2 md:items-start">
          <Apparition>
            <h2 className="titre-moyen">Une entreprise malienne, immatriculée et joignable.</h2>
            <p className="chapeau mt-5">L&apos;entreprise est immatriculée à Bamako et notre équipe travaille depuis Paris. Tous nos rendez-vous se font en visio, au Mali comme dans toute l&apos;Afrique de l&apos;Ouest.</p>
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

      <ContactSimple />
    </>
  );
}
