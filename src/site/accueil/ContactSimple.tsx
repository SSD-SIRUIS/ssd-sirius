import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { CONTACT } from "@/data/site";
import Apparition from "../ui/Apparition";
import { DELAI_REPONSE, OFFRES } from "../contenu";
import { lienWhatsapp, telLien } from "../ui/liens";

const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;

// Bloc 3 — Le contact (refonte du 16/12/2026) : un prix d'appel, WhatsApp en premier,
// le formulaire complet reste sur /contact.
export default function ContactSimple() {
  // Le prix d'appel suit l'offre « Site web » de la page Tarifs : une seule source.
  const prixSite = OFFRES.find((o) => o.id === "site-web")?.apartir ?? 0;
  return (
    <section id="contact" className="scroll-mt-14 bg-doux py-28 md:py-40" aria-labelledby="contact-titre">
      <Apparition className="conteneur text-center">
        <h2 id="contact-titre" className="titre-section mx-auto max-w-3xl">Parlons de votre projet.</h2>
        <p className="chapeau mx-auto mt-6 max-w-xl text-balance">
          Un site professionnel dès {fcfa(prixSite)}. Devis gratuit, réponse {DELAI_REPONSE}.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a href={lienWhatsapp()} target="_blank" rel="noopener" className="bouton bouton-bleu">
            Écrire sur WhatsApp <ArrowRight className="size-4" />
          </a>
          <Link href="/contact" className="bouton bouton-contour">
            Décrire mon projet
          </Link>
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-x-8 gap-y-1 text-[15px] text-gris sm:flex-row">
          <a href={telLien(CONTACT.phone)} className="chiffres inline-flex min-h-11 items-center gap-2 hover:text-encre"><Phone className="size-4" /> {CONTACT.phone}</a>
          <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-11 items-center gap-2 hover:text-encre"><Mail className="size-4" /> {CONTACT.email}</a>
          <Link href="/tarifs" className="inline-flex min-h-11 items-center hover:text-encre">Voir les tarifs</Link>
        </div>
      </Apparition>
    </section>
  );
}
