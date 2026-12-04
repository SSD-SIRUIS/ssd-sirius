"use client";

// Démonstration « Le Comptoir » (restaurant fictif) : deux écrans seulement.
// Côté client : la page d'accueil où l'on commande. Côté restaurant : son tableau de bord.
// Une commande passée côté client arrive aussitôt en cuisine. Photos : Unsplash.

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowRight, Clock, MapPin, Minus, Plus } from "lucide-react";
import { BadgeDemo, Interrupteur, NombreAnime, ToastZone, fcfa, ressort, useToast } from "../commun";

const BRUN = "#8a4b2a";
const BRUN_FONCE = "#5a2f18";
const CREME = "#f7ede6";
const u = (id: string, w: number, h = w) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;

type Plat = { id: string; nom: string; detail: string; prix: number; photo: string; vendus: number };
const PLATS: Plat[] = [
  { id: "riz", nom: "Riz au gras et poisson", detail: "Riz à la tomate, poisson braisé, légumes", prix: 3500, photo: "1665332195309-9d75071138f0", vendus: 38 },
  { id: "broch", nom: "Brochettes grillées", detail: "Bœuf et poulet marinés, sauce maison", prix: 4000, photo: "1555939594-58d7cb561ad1", vendus: 24 },
  { id: "bissap", nom: "Bissap glacé", detail: "Fleurs d'hibiscus infusées, menthe fraîche", prix: 1000, photo: "1654922704274-cd34f165c5e7", vendus: 61 },
  { id: "cafe", nom: "Café au lait", detail: "Espresso et lait mousseux, servi chaud", prix: 1500, photo: "1512568400610-62da28bc8a13", vendus: 45 },
];
const HEURES = [
  { h: "8 h", v: 18500 }, { h: "9 h", v: 24000 }, { h: "10 h", v: 12500 }, { h: "11 h", v: 21000 },
  { h: "12 h", v: 58500 }, { h: "13 h", v: 71000 }, { h: "14 h", v: 33500 }, { h: "15 h", v: 9500 },
];

type Commande = { numero: string; client: string; heure: string; lignes: { nom: string; photo: string; n: number }[]; total: number; mode: "Livraison" | "Sur place"; etape: 0 | 1 | 2; enDirect?: boolean };
const ETAPES = ["En cuisine", "Prête", "Remise"] as const;
const COMMANDES: Commande[] = [
  { numero: "A-1043", client: "Awa N.", heure: "12:51", lignes: [{ nom: "Brochettes grillées", photo: "1555939594-58d7cb561ad1", n: 2 }, { nom: "Bissap glacé", photo: "1654922704274-cd34f165c5e7", n: 2 }], total: 10000, mode: "Livraison", etape: 0 },
  { numero: "A-1042", client: "Fatoumata C.", heure: "12:44", lignes: [{ nom: "Riz au gras et poisson", photo: "1665332195309-9d75071138f0", n: 1 }], total: 3500, mode: "Sur place", etape: 1 },
  { numero: "A-1041", client: "Ibrahim S.", heure: "12:30", lignes: [{ nom: "Café au lait", photo: "1512568400610-62da28bc8a13", n: 1 }, { nom: "Riz au gras et poisson", photo: "1665332195309-9d75071138f0", n: 1 }], total: 5000, mode: "Livraison", etape: 2 },
];

export default function DemoRestaurant() {
  const [cote, setCote] = useState<"client" | "restaurant">("client");
  const [commandes, setCommandes] = useState<Commande[]>(COMMANDES);
  const [panier, setPanier] = useState<Record<string, number>>({});
  return (
    <ToastZone>
      <div className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre">
        <div className="flex items-center justify-between gap-2 border-b border-ligne bg-white px-3 py-2 @xl:px-4">
          <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
          <Interrupteur
            id="restaurant-cote"
            options={[
              { id: "client", label: "Côté client" },
              { id: "restaurant", label: "Côté restaurant" },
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
                commander={(c) => { setCommandes((l) => [c, ...l]); setPanier({}); }}
                voirRestaurant={() => setCote("restaurant")}
              />
            ) : (
              <Tableau commandes={commandes} setCommandes={setCommandes} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </ToastZone>
  );
}

function Monogramme({ taille = 40 }: { taille?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full text-white" style={{ width: taille, height: taille, background: BRUN }}>
      <span className="font-serif italic leading-none" style={{ fontSize: taille * 0.5 }}>C</span>
    </span>
  );
}

// ============================================================ côté client
function Accueil({
  panier,
  setPanier,
  commander,
  voirRestaurant,
}: {
  panier: Record<string, number>;
  setPanier: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  commander: (c: Commande) => void;
  voirRestaurant: () => void;
}) {
  const toast = useToast();
  const [envoyee, setEnvoyee] = useState<string | null>(null);
  const lignes = PLATS.filter((p) => panier[p.id]);
  const nb = lignes.reduce((s, p) => s + panier[p.id], 0);
  const total = lignes.reduce((s, p) => s + panier[p.id] * p.prix, 0);
  const changer = (p: Plat, d: number) => {
    setPanier((x) => {
      const n = Math.max(0, (x[p.id] || 0) + d);
      const suite = { ...x, [p.id]: n };
      if (!n) delete suite[p.id];
      return suite;
    });
    if (d > 0 && !panier[p.id]) toast(`${p.nom} ajouté à votre commande`);
  };
  const valider = () => {
    const h = new Date();
    const numero = `A-${1044 + Math.floor(Math.random() * 40)}`;
    commander({
      numero,
      client: "Vous (démonstration)",
      heure: `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`,
      lignes: lignes.map((p) => ({ nom: p.nom, photo: p.photo, n: panier[p.id] })),
      total,
      mode: "Livraison",
      etape: 0,
      enDirect: true,
    });
    setEnvoyee(numero);
  };

  return (
    <div className="demo-defile h-full" data-lenis-prevent>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-black/5 bg-white/90 px-4 py-3 backdrop-blur-xl @3xl:px-10">
        <div className="flex items-center gap-2.5">
          <Monogramme taille={36} />
          <p className="font-serif text-[22px] leading-none" style={{ color: BRUN_FONCE }}>Le Comptoir</p>
        </div>
        <nav className="hidden items-center gap-7 text-[13.5px] text-encre/70 @4xl:flex">
          <span className="font-semibold text-encre">La carte</span>
          <span>Le lieu</span>
          <span>Réserver une table</span>
        </nav>
        <span className="inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold text-white" style={{ background: BRUN }}>
          Ma commande
          {nb > 0 && <span className="chiffres grid size-5 place-items-center rounded-full bg-white text-[11px]" style={{ color: BRUN }}>{nb}</span>}
        </span>
      </header>

      {/* Accueil : la photo du lieu, plein cadre */}
      <section className="px-4 pt-4 @3xl:px-10 @3xl:pt-6">
        <div className="relative overflow-hidden rounded-[28px]">
          <img src={u("1567880905822-56f8e06fe630", 1600, 820)} alt="La salle du restaurant, lumineuse, tables en bois" className="aspect-[4/5] w-full object-cover @xl:aspect-[16/9] @4xl:aspect-[21/9]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 text-white @3xl:inset-x-10 @3xl:bottom-10">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-medium backdrop-blur">
              <span className="size-1.5 rounded-full bg-[#4ade80]" /> Ouvert · cuisine jusqu&apos;à 23 h
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-[clamp(32px,5cqw,62px)] leading-[1] tracking-[-0.02em]">Cuisine du jour, jus pressés, café torréfié.</h2>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-white/85">
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />Livré en 25 à 35 min</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />Retrait sur place possible</span>
            </div>
          </div>
        </div>
      </section>

      {/* Les incontournables */}
      <section className="px-4 pt-12 @3xl:px-10">
        <div className="flex items-end justify-between">
          <h3 className="font-serif text-[28px] leading-none" style={{ color: BRUN_FONCE }}>Les plus commandés</h3>
          <span className="hidden items-center gap-1 text-[13px] font-semibold @xl:inline-flex" style={{ color: BRUN }}>Toute la carte <ArrowRight className="size-4" /></span>
        </div>
        <ul className="mt-6 grid gap-5 @2xl:grid-cols-2 @5xl:grid-cols-4">
          {PLATS.map((p) => {
            const n = panier[p.id] || 0;
            return (
              <li key={p.id} className="group">
                <div className="relative overflow-hidden rounded-[22px] bg-doux">
                  <img src={u(p.photo, 700, 560)} alt={p.nom} className="aspect-[5/4] w-full object-cover transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.04]" />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-semibold tracking-[-0.01em]">{p.nom}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-gris">{p.detail}</p>
                  </div>
                  <span className="chiffres shrink-0 text-[15px] font-bold">{fcfa(p.prix)}</span>
                </div>
                <div className="mt-3">
                  {n === 0 ? (
                    <motion.button whileTap={{ scale: 0.96 }} onClick={() => changer(p, 1)} className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full text-[13.5px] font-semibold" style={{ background: CREME, color: BRUN_FONCE }}>
                      <Plus className="size-4" strokeWidth={2.5} /> Ajouter
                    </motion.button>
                  ) : (
                    <div className="flex min-h-11 items-center justify-between rounded-full px-1.5 text-white" style={{ background: BRUN }}>
                      <button onClick={() => changer(p, -1)} aria-label={`Retirer un ${p.nom}`} className="grid size-9 place-items-center rounded-full hover:bg-white/15"><Minus className="size-4" /></button>
                      <span className="chiffres text-[14px] font-semibold">{n} dans la commande</span>
                      <button onClick={() => changer(p, 1)} aria-label={`Ajouter un ${p.nom}`} className="grid size-9 place-items-center rounded-full hover:bg-white/15"><Plus className="size-4" /></button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Le lieu */}
      <section className="px-4 py-14 @3xl:px-10">
        <div className="grid overflow-hidden rounded-[28px] @3xl:grid-cols-2" style={{ background: CREME }}>
          <div className="flex flex-col justify-center p-7 @3xl:p-12">
            <p className="text-[12.5px] font-semibold" style={{ color: BRUN }}>Sur place</p>
            <p className="mt-2 font-serif text-[clamp(26px,3cqw,36px)] leading-[1.05]" style={{ color: BRUN_FONCE }}>Une table vous attend, de 7 h à 23 h.</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-encre/70">Petit-déjeuner, déjeuner du jour et jus pressés à la commande. Wifi et terrasse ombragée.</p>
            <span className="mt-6 inline-flex min-h-12 w-fit items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-white" style={{ background: BRUN }}>Réserver une table <ArrowRight className="size-4" /></span>
          </div>
          <img src={u("1511081692775-05d0f180a065", 900, 640)} alt="Le comptoir du café" className="aspect-[4/3] h-full w-full object-cover @3xl:aspect-auto" />
        </div>
      </section>

      <footer className="border-t border-ligne px-4 py-6 text-[12.5px] text-gris @3xl:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2"><Monogramme taille={22} /> Le Comptoir · Rue des Jardins</span>
          <span>Paiement Mobile Money ou à la livraison</span>
        </div>
      </footer>

      <AnimatePresence>
        {(nb > 0 || envoyee) && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={ressort} className="sticky bottom-4 z-30 mx-4 mb-4 @3xl:ml-auto @3xl:mr-6 @3xl:w-[400px]">
            {envoyee && nb === 0 ? (
              <div className="rounded-3xl p-5 text-white shadow-2xl" style={{ background: BRUN_FONCE }}>
                <p className="text-[12.5px] text-white/60">Commande envoyée en cuisine</p>
                <p className="chiffres mt-1 text-[30px] font-bold tracking-[0.04em]">{envoyee}</p>
                <p className="mt-1 text-[13px] text-white/75">Livrée dans 25 à 35 minutes. Vous êtes prévenu à chaque étape.</p>
                <button onClick={voirRestaurant} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[13.5px] font-semibold" style={{ color: BRUN_FONCE }}>
                  Voir ce que reçoit le restaurant <ArrowRight className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-3xl bg-white p-3 pl-4 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.4)] ring-1 ring-black/5">
                <div className="flex -space-x-3">
                  {lignes.map((p) => <img key={p.id} src={u(p.photo, 96)} alt="" className="size-10 rounded-full border-2 border-white object-cover" />)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{nb} article{nb > 1 ? "s" : ""}</p>
                  <p className="text-[12.5px] text-gris"><NombreAnime valeur={total} format={fcfa} depuisZero={false} /> · Mobile Money</p>
                </div>
                <button onClick={valider} className="min-h-11 rounded-full px-4 text-[13px] font-semibold text-white" style={{ background: BRUN }}>Commander</button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================ côté restaurant
function Tableau({ commandes, setCommandes }: { commandes: Commande[]; setCommandes: React.Dispatch<React.SetStateAction<Commande[]>> }) {
  const toast = useToast();
  const enCours = commandes.filter((c) => c.etape < 2).length;
  // Les commandes passées pendant la démonstration s'ajoutent aux chiffres du jour.
  const ajoutees = commandes.filter((c) => !COMMANDES.some((o) => o.numero === c.numero));
  const extra = ajoutees.reduce((s, c) => s + c.total, 0);
  const max = Math.max(...HEURES.map((x) => x.v));
  const avancer = (c: Commande) => {
    setCommandes((l) => l.map((x) => (x.numero === c.numero ? { ...x, etape: Math.min(2, x.etape + 1) as Commande["etape"], enDirect: false } : x)));
    toast(c.etape === 0 ? `Commande ${c.numero} prête : le client est prévenu` : `Commande ${c.numero} remise · ${fcfa(c.total)} encaissés`);
  };

  return (
    <div className="flex h-full">
      <aside className="hidden w-60 shrink-0 flex-col p-4 text-white @4xl:flex" style={{ background: BRUN_FONCE }}>
        <div className="flex items-center gap-2.5 px-1">
          <Monogramme taille={34} />
          <div className="leading-tight">
            <p className="font-serif text-[18px] leading-none">Le Comptoir</p>
            <p className="mt-1 text-[11.5px] text-white/55">Espace restaurant</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1 text-[13.5px]" aria-label="Menu (aperçu)">
          {["Service du jour", "Commandes", "La carte", "Ventes", "Livreurs"].map((l, i) => (
            <span key={l} className={`flex min-h-10 items-center justify-between rounded-xl px-3 ${i === 0 ? "bg-white/12 font-semibold" : "text-white/55"}`}>
              {l}
              {i === 1 && enCours > 0 && <span className="chiffres rounded-full bg-white px-1.5 text-[11px] font-bold" style={{ color: BRUN_FONCE }}>{enCours}</span>}
            </span>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-white/8 p-3">
          <p className="text-[12px] text-white/60">Commandes en ligne</p>
          <p className="mt-0.5 flex items-center gap-2 text-[13.5px] font-semibold"><span className="size-2 rounded-full bg-[#4ade80]" />Ouvertes</p>
        </div>
      </aside>

      <div className="demo-defile min-w-0 flex-1 bg-[#f8f5f2] p-4 @3xl:p-8" data-lenis-prevent>
        <div>
          <p className="text-[13px] text-gris">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h2 className="text-[clamp(22px,2.6cqw,30px)] font-bold tracking-[-0.035em]">Service du midi</h2>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          {[
            { l: "Chiffre du jour", v: 248500 + extra, f: fcfa, n: "+12 % sur la semaine dernière" },
            { l: "Commandes", v: 64 + ajoutees.length, f: (x: number) => String(Math.round(x)), n: "dont 41 livrées" },
            { l: "Panier moyen", v: 3880, f: fcfa, n: "par commande" },
            { l: "Temps de préparation", v: 14, f: (x: number) => `${Math.round(x)} min`, n: "en moyenne aujourd'hui" },
          ].map((k) => (
            <div key={k.l} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05)] @3xl:p-5">
              <p className="text-[12.5px] text-gris">{k.l}</p>
              <p className="mt-1.5 text-[clamp(20px,2.3cqw,28px)] font-bold tracking-[-0.03em]" style={{ color: BRUN_FONCE }}><NombreAnime valeur={k.v} format={k.f} depuisZero={false} /></p>
              <p className="mt-1 truncate text-[11.5px] text-gris">{k.n}</p>
            </div>
          ))}
        </div>

        {/* Commandes en cours */}
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <p className="text-[14px] font-semibold">Commandes en cours</p>
          <ul className="mt-2 divide-y divide-ligne">
            <AnimatePresence initial={false}>
              {commandes.map((c) => (
                <motion.li layout key={c.numero} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 py-3">
                  <div className="flex shrink-0 -space-x-3">
                    {c.lignes.map((l) => <img key={l.nom} src={u(l.photo, 120)} alt="" className="size-12 rounded-2xl border-2 border-white object-cover" />)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13.5px] font-semibold">
                      <span className="chiffres">{c.numero}</span>
                      {c.enDirect && <span className="rounded-full px-1.5 py-px text-[10.5px] font-bold text-white" style={{ background: BRUN }}>Nouveau</span>}
                      <span className="hidden rounded-full bg-doux px-2 py-px text-[11px] font-medium text-encre/70 @xl:inline">{c.mode}</span>
                    </p>
                    <p className="truncate text-[12px] text-gris">{c.lignes.map((l) => `${l.n} × ${l.nom}`).join(", ")}</p>
                    <p className="text-[12px] text-gris">{c.client} · {c.heure} · <span className="chiffres font-semibold text-encre">{fcfa(c.total)}</span> payés</p>
                  </div>
                  {/* Les trois étapes, visibles d'un coup d'œil */}
                  <div className="hidden items-center gap-1.5 @3xl:flex">
                    {ETAPES.map((e, i) => (
                      <span key={e} className={`rounded-full px-2.5 py-1 text-[11.5px] font-medium ${i === c.etape ? "text-white" : i < c.etape ? "text-encre/45" : "bg-doux text-encre/45"}`} style={i === c.etape ? { background: i === 2 ? "#0a8f5a" : BRUN } : undefined}>
                        {e}
                      </span>
                    ))}
                  </div>
                  {c.etape < 2 ? (
                    <button onClick={() => avancer(c)} className="min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-semibold text-white" style={{ background: "#0b0b0f" }}>
                      {c.etape === 0 ? "Marquer prête" : "Remettre"}
                    </button>
                  ) : (
                    <span className="w-[92px] shrink-0 text-right text-[12px] font-medium text-[#0a8f5a] @3xl:hidden">Remise</span>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <div className="mt-4 grid gap-4 @5xl:grid-cols-[1fr_1.2fr]">
          {/* Les plus vendus */}
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <p className="text-[14px] font-semibold">Les plus vendus aujourd&apos;hui</p>
            <ul className="mt-3 space-y-3">
              {[...PLATS].sort((a, b) => b.vendus - a.vendus).map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="chiffres w-4 text-[12px] font-semibold text-gris">{i + 1}</span>
                  <img src={u(p.photo, 100)} alt="" className="size-10 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{p.nom}</span>
                  <span className="chiffres text-[13px] text-gris">{p.vendus}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* Ventes par heure */}
          <div className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
            <div className="flex items-baseline justify-between">
              <p className="text-[14px] font-semibold">Ventes par heure</p>
              <p className="text-[12px] text-gris">pic à 13 h</p>
            </div>
            <div className="mt-5 flex h-40 items-end gap-2">
              {HEURES.map((x, i) => (
                <div key={x.h} className="flex h-full flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(x.v / max) * 100}%` }} transition={{ ...ressort, delay: i * 0.04 }} className="w-full rounded-t-lg" style={{ background: x.v === max ? BRUN : "#ead8cb" }} title={fcfa(x.v)} />
                  </div>
                  <span className="text-[11px] text-gris">{x.h}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
