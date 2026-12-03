import Link from "next/link";
import "./(site)/site.css";
import Barre from "@/site/ui/Barre";
import Pied from "@/site/ui/Pied";

export const metadata = { title: "Page introuvable" };

// Page introuvable, au style du site public.
export default function Introuvable() {
  return (
    <>
      <Barre />
      <main id="contenu" className="flex min-h-[80svh] items-center bg-white pt-24">
        <div className="conteneur text-center">
          <p className="chiffres text-[15px] font-semibold text-bleu">Erreur 404</p>
          <h1 className="titre-geant mt-4">Cette page n&apos;existe pas.</h1>
          <p className="chapeau mx-auto mt-6 max-w-xl">Elle a peut-être été déplacée. Tout le reste fonctionne, à commencer par nos démonstrations.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/" className="bouton bouton-bleu">Retour à l&apos;accueil</Link>
            <Link href="/realisations" className="bouton bouton-contour">Voir les réalisations</Link>
          </div>
        </div>
      </main>
      <Pied />
    </>
  );
}
