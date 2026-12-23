"use client";

// Démonstration « La Table de Sira » (restaurant fictif), tirée de la vidéo TikTok n°5.
// Quatre écrans : l'ancien site, le nouveau, le WhatsApp du restaurant, et l'écran de la cuisine.
// Ce sont de vraies pages web, servies depuis public/demos/restaurant et affichées en iframe.
// WhatsApp et la cuisine partagent la même page ; le site et la cuisine se parlent en passant par ici :
// une commande du site s'affiche en cuisine, un plat terminé en cuisine disparaît du site.

import { useEffect, useRef, useState } from "react";
import { BarreDemo, Interrupteur, ToastZone, useToast } from "../commun";

type Ecran = "avant" | "apres" | "whatsapp" | "cuisine";
type Page = "avant" | "apres" | "outil";

const ECRANS: { id: Ecran; label: string; court: string; page: Page }[] = [
  { id: "avant", label: "Ancien site", court: "Avant", page: "avant" },
  { id: "apres", label: "Nouveau site", court: "Après", page: "apres" },
  { id: "whatsapp", label: "WhatsApp du restaurant", court: "WhatsApp", page: "outil" },
  { id: "cuisine", label: "Écran de la cuisine", court: "Cuisine", page: "outil" },
];
const PAGES: { id: Page; src: string; titre: string }[] = [
  { id: "avant", src: "/demos/restaurant/avant/index.html", titre: "L'ancien site du restaurant" },
  { id: "apres", src: "/demos/restaurant/apres/index.html", titre: "Le nouveau site du restaurant" },
  { id: "outil", src: "/demos/restaurant/cuisine/index.html", titre: "Le WhatsApp du restaurant et l'écran de la cuisine" },
];

export default function DemoRestaurant() {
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
        // Dans l'outil, un bouton fait passer de WhatsApp à la cuisine, et inversement.
        case "sirius-demo-mode":
          if (e.data.mode === "whatsapp" || e.data.mode === "cuisine") setEcran(e.data.mode);
          break;
        case "sirius-demo-ouvrir":
          if (e.data.ecran === "cuisine") ouvrir("cuisine");
          break;
        case "sirius-demo-demande":
          if (typeof e.data.texte !== "string") break;
          ouvrir("whatsapp");
          dire({ type: "sirius-demo-demande", texte: e.data.texte });
          toast("Votre message arrive sur le WhatsApp du restaurant. L'assistant répond.");
          break;
        // Une commande passée sur le site part en cuisine, même si son écran n'est pas encore ouvert.
        case "sirius-resto-commande":
          charger("outil");
          dire({ type: "sirius-resto-commande", commande: e.data.commande });
          break;
        case "sirius-resto-carte":
        case "sirius-resto-etat":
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
        <Interrupteur id="restaurant-ecran" options={ECRANS} valeur={ecran} changer={ouvrir} />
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
