import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/content";
import { CONTACT } from "@/data/site";
import Apparition from "@/site/ui/Apparition";
import { lienWhatsapp, telLien } from "@/site/ui/liens";
import { DELAI_REPONSE } from "@/site/contenu";
import FormulaireContact from "@/site/contact/FormulaireContact";

export const revalidate = 300;

export const metadata: Metadata = balises({
  titre: "Contacter Sirius – Développement logiciel au Mali",
  description:
    "Parlez-nous de votre site, de votre application ou de votre logiciel de gestion : WhatsApp, téléphone ou formulaire. Équipe basée à Bamako, réponse sous 24 h ouvrées.",
  chemin: "/contact",
});

function LogoWhatsapp({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

// Page Contact minimaliste (16/12/2026) : WhatsApp d'abord, les coordonnées en
// quelques lignes, le formulaire court à côté. Plus d'étapes ni de zones desservies.
export default async function PageContact() {
  const { contact } = (await getSettings()) as { contact: typeof CONTACT };
  const email = contact?.email || CONTACT.email;

  return (
    <section className="bg-fond pb-24 pt-32 md:pb-32 md:pt-44">
      <div className="conteneur grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Apparition>
          <p className="surtitre">Contact</p>
          <h1 className="titre-geant mt-4">Parlons de votre projet.</h1>
          <p className="chapeau mt-6 max-w-md">Le plus simple : écrivez-nous sur WhatsApp. Réponse {DELAI_REPONSE}.</p>
          <a href={lienWhatsapp()} target="_blank" rel="noopener" className="bouton bouton-bleu mt-8 !min-h-14 !px-8 !text-[18px]">
            <LogoWhatsapp /> Écrire sur WhatsApp
          </a>

          <ul className="mt-12 grid gap-1 text-[16px]">
            <li>
              <a href={telLien(CONTACT.phone)} className="chiffres inline-flex min-h-11 items-center gap-3 hover:text-bleu">
                <Phone className="size-5 text-gris" /> {CONTACT.phone} <span className="text-gris">· Mali</span>
              </a>
            </li>
            {CONTACT.phoneAlt && (
              <li>
                <a href={telLien(CONTACT.phoneAlt)} className="chiffres inline-flex min-h-11 items-center gap-3 hover:text-bleu">
                  <Phone className="size-5 text-gris" /> {CONTACT.phoneAlt} <span className="text-gris">· France</span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center gap-3 hover:text-bleu">
                <Mail className="size-5 text-gris" /> {email}
              </a>
            </li>
            <li className="inline-flex min-h-11 items-center gap-3">
              <MapPin className="size-5 text-gris" /> Niamakoro, Bamako · tout le Mali et l&apos;Afrique de l&apos;Ouest à distance
            </li>
          </ul>
        </Apparition>

        <Apparition delai={0.1} className="lg:pt-10">
          <p className="mb-4 text-[15px] font-medium text-gris">Vous préférez écrire ici ?</p>
          <FormulaireContact />
        </Apparition>
      </div>
    </section>
  );
}
