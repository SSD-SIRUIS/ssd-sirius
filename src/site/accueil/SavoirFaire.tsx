"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Laptop, Lock, LockOpen, Smartphone, Tablet, Wifi, WifiOff } from "lucide-react";
import Apparition from "../ui/Apparition";

// Le savoir-faire, montré plutôt que raconté : chaque case est une petite scène vivante.
export default function SavoirFaire() {
  return (
    <section className="bg-doux py-28 md:py-40" aria-labelledby="savoir-titre">
      <div className="conteneur">
        <Apparition>
          <p className="surtitre">Le savoir-faire</p>
          <h2 id="savoir-titre" className="titre-section mt-3 max-w-4xl">
            Les détails qui font tenir un logiciel.
          </h2>
        </Apparition>
        <div className="mt-14 grid gap-4 md:grid-cols-6">
          <Case className="md:col-span-4" titre="Paiement mobile intégré" texte="Orange Money, Wave, Moov Money, MTN MoMo. L'argent arrive, le logiciel le sait.">
            <ScenePaiement />
          </Case>
          <Case className="md:col-span-2" titre="Même sans connexion" texte="On continue de travailler. Tout se synchronise au retour du réseau.">
            <SceneHorsLigne />
          </Case>
          <Case className="md:col-span-2" titre="Chacun ses accès" texte="Le caissier, le gérant, la direction : chacun voit ce qui le concerne.">
            <SceneAcces />
          </Case>
          <Case className="md:col-span-2" titre="Tout est tracé" texte="Qui a fait quoi, et quand. Un journal que personne ne peut effacer.">
            <SceneJournal />
          </Case>
          <Case className="md:col-span-2" titre="Sur tous les écrans" texte="Téléphone, tablette, ordinateur : une seule application, partout.">
            <SceneEcrans />
          </Case>
        </div>
      </div>
    </section>
  );
}

function Case({ titre, texte, children, className = "" }: { titre: string; texte: string; children: ReactNode; className?: string }) {
  return (
    <Apparition className={`flex flex-col overflow-hidden rounded-[28px] bg-white ${className}`}>
      <div className="relative flex h-60 items-center justify-center overflow-hidden md:h-72">{children}</div>
      <div className="px-7 pb-7">
        <h3 className="text-[21px] font-semibold tracking-[-0.025em]">{titre}</h3>
        <p className="mt-1.5 text-[16px] leading-relaxed text-gris">{texte}</p>
      </div>
    </Apparition>
  );
}

function useBoucle(etapes: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const vu = useInView(ref, { margin: "-10% 0px" });
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!vu || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % etapes), ms);
    return () => clearInterval(id);
  }, [vu, etapes, ms]);
  return [ref, i] as const;
}

const OPS = [
  { nom: "Orange Money", couleur: "#ff7900", montant: "15 000 F", qui: "Fatoumata C." },
  { nom: "Wave", couleur: "#1dc8f2", montant: "4 500 F", qui: "Ibrahim S." },
  { nom: "Moov Money", couleur: "#0057a8", montant: "32 000 F", qui: "Awa N." },
  { nom: "MTN MoMo", couleur: "#ffcb05", montant: "8 750 F", qui: "Kofi A." },
];

function ScenePaiement() {
  const [ref, i] = useBoucle(OPS.length, 2200);
  const visibles = [0, 1, 2].map((k) => OPS[(i + OPS.length - k) % OPS.length]);
  const [total, setTotal] = useState(0);
  useEffect(() => setTotal((t) => t + 1), [i]);
  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(60%_60%_at_50%_40%,#eaf1ff,transparent)]">
      <div className="relative h-48 w-[min(380px,85%)]">
        <AnimatePresence initial={false}>
          {visibles.map((o, k) => (
            <motion.div
              key={`${o.nom}-${total - k}`}
              layout
              initial={{ opacity: 0, y: -30, scale: 0.9 }}
              animate={{ opacity: 1 - k * 0.3, y: k * 58, scale: 1 - k * 0.05 }}
              exit={{ opacity: 0, y: 150, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="absolute inset-x-0 top-0 flex items-center gap-3 rounded-2xl bg-white/90 p-3.5 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_12px_30px_-12px_rgb(0_0_0/0.2)] backdrop-blur"
              style={{ zIndex: 3 - k }}
            >
              <span className="size-10 shrink-0 rounded-xl" style={{ background: o.couleur }} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold">{o.nom}</p>
                <p className="truncate text-[12.5px] text-gris">Paiement reçu de {o.qui}</p>
              </div>
              <p className="chiffres text-[15px] font-semibold text-succes">+{o.montant}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SceneHorsLigne() {
  const [ref, i] = useBoucle(4, 1600);
  const enLigne = i >= 2;
  const enAttente = i === 0 ? 1 : i === 1 ? 3 : 0;
  return (
    <div ref={ref} className="flex flex-col items-center">
      <motion.div
        animate={{ backgroundColor: enLigne ? "#e7f7ee" : "#fdeceb", color: enLigne ? "#12a150" : "#e5484d" }}
        className="grid size-20 place-items-center rounded-full"
      >
        <AnimatePresence mode="wait">
          <motion.span key={String(enLigne)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
            {enLigne ? <Wifi className="size-8" /> : <WifiOff className="size-8" />}
          </motion.span>
        </AnimatePresence>
      </motion.div>
      <AnimatePresence mode="wait">
        <motion.p key={enLigne ? "ok" : `att-${enAttente}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-5 flex items-center gap-1.5 text-[15px] font-medium">
          {enLigne ? (
            <>
              <Check className="size-4 text-succes" /> Tout est synchronisé
            </>
          ) : (
            <span className="chiffres">{enAttente} vente{enAttente > 1 ? "s" : ""} en attente</span>
          )}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

const ROLES = [
  { role: "Caissier", droits: [true, false, false] },
  { role: "Gérant", droits: [true, true, false] },
  { role: "Direction", droits: [true, true, true] },
];
function SceneAcces() {
  const [ref, i] = useBoucle(3, 2000);
  return (
    <div ref={ref} className="w-[min(300px,85%)] space-y-2">
      {ROLES.map((r, k) => (
        <motion.div key={r.role} animate={{ scale: i === k ? 1.03 : 1, opacity: i === k ? 1 : 0.55 }} className="flex items-center gap-3 rounded-2xl bg-doux px-4 py-3">
          <span className="flex-1 text-[14px] font-medium">{r.role}</span>
          {r.droits.map((d, j) => (
            <span key={j} className={`grid size-7 place-items-center rounded-full ${d ? "bg-bleu text-white" : "bg-white text-gris-clair"}`}>
              {d ? <LockOpen className="size-3.5" /> : <Lock className="size-3.5" />}
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

const LIGNES = [
  ["08:02", "A. Diallo", "ouvre la caisse"],
  ["08:15", "M. Traoré", "enregistre une vente"],
  ["09:40", "A. Diallo", "modifie un prix"],
  ["10:05", "S. Koné", "valide un remboursement"],
  ["11:22", "M. Traoré", "exporte le rapport"],
  ["12:01", "Direction", "consulte le journal"],
];
function SceneJournal() {
  const [ref, i] = useBoucle(LIGNES.length, 1300);
  const visibles = [3, 2, 1, 0].map((k) => ({ l: LIGNES[(i + LIGNES.length - k) % LIGNES.length], k, cle: i - k }));
  return (
    <div ref={ref} className="w-[min(320px,88%)] font-mono text-[12px]">
      <AnimatePresence initial={false} mode="popLayout">
        {visibles.map(({ l, k, cle }) => (
          <motion.p
            key={cle}
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: k === 0 ? 1 : 0.35 + (3 - k) * 0.15, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4 }}
            className="flex gap-3 py-1.5"
          >
            <span className="text-bleu">{l[0]}</span>
            <span className="font-semibold">{l[1]}</span>
            <span className="truncate text-gris">{l[2]}</span>
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}

function SceneEcrans() {
  const [ref, i] = useBoucle(3, 1500);
  const items = [
    { Icone: Smartphone, label: "Téléphone" },
    { Icone: Tablet, label: "Tablette" },
    { Icone: Laptop, label: "Ordinateur" },
  ];
  return (
    <div ref={ref} className="flex items-end gap-5">
      {items.map(({ Icone, label }, k) => (
        <motion.div key={label} animate={{ y: i === k ? -10 : 0, color: i === k ? "#0a5cff" : "#a1a1a6" }} transition={{ type: "spring", stiffness: 300, damping: 18 }} className="flex flex-col items-center gap-2">
          <Icone className={k === 0 ? "size-10" : k === 1 ? "size-14" : "size-16"} strokeWidth={1.3} />
          <span className="text-[12px] font-medium">{label}</span>
        </motion.div>
      ))}
    </div>
  );
}
