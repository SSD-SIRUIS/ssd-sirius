import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TEAM } from "@/data/site";
import Apparition from "../ui/Apparition";

// Section 08 — À propos : la raison d'être d'abord, l'équipe ensuite.
export default function AproposAccueil() {
  return (
    <section className="bg-white py-28 md:py-40" aria-labelledby="apropos-titre">
      <div className="conteneur grid gap-14 lg:grid-cols-12 lg:items-center">
        <Apparition className="lg:col-span-7">
          <p className="surtitre">À propos</p>
          <h2 id="apropos-titre" className="titre-section mt-3">
            Une équipe de développement <span className="accent-serif">basée</span> à Bamako.
          </h2>
          <p className="chapeau mt-6 max-w-2xl">
            Deux ingénieurs logiciels qui conçoivent et développent des applications mobiles, des plateformes web et des logiciels de gestion pour les entreprises du Mali et de l&apos;Afrique de l&apos;Ouest.
          </p>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-gris">
            Nous développons aussi nos propres produits, comme Flash Market. Base de données, paiement Mobile Money, publication sur les stores, maintenance : nous prenons en charge chaque étape, et c&apos;est ce savoir-faire que nous mettons au service de nos clients.
          </p>
          <Link href="/a-propos" className="lien-fleche mt-8 text-[17px]">
            Qui nous sommes <ArrowUpRight className="size-4" />
          </Link>
        </Apparition>
        <Apparition delai={0.1} className="grid grid-cols-2 gap-3 lg:col-span-5">
          {TEAM.map((m, i) => (
            <figure key={m.name} className={i === 1 ? "mt-10" : ""}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-doux">
                <Image src={m.photo} alt={`Portrait de ${m.name}`} fill sizes="(min-width: 1024px) 240px, 50vw" className="object-cover object-[50%_25%]" />
              </div>
              <figcaption className="mt-3">
                <p className="text-[16px] font-semibold tracking-[-0.02em]">{m.name}</p>
                <p className="text-[14px] text-gris">{m.focus}</p>
              </figcaption>
            </figure>
          ))}
        </Apparition>
      </div>
    </section>
  );
}
