import Image from "next/image";
import type { Expertise } from "../contenu";
import { SCENES_EXPERTISE } from "../contenu";
import { Scene3D } from "./Objets3D";

// Le visuel d'un service : la scène 3D pour les quatre domaines principaux,
// les captures d'une vraie réalisation pour les services spécialisés.
export default function VisuelExpertise({ e, taille = 480, className = "" }: { e: Expertise; taille?: number; className?: string }) {
  if (e.principal || !e.captures?.length) {
    return <Scene3D id={e.id} alt={SCENES_EXPERTISE[e.id]} className={className} taille={taille} />;
  }
  const caps = e.captures.slice(0, 3);
  return (
    <div className={`flex items-end justify-center gap-3 overflow-hidden pt-2 ${className}`}>
      {caps.map((c, i) => (
        <div
          key={c.src}
          className={`relative shrink-0 rounded-[1.8rem] bg-[#1a1a1d] p-[6px] shadow-xl transition-transform duration-700 ease-[var(--ease-sortie)] ${
            caps.length === 3 && i !== 1 ? "w-[30%] translate-y-6 group-hover:translate-y-4" : "w-[38%] group-hover:-translate-y-1"
          }`}
        >
          <div className="relative aspect-[945/2048] overflow-hidden rounded-[1.4rem] bg-black">
            <Image src={c.src} alt={c.legende} fill sizes="(min-width: 1024px) 220px, 40vw" className="object-cover object-top" />
          </div>
        </div>
      ))}
    </div>
  );
}
