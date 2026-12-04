import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import { CONTACT, LEGAL, SITE } from "@/data/site";

export const metadata: Metadata = balises({
  titre: "Mentions légales | Sirius",
  description: "Mentions légales et politique de confidentialité de SSD Sirius Solutions Digitales.",
  chemin: "/mentions-legales",
  index: false,
});

function Bloc({ titre, id, children }: { titre: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 grid gap-3 border-t border-ligne py-9 md:grid-cols-[260px_1fr] md:gap-10">
      <h2 className="text-[20px] font-semibold tracking-[-0.02em]">{titre}</h2>
      <div className="space-y-4 text-[17px] leading-[1.65] text-encre/80">{children}</div>
    </section>
  );
}

export default function PageMentions() {
  return (
    <div className="bg-white pb-28 pt-36 md:pt-44">
      <div className="conteneur max-w-[980px]">
        <p className="surtitre">Conformité</p>
        <h1 className="titre-section mt-3">Mentions légales</h1>
        <div className="mt-14">
          <Bloc titre="Éditeur du site">
            <p>
              Le site est édité par <strong className="text-encre">{LEGAL.entity}</strong>, {LEGAL.form.toLowerCase()} immatriculée au registre du commerce et du crédit mobilier de Bamako le {LEGAL.rccmDate} sous le numéro {LEGAL.rccm}, numéro d&apos;immatriculation national (NINA) {LEGAL.nina}. Activité déclarée : {LEGAL.activity}.
            </p>
            <p>
              {LEGAL.entity} exerce sous le nom commercial <strong className="text-encre">{LEGAL.tradeName}</strong>. Siège social : {LEGAL.address}.
            </p>
            <p>
              Responsable de l&apos;entreprise et directeur de la publication : {LEGAL.publicationDirector}. Contact : {CONTACT.email}, {CONTACT.phone}.
            </p>
          </Bloc>
          <Bloc titre="Hébergement">
            <p>Application déployée sous conteneur sur Google Cloud Run, service de Google Cloud Platform : Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande.</p>
          </Bloc>
          <Bloc titre="Propriété intellectuelle">
            <p>
              L&apos;ensemble des contenus de ce site (textes, visuels, logo Sirius, code) est la propriété de {LEGAL.entity} ({LEGAL.tradeName}), sauf mention contraire. Toute reproduction sans autorisation est interdite.
            </p>
            <p>
              Les démonstrations utilisent des données fictives. Certaines photographies de produits proviennent d&apos;Unsplash et sont utilisées selon la licence Unsplash.
            </p>
          </Bloc>
          <Bloc titre="Données personnelles" id="donnees">
            <p>Les informations transmises via le formulaire de contact (nom, organisation, e-mail, type de besoin, message) servent uniquement à traiter votre demande et à vous recontacter. Elles ne sont ni vendues ni cédées à des tiers.</p>
            <p>Les demandes sont enregistrées dans notre base de données (Supabase), accessible à la seule équipe SSD Sirius, et leur acheminement par e-mail est assuré par Formspree.</p>
            <p>Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données en écrivant à {CONTACT.email}.</p>
          </Bloc>
          <Bloc titre="Cookies">
            <p>Ce site n&apos;utilise pas de cookies publicitaires ni de traceurs tiers. Seules des mesures techniques strictement nécessaires au fonctionnement peuvent être employées.</p>
          </Bloc>
          <Bloc titre="Contact">
            <p>Pour toute question relative à ces mentions : {CONTACT.email}.</p>
          </Bloc>
        </div>
        <p className="mt-6 border-t border-ligne pt-6 text-[14px] text-gris">Dernière mise à jour : décembre 2026 · {SITE.legalName}</p>
      </div>
    </div>
  );
}
