"use client";

// Démonstration « Pharmacie Horizon » (enseigne fictive) : deux écrans seulement,
// travaillés jusqu'au bout. Côté client : la page d'accueil de la pharmacie.
// Côté pharmacie : son tableau de bord. Une réservation faite côté client
// apparaît aussitôt côté pharmacie. Photos : Unsplash, sans marque visible.

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Check, Phone, Search } from "lucide-react";
import { BadgeDemo, Interrupteur, ToastZone, fcfa, ressort, useToast } from "../commun";

const VERT = "#0a8f5a";
const VERT_FONCE = "#066a42";
const VERT_PALE = "#eaf6f0";
const u = (id: string, w: number, h = w) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;

type Produit = { id: string; nom: string; forme: string; prix: number; stock: number; seuil: number; photo: string; ordonnance?: boolean };
const PRODUITS: Produit[] = [
  { id: "para", nom: "Paracétamol 500 mg", forme: "Boîte de 16 comprimés", prix: 500, stock: 148, seuil: 40, photo: "1550572017-26b5655c1e8c" },
  { id: "amox", nom: "Amoxicilline 500 mg", forme: "Boîte de 12 gélules", prix: 1750, stock: 34, seuil: 20, photo: "1630094539416-5e17c6191be5", ordonnance: true },
  { id: "vitc", nom: "Vitamine C 500 mg", forme: "Pot de 60 gélules", prix: 2500, stock: 31, seuil: 15, photo: "1763667926453-6a992d38ac43" },
  { id: "sirop", nom: "Sirop contre la toux", forme: "Flacon de 125 ml", prix: 2200, stock: 4, seuil: 10, photo: "1635166304271-04931640a450" },
];
// Ce que la pharmacie doit recommander (côté gestion).
const A_COMMANDER = [
  { nom: "Thermomètre digital", forme: "Unité", stock: 0, seuil: 5, fournisseur: "Grossiste Santé Plus", photo: "1609725236589-d987ffc8133a" },
  { nom: "Sirop contre la toux", forme: "Flacon de 125 ml", stock: 4, seuil: 10, fournisseur: "Laboratoire Sahel Pharma", photo: "1635166304271-04931640a450" },
  { nom: "Antipaludique", forme: "Boîte de 24 comprimés", stock: 12, seuil: 25, fournisseur: "Grossiste Santé Plus", photo: "1593672827643-a49f0af32d88" },
];
const RAYONS = [
  { nom: "Médicaments", n: 1240, photo: "1577401132921-cb39bb0adcff" },
  { nom: "Vitamines et compléments", n: 186, photo: "1763668331599-487470fb85b2" },
  { nom: "Soins et beauté", n: 312, photo: "1608571423902-eed4a5ad8108" },
  { nom: "Matériel médical", n: 94, photo: "1594790628624-9e563bea851d" },
];
const VENTES = [412000, 389500, 447000, 402500, 468000, 521500, 493000];
// Les sept derniers jours, aujourd'hui compris (le dernier = les ventes du jour).
const JOURS = Array.from({ length: 7 }, (_, i) => {
  if (i === 6) return "Auj.";
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "").replace(/^./, (c) => c.toUpperCase());
});

type Reservation = { code: string; client: string; heure: string; produits: { nom: string; photo: string; n: number }[]; total: number; statut: "Nouvelle" | "Prête" | "Retirée"; enDirect?: boolean };
const RESA_INITIALES: Reservation[] = [
  { code: "R-4810", client: "Fatoumata C.", heure: "09:42", produits: [{ nom: "Vitamine C 500 mg", photo: "1763667926453-6a992d38ac43", n: 1 }, { nom: "Paracétamol 500 mg", photo: "1550572017-26b5655c1e8c", n: 2 }], total: 3500, statut: "Prête" },
  { code: "R-4807", client: "Ibrahim S.", heure: "08:15", produits: [{ nom: "Amoxicilline 500 mg", photo: "1630094539416-5e17c6191be5", n: 1 }], total: 1750, statut: "Retirée" },
];

export default function DemoPharmacie() {
  const [cote, setCote] = useState<"client" | "pharmacie">("client");
  const [reservations, setReservations] = useState<Reservation[]>(RESA_INITIALES);
  const [panier, setPanier] = useState<Record<string, number>>({});
  return (
    <ToastZone>
      <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
        <div className="flex items-center justify-between gap-2 border-b border-ligne bg-white px-3 py-2 @xl:px-4">
          <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
          <Interrupteur
            id="pharmacie-cote"
            options={[
              { id: "client", label: "Côté client" },
              { id: "pharmacie", label: "Côté pharmacie" },
            ]}
            valeur={cote}
            changer={setCote}
          />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cote} className="relative min-h-0 flex-1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            {cote === "client" ? (
              <Accueil
                panier={panier}
                setPanier={setPanier}
                reserver={(r) => { setReservations((l) => [r, ...l]); setPanier({}); }}
                voirPharmacie={() => setCote("pharmacie")}
              />
            ) : (
              <Tableau reservations={reservations} setReservations={setReservations} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </ToastZone>
  );
}

function Croix({ taille = 40 }: { taille?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[30%] text-white" style={{ width: taille, height: taille, background: `linear-gradient(150deg, #16b476, ${VERT_FONCE})` }}>
      <svg viewBox="0 0 24 24" width={taille * 0.52} height={taille * 0.52} aria-hidden>
        <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor" />
      </svg>
    </span>
  );
}

const etat = (p: { stock: number; seuil: number }) => (p.stock === 0 ? "rupture" : p.stock <= p.seuil / 2 ? "peu" : "ok");

// ============================================================ côté client
function Accueil({
  panier,
  setPanier,
  reserver,
  voirPharmacie,
}: {
  panier: Record<string, number>;
  setPanier: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  reserver: (r: Reservation) => void;
  voirPharmacie: () => void;
}) {
  const toast = useToast();
  const [envoyee, setEnvoyee] = useState<string | null>(null);
  const lignes = PRODUITS.filter((p) => panier[p.id]);
  const nb = lignes.reduce((s, p) => s + panier[p.id], 0);
  const total = lignes.reduce((s, p) => s + panier[p.id] * p.prix, 0);

  const ajouter = (p: Produit) => {
    setPanier((x) => ({ ...x, [p.id]: Math.min((x[p.id] || 0) + 1, p.stock) }));
    toast(`${p.nom} ajouté à votre réservation`);
  };
  const confirmer = () => {
    const h = new Date();
    const code = `R-${4811 + Math.floor(Math.random() * 80)}`;
    reserver({
      code,
      client: "Vous (démonstration)",
      heure: `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`,
      produits: lignes.map((p) => ({ nom: p.nom, photo: p.photo, n: panier[p.id] })),
      total,
      statut: "Nouvelle",
      enDirect: true,
    });
    setEnvoyee(code);
  };

  return (
    <div className="demo-defile h-full" data-lenis-prevent>
      {/* Navigation */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-black/5 bg-white/90 px-4 py-3 backdrop-blur-xl @3xl:px-10">
        <div className="flex items-center gap-2.5">
          <Croix taille={34} />
          <div className="leading-tight">
            <p className="text-[15px] font-bold tracking-[-0.02em]">Pharmacie Horizon</p>
            <p className="text-[11.5px] text-gris">Quartier du Centre</p>
          </div>
        </div>
        <nav className="hidden items-center gap-7 text-[13.5px] text-encre/70 @4xl:flex">
          <span className="font-semibold text-encre">Accueil</span>
          <span>Médicaments</span>
          <span>Conseils</span>
          <span>Nous trouver</span>
        </nav>
        <span className="relative inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold text-white" style={{ background: VERT }}>
          <span className="@md:hidden">Réservation</span><span className="hidden @md:inline">Ma réservation</span>
          <AnimatePresence>
            {nb > 0 && (
              <motion.span key={nb} initial={{ scale: 0.3 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={ressort} className="chiffres grid size-5 place-items-center rounded-full bg-white text-[11px]" style={{ color: VERT }}>
                {nb}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </header>

      {/* Accueil */}
      <section className="grid items-center gap-8 px-4 pb-10 pt-8 @3xl:grid-cols-[1.05fr_1fr] @3xl:gap-12 @3xl:px-10 @3xl:pb-14 @3xl:pt-12">
        <div>
          <p className="inline-flex items-center gap-2 text-[12.5px] font-semibold" style={{ color: VERT }}>
            <span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ background: VERT }} /><span className="relative size-2 rounded-full" style={{ background: VERT }} /></span>
            Ouverte maintenant · jusqu&apos;à 22 h
          </p>
          <h2 className="mt-4 text-[clamp(28px,4.2cqw,50px)] font-bold leading-[1.04] tracking-[-0.04em]">
            Votre médicament vous attend. <span style={{ color: VERT }}>Réservez-le avant de venir.</span>
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-gris">Vérifiez la disponibilité en direct, réservez en deux gestes, retirez au comptoir sans attendre.</p>
          <label className="mt-7 flex min-h-14 max-w-lg items-center gap-3 rounded-2xl bg-doux px-4 transition-shadow focus-within:bg-white focus-within:shadow-[0_0_0_2px_#0a8f5a]">
            <Search className="size-5 text-gris" />
            <input placeholder="Rechercher un médicament" aria-label="Rechercher un médicament" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
          </label>
        </div>
        <div className="relative">
          <div className="overflow-hidden rounded-[28px]">
            <img src={u("1580281657527-47f249e8f4df", 900, 720)} alt="Une pharmacienne range des boîtes de médicaments dans les rayons" className="aspect-[5/4] w-full object-cover" />
          </div>
          {/* Une vraie information : la disponibilité en direct */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...ressort, delay: 0.25 }} className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white/95 p-2.5 pr-4 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.35)] backdrop-blur-xl @3xl:-left-8 @3xl:bottom-8">
            <img src={u(PRODUITS[0].photo, 120)} alt="" className="size-12 rounded-xl object-cover" />
            <div>
              <p className="text-[13px] font-semibold">Paracétamol 500 mg</p>
              <p className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: VERT }}><Check className="size-3.5" strokeWidth={3} />En stock · prêt en 10 min</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Disponibles aujourd'hui */}
      <section className="px-4 pt-6 @3xl:px-10">
        <div className="flex items-end justify-between">
          <h3 className="text-[22px] font-bold tracking-[-0.03em]">Disponibles aujourd&apos;hui</h3>
          <span className="hidden items-center gap-1 text-[13px] font-semibold @xl:inline-flex" style={{ color: VERT }}>Tout voir <ArrowRight className="size-4" /></span>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-4 @4xl:grid-cols-4">
          {PRODUITS.map((p) => {
            const e = etat(p);
            const n = panier[p.id] || 0;
            return (
              <li key={p.id} className="group">
                <div className="relative overflow-hidden rounded-[22px] bg-doux">
                  <img src={u(p.photo, 600, 520)} alt={p.nom} className="aspect-[6/5] w-full object-cover transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.04]" />
                  {p.ordonnance && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">Sur ordonnance</span>}
                </div>
                <p className="mt-3 text-[15px] font-semibold tracking-[-0.01em]">{p.nom}</p>
                <p className="text-[12.5px] text-gris">{p.forme}</p>
                <p className={`mt-1.5 text-[12.5px] font-semibold ${e === "peu" ? "text-[#b45309]" : ""}`} style={e === "ok" ? { color: VERT } : undefined}>
                  {e === "peu" ? `Plus que ${p.stock} en stock` : "En stock"}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="chiffres text-[16px] font-bold">{fcfa(p.prix)}</span>
                  <motion.button whileTap={{ scale: 0.94 }} onClick={() => ajouter(p)} className="min-h-10 rounded-full px-4 text-[13px] font-semibold transition-colors" style={n ? { background: VERT_PALE, color: VERT_FONCE } : { background: VERT, color: "#fff" }}>
                    {n ? `Réservé · ${n}` : "Réserver"}
                  </motion.button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Rayons */}
      <section className="px-4 pt-14 @3xl:px-10">
        <h3 className="text-[22px] font-bold tracking-[-0.03em]">Nos rayons</h3>
        <ul className="mt-5 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          {RAYONS.map((r) => (
            <li key={r.nom} className="group relative overflow-hidden rounded-[22px]">
              <img src={u(r.photo, 600, 640)} alt="" className="aspect-[15/16] w-full object-cover transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.05]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-white">
                <p className="text-[15px] font-semibold leading-tight">{r.nom}</p>
                <p className="mt-0.5 text-[12px] text-white/75">{r.n.toLocaleString("fr-FR")} produits</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Conseil */}
      <section className="px-4 py-14 @3xl:px-10">
        <div className="grid overflow-hidden rounded-[28px] @3xl:grid-cols-2" style={{ background: VERT_PALE }}>
          <img src={u("1576091358783-a212ec293ff3", 900, 640)} alt="Un pharmacien conseille une cliente au comptoir" className="aspect-[4/3] h-full w-full object-cover @3xl:aspect-auto" />
          <div className="flex flex-col justify-center p-7 @3xl:p-12">
            <p className="text-[12.5px] font-semibold" style={{ color: VERT }}>Conseil</p>
            <p className="mt-2 text-[clamp(22px,2.6cqw,30px)] font-bold leading-tight tracking-[-0.03em]">Un doute sur un traitement&nbsp;? Votre pharmacien vous répond.</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-encre/70">Posologie, interactions, alternatives disponibles : appelez-nous, ou passez au comptoir.</p>
            <span className="mt-6 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold shadow-sm" style={{ color: VERT_FONCE }}><Phone className="size-4" />Appeler la pharmacie</span>
          </div>
        </div>
      </section>

      <footer className="border-t border-ligne px-4 py-6 text-[12.5px] text-gris @3xl:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Croix taille={22} /> Pharmacie Horizon · Avenue de l&apos;Horizon, quartier du Centre</span>
          <span>7 h 30 – 22 h, 7 jours sur 7</span>
        </div>
      </footer>

      {/* Réservation */}
      <AnimatePresence>
        {(nb > 0 || envoyee) && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={ressort} className="sticky bottom-4 z-30 mx-4 mb-4 @3xl:ml-auto @3xl:mr-6 @3xl:w-[400px]">
            {envoyee ? (
              <div className="rounded-3xl bg-encre p-5 text-white shadow-2xl">
                <p className="text-[12.5px] text-white/60">Réservation confirmée · code de retrait</p>
                <p className="chiffres mt-1 text-[30px] font-bold tracking-[0.06em]">{envoyee}</p>
                <p className="mt-1 text-[13px] text-white/75">Préparée en 10 minutes. À retirer avant 20 h.</p>
                <button onClick={voirPharmacie} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[13.5px] font-semibold text-encre">
                  Voir ce que reçoit la pharmacie <ArrowRight className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-3xl bg-white p-3 pl-4 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.4)] ring-1 ring-black/5">
                <div className="flex -space-x-3">
                  {lignes.map((p) => <img key={p.id} src={u(p.photo, 96)} alt="" className="size-10 rounded-full border-2 border-white object-cover" />)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{nb} article{nb > 1 ? "s" : ""} réservé{nb > 1 ? "s" : ""}</p>
                  <p className="chiffres text-[12.5px] text-gris">{fcfa(total)} · payé au retrait</p>
                </div>
                <button onClick={confirmer} className="min-h-11 rounded-full px-4 text-[13px] font-semibold text-white" style={{ background: VERT }}>Confirmer</button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================ côté pharmacie
function Tableau({ reservations, setReservations }: { reservations: Reservation[]; setReservations: React.Dispatch<React.SetStateAction<Reservation[]>> }) {
  const toast = useToast();
  const [commandes, setCommandes] = useState<string[]>([]);
  const enAttente = reservations.filter((r) => r.statut !== "Retirée").length;
  const enLigne = reservations.filter((r) => r.enDirect).length;
  const max = Math.max(...VENTES);
  const avancer = (code: string) => {
    setReservations((l) => l.map((r) => (r.code === code ? { ...r, statut: r.statut === "Nouvelle" ? "Prête" : "Retirée", enDirect: false } : r)));
    const r = reservations.find((x) => x.code === code);
    toast(r?.statut === "Nouvelle" ? "Le client est prévenu : sa commande est prête" : `Réservation remise · ${fcfa(r?.total || 0)} encaissés`);
  };

  return (
    <div className="flex h-full">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-ligne bg-[#fafbfa] p-4 @4xl:flex">
        <div className="flex items-center gap-2.5 px-1">
          <Croix taille={34} />
          <div className="leading-tight">
            <p className="text-[14px] font-bold tracking-[-0.02em]">Pharmacie Horizon</p>
            <p className="text-[11.5px] text-gris">Espace pharmacie</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1 text-[13.5px]" aria-label="Menu (aperçu)">
          {["Tableau de bord", "Réservations", "Stock", "Ventes", "Fournisseurs"].map((l, i) => (
            <span key={l} className={`flex min-h-10 items-center justify-between rounded-xl px-3 ${i === 0 ? "bg-white font-semibold shadow-[0_0_0_1px_rgb(0_0_0/0.06)]" : "text-encre/55"}`}>
              {l}
              {i === 1 && enAttente > 0 && <span className="chiffres rounded-full px-1.5 text-[11px] font-bold text-white" style={{ background: VERT }}>{enAttente}</span>}
            </span>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 rounded-2xl bg-white p-2.5 shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
          <span className="grid size-9 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: VERT_FONCE }}>AK</span>
          <div className="leading-tight">
            <p className="text-[12.5px] font-semibold">Dr Aminata Koné</p>
            <p className="text-[11px] text-gris">Pharmacienne titulaire</p>
          </div>
        </div>
      </aside>

      <div className="demo-defile min-w-0 flex-1 bg-[#f6f7f6] p-4 @3xl:p-8" data-lenis-prevent>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[13px] text-gris">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h2 className="text-[clamp(22px,2.6cqw,30px)] font-bold tracking-[-0.035em]">Bonjour, Dr Koné</h2>
          </div>
        </div>

        {/* Indicateurs */}
        <div className="mt-6 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          {[
            { l: "Ventes du jour", v: fcfa(493000), n: "+6 % sur une semaine", ton: VERT },
            { l: "Réservations à préparer", v: String(enAttente), n: enLigne ? `dont ${enLigne} arrivée à l'instant` : "toutes en ordre", ton: "#0b0b0f" },
            { l: "En rupture", v: "1", n: "Thermomètre digital", ton: "#e5484d" },
            { l: "Périment sous 30 jours", v: "3", n: "lots à écouler en priorité", ton: "#b45309" },
          ].map((k) => (
            <div key={k.l} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05)] @3xl:p-5">
              <p className="text-[12.5px] text-gris">{k.l}</p>
              <p className="chiffres mt-1.5 text-[clamp(20px,2.3cqw,28px)] font-bold tracking-[-0.03em]" style={{ color: k.ton }}>{k.v}</p>
              <p className="mt-1 truncate text-[11.5px] text-gris">{k.n}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 @5xl:grid-cols-[1.35fr_1fr]">
          {/* Ventes de la semaine */}
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <div className="flex items-baseline justify-between">
              <p className="text-[14px] font-semibold">Ventes des 7 derniers jours</p>
              <p className="chiffres text-[13px] text-gris">{fcfa(VENTES.reduce((a, b) => a + b, 0))}</p>
            </div>
            <div className="mt-6 flex h-44 items-end gap-2.5">
              {VENTES.map((v, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(v / max) * 100}%` }} transition={{ ...ressort, delay: i * 0.04 }} className="w-full rounded-t-lg" style={{ background: i === 6 ? VERT : "#d5ece0" }} title={fcfa(v)} />
                  </div>
                  <span className={`text-[11px] ${i === 6 ? "font-semibold text-encre" : "text-gris"}`}>{JOURS[i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Réservations en ligne */}
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <p className="text-[14px] font-semibold">Réservations en ligne</p>
            <ul className="mt-3 divide-y divide-ligne">
              <AnimatePresence initial={false}>
                {reservations.map((r) => (
                  <motion.li layout key={r.code} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2.5">
                        {r.produits.map((p) => <img key={p.nom} src={u(p.photo, 96)} alt="" className="size-10 rounded-xl border-2 border-white object-cover" />)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 text-[13px] font-semibold">
                          <span className="chiffres">{r.code}</span>
                          {r.enDirect && <span className="rounded-full px-1.5 py-px text-[10.5px] font-bold text-white" style={{ background: VERT }}>Nouveau</span>}
                        </p>
                        <p className="truncate text-[12px] text-gris">{r.client} · {r.heure} · {fcfa(r.total)}</p>
                      </div>
                      {r.statut === "Retirée" ? (
                        <span className="text-[12px] font-medium text-gris">Retirée</span>
                      ) : (
                        <button onClick={() => avancer(r.code)} className="min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold" style={r.statut === "Nouvelle" ? { background: VERT, color: "#fff" } : { background: VERT_PALE, color: VERT_FONCE }}>
                          {r.statut === "Nouvelle" ? "Préparer" : "Remettre"}
                        </button>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </div>

        {/* À commander */}
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <p className="text-[14px] font-semibold">À commander</p>
          <ul className="mt-2 divide-y divide-ligne">
            {A_COMMANDER.map((p) => {
              const fait = commandes.includes(p.nom);
              return (
                <li key={p.nom} className="flex items-center gap-4 py-3">
                  <img src={u(p.photo, 120)} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold">{p.nom}</p>
                    <p className="truncate text-[12px] text-gris">{p.forme} · {p.fournisseur}</p>
                  </div>
                  <div className="hidden w-40 @3xl:block">
                    <div className="flex justify-between text-[11.5px]"><span className={p.stock === 0 ? "font-semibold text-alerte" : "text-gris"}>{p.stock === 0 ? "Rupture" : `${p.stock} en stock`}</span><span className="text-gris">seuil {p.seuil}</span></div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-doux"><div className="h-full rounded-full" style={{ width: `${Math.max(4, (p.stock / p.seuil) * 100)}%`, background: p.stock === 0 ? "#e5484d" : "#f59e0b" }} /></div>
                  </div>
                  <button onClick={() => { if (!fait) { setCommandes((c) => [...c, p.nom]); toast(`Bon de commande envoyé à ${p.fournisseur}`); } }} className="min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold" style={fait ? { background: VERT_PALE, color: VERT_FONCE } : { background: "#0b0b0f", color: "#fff" }}>
                    {fait ? "Commandé" : "Commander"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
