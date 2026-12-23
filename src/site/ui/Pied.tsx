import Link from "next/link";
import { CONTACT, LEGAL, SOCIAL } from "@/data/site";
import { Marque } from "./Marque";
import { NAVIGATION, lienWhatsapp, telLien } from "./liens";

export default function Pied() {
  const annee = new Date().getFullYear();
  return (
    <footer className="border-t border-ligne bg-doux text-[13px] text-gris">
      <div className="conteneur grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Marque className="text-encre" />
          <p className="mt-3 max-w-xs leading-relaxed">
            Développement de logiciels sur mesure : applications mobiles, plateformes web et logiciels de gestion.
            Entreprise immatriculée à Bamako, équipe à Paris. Nous travaillons en visio avec le Mali et toute l&apos;Afrique de l&apos;Ouest.
          </p>
        </div>
        <div>
          <p className="font-semibold text-encre">Le site</p>
          <ul className="mt-3 space-y-2">
            {NAVIGATION.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-encre">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact" className="hover:text-encre">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/mentions-legales" className="hover:text-encre">
                Mentions légales
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-encre">Nous joindre</p>
          <ul className="mt-3 space-y-2">
            <li>
              <a href={lienWhatsapp()} target="_blank" rel="noopener" className="hover:text-encre">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={telLien(CONTACT.phone)} className="chiffres hover:text-encre">
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-encre">
                {CONTACT.email}
              </a>
            </li>
            {SOCIAL.linkedin && (
              <li>
                <a href={SOCIAL.linkedin} target="_blank" rel="noopener" className="hover:text-encre">
                  LinkedIn
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="conteneur flex flex-col gap-2 border-t border-ligne py-6 md:flex-row md:justify-between">
        <p>
          © {annee} {LEGAL.tradeName}. RCCM {LEGAL.rccm}.
        </p>
        <p>{LEGAL.address}</p>
      </div>
    </footer>
  );
}
