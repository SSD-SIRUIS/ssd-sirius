import { Mail, Video } from "lucide-react";
import { CONTACT } from "@/data/site";
import Apparition from "../ui/Apparition";
import { lienEmail, lienVisio, lienWhatsapp, telLien } from "../ui/liens";

const ETAPES = [
  { titre: "Vous nous racontez", texte: "Votre activité, ce qui vous fait perdre du temps, ce que vous imaginez." },
  { titre: "Nous étudions", texte: "Nous prenons le temps de comprendre, puis nous vous montrons une maquette concrète." },
  { titre: "Nous construisons", texte: "Développement, mise en ligne, formation de vos équipes. Et nous restons à vos côtés." },
];

// La fin du parcours : une invitation à parler, sans formulaire ni promesse intenable.
export default function Echange({ message }: { message?: string }) {
  return (
    <section className="bg-nuit py-28 text-white md:py-40" aria-labelledby="echange-titre">
      <div className="conteneur">
        <Apparition className="text-center">
          <h2 id="echange-titre" className="titre-geant">
            Parlons de votre projet.
          </h2>
          <p className="chapeau mx-auto mt-6 max-w-2xl !text-white/60">
            Un projet sérieux mérite qu&apos;on prenne le temps de l&apos;étudier. Écrivez-nous : nous vous répondons personnellement.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={lienWhatsapp(message)} target="_blank" rel="noopener" className="bouton bouton-bleu !min-h-14 !px-8 !text-[18px]">
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
              </svg>
              Discuter sur WhatsApp
            </a>
            <a href={lienEmail} className="bouton !min-h-14 bg-white/10 !px-7 !text-[18px] text-white hover:bg-white/20">
              <Mail className="size-5" /> Écrire un e-mail
            </a>
            <a href={lienVisio} target="_blank" rel="noopener" className="bouton !min-h-14 bg-white/10 !px-7 !text-[18px] text-white hover:bg-white/20">
              <Video className="size-5" /> Réserver une visio
            </a>
          </div>
          <p className="mt-6 text-[15px] text-white/50">
            Ou appelez-nous au{" "}
            <a href={telLien(CONTACT.phone)} className="chiffres text-white/80 underline-offset-4 hover:underline">
              {CONTACT.phone}
            </a>
          </p>
        </Apparition>

        <ol className="mx-auto mt-24 grid max-w-5xl gap-4 md:grid-cols-3">
          {ETAPES.map((e, i) => (
            <Apparition as="li" key={e.titre} delai={i * 0.08} className="rounded-[28px] bg-white/[0.05] p-7 ring-1 ring-white/10">
              <p className="chiffres text-[15px] font-medium text-[#6ea0ff]">0{i + 1}</p>
              <p className="mt-3 text-[21px] font-semibold tracking-[-0.025em]">{e.titre}</p>
              <p className="mt-2 text-[16px] leading-relaxed text-white/55">{e.texte}</p>
            </Apparition>
          ))}
        </ol>
      </div>
    </section>
  );
}
