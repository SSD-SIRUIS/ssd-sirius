"use client";

// Démonstration « Sô Immo » (agence immobilière fictive), tirée de la vidéo TikTok n°3.
// Quatre écrans : l'ancien site, le nouveau, le WhatsApp de l'agence, et son outil interne (demandes, discussion, agenda).
// Ce sont de vraies pages web, servies depuis public/demos/immobilier et affichées en iframe.
// WhatsApp et l'outil partagent la même page et les mêmes données : un message reçu dans l'un est rangé dans l'autre.

import { useEffect, useRef, useState } from "react";
import { BarreDemo, Interrupteur, ToastZone, useToast } from "../commun";

type Ecran = "avant" | "apres" | "whatsapp" | "agence";
type Page = "avant" | "apres" | "outil";

const ECRANS: { id: Ecran; label: string; court: string; page: Page }[] = [
  { id: "avant", label: "Ancien site", court: "Avant", page: "avant" },
  { id: "apres", label: "Nouveau site", court: "Après", page: "apres" },
  { id: "whatsapp", label: "WhatsApp de l'agence", court: "WhatsApp", page: "outil" },
  { id: "agence", label: "Outil de l'agence", court: "Outil", page: "outil" },
];
const PAGES: { id: Page; src: string; titre: string }[] = [
  { id: "avant", src: "/demos/immobilier/avant/index.html", titre: "L'ancien site de l'agence" },
  { id: "apres", src: "/demos/immobilier/apres/index.html", titre: "Le nouveau site de l'agence" },
  { id: "outil", src: "/demos/immobilier/gestion/index.html", titre: "Le WhatsApp de l'agence et son outil interne" },
];

export default function DemoImmobilier() {
  return (
    <ToastZone>
      <Ecrans />
    </ToastZone>
  );
}

function Ecrans() {
  const [ecran, setEcran] = useState<Ecran>("apres");
  // Une page n'est chargée qu'à sa première ouverture, puis elle garde son état.
  const [ouvertes, setOuvertes] = useState<Page[]>(["apres"]);
  const outil = useRef<HTMLIFrameElement>(null);
  const prete = useRef(false);
  const enAttente = useRef<object[]>([]);
  const toast = useToast();

  const dire = (message: object) => {
    if (prete.current) outil.current?.contentWindow?.postMessage(message, window.location.origin);
    else enAttente.current.push(message);
  };
  const ouvrir = (e: Ecran) => {
    const page = ECRANS.find((x) => x.id === e)!.page;
    setOuvertes((l) => (l.includes(page) ? l : [...l, page]));
    setEcran(e);
    if (page === "outil") dire({ type: "sirius-demo-mode", mode: e });
  };

  useEffect(() => {
    const recevoir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === "sirius-demo-prete") {
        prete.current = true;
        enAttente.current.splice(0).forEach(dire);
      }
      // Dans l'outil, un bouton fait passer de WhatsApp aux demandes rangées, et inversement.
      if (e.data?.type === "sirius-demo-mode" && (e.data.mode === "whatsapp" || e.data.mode === "agence")) setEcran(e.data.mode);
      if (e.data?.type === "sirius-demo-demande" && typeof e.data.texte === "string") {
        ouvrir("whatsapp");
        dire({ type: "sirius-demo-demande", texte: e.data.texte });
        toast("Votre message arrive sur le WhatsApp de l'agence. L'assistant répond.");
      }
    };
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
  }, [toast]);

  const active = ECRANS.find((x) => x.id === ecran)!.page;
  return (
    <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
      <BarreDemo>
        <Interrupteur id="immobilier-ecran" options={ECRANS} valeur={ecran} changer={ouvrir} />
      </BarreDemo>
      <div className="relative min-h-0 flex-1">
        {PAGES.filter((p) => ouvertes.includes(p.id)).map((p) => (
          <iframe
            key={p.id}
            ref={p.id === "outil" ? outil : undefined}
            src={p.src}
            title={p.titre}
            className={`absolute inset-0 size-full border-0 bg-white ${p.id === active ? "" : "invisible"}`}
          />
        ))}
      </div>
    </div>
  );
}
