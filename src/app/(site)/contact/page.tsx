import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone, Video } from "lucide-react";
import { getSettings } from "@/lib/content";
import { CONTACT, LEGAL, MEETING } from "@/data/site";
import Apparition from "@/site/ui/Apparition";
import { lienWhatsapp, telLien } from "@/site/ui/liens";
import { DELAI_REPONSE } from "@/site/contenu";
import FormulaireContact from "@/site/contact/FormulaireContact";

export const revalidate = 300;

export const metadata: Metadata = balises({
  titre: "Contacter Sirius – Développement logiciel au Mali",
  description:
    "Parlez-nous de votre projet d'application mobile, de plateforme web ou de logiciel de gestion : formulaire, téléphone ou WhatsApp. Équipe basée à Bamako.",
  chemin: "/contact",
});

function LogoWhatsapp({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export default async function PageContact() {
  const { contact } = (await getSettings()) as { contact: typeof CONTACT };
  const email = contact?.email || CONTACT.email;
  const telephones = [
    { numero: CONTACT.phone, lieu: "Mali" },
    { numero: CONTACT.phoneAlt, lieu: "France" },
    { numero: CONTACT.phoneAlt2, lieu: "France" },
  ].filter((t) => t.numero);

  return (
    <>
      <section className="bg-white pb-24 pt-36 md:pb-32 md:pt-48">
        <div className="conteneur grid gap-16 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <Apparition>
            <p className="surtitre">Contact</p>
            <h1 className="titre-geant mt-4">Parlons de votre projet.</h1>
            <p className="chapeau mt-7 max-w-xl">
              Décrivez votre activité, votre besoin et votre calendrier. Nous vous répondons {DELAI_REPONSE}.
            </p>
            <ol className="mt-10 grid gap-3 text-[16px]">
              {[
                `Nous lisons votre demande et vous répondons ${DELAI_REPONSE}.`,
                "Un premier échange pour comprendre le contexte, les utilisateurs et les contraintes.",
                "Une proposition écrite : périmètre, étapes, livrables et budget.",
              ].map((t, i) => (
                <li key={t} className="flex gap-4">
                  <span className="chiffres grid size-8 shrink-0 place-items-center rounded-full bg-bleu-pale text-[14px] font-semibold text-bleu">{i + 1}</span>
                  <span className="pt-1 text-encre/80">{t}</span>
                </li>
              ))}
            </ol>
            <a href={lienWhatsapp()} target="_blank" rel="noopener" className="bouton bouton-bleu mt-10 !min-h-14 !px-8 !text-[18px]">
              <LogoWhatsapp /> Discuter sur WhatsApp
            </a>

            <ul className="mt-14 divide-y divide-ligne border-y border-ligne">
              <li>
                <a href={`mailto:${email}`} className="group flex min-h-16 items-center gap-4 py-4">
                  <span className="grid size-11 place-items-center rounded-2xl bg-doux text-encre"><Mail className="size-5" /></span>
                  <span className="flex-1">
                    <span className="block text-[13px] text-gris">E-mail</span>
                    <span className="block text-[17px] font-medium group-hover:text-bleu">{email}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-gris group-hover:text-bleu" />
                </a>
              </li>
              {telephones.map((t) => (
                <li key={t.numero}>
                  <a href={telLien(t.numero)} className="group flex min-h-16 items-center gap-4 py-4">
                    <span className="grid size-11 place-items-center rounded-2xl bg-doux text-encre"><Phone className="size-5" /></span>
                    <span className="flex-1">
                      <span className="block text-[13px] text-gris">Téléphone · {t.lieu}</span>
                      <span className="chiffres block text-[17px] font-medium group-hover:text-bleu">{t.numero}</span>
                    </span>
                    <ArrowUpRight className="size-4 text-gris group-hover:text-bleu" />
                  </a>
                </li>
              ))}
              {MEETING.bookingUrl && (
                <li>
                  <a href={MEETING.bookingUrl} target="_blank" rel="noopener" className="group flex min-h-16 items-center gap-4 py-4">
                    <span className="grid size-11 place-items-center rounded-2xl bg-doux text-encre"><Video className="size-5" /></span>
                    <span className="flex-1">
                      <span className="block text-[13px] text-gris">Visio</span>
                      <span className="block text-[17px] font-medium group-hover:text-bleu">Choisir un créneau</span>
                    </span>
                    <ArrowUpRight className="size-4 text-gris group-hover:text-bleu" />
                  </a>
                </li>
              )}
              <li className="flex min-h-16 items-center gap-4 py-4">
                <span className="grid size-11 place-items-center rounded-2xl bg-doux text-encre"><MapPin className="size-5" /></span>
                <span>
                  <span className="block text-[13px] text-gris">Basés à</span>
                  <span className="block text-[17px] font-medium">Bamako, Mali · présents à Paris</span>
                </span>
              </li>
            </ul>
          </Apparition>

          <Apparition delai={0.1} className="lg:pt-24">
            <p className="mb-4 text-[15px] font-medium text-gris">Vous préférez écrire ?</p>
            <FormulaireContact />
          </Apparition>
        </div>
      </section>

      {/* SEO local : où nous sommes, où nous intervenons */}
      <section className="bg-doux py-24" aria-labelledby="zones">
        <div className="conteneur grid gap-14 lg:grid-cols-12">
          <Apparition className="lg:col-span-5">
            <h2 id="zones" className="titre-moyen">Bamako et zones desservies</h2>
            <p className="mt-4 text-[17px] leading-[1.6] text-gris">{LEGAL.address}</p>
          </Apparition>
          <Apparition delai={0.06} className="lg:col-span-7">
            <ul className="grid gap-8 sm:grid-cols-3">
              {[
                { titre: "Bamako", texte: "Notre équipe est à Niamakoro. Nous pouvons vous rencontrer pour cadrer le projet et former vos équipes." },
                { titre: "Tout le Mali", texte: "Les échanges se font par visio, téléphone et WhatsApp, avec des démonstrations en ligne à chaque étape." },
                { titre: "Afrique de l'Ouest et France", texte: "Nous accompagnons à distance les organisations du Sénégal, de Côte d'Ivoire, de Guinée, du Burkina Faso et du Niger, ainsi que depuis Paris." },
              ].map((z) => (
                <li key={z.titre} className="border-t border-ligne pt-5">
                  <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{z.titre}</h3>
                  <p className="mt-2 text-[16px] leading-[1.6] text-gris">{z.texte}</p>
                </li>
              ))}
            </ul>
          </Apparition>
        </div>
      </section>
    </>
  );
}
