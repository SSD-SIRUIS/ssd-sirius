import Image from "next/image";
import { LEGAL, TEAM } from "@/data/site";
import Apparition from "../ui/Apparition";

// Nos deux visages, et ce qui prouve que l'entreprise existe.
export default function Equipe() {
  return (
    <section className="bg-doux py-28 md:py-40" aria-labelledby="equipe-titre">
      <div className="conteneur">
        <Apparition className="max-w-3xl">
          <p className="surtitre">Qui nous sommes</p>
          <h2 id="equipe-titre" className="titre-section mt-3">
            Deux ingénieurs. Un seul interlocuteur pour tout votre projet.
          </h2>
          <p className="chapeau mt-5">
            Formés au génie logiciel et à la cybersécurité à l&apos;EFREI Paris, entre Bamako et Paris. Nous concevons, nous développons, nous mettons en ligne, et nous restons là ensuite.
          </p>
        </Apparition>
        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          {TEAM.map((m, i) => (
            <Apparition key={m.name} delai={i * 0.08} className="overflow-hidden rounded-[28px] bg-white">
              <div className="relative aspect-[4/3.4] overflow-hidden bg-ligne">
                <Image src={m.photo} alt={`Portrait de ${m.name}`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover object-[50%_25%]" />
              </div>
              <div className="flex items-end justify-between gap-4 p-7">
                <div>
                  <p className="text-[24px] font-semibold tracking-[-0.03em]">{m.name}</p>
                  <p className="mt-1 text-[16px] text-gris">
                    {m.role} · {m.focus}
                  </p>
                </div>
                {m.linkedin && (
                  <a href={m.linkedin} target="_blank" rel="noopener" className="lien-fleche shrink-0 text-[15px]" aria-label={`Profil LinkedIn de ${m.name}`}>
                    LinkedIn
                  </a>
                )}
              </div>
            </Apparition>
          ))}
        </div>
        <Apparition className="mt-4 grid gap-4 rounded-[28px] bg-white p-7 text-[15px] sm:grid-cols-3">
          <div>
            <p className="text-gris">Entreprise immatriculée au Mali</p>
            <p className="chiffres mt-1 font-medium">RCCM {LEGAL.rccm}</p>
          </div>
          <div>
            <p className="text-gris">Siège</p>
            <p className="mt-1 font-medium">{LEGAL.address}</p>
          </div>
          <div>
            <p className="text-gris">Depuis</p>
            <p className="mt-1 font-medium">{LEGAL.rccmDate}</p>
          </div>
        </Apparition>
      </div>
    </section>
  );
}
