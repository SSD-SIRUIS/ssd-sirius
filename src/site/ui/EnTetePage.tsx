import type { ReactNode } from "react";
import Apparition from "./Apparition";

// En-tête des pages intérieures : un surtitre, un grand titre, une phrase.
export default function EnTetePage({ surtitre, titre, chapeau, children }: { surtitre: string; titre: ReactNode; chapeau?: ReactNode; children?: ReactNode }) {
  return (
    <header className="bg-white pb-16 pt-36 md:pb-24 md:pt-48">
      <div className="conteneur">
        <Apparition>
          <p className="surtitre">{surtitre}</p>
          <h1 className="titre-geant mt-4 max-w-5xl">{titre}</h1>
          {chapeau && <p className="chapeau mt-7 max-w-2xl">{chapeau}</p>}
          {children}
        </Apparition>
      </div>
    </header>
  );
}
