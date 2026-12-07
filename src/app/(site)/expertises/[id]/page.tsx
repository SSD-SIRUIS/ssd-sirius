import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, ChevronLeft, Play } from "lucide-react";
import { EXPERTISES, ETAPES, type Expertise } from "@/site/contenu";
import { SITE } from "@/data/site";
import VisuelExpertise from "@/site/ui/VisuelExpertise";
import Apparition from "@/site/ui/Apparition";
import ContactAccueil from "@/site/accueil/ContactAccueil";

export const dynamicParams = false;
export function generateStaticParams() {
  return EXPERTISES.map((e) => ({ id: e.id }));
}

// Image de partage : la scène 3D pour les domaines principaux, sinon la première capture.
function imagePartage(e: Expertise) {
  return e.principal || !e.captures?.length ? `/3d/scenes/${e.id}.webp` : e.captures[0].src;
}

// Service + FAQPage : décrit l'offre et ses questions aux moteurs de recherche.
function donneesStructurees(e: Expertise) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: e.titre,
      serviceType: e.court,
      description: e.seo.description,
      url: `${SITE.url}/expertises/${e.id}`,
      provider: { "@id": `${SITE.url}/#organization` },
      areaServed: [{ "@type": "City", name: "Bamako" }, { "@type": "Country", name: "Mali" }],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: e.faq.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.reponse } })),
    },
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const e = EXPERTISES.find((x) => x.id === id);
  if (!e) return {};
  return balises({ titre: e.seo.titre, description: e.seo.description, chemin: `/expertises/${e.id}`, image: imagePartage(e) });
}

export default async function PageExpertise({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = EXPERTISES.find((x) => x.id === id);
  if (!e) notFound();
  const autres = EXPERTISES.filter((x) => x.id !== e.id);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees(e)).replace(/</g, "\\u003c") }} />
      <header className="bg-fond pb-16 pt-32 md:pt-40">
        <div className="conteneur grid gap-12 lg:grid-cols-12 lg:items-center">
          <Apparition className="lg:col-span-7">
            <Link href="/expertises" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-gris hover:text-encre">
              <ChevronLeft className="size-4" /> Expertises
            </Link>
            <p className="chiffres mt-6 text-[14px] font-semibold text-bleu">{e.numero}</p>
            <h1 className="titre-hero mt-2">{e.titre}</h1>
            <p className="chapeau mt-6 max-w-2xl">{e.impact}</p>
          </Apparition>
          <Apparition delai={0.1} className="lg:col-span-5">
            <div className="group rounded-[32px] bg-[radial-gradient(120%_90%_at_50%_30%,var(--color-fond),var(--color-scene))] p-8">
              <VisuelExpertise e={e} className="mx-auto max-w-lg" taille={560} />
            </div>
          </Apparition>
        </div>
      </header>

      <section className="bg-fond py-20">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-5">
            <h2 className="titre-moyen">Le problème que nous traitons</h2>
          </Apparition>
          <Apparition delai={0.06} className="lg:col-span-7">
            <p className="text-[20px] leading-[1.6] text-encre/80">{e.probleme}</p>
          </Apparition>
        </div>
      </section>

      <section className="bg-doux py-24">
        <div className="conteneur">
          <Apparition><h2 className="titre-section">Ce que nous construisons.</h2></Apparition>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {e.capacites.map((c, i) => (
              <Apparition as="li" key={c} delai={(i % 3) * 0.05} className="flex gap-4 rounded-[22px] bg-fond p-6 text-[17px] leading-snug">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bleu-pale text-bleu"><Check className="size-4" /></span>
                {c}
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-fond py-24">
        <div className="conteneur">
          <Apparition><h2 className="titre-section">Ce que vous y gagnez.</h2></Apparition>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {e.benefices.map((b, i) => (
              <Apparition as="li" key={b.titre} delai={i * 0.06} className="border-t border-ligne pt-6">
                <h3 className="text-[21px] font-semibold tracking-[-0.02em]">{b.titre}</h3>
                <p className="mt-3 text-[17px] leading-[1.6] text-gris">{b.texte}</p>
              </Apparition>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-doux py-24">
        <div className="conteneur grid gap-14 lg:grid-cols-2">
          <Apparition>
            <h2 className="titre-moyen">À voir par vous-même</h2>
            <ul className="mt-8 divide-y divide-ligne border-y border-ligne">
              {e.preuves.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="group flex min-h-16 items-center gap-4 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${p.nature === "demo" ? "bg-doux text-gris" : "bg-bleu-pale text-bleu"}`}>{p.nature === "demo" ? "Démo" : "Réalisation"}</span>
                    <span className="flex-1 text-[17px] font-medium group-hover:text-bleu">{p.label}</span>
                    {p.nature === "demo" ? <Play className="size-4 text-gris" /> : <ArrowUpRight className="size-4 text-gris" />}
                  </Link>
                </li>
              ))}
            </ul>
          </Apparition>
          <Apparition delai={0.08}>
            <h2 className="titre-moyen">Technologies</h2>
            <p className="mt-3 text-[16px] text-gris">Choisies selon le projet. Celles-ci sont utilisées sur nos réalisations en service.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {e.technologies.map((t) => <span key={t} className="rounded-full bg-doux px-3.5 py-1.5 text-[14px] font-medium">{t}</span>)}
            </div>
          </Apparition>
        </div>
      </section>

      <section className="bg-fond py-24">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-5">
            <h2 className="titre-moyen">Notre façon de travailler</h2>
            <p className="mt-4 text-[17px] leading-[1.6] text-gris">Six étapes, chacune validée avec vous avant de passer à la suivante.</p>
            <Link href="/approche" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-[16px] font-semibold text-bleu hover:underline">
              Notre approche en détail <ArrowUpRight className="size-4" />
            </Link>
          </Apparition>
          <Apparition delai={0.06} className="lg:col-span-7">
            <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {ETAPES.map((et) => (
              <li key={et.numero} className="flex gap-4">
                <span className="chiffres pt-0.5 text-[14px] font-semibold text-bleu">{et.numero}</span>
                <span>
                  <span className="block text-[17px] font-semibold">{et.titre}</span>
                  <span className="mt-1 block text-[15px] leading-snug text-gris">{et.livrable}</span>
                </span>
              </li>
            ))}
            </ol>
          </Apparition>
        </div>
      </section>

      <section className="bg-doux py-24">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-4">
            <h2 className="titre-moyen">Questions fréquentes</h2>
            <Link href="/tarifs" className="lien-fleche mt-6 text-[16px]">
              Voir nos tarifs indicatifs <ArrowUpRight className="size-4" />
            </Link>
          </Apparition>
          <div className="divide-y divide-ligne border-y border-ligne lg:col-span-8">
            {e.faq.map((q) => (
              <details key={q.question} className="group py-1">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                  <h3>{q.question}</h3>
                  <span aria-hidden className="text-[22px] font-normal text-bleu transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="pb-6 text-[17px] leading-[1.6] text-gris">{q.reponse}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <nav aria-label="Autres expertises" className="border-t border-ligne bg-fond py-16">
        <p className="conteneur mb-6 text-[15px] font-semibold text-gris">Nos autres services</p>
        <div className="conteneur grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {autres.map((a) => (
            <Link key={a.id} href={`/expertises/${a.id}`} className="group rounded-[22px] bg-doux p-6 transition-colors hover:bg-bleu-pale">
              <p className="chiffres text-[13px] font-semibold text-bleu">{a.numero}</p>
              <p className="mt-1 text-[18px] font-semibold tracking-[-0.02em]">{a.titre}</p>
            </Link>
          ))}
        </div>
      </nav>
      <ContactAccueil />
    </>
  );
}
