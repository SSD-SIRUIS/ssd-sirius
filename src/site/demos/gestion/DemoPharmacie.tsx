"use client";

// Démonstration « Pharmacie Horizon » (pharmacie fictive), tirée de la vidéo TikTok n°6.
// Quatre écrans : l'ancien site, le nouveau, le WhatsApp de la pharmacie, et l'écran du comptoir.
// Ce sont de vraies pages web, servies depuis public/demos/pharmacie et affichées en iframe.
// WhatsApp et le comptoir partagent la même page ; le site et le comptoir se parlent en passant par ici :
// une demande du site s'affiche au comptoir, une garde activée au comptoir s'écrit sur le site.
// Pas de promotion ni de vente en ligne : le code de déontologie des pharmaciens du Mali l'interdit (articles 24 et 28).

import { useEffect, useRef, useState } from "react";
import { BarreDemo, Interrupteur, ToastZone, useToast } from "../commun";

type Ecran = "avant" | "apres" | "whatsapp" | "comptoir";
type Page = "avant" | "apres" | "outil";

const ECRANS: { id: Ecran; label: string; court: string; page: Page }[] = [
  { id: "avant", label: "Ancien site", court: "Avant", page: "avant" },
  { id: "apres", label: "Nouveau site", court: "Après", page: "apres" },
  { id: "whatsapp", label: "WhatsApp de la pharmacie", court: "WhatsApp", page: "outil" },
  { id: "comptoir", label: "Écran du comptoir", court: "Comptoir", page: "outil" },
];
const PAGES: { id: Page; src: string; titre: string }[] = [
  { id: "avant", src: "/demos/pharmacie/avant/index.html", titre: "L'ancien site de la pharmacie" },
  { id: "apres", src: "/demos/pharmacie/apres/index.html", titre: "Le nouveau site de la pharmacie" },
  { id: "outil", src: "/demos/pharmacie/comptoir/index.html", titre: "Le WhatsApp de la pharmacie et l'écran du comptoir" },
];

export default function DemoPharmacie() {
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
  const site = useRef<HTMLIFrameElement>(null);
  const prete = useRef(false);
  const enAttente = useRef<object[]>([]);
  const toast = useToast();

  const dire = (message: object) => {
    if (prete.current) outil.current?.contentWindow?.postMessage(message, window.location.origin);
    else enAttente.current.push(message);
  };
  const charger = (page: Page) => setOuvertes((l) => (l.includes(page) ? l : [...l, page]));
  const ouvrir = (e: Ecran) => {
    const page = ECRANS.find((x) => x.id === e)!.page;
    charger(page);
    setEcran(e);
    if (page === "outil") dire({ type: "sirius-demo-mode", mode: e });
  };

  useEffect(() => {
    const recevoir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      switch (e.data?.type) {
        case "sirius-demo-prete":
          prete.current = true;
          enAttente.current.splice(0).forEach(dire);
          break;
        // Dans l'outil, un bouton fait passer de WhatsApp au comptoir, et inversement.
        case "sirius-demo-mode":
          if (e.data.mode === "whatsapp" || e.data.mode === "comptoir") setEcran(e.data.mode);
          break;
        case "sirius-demo-ouvrir":
          if (e.data.ecran === "comptoir") ouvrir("comptoir");
          break;
        case "sirius-demo-demande":
          if (typeof e.data.texte !== "string") break;
          ouvrir("whatsapp");
          dire({ type: "sirius-demo-demande", texte: e.data.texte });
          toast("Votre message arrive sur le WhatsApp de la pharmacie. L'assistant répond.");
          break;
        // Une demande faite sur le site part au comptoir, même si son écran n'est pas encore ouvert.
        case "sirius-pharma-demande":
        case "sirius-pharma-reponse":
          charger("outil");
          dire(e.data);
          break;
        case "sirius-pharma-ouverture":
        case "sirius-pharma-etat":
          site.current?.contentWindow?.postMessage(e.data, window.location.origin);
          break;
      }
    };
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
  }, [toast]);

  const active = ECRANS.find((x) => x.id === ecran)!.page;
  return (
    <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
      <BarreDemo>
        <Interrupteur id="pharmacie-ecran" options={ECRANS} valeur={ecran} changer={ouvrir} />
      </BarreDemo>
      <div className="relative min-h-0 flex-1">
        {PAGES.filter((p) => ouvertes.includes(p.id)).map((p) => (
          <iframe
            key={p.id}
            ref={p.id === "outil" ? outil : p.id === "apres" ? site : undefined}
            src={p.src}
            title={p.titre}
            className={`absolute inset-0 size-full border-0 bg-white ${p.id === active ? "" : "invisible"}`}
          />
        ))}
      </div>
    </div>
  );
}
