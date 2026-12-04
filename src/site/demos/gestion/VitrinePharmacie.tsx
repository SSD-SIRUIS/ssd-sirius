"use client";

// Côté client de la pharmacie (marque fictive « Pharmacie Horizon ») :
// on vérifie la disponibilité d'un médicament, on le réserve, on reçoit un code
// de retrait. La réservation arrive aussitôt côté pharmacie (état partagé).

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Clock, MapPin, Minus, Phone, Plus, Search, ShieldCheck, ShoppingBag, Smartphone, Store } from "lucide-react";
import { BadgeDemo, Panneau, fcfa, ressort, useToast } from "../commun";
import type { Medicament } from "./donnees";

export const VERT = "#0a8f5a";
const VERT_PALE = "#e7f6ee";

export type Reservation = {
  code: string;
  heure: string;
  lignes: { id: string; nom: string; quantite: number; prix: number }[];
  statut: "Nouvelle" | "Prête" | "Retirée";
  ordonnance: boolean;
};

// Rayon et ordonnance de chaque produit (données fictives).
const RAYON: Record<string, string> = {
  m1: "Douleur et fièvre", m4: "Douleur et fièvre", m15: "Douleur et fièvre",
  m3: "Paludisme", m5: "Enfants", m6: "Enfants", m11: "Enfants",
  m2: "Infections", m7: "Infections", m9: "Infections", m10: "Infections",
  m8: "Traitements", m12: "Traitements", m13: "Traitements", m14: "Traitements",
  m16: "Soins", m17: "Soins", m18: "Soins",
};
const ORDONNANCE = new Set(["m2", "m7", "m9", "m10", "m12", "m13", "m14"]);
const RAYONS = ["Tous", "Douleur et fièvre", "Paludisme", "Enfants", "Infections", "Traitements", "Soins"] as const;
const TEINTE: Record<string, string> = {
  "Douleur et fièvre": "#e5484d",
  Paludisme: "#0a8f5a",
  Enfants: "#f59e0b",
  Infections: "#0a5cff",
  Traitements: "#7c3aed",
  Soins: "#0891b2",
};

export function LogoHorizon({ taille = 40 }: { taille?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[28%] text-white shadow-[0_6px_14px_-6px_rgb(10_143_90/0.7)]" style={{ width: taille, height: taille, background: `linear-gradient(145deg, #13b072, ${VERT})` }}>
      <svg viewBox="0 0 24 24" width={taille * 0.55} height={taille * 0.55} aria-hidden>
        <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor" />
      </svg>
    </span>
  );
}

/** Une boîte de médicament dessinée : la couleur dit le rayon, sans imiter aucune marque réelle. */
function Boite({ m, className = "", mini = false }: { m: Medicament; className?: string; mini?: boolean }) {
  const teinte = TEINTE[RAYON[m.id]] || VERT;
  const [nom, dosage] = m.nom.split(/ (?=\d)/);
  return (
    <div className={`relative ${className}`} aria-hidden>
      <div className="absolute inset-x-[8%] bottom-[-6%] h-[10%] rounded-[50%] bg-black/10 blur-md" />
      <div className="relative flex h-full flex-col overflow-hidden rounded-[10%] bg-white shadow-[inset_-6px_0_0_rgb(0_0_0/0.05),0_10px_24px_-12px_rgb(0_0_0/0.35)] ring-1 ring-black/5">
        <div className="h-[26%]" style={{ background: teinte }} />
        <div className="flex flex-1 flex-col justify-between p-[9%]">
          <div className={mini ? "hidden" : ""}>
            <p className="line-clamp-2 text-[clamp(9px,1.05cqw,13px)] font-bold leading-tight text-encre">{nom}</p>
            {dosage && <p className="mt-0.5 text-[clamp(8px,0.9cqw,11px)] font-semibold" style={{ color: teinte }}>{dosage}</p>}
          </div>
          <div className="flex items-end justify-between">
            <svg viewBox="0 0 40 16" className="w-[46%]" aria-hidden>
              <rect x="1" y="2" width="38" height="12" rx="6" fill={teinte} opacity="0.18" />
              <rect x="1" y="2" width="19" height="12" rx="6" fill={teinte} />
            </svg>
            <LogoMini />
          </div>
        </div>
      </div>
    </div>
  );
}
const LogoMini = () => (
  <svg viewBox="0 0 24 24" className="w-[18%]" aria-hidden>
    <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill={VERT} opacity="0.5" />
  </svg>
);

const dispo = (m: Medicament) => (m.stock === 0 ? "rupture" : m.stock <= 5 ? "peu" : "ok");

export default function VitrinePharmacie({
  stock,
  reserver,
  voirPharmacie,
}: {
  stock: Medicament[];
  reserver: (r: Reservation) => void;
  voirPharmacie: () => void;
}) {
  const [q, setQ] = useState("");
  const [rayon, setRayon] = useState<(typeof RAYONS)[number]>("Tous");
  const [panier, setPanier] = useState<Record<string, number>>({});
  const [ouvert, setOuvert] = useState(false);
  const [confirme, setConfirme] = useState<Reservation | null>(null);
  const toast = useToast();

  const liste = useMemo(
    () =>
      stock.filter((m) => {
        const okQ = m.nom.toLowerCase().includes(q.toLowerCase()) || RAYON[m.id]?.toLowerCase().includes(q.toLowerCase());
        return okQ && (rayon === "Tous" || RAYON[m.id] === rayon);
      }),
    [stock, q, rayon],
  );
  const lignes = Object.entries(panier)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => ({ m: stock.find((x) => x.id === id)!, n }));
  const nb = lignes.reduce((s, l) => s + l.n, 0);
  const total = lignes.reduce((s, l) => s + l.n * l.m.prix, 0);

  const ajouter = (m: Medicament) => {
    if (m.stock === 0) return toast(`${m.nom} : nous vous prévenons dès son retour`, "info");
    const deja = panier[m.id] || 0;
    if (deja >= m.stock) return toast("Toute la quantité disponible est déjà réservée", "alerte");
    setPanier((p) => ({ ...p, [m.id]: deja + 1 }));
    toast(`${m.nom} ajouté à la réservation`);
  };
  const changer = (id: string, d: number) => setPanier((p) => ({ ...p, [id]: Math.max(0, Math.min((p[id] || 0) + d, stock.find((x) => x.id === id)!.stock)) }));

  const confirmer = () => {
    const h = new Date();
    const r: Reservation = {
      code: `R-${String(1000 + Math.floor(Math.random() * 9000))}`,
      heure: `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`,
      lignes: lignes.map(({ m, n }) => ({ id: m.id, nom: m.nom, quantite: n, prix: m.prix })),
      statut: "Nouvelle",
      ordonnance: lignes.some(({ m }) => ORDONNANCE.has(m.id)),
    };
    reserver(r);
    setConfirme(r);
    setPanier({});
  };

  return (
    <div className="relative flex h-full flex-col bg-white">
      {/* En-tête de la pharmacie */}
      <header className="flex items-center justify-between gap-3 border-b border-ligne px-4 py-3 @3xl:px-8">
        <div className="flex items-center gap-3">
          <LogoHorizon />
          <div>
            <p className="text-[16px] font-bold leading-tight tracking-[-0.02em]" style={{ color: VERT }}>Pharmacie Horizon</p>
            <p className="flex items-center gap-1.5 text-[12px] text-gris">
              <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-succes/60" /><span className="relative size-2 rounded-full bg-succes" /></span>
              Ouverte · jusqu&apos;à 22 h
            </p>
          </div>
        </div>
        <nav className="hidden items-center gap-6 text-[13.5px] text-encre/75 @4xl:flex">
          <span className="font-medium" style={{ color: VERT }}>Médicaments</span>
          <span>Conseils</span>
          <span>Garde de nuit</span>
          <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" />Appeler</span>
        </nav>
        <button onClick={() => setOuvert(true)} className="relative inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold text-white" style={{ background: VERT }}>
          <ShoppingBag className="size-4" />
          <span className="hidden @md:inline">Ma réservation</span>
          {nb > 0 && (
            <motion.span key={nb} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={ressort} className="chiffres grid size-5 place-items-center rounded-full bg-white text-[11px]" style={{ color: VERT }}>
              {nb}
            </motion.span>
          )}
        </button>
      </header>

      <div className="demo-defile min-h-0 flex-1" data-lenis-prevent>
        {/* Bandeau d'accueil */}
        <section className="relative overflow-hidden px-4 pb-8 pt-8 @3xl:px-8 @3xl:pb-10 @3xl:pt-10" style={{ background: `linear-gradient(160deg, ${VERT_PALE}, #ffffff 70%)` }}>
          <div className="grid items-center gap-8 @3xl:grid-cols-[1.25fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold shadow-sm" style={{ color: VERT }}>
                <ShieldCheck className="size-3.5" /> De garde cette semaine
              </span>
              <h2 className="mt-4 text-[clamp(24px,3.6cqw,40px)] font-bold leading-[1.08] tracking-[-0.035em]">
                Votre médicament est-il disponible&nbsp;? <span style={{ color: VERT }}>Vérifiez avant de vous déplacer.</span>
              </h2>
              <label className="mt-6 flex min-h-13 items-center gap-3 rounded-2xl bg-white px-4 shadow-[0_10px_30px_-12px_rgb(10_143_90/0.35)] ring-1 ring-black/5 focus-within:ring-2" style={{ ["--tw-ring-color" as string]: VERT }}>
                <Search className="size-5 text-gris" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Paracétamol, sirop, gants…" aria-label="Rechercher un médicament" className="min-w-0 flex-1 bg-transparent py-3.5 text-[15px] outline-none" />
              </label>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-gris">
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />Avenue de l&apos;Horizon, quartier du Centre</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" />7 h 30 – 22 h, 7 j/7</span>
              </div>
            </div>
            {/* Composition : trois boîtes et la croix verte */}
            <div className="relative mx-auto hidden aspect-[5/4] w-full max-w-[340px] @3xl:block" aria-hidden>
              <div className="absolute inset-[8%] rounded-full blur-2xl" style={{ background: `${VERT}22` }} />
              <motion.div initial={{ y: 16, opacity: 0, rotate: -12 }} animate={{ y: 0, opacity: 1, rotate: -9 }} transition={{ ...ressort, delay: 0.1 }} className="absolute left-[4%] top-[22%] w-[34%]">
                <Boite m={stock[2]} className="aspect-[3/4]" />
              </motion.div>
              <motion.div initial={{ y: 16, opacity: 0, rotate: 10 }} animate={{ y: 0, opacity: 1, rotate: 7 }} transition={{ ...ressort, delay: 0.2 }} className="absolute right-[4%] top-[26%] w-[32%]">
                <Boite m={stock[4]} className="aspect-[3/4]" />
              </motion.div>
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...ressort, delay: 0.3 }} className="absolute left-1/2 top-[12%] w-[38%] -translate-x-1/2">
                <Boite m={stock[0]} className="aspect-[3/4]" />
              </motion.div>
              <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...ressort, delay: 0.45 }} className="absolute bottom-[2%] right-[18%]">
                <LogoHorizon taille={58} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Ce que permet le service */}
        <section className="grid gap-px border-y border-ligne bg-ligne @2xl:grid-cols-3">
          {[
            [Store, "Réservez, retirez en 10 minutes", "Votre commande est préparée avant votre arrivée."],
            [Smartphone, "Orange Money, Wave ou espèces", "Vous payez au retrait, comme vous préférez."],
            [ShieldCheck, "Un pharmacien vous conseille", "Les produits sur ordonnance sont délivrés au comptoir."],
          ].map(([I, t, d]) => {
            const Icone = I as typeof Store;
            return (
              <div key={t as string} className="flex gap-3 bg-white px-4 py-4 @3xl:px-8">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: VERT_PALE, color: VERT }}><Icone className="size-5" /></span>
                <div>
                  <p className="text-[13.5px] font-semibold">{t as string}</p>
                  <p className="text-[12.5px] text-gris">{d as string}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Rayons et produits */}
        <section className="px-4 py-6 @3xl:px-8">
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" data-lenis-prevent>
            {RAYONS.map((r) => (
              <button key={r} onClick={() => setRayon(r)} className={`min-h-10 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors ${rayon === r ? "text-white" : "bg-doux text-encre hover:bg-ligne"}`} style={rayon === r ? { background: VERT } : undefined}>
                {r}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[12.5px] text-gris">{liste.length} produit{liste.length > 1 ? "s" : ""} · disponibilité mise à jour en direct</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 @2xl:grid-cols-3 @5xl:grid-cols-4">
            <AnimatePresence initial={false}>
              {liste.map((m) => {
                const d = dispo(m);
                return (
                  <motion.li layout key={m.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col rounded-2xl bg-white p-3 ring-1 ring-ligne">
                    <div className="grid place-items-center rounded-xl py-4" style={{ background: d === "rupture" ? "#f5f5f7" : VERT_PALE }}>
                      <Boite m={m} className={`aspect-[3/4] w-[46%] ${d === "rupture" ? "opacity-50 grayscale" : ""}`} />
                    </div>
                    <p className="mt-3 line-clamp-1 text-[13.5px] font-semibold">{m.nom}</p>
                    <p className="line-clamp-1 text-[12px] text-gris">{m.forme}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d === "ok" ? "bg-succes/10 text-succes" : d === "peu" ? "bg-attention/15 text-[#9a5b00]" : "bg-doux text-gris"}`}>
                        {d === "ok" ? "Disponible" : d === "peu" ? `Plus que ${m.stock}` : "Rupture"}
                      </span>
                      {ORDONNANCE.has(m.id) && <span className="rounded-full bg-doux px-2 py-0.5 text-[11px] text-gris">Sur ordonnance</span>}
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <p className="chiffres text-[14px] font-bold">{fcfa(m.prix)}</p>
                      <button onClick={() => ajouter(m)} className={`min-h-9 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors ${d === "rupture" ? "bg-doux text-encre hover:bg-ligne" : "text-white"}`} style={d === "rupture" ? undefined : { background: VERT }}>
                        {d === "rupture" ? "M'avertir" : panier[m.id] ? `Réservé · ${panier[m.id]}` : "Réserver"}
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          <div className="mt-6 flex justify-center"><BadgeDemo /></div>
        </section>
      </div>

      {/* Barre flottante de réservation */}
      <AnimatePresence>
        {nb > 0 && !ouvert && (
          <motion.button
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            transition={ressort}
            onClick={() => setOuvert(true)}
            className="absolute inset-x-4 bottom-4 z-20 flex min-h-13 items-center justify-between rounded-2xl px-5 text-[14px] font-semibold text-white shadow-2xl @3xl:left-auto @3xl:w-96"
            style={{ background: VERT }}
          >
            <span>Voir ma réservation · {nb} article{nb > 1 ? "s" : ""}</span>
            <span className="chiffres">{fcfa(total)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <Panneau ouvert={ouvert} fermer={() => { setOuvert(false); setConfirme(null); }} titre={confirme ? "Réservation envoyée" : "Ma réservation"}>
        {confirme ? (
          <div className="flex flex-col items-center text-center">
            <LogoHorizon taille={56} />
            <p className="mt-4 text-[13px] text-gris">Présentez ce code au comptoir</p>
            <p className="chiffres mt-1 text-[40px] font-bold tracking-[0.08em]" style={{ color: VERT }}>{confirme.code}</p>
            <p className="mt-2 text-[14px]">Votre commande est préparée. À retirer avant 20 h.</p>
            {confirme.ordonnance && <p className="mt-3 rounded-xl bg-attention/10 px-3 py-2 text-[12.5px] text-[#9a5b00]">Pensez à apporter votre ordonnance.</p>}
            <button onClick={() => { setOuvert(false); setConfirme(null); voirPharmacie(); }} className="mt-6 min-h-12 w-full rounded-2xl bg-encre px-5 text-[14px] font-semibold text-white">
              Voir ce que reçoit la pharmacie
            </button>
          </div>
        ) : lignes.length === 0 ? (
          <p className="py-10 text-center text-[14px] text-gris">Aucun produit réservé pour l&apos;instant.</p>
        ) : (
          <div className="flex h-full flex-col">
            <ul className="divide-y divide-ligne">
              {lignes.map(({ m, n }) => (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <Boite m={m} mini className="aspect-[3/4] w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold">{m.nom}</p>
                    <p className="chiffres text-[12px] text-gris">{fcfa(m.prix)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => changer(m.id, -1)} aria-label="Retirer un" className="grid size-9 place-items-center rounded-full bg-doux"><Minus className="size-3.5" /></button>
                    <span className="chiffres w-6 text-center text-[14px] font-semibold">{n}</span>
                    <button onClick={() => changer(m.id, 1)} aria-label="Ajouter un" className="grid size-9 place-items-center rounded-full bg-doux"><Plus className="size-3.5" /></button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-ligne pt-4">
              <span className="text-[14px] text-gris">Total à régler au retrait</span>
              <span className="chiffres text-[20px] font-bold">{fcfa(total)}</span>
            </div>
            <button onClick={confirmer} className="mt-5 min-h-12 w-full rounded-2xl text-[15px] font-semibold text-white" style={{ background: VERT }}>
              Confirmer la réservation
            </button>
          </div>
        )}
      </Panneau>
    </div>
  );
}
