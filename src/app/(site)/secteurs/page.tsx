import type { Metadata } from "next";
import Link from "next/link";
import { SECTEURS } from "@/site/contenu";
import BlocSecteur from "@/site/contenu/BlocSecteur";
import EnTetePage from "@/site/ui/EnTetePage";
import ContactAccueil from "@/site/accueil/ContactAccueil";

export const metadata: Metadata = {
  title: "Secteurs",
  description: "Institutions et secteur public, ONG et organisations, entreprises et PME, commerce et restauration : les enjeux de chaque contexte et les solutions que SSD Sirius y apporte.",
  alternates: { canonical: "/secteurs" },
};

export default function PageSecteurs() {
  return (
    <>
      <EnTetePage
        surtitre="Secteurs"
        titre={<>Chaque organisation a ses <span className="accent-serif text-bleu">règles</span>.</>}
        chapeau="Nous travaillons d'abord avec les institutions, les ONG et les organisations qui portent des projets structurants, et nous accompagnons aussi les entreprises et les commerces."
      >
        <nav aria-label="Secteurs" className="mt-10 flex flex-wrap gap-2">
          {SECTEURS.map((s) => (
            <Link key={s.id} href={`#${s.id}`} className="min-h-11 rounded-full bg-doux px-4 py-2.5 text-[15px] font-medium hover:bg-ligne">{s.titre}</Link>
          ))}
        </nav>
      </EnTetePage>
      <section className="bg-white pb-24">
        <div className="conteneur">
          {SECTEURS.map((s, i) => <BlocSecteur key={s.id} s={s} i={i} detail />)}
        </div>
      </section>
      <ContactAccueil />
    </>
  );
}
