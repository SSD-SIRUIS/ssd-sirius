"use client";

// Démonstration « Sô Immo » (agence immobilière fictive), tirée de la vidéo TikTok n°3.
// Trois écrans : l'ancien site, le nouveau, et l'outil de l'agence (demandes, agenda, assistant).
// Ce sont de vraies pages web, servies depuis public/demos/immobilier et affichées en iframe.
// Une demande envoyée depuis le nouveau site arrive aussitôt côté agence.

import { useEffect, useRef, useState } from "react";
import { BadgeDemo, Interrupteur, ToastZone, useToast } from "../commun";

type Ecran = "avant" | "apres" | "agence";

const ECRANS: { id: Ecran; label: string; src: string; titre: string }[] = [
  { id: "avant", label: "Avant", src: "/demos/immobilier/avant/index.html", titre: "L'ancien site de l'agence" },
  { id: "apres", label: "Après", src: "/demos/immobilier/apres/index.html", titre: "Le nouveau site de l'agence" },
  { id: "agence", label: "Côté agence", src: "/demos/immobilier/gestion/index.html", titre: "L'outil de l'agence : demandes, agenda et assistant" },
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
  const [ouverts, setOuverts] = useState<Ecran[]>(["apres"]);
  const agence = useRef<HTMLIFrameElement>(null);
  const prete = useRef(false);
  const enAttente = useRef<string | null>(null);
  const toast = useToast();

  const ouvrir = (e: Ecran) => {
    setOuverts((l) => (l.includes(e) ? l : [...l, e]));
    setEcran(e);
  };

  useEffect(() => {
    const transmettre = (texte: string) =>
      agence.current?.contentWindow?.postMessage({ type: "sirius-demo-demande", texte }, window.location.origin);
    const recevoir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === "sirius-demo-prete") {
        prete.current = true;
        if (enAttente.current) transmettre(enAttente.current);
        enAttente.current = null;
      }
      if (e.data?.type === "sirius-demo-demande" && typeof e.data.texte === "string") {
        setOuverts((l) => (l.includes("agence") ? l : [...l, "agence"]));
        setEcran("agence");
        toast("Votre message WhatsApp arrive à l'agence. L'assistant répond.");
        if (prete.current) transmettre(e.data.texte);
        else enAttente.current = e.data.texte;
      }
    };
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
  }, [toast]);

  return (
    <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
      <div className="flex items-center justify-between gap-2 border-b border-ligne bg-white px-3 py-2 @xl:px-4">
        <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
        <Interrupteur id="immobilier-ecran" options={ECRANS.map(({ id, label }) => ({ id, label }))} valeur={ecran} changer={ouvrir} />
      </div>
      <div className="relative min-h-0 flex-1">
        {ECRANS.filter((e) => ouverts.includes(e.id)).map((e) => (
          <iframe
            key={e.id}
            ref={e.id === "agence" ? agence : undefined}
            src={e.src}
            title={e.titre}
            className={`absolute inset-0 size-full border-0 bg-white ${e.id === ecran ? "" : "invisible"}`}
          />
        ))}
      </div>
    </div>
  );
}
