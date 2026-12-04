"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState, type ComponentType } from "react";
import {
  AlertTriangle,
  Banknote,
  ClipboardCheck,
  CalendarClock,
  Check,
  GraduationCap,
  LayoutGrid,
  Package,
  Pill,
  Receipt,
  Search,
  ShoppingCart,
  Users,
} from "lucide-react";
import {
  BadgeDemo,
  Courbe,
  Indicateur,
  Interrupteur,
  NombreAnime,
  OPERATEURS,
  Panneau,
  Pastille,
  ToastZone,
  fcfa,
  ressort,
  useToast,
} from "../commun";
import {
  CLASSES,
  EFFECTIF_PAR_CLASSE,
  ELEVES,
  FRAIS,
  MEDICAMENTS,
  TAUX_INITIAL_PAR_CLASSE,
  VENTES_DU_JOUR_INITIALES,
  VENTES_SEMAINE,
  type Eleve,
  type Medicament,
} from "./donnees";
import VitrinePharmacie, { LogoHorizon, type Reservation } from "./VitrinePharmacie";

type Variante = "pharmacie" | "ecole";

export default function DemoGestion({ varianteInitiale = "pharmacie" }: { varianteInitiale?: Variante }) {
  const [variante, setVariante] = useState<Variante>(varianteInitiale);
  // Côté client (vitrine de la pharmacie) ou côté gestion ; l'école n'a qu'un côté gestion.
  const [cote, setCote] = useState<"client" | "gestion">("client");
  const [stock, setStock] = useState<Medicament[]>(MEDICAMENTS);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [vuePharma, setVuePharma] = useState("tableau");
  const reserver = (r: Reservation) => {
    setReservations((l) => [r, ...l]);
    setStock((st) => st.map((m) => {
      const l = r.lignes.find((x) => x.id === m.id);
      return l ? { ...m, stock: m.stock - l.quantite } : m;
    }));
  };
  const voirPharmacie = () => { setCote("gestion"); setVuePharma("reservations"); };
  const bascule = (
    <Interrupteur
      id="gestion-variante"
      options={[
        { id: "pharmacie", label: "Pharmacie" },
        { id: "ecole", label: "École" },
      ]}
      valeur={variante}
      changer={setVariante}
    />
  );
  return (
    <ToastZone>
      <div className="@container relative flex h-full flex-col overflow-hidden bg-[#fbfbfd] text-encre">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ligne bg-white px-4 py-2.5">
          {bascule}
          <div className="flex items-center gap-2">
            <span className="hidden @xl:inline-flex"><BadgeDemo /></span>
            {variante === "pharmacie" && (
              <Interrupteur
                id="gestion-cote"
                options={[
                  { id: "client", label: "Côté client" },
                  { id: "gestion", label: "Côté pharmacie" },
                ]}
                valeur={cote}
                changer={setCote}
              />
            )}
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={variante === "pharmacie" ? `pharmacie-${cote}` : variante}
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.3 }}
          >
            {variante === "ecole" ? (
              <Ecole bascule={null} />
            ) : cote === "client" ? (
              <VitrinePharmacie stock={stock} reserver={reserver} voirPharmacie={voirPharmacie} />
            ) : (
              <Pharmacie stock={stock} setStock={setStock} reservations={reservations} setReservations={setReservations} vue={vuePharma} setVue={setVuePharma} voirClient={() => setCote("client")} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </ToastZone>
  );
}

// ------------------------------------------------------------------ squelette commun
type Vue = { id: string; label: string; icone: ComponentType<{ className?: string }>; pastille?: number };

function Squelette({
  nom,
  sousTitre,
  icone: Icone,
  vues,
  vue,
  setVue,
  bascule,
  children,
  calques,
  logo,
}: {
  nom: string;
  sousTitre: string;
  icone: ComponentType<{ className?: string }>;
  vues: Vue[];
  vue: string;
  setVue: (v: string) => void;
  bascule: React.ReactNode;
  children: React.ReactNode;
  calques?: React.ReactNode;
  logo?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-ligne bg-white p-3 @3xl:flex">
        <div className="flex items-center gap-2.5 px-2 py-2">
          {logo ?? (
            <span className="grid size-9 place-items-center rounded-xl bg-bleu text-white">
              <Icone className="size-[18px]" />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold tracking-[-0.02em]">{nom}</p>
            <p className="truncate text-[11.5px] text-gris">{sousTitre}</p>
          </div>
        </div>
        <nav className="mt-4 space-y-0.5">
          {vues.map((v) => (
            <button
              key={v.id}
              onClick={() => setVue(v.id)}
              className={`relative flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[13.5px] transition-colors ${
                vue === v.id ? "font-medium text-bleu" : "text-encre/75 hover:bg-doux"
              }`}
            >
              {vue === v.id && <motion.span layoutId="gestion-nav" className="absolute inset-0 rounded-xl bg-bleu-pale" transition={ressort} />}
              <v.icone className="relative size-4" />
              <span className="relative flex-1 text-left">{v.label}</span>
              {!!v.pastille && <span className="chiffres relative rounded-full bg-alerte px-1.5 text-[11px] font-semibold text-white">{v.pastille}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto px-1">
          <BadgeDemo />
        </div>
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ligne bg-white/80 px-4 py-2.5 backdrop-blur @3xl:px-6">
          <div className="flex min-w-0 items-center gap-2 @3xl:hidden">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-bleu text-white">
              <Icone className="size-4" />
            </span>
            <p className="truncate text-[14px] font-semibold">{nom}</p>
          </div>
          <p className="hidden text-[15px] font-semibold tracking-[-0.02em] @3xl:block">{vues.find((v) => v.id === vue)?.label}</p>
          {bascule}
        </header>
        <div className="demo-defile min-h-0 flex-1 p-4 pb-20 @3xl:p-6" data-lenis-prevent>
          <AnimatePresence mode="wait">
            <motion.div key={vue} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28 }}>
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
        <nav className="absolute inset-x-0 bottom-0 z-20 flex border-t border-ligne bg-white/90 backdrop-blur-xl @3xl:hidden">
          {vues.map((v) => (
            <button
              key={v.id}
              onClick={() => setVue(v.id)}
              className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${vue === v.id ? "font-medium text-bleu" : "text-gris"}`}
            >
              <v.icone className="size-5" />
              {v.label}
              {!!v.pastille && <span className="absolute right-[calc(50%-18px)] top-1.5 size-2 rounded-full bg-alerte" />}
            </button>
          ))}
        </nav>
        {calques}
      </div>
    </div>
  );
}

const Carte = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.05)] ${className}`}>{children}</div>
);

function Recherche({ valeur, changer, placeholder }: { valeur: string; changer: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex min-h-11 flex-1 items-center gap-2 rounded-xl bg-white px-3 shadow-[0_0_0_1px_rgb(0_0_0/0.07)] focus-within:shadow-[0_0_0_2px_var(--color-bleu)]">
      <Search className="size-4 text-gris" />
      <input value={valeur} onChange={(e) => changer(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" />
    </label>
  );
}

function Filtres<T extends string>({ options, valeur, changer }: { options: readonly (readonly [NoInfer<T>, string])[]; valeur: T; changer: (v: NoInfer<T>) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]" data-lenis-prevent>
      {options.map(([id, label]) => (
        <button
          key={id}
          onClick={() => changer(id)}
          className={`min-h-9 shrink-0 rounded-full px-3.5 text-[12.5px] font-medium transition-colors ${
            valeur === id ? "bg-encre text-white" : "bg-white text-encre shadow-[0_0_0_1px_rgb(0_0_0/0.07)] hover:bg-doux"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const heureMaintenant = () => {
  const h = new Date();
  return `${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`;
};

// ------------------------------------------------------------------ pharmacie
const joursAvant = (date: string) => Math.round((new Date(date).getTime() - Date.now()) / 86400000);
const etatMedicament = (m: Medicament) =>
  m.stock === 0 ? "rupture" : m.stock <= m.seuil ? "faible" : joursAvant(m.peremption) <= 30 ? "peremption" : "ok";

function Pharmacie({
  stock,
  setStock,
  reservations,
  setReservations,
  vue,
  setVue,
  voirClient,
}: {
  stock: Medicament[];
  setStock: React.Dispatch<React.SetStateAction<Medicament[]>>;
  reservations: Reservation[];
  setReservations: React.Dispatch<React.SetStateAction<Reservation[]>>;
  vue: string;
  setVue: (v: string) => void;
  voirClient: () => void;
}) {
  const [ventes, setVentes] = useState(VENTES_DU_JOUR_INITIALES);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"tous" | "rupture" | "faible" | "peremption">("tous");
  const [commandes, setCommandes] = useState<string[]>([]);
  const toast = useToast();

  const totalJour = ventes.reduce((s, v) => s + v.montant, 0);
  const ruptures = stock.filter((m) => m.stock === 0).length;
  const faibles = stock.filter((m) => m.stock > 0 && m.stock <= m.seuil).length;
  const peremptions = stock.filter((m) => joursAvant(m.peremption) <= 30).length;
  const valeur = stock.reduce((s, m) => s + m.stock * m.prix, 0);
  const aSurveiller = stock.filter((m) => etatMedicament(m) !== "ok").sort((a, b) => a.stock - b.stock);

  const vendre = (m: Medicament) => {
    if (m.stock === 0) return toast(`${m.nom} : rupture de stock`, "alerte");
    const restant = m.stock - 1;
    setStock((s) => s.map((x) => (x.id === m.id ? { ...x, stock: restant } : x)));
    setVentes((v) => [{ id: `v${Date.now()}`, heure: heureMaintenant(), produit: m.nom, quantite: 1, montant: m.prix, paiement: "Espèces" }, ...v]);
    if (restant === 0) toast(`${m.nom} : dernier article vendu, rupture`, "alerte");
    else if (restant <= m.seuil && m.stock > m.seuil) toast(`${m.nom} passe sous le seuil d'alerte`, "alerte");
    else toast(`Vente enregistrée · ${fcfa(m.prix)}`);
  };

  const commander = (m: Medicament) => {
    setCommandes((c) => [...c, m.id]);
    toast(`Bon de commande préparé : ${m.nom}`, "info");
  };

  const liste = useMemo(
    () =>
      stock.filter((m) => {
        const q = recherche.toLowerCase();
        const okRecherche = m.nom.toLowerCase().includes(q) || m.lot.toLowerCase().includes(q);
        const e = etatMedicament(m);
        const okFiltre =
          filtre === "tous" ||
          (filtre === "rupture" && e === "rupture") ||
          (filtre === "faible" && (e === "faible" || e === "rupture")) ||
          (filtre === "peremption" && joursAvant(m.peremption) <= 30);
        return okRecherche && okFiltre;
      }),
    [stock, recherche, filtre],
  );

  const semaine = VENTES_SEMAINE;
  const jours = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 7 + i);
    return d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
  });

  return (
    <Squelette
      nom="Pharmacie Horizon"
      logo={<LogoHorizon taille={36} />}
      sousTitre="Gestion et réservations"
      icone={Pill}
      vue={vue}
      setVue={setVue}
      bascule={null}
      vues={[
        { id: "tableau", label: "Tableau de bord", icone: LayoutGrid },
        { id: "reservations", label: "Réservations", icone: ClipboardCheck, pastille: reservations.filter((r) => r.statut !== "Retirée").length },
        { id: "stock", label: "Stock", icone: Package, pastille: ruptures + faibles },
        { id: "ventes", label: "Ventes", icone: ShoppingCart },
      ]}
    >
      {vue === "reservations" && (
        <Reservations
          reservations={reservations}
          avancer={(code) => {
            setReservations((l) => l.map((r) => (r.code === code ? { ...r, statut: r.statut === "Nouvelle" ? "Prête" : "Retirée" } : r)));
            const r = reservations.find((x) => x.code === code);
            if (r?.statut === "Prête") {
              const montant = r.lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
              setVentes((v) => [{ id: `v${Date.now()}`, heure: heureMaintenant(), produit: `Réservation ${r.code}`, quantite: r.lignes.reduce((s, l) => s + l.quantite, 0), montant, paiement: "Orange Money" }, ...v]);
              toast(`Réservation ${r.code} remise · ${fcfa(montant)}`);
            } else toast("Client prévenu : sa commande est prête", "info");
          }}
          voirClient={voirClient}
        />
      )}
      {vue === "tableau" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
            <Indicateur libelle="Ventes du jour" valeur={totalJour} format={fcfa} note={`${ventes.length} ventes`} />
            <Indicateur libelle="En rupture" valeur={ruptures} ton={ruptures ? "alerte" : "neutre"} note={`${faibles} sous le seuil`} />
            <Indicateur libelle="Périment sous 30 jours" valeur={peremptions} ton={peremptions ? "attention" : "neutre"} note="lots à écouler" />
            <Indicateur libelle="Valeur du stock" valeur={valeur} format={fcfa} note="au prix de vente" />
          </div>
          <div className="grid gap-3 @4xl:grid-cols-[1.5fr_1fr]">
            <Carte className="p-5">
              <div className="flex items-baseline justify-between">
                <p className="text-[14px] font-semibold">Ventes des 7 derniers jours</p>
                <p className="chiffres text-[12px] text-gris">{fcfa(semaine.reduce((a, b) => a + b, 0))}</p>
              </div>
              <div className="mt-4 h-36">
                <Courbe valeurs={semaine} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-gris">
                {jours.map((j) => (
                  <span key={j}>{j}</span>
                ))}
              </div>
            </Carte>
            <Carte className="p-5">
              <p className="flex items-center gap-2 text-[14px] font-semibold">
                <AlertTriangle className="size-4 text-attention" /> À surveiller
              </p>
              <ul className="mt-3 space-y-1">
                {aSurveiller.slice(0, 5).map((m) => {
                  const e = etatMedicament(m);
                  const deja = commandes.includes(m.id);
                  return (
                    <motion.li layout key={m.id} className="flex items-center gap-2 py-1.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">{m.nom}</p>
                        <p className="text-[11.5px] text-gris">
                          {e === "peremption" ? `Périme dans ${joursAvant(m.peremption)} jours` : `${m.stock} en stock · seuil ${m.seuil}`}
                        </p>
                      </div>
                      {e === "peremption" ? (
                        <Pastille ton="attention">Péremption</Pastille>
                      ) : (
                        <button
                          onClick={() => !deja && commander(m)}
                          className={`min-h-8 shrink-0 rounded-full px-3 text-[12px] font-medium transition-colors ${
                            deja ? "bg-succes/10 text-succes" : "bg-bleu-pale text-bleu hover:bg-bleu hover:text-white"
                          }`}
                        >
                          {deja ? "Commandé" : "Commander"}
                        </button>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </Carte>
          </div>
          <button onClick={() => setVue("stock")} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-encre text-[14px] font-medium text-white hover:bg-[#2a2a30]">
            <Package className="size-4" /> Ouvrir le stock et vendre
          </button>
        </div>
      )}

      {vue === "stock" && (
        <div>
          <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
            <Recherche valeur={recherche} changer={setRecherche} placeholder="Rechercher un médicament ou un lot" />
            <Filtres
              options={[
                ["tous", "Tous"],
                ["rupture", "En rupture"],
                ["faible", "Stock faible"],
                ["peremption", "Bientôt périmés"],
              ] as const}
              valeur={filtre}
              changer={setFiltre}
            />
          </div>
          <Carte className="mt-4 overflow-hidden">
            <div className="hidden grid-cols-[2.2fr_0.8fr_1fr_1.3fr_0.8fr_auto] gap-3 border-b border-ligne px-4 py-2.5 text-[11.5px] font-medium text-gris @3xl:grid">
              <span>Produit</span>
              <span>Lot</span>
              <span>Péremption</span>
              <span>Stock</span>
              <span className="text-right">Prix</span>
              <span className="w-16" />
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {liste.map((m) => {
                  const e = etatMedicament(m);
                  const j = joursAvant(m.peremption);
                  const pct = Math.min(1, m.stock / (m.seuil * 3));
                  return (
                    <motion.li
                      key={m.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 border-b border-ligne px-4 py-3 last:border-0 @3xl:grid-cols-[2.2fr_0.8fr_1fr_1.3fr_0.8fr_auto]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium">{m.nom}</p>
                        <p className="truncate text-[11.5px] text-gris">{m.forme}</p>
                      </div>
                      <span className="chiffres hidden text-[12.5px] text-gris @3xl:block">{m.lot}</span>
                      <span className="hidden @3xl:block">
                        {j <= 30 ? (
                          <Pastille ton="attention">{j} jours</Pastille>
                        ) : (
                          <span className="chiffres text-[12.5px] text-gris">{new Date(m.peremption).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })}</span>
                        )}
                      </span>
                      <div className="col-span-2 row-start-2 flex items-center gap-2 @3xl:col-span-1 @3xl:row-start-auto">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-doux">
                          <motion.div
                            className={`h-full rounded-full ${e === "rupture" ? "bg-alerte" : e === "faible" ? "bg-attention" : "bg-succes"}`}
                            initial={false}
                            animate={{ width: `${Math.max(pct * 100, m.stock ? 4 : 0)}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                        <span className={`chiffres w-8 text-right text-[12.5px] font-medium ${e === "rupture" ? "text-alerte" : ""}`}>{m.stock}</span>
                      </div>
                      <span className="chiffres hidden text-right text-[12.5px] @3xl:block">{fcfa(m.prix)}</span>
                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        onClick={() => vendre(m)}
                        disabled={m.stock === 0}
                        className="min-h-9 w-16 rounded-full bg-bleu text-[12.5px] font-medium text-white hover:bg-bleu-fonce disabled:bg-doux disabled:text-gris"
                      >
                        {m.stock === 0 ? "Épuisé" : "Vendre"}
                      </motion.button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
            {liste.length === 0 && <p className="p-8 text-center text-[13px] text-gris">Aucun produit ne correspond.</p>}
          </Carte>
        </div>
      )}

      {vue === "ventes" && (
        <div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[12px] text-gris">Total encaissé aujourd&apos;hui</p>
              <p className="text-[32px] font-semibold tracking-[-0.04em]">
                <NombreAnime valeur={totalJour} format={fcfa} />
              </p>
            </div>
            <Pastille ton="info">{ventes.length} ventes</Pastille>
          </div>
          <Carte className="mt-4 overflow-hidden">
            <ul>
              <AnimatePresence initial={false}>
                {ventes.map((v) => (
                  <motion.li
                    key={v.id}
                    layout
                    initial={{ opacity: 0, backgroundColor: "rgb(234 241 255)" }}
                    animate={{ opacity: 1, backgroundColor: "rgb(255 255 255)" }}
                    transition={{ duration: 0.9 }}
                    className="flex items-center gap-3 border-b border-ligne px-4 py-3 text-[13px] last:border-0"
                  >
                    <span className="chiffres w-11 text-gris">{v.heure}</span>
                    <span className="min-w-0 flex-1 truncate">
                      <span className="chiffres font-medium">{v.quantite}×</span> {v.produit}
                    </span>
                    <span className="hidden text-gris @xl:inline">{v.paiement}</span>
                    <span className="chiffres w-20 text-right font-medium">{fcfa(v.montant)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </Carte>
        </div>
      )}
    </Squelette>
  );
}

// ------------------------------------------------------------------ école
type Paiement = { id: string; eleve: string; classe: string; montant: number; moyen: string; recu: string; heure: string };

function Reservations({ reservations, avancer, voirClient }: { reservations: Reservation[]; avancer: (code: string) => void; voirClient: () => void }) {
  if (reservations.length === 0)
    return (
      <Carte className="flex flex-col items-center px-6 py-14 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-bleu-pale text-bleu"><ClipboardCheck className="size-6" /></span>
        <p className="mt-4 text-[16px] font-semibold">Aucune réservation pour l&apos;instant</p>
        <p className="mt-1 max-w-sm text-[13.5px] text-gris">Passez côté client, réservez un médicament : la commande apparaît ici, prête à être préparée.</p>
        <button onClick={voirClient} className="mt-5 min-h-11 rounded-full bg-encre px-5 text-[13.5px] font-semibold text-white">Réserver côté client</button>
      </Carte>
    );
  return (
    <ul className="space-y-3">
      <AnimatePresence initial={false}>
        {reservations.map((r) => {
          const total = r.lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
          return (
            <motion.li layout key={r.code} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.05)] @3xl:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <p className="chiffres text-[18px] font-bold tracking-[0.04em]">{r.code}</p>
                  <Pastille ton={r.statut === "Nouvelle" ? "info" : r.statut === "Prête" ? "attention" : "succes"}>{r.statut}</Pastille>
                  {r.ordonnance && <Pastille ton="neutre">Ordonnance à vérifier</Pastille>}
                </div>
                <p className="text-[12.5px] text-gris">Reçue à {r.heure} · réservation en ligne</p>
              </div>
              <ul className="mt-3 space-y-1 text-[13.5px]">
                {r.lignes.map((l) => (
                  <li key={l.id} className="flex justify-between gap-3"><span>{l.quantite} × {l.nom}</span><span className="chiffres text-gris">{fcfa(l.prix * l.quantite)}</span></li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-ligne pt-3">
                <p className="chiffres text-[15px] font-semibold">{fcfa(total)}</p>
                {r.statut !== "Retirée" ? (
                  <button onClick={() => avancer(r.code)} className="min-h-10 rounded-full bg-bleu px-4 text-[13px] font-semibold text-white hover:bg-bleu-fonce">
                    {r.statut === "Nouvelle" ? "Marquer prête" : "Remise au client"}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-succes"><Check className="size-4" />Remise et encaissée</span>
                )}
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

function Ecole({ bascule }: { bascule: React.ReactNode }) {
  const [vue, setVue] = useState("tableau");
  const [eleves, setEleves] = useState<Eleve[]>(ELEVES);
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [bonus, setBonus] = useState<Record<string, number>>({});
  const [recherche, setRecherche] = useState("");
  const [classe, setClasse] = useState("Toutes");
  const [encaisser, setEncaisser] = useState<Eleve | null>(null);
  const [recu, setRecu] = useState<Paiement | null>(null);
  const toast = useToast();

  const effectif = CLASSES.reduce((s, c) => s + EFFECTIF_PAR_CLASSE[c], 0);
  const attenduParClasse = (c: string) => EFFECTIF_PAR_CLASSE[c] * FRAIS[c];
  const encaisseParClasse = (c: string) => attenduParClasse(c) * TAUX_INITIAL_PAR_CLASSE[c] + (bonus[c] || 0);
  const attendu = CLASSES.reduce((s, c) => s + attenduParClasse(c), 0);
  const encaisse = CLASSES.reduce((s, c) => s + encaisseParClasse(c), 0);
  const familles = 41 - paiements.length;

  const liste = eleves.filter((e) => (classe === "Toutes" || e.classe === classe) && e.nom.toLowerCase().includes(recherche.toLowerCase()));

  const enregistrer = (e: Eleve, montant: number, moyen: string) => {
    const p: Paiement = { id: `p${Date.now()}`, eleve: e.nom, classe: e.classe, montant, moyen, recu: `REC-${2417 + paiements.length}`, heure: heureMaintenant() };
    setEleves((l) => l.map((x) => (x.id === e.id ? { ...x, paye: Math.min(x.du, x.paye + montant) } : x)));
    setBonus((b) => ({ ...b, [e.classe]: (b[e.classe] || 0) + montant }));
    setPaiements((l) => [p, ...l]);
    setEncaisser(null);
    setTimeout(() => setRecu(p), 350);
    toast(`Paiement enregistré · ${fcfa(montant)}`);
  };

  return (
    <Squelette
      nom="École Les Étoiles"
      sousTitre="Année 2026-2027"
      icone={GraduationCap}
      vue={vue}
      setVue={setVue}
      bascule={bascule}
      vues={[
        { id: "tableau", label: "Tableau de bord", icone: LayoutGrid },
        { id: "eleves", label: "Élèves", icone: Users },
        { id: "paiements", label: "Encaissements", icone: Receipt, pastille: paiements.length || undefined },
      ]}
      calques={
        <>
          <Panneau ouvert={!!encaisser} fermer={() => setEncaisser(null)} titre="Encaisser un paiement">
            {encaisser && <FormulairePaiement eleve={encaisser} valider={enregistrer} />}
          </Panneau>
          <Panneau ouvert={!!recu} fermer={() => setRecu(null)} titre="Reçu de paiement">
            {recu && <Recu p={recu} />}
          </Panneau>
        </>
      }
    >
      {vue === "tableau" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
            <Indicateur libelle="Élèves inscrits" valeur={effectif} note="6 classes" />
            <Indicateur libelle="Scolarité encaissée" valeur={encaisse} format={fcfa} note={`sur ${fcfa(attendu)}`} />
            <Indicateur libelle="Taux de recouvrement" valeur={(encaisse / attendu) * 100} format={(n) => `${n.toFixed(1).replace(".", ",")} %`} ton="succes" />
            <Indicateur libelle="Familles en retard" valeur={familles} ton="attention" note="relance prête à envoyer" />
          </div>
          <Carte className="p-5">
            <p className="text-[14px] font-semibold">Recouvrement par classe</p>
            <ul className="mt-4 space-y-3">
              {CLASSES.map((c, i) => {
                const t = Math.min(1, encaisseParClasse(c) / attenduParClasse(c));
                return (
                  <li key={c} className="grid grid-cols-[44px_1fr_52px] items-center gap-3 text-[13px]">
                    <span className="font-medium">{c}</span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-doux">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-bleu to-[#4d8bff]"
                        initial={{ width: 0 }}
                        animate={{ width: `${t * 100}%` }}
                        transition={{ duration: 1, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <span className="chiffres text-right text-gris">{Math.round(t * 100)} %</span>
                  </li>
                );
              })}
            </ul>
          </Carte>
          <button onClick={() => setVue("eleves")} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-encre text-[14px] font-medium text-white hover:bg-[#2a2a30]">
            <Banknote className="size-4" /> Encaisser un paiement
          </button>
        </div>
      )}

      {vue === "eleves" && (
        <div>
          <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
            <Recherche valeur={recherche} changer={setRecherche} placeholder="Rechercher un élève" />
            <Filtres options={(["Toutes", ...CLASSES] as string[]).map((c) => [c, c] as const)} valeur={classe} changer={setClasse} />
          </div>
          <Carte className="mt-4 overflow-hidden">
            <ul>
              {liste.map((e) => {
                const reste = e.du - e.paye;
                const etat = reste === 0 ? "Payé" : e.paye > 0 ? "Partiel" : "En retard";
                return (
                  <li key={e.id} className="flex items-center gap-3 border-b border-ligne px-4 py-3 last:border-0">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-doux text-[12px] font-semibold text-gris">
                      {e.nom.split(" ").map((x) => x[0]).join("")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium">{e.nom}</p>
                      <p className="truncate text-[11.5px] text-gris">
                        {e.classe} · {reste ? `reste ${fcfa(reste)}` : "scolarité soldée"}
                      </p>
                    </div>
                    <span className="hidden @xl:block">
                      <Pastille ton={etat === "Payé" ? "succes" : etat === "Partiel" ? "attention" : "alerte"}>{etat}</Pastille>
                    </span>
                    {reste > 0 ? (
                      <button onClick={() => setEncaisser(e)} className="min-h-9 shrink-0 rounded-full bg-bleu px-3.5 text-[12.5px] font-medium text-white hover:bg-bleu-fonce">
                        Encaisser
                      </button>
                    ) : (
                      <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={ressort} className="grid size-9 shrink-0 place-items-center rounded-full bg-succes/10 text-succes">
                        <Check className="size-4" />
                      </motion.span>
                    )}
                  </li>
                );
              })}
            </ul>
            {liste.length === 0 && <p className="p-8 text-center text-[13px] text-gris">Aucun élève ne correspond.</p>}
          </Carte>
        </div>
      )}

      {vue === "paiements" && (
        <div>
          {paiements.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-gris-clair/60 p-10 text-center">
              <Receipt className="size-8 text-gris-clair" strokeWidth={1.5} />
              <p className="mt-3 text-[14px] font-medium">Aucun encaissement pour l&apos;instant</p>
              <p className="mt-1 text-[13px] text-gris">Ouvrez « Élèves » et touchez « Encaisser ».</p>
              <button onClick={() => setVue("eleves")} className="mt-4 min-h-10 rounded-full bg-bleu px-4 text-[13px] font-medium text-white">
                Voir les élèves
              </button>
            </div>
          ) : (
            <Carte className="overflow-hidden">
              <ul>
                {paiements.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-b border-ligne px-4 py-3 text-[13px] last:border-0">
                    <span className="chiffres w-11 text-gris">{p.heure}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {p.eleve} <span className="text-gris">· {p.classe}</span>
                    </span>
                    <span className="hidden text-gris @xl:inline">{p.moyen}</span>
                    <button onClick={() => setRecu(p)} className="chiffres min-h-9 text-bleu hover:underline">
                      {p.recu}
                    </button>
                    <span className="chiffres w-24 text-right font-medium">{fcfa(p.montant)}</span>
                  </li>
                ))}
              </ul>
            </Carte>
          )}
        </div>
      )}
    </Squelette>
  );
}

function FormulairePaiement({ eleve, valider }: { eleve: Eleve; valider: (e: Eleve, montant: number, moyen: string) => void }) {
  const reste = eleve.du - eleve.paye;
  const tranches = [Math.min(reste, Math.round(eleve.du / 3 / 5000) * 5000), reste].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  const [montant, setMontant] = useState(tranches[0]);
  const [moyen, setMoyen] = useState("Orange Money");
  const moyens = [...OPERATEURS.slice(0, 3).map((o) => o.nom), "Espèces"];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 rounded-2xl bg-doux p-3.5">
        <span className="grid size-11 place-items-center rounded-full bg-white text-[13px] font-semibold">{eleve.nom.split(" ").map((x) => x[0]).join("")}</span>
        <div>
          <p className="text-[14px] font-semibold">{eleve.nom}</p>
          <p className="text-[12px] text-gris">
            {eleve.classe} · reste à payer <span className="chiffres">{fcfa(reste)}</span>
          </p>
        </div>
      </div>
      <p className="mt-5 text-[13px] font-semibold">Montant</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {tranches.map((t) => (
          <button
            key={t}
            onClick={() => setMontant(t)}
            className={`min-h-14 rounded-xl text-[14px] font-medium transition-all ${montant === t ? "bg-bleu-pale text-bleu shadow-[inset_0_0_0_1.5px_var(--color-bleu)]" : "bg-doux"}`}
          >
            <span className="chiffres">{fcfa(t)}</span>
            <span className="block text-[11px] font-normal text-gris">{t === reste ? "Solde" : "1 trimestre"}</span>
          </button>
        ))}
      </div>
      <p className="mt-5 text-[13px] font-semibold">Moyen de paiement</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {moyens.map((m) => (
          <button
            key={m}
            onClick={() => setMoyen(m)}
            className={`min-h-11 rounded-xl text-[13px] transition-all ${moyen === m ? "bg-bleu-pale font-medium text-bleu shadow-[inset_0_0_0_1.5px_var(--color-bleu)]" : "bg-doux"}`}
          >
            {m}
          </button>
        ))}
      </div>
      <button onClick={() => valider(eleve, montant, moyen)} className="mt-6 min-h-12 w-full rounded-full bg-bleu text-[15px] font-medium text-white hover:bg-bleu-fonce">
        Enregistrer {fcfa(montant)}
      </button>
    </div>
  );
}

function Recu({ p }: { p: Paiement }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16, rotateX: -10 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 800 }}>
      <div className="rounded-2xl border border-ligne p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-bleu text-white">
              <GraduationCap className="size-4" />
            </span>
            <p className="text-[13px] font-semibold">École Les Étoiles</p>
          </div>
          <span className="chiffres text-[12px] text-gris">{p.recu}</span>
        </div>
        <div className="my-5 border-t border-dashed border-ligne" />
        <dl className="space-y-2.5 text-[13px]">
          {[
            ["Élève", p.eleve],
            ["Classe", p.classe],
            ["Moyen", p.moyen],
            ["Date", `${new Date().toLocaleDateString("fr-FR")} à ${p.heure}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-gris">{k}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="my-5 border-t border-dashed border-ligne" />
        <div className="flex items-end justify-between">
          <span className="text-[13px] text-gris">Montant reçu</span>
          <span className="chiffres text-[24px] font-semibold tracking-[-0.03em]">{fcfa(p.montant)}</span>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-[12px] text-succes">
          <CalendarClock className="size-3.5" /> Reçu envoyé au parent par SMS
        </p>
      </div>
      <p className="mt-3 text-center text-[11.5px] text-gris">Démonstration : aucun SMS n&apos;est réellement envoyé.</p>
    </motion.div>
  );
}
