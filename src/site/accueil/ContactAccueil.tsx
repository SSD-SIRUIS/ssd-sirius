import { Mail, Phone } from "lucide-react";
import { CONTACT } from "@/data/site";
import Apparition from "../ui/Apparition";
import FormulaireContact from "../contact/FormulaireContact";
import { DELAI_REPONSE } from "../contenu";
import { lienWhatsapp, telLien } from "../ui/liens";

const SUITE = [
  { titre: "Nous lisons votre demande", texte: `Une personne de l'équipe prend connaissance de votre contexte et vous répond ${DELAI_REPONSE}.` },
  { titre: "Un premier échange", texte: "En visio, par téléphone ou à Bamako, pour comprendre votre besoin et vos contraintes." },
  { titre: "Une proposition écrite", texte: "Un périmètre, une démarche et un calendrier construits pour votre projet." },
];

// Section 09 — Contact : un titre direct, les prochaines étapes, le formulaire.
export default function ContactAccueil({ message, titre = "Parlons de votre projet." }: { message?: string; titre?: string }) {
  return (
    <section id="contact" className="scroll-mt-14 bg-nuit py-28 text-white md:py-36" aria-labelledby="contact-titre">
      <div className="conteneur grid gap-14 lg:grid-cols-12">
        <Apparition className="lg:col-span-5">
          <p className="surtitre !text-[#7fa6ff]">Contact</p>
          <h2 id="contact-titre" className="titre-section mt-3">{titre}</h2>
          <p className="chapeau mt-5 !text-white/60">Décrivez votre contexte en quelques lignes. Nous prenons le temps de l&apos;étudier avant de vous répondre.</p>
          <ol className="mt-10 space-y-6">
            {SUITE.map((s, i) => (
              <li key={s.titre} className="grid grid-cols-[32px_1fr] gap-4">
                <span className="chiffres grid size-8 place-items-center rounded-full bg-white/10 text-[13px] font-semibold">{i + 1}</span>
                <div>
                  <p className="text-[17px] font-semibold">{s.titre}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/55">{s.texte}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 space-y-3 border-t border-white/10 pt-8 text-[15px] text-white/70">
            <a href={lienWhatsapp(message)} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-3 hover:text-white">
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
              Écrire sur WhatsApp
            </a>
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-3 hover:text-white"><Mail className="size-5" /> {CONTACT.email}</a>
            <a href={telLien(CONTACT.phone)} className="chiffres flex min-h-11 items-center gap-3 hover:text-white"><Phone className="size-5" /> {CONTACT.phone}</a>
          </div>
        </Apparition>
        <Apparition delai={0.1} className="lg:col-span-7">
          <FormulaireContact sombre />
        </Apparition>
      </div>
    </section>
  );
}
