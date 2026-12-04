import Image from "next/image";

// Objets 3D (3dicons.co, CC0) recolorés graphite + bleu de marque : public/3d/<nom>.webp.
export type NomObjet =
  | "ordinateur" | "graphique" | "dossier" | "telephone-portable" | "cloche" | "discussion" | "outils" | "reglages"
  | "calendrier" | "calculatrice" | "puzzle" | "lien" | "bouclier" | "fichier-texte" | "epingle-carte" | "carnet"
  | "valise" | "sac" | "carte-bancaire" | "portefeuille" | "boussole" | "crayon" | "courrier" | "fichier" | "coche"
  | "cadenas" | "cube" | "sphere" | "coffre" | "wifi";

export function Objet3D({ nom, taille = 240, className = "", priorite = false }: { nom: NomObjet; taille?: number; className?: string; priorite?: boolean }) {
  return (
    <Image
      src={`/3d/${nom}.webp`}
      alt=""
      aria-hidden
      width={560}
      height={560}
      sizes={`${taille}px`}
      priority={priorite}
      draggable={false}
      className={`pointer-events-none select-none drop-shadow-[0_24px_30px_rgb(10_30_80/0.22)] ${className}`}
    />
  );
}

// Une scène 3D sur mesure (public/3d/scenes/<id>.webp), qui flotte et s'avance au survol de la carte parente.
export function Scene3D({ id, alt, className = "", taille = 480 }: { id: string; alt: string; className?: string; taille?: number }) {
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden className="absolute bottom-[2%] left-1/2 h-[10%] w-[56%] -translate-x-1/2 rounded-[50%] bg-[#0a2a6b]/15 blur-xl" />
      <div className="h-full w-full transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:-translate-y-[2%] group-hover:scale-[1.04]">
        <Image
          src={`/3d/scenes/${id}.webp`}
          alt={alt}
          width={1200}
          height={900}
          sizes={`${taille}px`}
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-contain motion-safe:animate-flotte-doux"
        />
      </div>
    </div>
  );
}

// Un objet principal et deux satellites qui flottent ; au survol de la carte parente (group), ils s'écartent.
export function Composition3D({ objets, className = "" }: { objets: [NomObjet, NomObjet, NomObjet]; className?: string }) {
  const [principal, a, b] = objets;
  return (
    <div className={`relative aspect-[4/3] w-full ${className}`} aria-hidden>
      <div className="absolute bottom-[10%] left-1/2 h-[9%] w-[44%] -translate-x-1/2 rounded-[50%] bg-[#0a2a6b]/15 blur-xl" />
      <div className="absolute left-[8%] top-[6%] w-[25%] transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:-translate-x-[8%] group-hover:-translate-y-[8%]">
        <Objet3D nom={a} taille={140} className="h-auto w-full motion-safe:animate-flotte [animation-delay:-2.3s]" />
      </div>
      <div className="absolute left-1/2 top-1/2 w-[50%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.05]">
        <Objet3D nom={principal} taille={300} className="h-auto w-full motion-safe:animate-flotte" />
      </div>
      <div className="absolute bottom-[4%] right-[7%] w-[28%] transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:translate-x-[8%] group-hover:translate-y-[4%]">
        <Objet3D nom={b} taille={160} className="h-auto w-full motion-safe:animate-flotte [animation-delay:-4.6s]" />
      </div>
    </div>
  );
}
