"use client";

import { AnimatePresence, LayoutGroup, motion, useAnimationControls } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowLeft, Check, ChefHat, Clock, Minus, Plus, ShoppingBag, Store, Smartphone, Truck, Bike } from "lucide-react";
import { BOUTIQUE, CAFE, COMMANDES_PASSEES, photo, type Produit } from "./donnees";
import { BadgeDemo, Interrupteur, NombreAnime, OPERATEURS, Pastille, fcfa, ressort, useToast, ToastZone } from "../commun";

type Mode = "cafe" | "boutique";
type Ligne = { cle: string; produit: Produit; choix: Record<string, string>; quantite: number; prixUnitaire: number };
type Etape = "panier" | "paiement" | "traitement" | "confirme";
const STATUTS = ["Nouvelle", "En préparation", "Prête", "Remise"] as const;

export default function DemoBoutique({ modeInitial = "cafe" }: { modeInitial?: Mode }) {
  return (
    <ToastZone>
      <Contenu modeInitial={modeInitial} />
    </ToastZone>
  );
}

function Contenu({ modeInitial }: { modeInitial: Mode }) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const [vue, setVue] = useState<"vitrine" | "commercant">("vitrine");
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [commande, setCommande] = useState<{ numero: string; lignes: Ligne[]; total: number; operateur: string; statut: number } | null>(null);
  const boutique = mode === "cafe" ? CAFE : BOUTIQUE;

  const changerMode = (m: Mode) => {
    setMode(m);
    setLignes([]);
    setCommande(null);
    setVue("vitrine");
  };

  return (
    <div
      className="@container relative flex h-full flex-col overflow-hidden bg-white text-encre"
      // La couleur de la marque remplace le bleu dans toute la démo.
      style={{ ["--color-bleu" as string]: boutique.marque.couleur, ["--color-bleu-fonce" as string]: boutique.marque.fonce, ["--color-bleu-pale" as string]: boutique.marque.pale }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ligne px-4 py-2.5">
        <Interrupteur
          id="boutique-mode"
          options={[
            { id: "cafe", label: "Café-restaurant" },
            { id: "boutique", label: "Boutique" },
          ]}
          valeur={mode}
          changer={changerMode}
        />
        <div className="flex items-center gap-2">
          <span className="hidden @xl:inline-flex">
            <BadgeDemo />
          </span>
          <Interrupteur
            id="boutique-vue"
            options={[
              { id: "vitrine", label: "Côté client" },
              { id: "commercant", label: "Côté commerçant" },
            ]}
            valeur={vue}
            changer={setVue}
          />
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {vue === "vitrine" ? (
          <motion.div key={`vitrine-${mode}`} className="relative min-h-0 flex-1" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35 }}>
            <Vitrine
              boutique={boutique}
              mode={mode}
              lignes={lignes}
              setLignes={setLignes}
              surCommande={(c) => setCommande(c)}
              voirCommercant={() => setVue("commercant")}
            />
          </motion.div>
        ) : (
          <motion.div key="commercant" className="relative min-h-0 flex-1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.35 }}>
            <Commercant boutique={boutique} mode={mode} commande={commande} avancer={() => setCommande((c) => (c ? { ...c, statut: Math.min(c.statut + 1, 3) } : c))} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------ vitrine
function Vitrine({
  boutique,
  mode,
  lignes,
  setLignes,
  surCommande,
  voirCommercant,
}: {
  boutique: typeof CAFE;
  mode: Mode;
  lignes: Ligne[];
  setLignes: React.Dispatch<React.SetStateAction<Ligne[]>>;
  surCommande: (c: { numero: string; lignes: Ligne[]; total: number; operateur: string; statut: number }) => void;
  voirCommercant: () => void;
}) {
  const [categorie, setCategorie] = useState<string>("Tout");
  const [fiche, setFiche] = useState<Produit | null>(null);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const toast = useToast();
  const controlesPanier = useAnimationControls();
  const nbArticles = lignes.reduce((s, l) => s + l.quantite, 0);
  const total = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);

  const produits = useMemo(
    () => (categorie === "Tout" ? boutique.produits : boutique.produits.filter((p) => p.categorie === categorie)),
    [boutique, categorie],
  );

  const ajouter = (produit: Produit, choix: Record<string, string>, quantite: number) => {
    const supplement = (produit.options || []).reduce(
      (s, o) => s + (o.choix.find((c) => c.label === choix[o.nom])?.supplement || 0),
      0,
    );
    const cle = `${produit.id}|${JSON.stringify(choix)}`;
    setLignes((ls) => {
      const existe = ls.find((l) => l.cle === cle);
      if (existe) return ls.map((l) => (l.cle === cle ? { ...l, quantite: l.quantite + quantite } : l));
      return [...ls, { cle, produit, choix, quantite, prixUnitaire: produit.prix + supplement }];
    });
    controlesPanier.start({ scale: [1, 1.18, 0.96, 1], transition: { duration: 0.5 } });
    toast(`${produit.nom} ajouté au panier`);
  };

  const ajoutRapide = (p: Produit) => {
    const choix = Object.fromEntries((p.options || []).map((o) => [o.nom, o.choix[0].label]));
    ajouter(p, choix, 1);
  };

  return (
    <div className="relative flex h-full flex-col">
      {/* Panier, toujours visible */}
      <motion.button
        animate={controlesPanier}
        onClick={() => setPanierOuvert(true)}
        className="absolute right-4 top-4 z-20 flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-4 text-[13px] font-semibold text-encre shadow-lg backdrop-blur"
        aria-label={`Panier, ${nbArticles} article${nbArticles > 1 ? "s" : ""}`}
      >
        <ShoppingBag className="size-4" />
        <span className="hidden @md:inline">{nbArticles ? fcfa(total) : "Panier"}</span>
        <AnimatePresence>
          {nbArticles > 0 && (
            <motion.span key={nbArticles} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={ressort} className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-bleu text-[11px] font-semibold text-white">
              {nbArticles}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <div className="demo-defile min-h-0 flex-1" data-lenis-prevent>
        {/* Couverture et identité de l'enseigne */}
        <div className="relative h-36 overflow-hidden @3xl:h-48">
          <img src={`https://images.unsplash.com/photo-${boutique.marque.couverture}?w=1400&h=520&fit=crop&auto=format&q=72`} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
        </div>
        <div className="relative px-4 @3xl:px-6">
          <div className="flex items-end gap-4">
            <span className="-mt-10 grid size-20 shrink-0 place-items-center rounded-full border-4 border-white text-white shadow-lg" style={{ background: boutique.marque.couleur }}>
              <span className="font-serif text-[30px] italic leading-none">{boutique.nom.replace(/^(Le|La|Maison) /, "")[0]}</span>
            </span>
            <div className="min-w-0 pb-1">
              <p className="truncate font-serif text-[clamp(26px,3.4cqw,36px)] leading-none" style={{ color: boutique.marque.fonce }}>{boutique.nom}</p>
              <p className="mt-1 truncate text-[13px] text-gris">{boutique.accroche}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-[12px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-succes/10 px-3 py-1.5 font-medium text-succes"><span className="size-1.5 rounded-full bg-succes" />{boutique.marque.horaires}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-bleu-pale px-3 py-1.5 font-medium text-bleu"><Clock className="size-3.5" />{boutique.marque.delai}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-doux px-3 py-1.5 text-encre/80"><Store className="size-3.5" />{boutique.marque.lieu}</span>
          </div>
        </div>

        {/* Catégories, collées en haut au défilement */}
        <LayoutGroup id={`cat-${mode}`}>
          <div className="sticky top-0 z-10 mt-3 flex gap-1.5 overflow-x-auto border-b border-ligne bg-white/92 px-4 py-3 backdrop-blur [scrollbar-width:none] @3xl:px-6" data-lenis-prevent>
            {["Tout", ...boutique.categories].map((c) => (
              <button
                key={c}
                onClick={() => setCategorie(c)}
                className={`relative min-h-10 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors ${categorie === c ? "text-white" : "text-encre hover:bg-doux"}`}
              >
                {categorie === c && <motion.span layoutId="cat-active" className="absolute inset-0 -z-0 rounded-full bg-bleu" transition={ressort} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        {/* Grille */}
        <div className="px-4 pb-24 pt-4 @3xl:px-6">
        <motion.ul layout className="grid grid-cols-2 gap-x-3 gap-y-5 @2xl:grid-cols-3 @4xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {produits.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ ...ressort, delay: Math.min(i * 0.03, 0.25) }}
                className="group relative"
              >
                <button onClick={() => setFiche(p)} className="block w-full text-left">
                  <span className="relative block overflow-hidden rounded-2xl bg-doux">
                    <img
                      src={photo(p.photo, 480)}
                      alt={p.nom}
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-700 ease-[var(--ease-sortie)] group-hover:scale-[1.04]"
                    />
                    {p.populaire && (
                      <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium backdrop-blur">
                        Populaire
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block text-[13.5px] font-medium leading-snug">{p.nom}</span>
                  <span className="chiffres block text-[13px] text-gris">{fcfa(p.prix)}</span>
                </button>
                <span className="pointer-events-none absolute inset-x-0 top-0 aspect-square">
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => ajoutRapide(p)}
                    aria-label={`Ajouter ${p.nom}`}
                    className="pointer-events-auto absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-white shadow-lg transition-colors hover:bg-bleu hover:text-white"
                  >
                    <Plus className="size-4" strokeWidth={2.5} />
                  </motion.button>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        </div>
      </div>

      {/* Barre panier flottante */}
      <AnimatePresence>
        {nbArticles > 0 && !panierOuvert && (
          <motion.button
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={ressort}
            onClick={() => setPanierOuvert(true)}
            className="absolute inset-x-4 bottom-4 z-20 mx-auto flex min-h-12 max-w-md items-center justify-between rounded-full bg-bleu px-5 text-[14px] font-medium text-white shadow-2xl"
          >
            <span>
              Voir le panier · {nbArticles} article{nbArticles > 1 ? "s" : ""}
            </span>
            <NombreAnime valeur={total} format={fcfa} className="font-semibold" depuisZero={false} />
          </motion.button>
        )}
      </AnimatePresence>

      <FicheProduit produit={fiche} fermer={() => setFiche(null)} ajouter={(p, c, q) => { ajouter(p, c, q); setFiche(null); }} />
      <Panier
        ouvert={panierOuvert}
        fermer={() => setPanierOuvert(false)}
        lignes={lignes}
        setLignes={setLignes}
        mode={mode}
        surPaye={(c) => {
          surCommande(c);
          setLignes([]);
        }}
        voirCommercant={voirCommercant}
      />
    </div>
  );
}

// ------------------------------------------------------------------ fiche produit
function FicheProduit({
  produit,
  fermer,
  ajouter,
}: {
  produit: Produit | null;
  fermer: () => void;
  ajouter: (p: Produit, choix: Record<string, string>, q: number) => void;
}) {
  return (
    <AnimatePresence>
      {produit && <FicheContenu key={produit.id} produit={produit} fermer={fermer} ajouter={ajouter} />}
    </AnimatePresence>
  );
}

function FicheContenu({ produit, fermer, ajouter }: { produit: Produit; fermer: () => void; ajouter: (p: Produit, choix: Record<string, string>, q: number) => void }) {
  const [choix, setChoix] = useState<Record<string, string>>(
    Object.fromEntries((produit.options || []).map((o) => [o.nom, o.choix[0].label])),
  );
  const [quantite, setQuantite] = useState(1);
  const supplement = (produit.options || []).reduce((s, o) => s + (o.choix.find((c) => c.label === choix[o.nom])?.supplement || 0), 0);
  const prix = (produit.prix + supplement) * quantite;

  return (
    <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button aria-label="Fermer" className="absolute inset-0 bg-encre/30 backdrop-blur-[3px]" onClick={fermer} />
      <motion.div
        role="dialog"
        aria-label={produit.nom}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[94%] max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl @3xl:flex-row @3xl:bottom-6 @3xl:rounded-[28px]"
      >
        <div className="relative shrink-0 @3xl:w-1/2">
          <motion.img
            src={photo(produit.photo, 900)}
            alt=""
            className="h-52 w-full object-cover @md:h-64 @3xl:h-full"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
          <button onClick={fermer} aria-label="Fermer" className="absolute left-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 backdrop-blur">
            <ArrowLeft className="size-4" />
          </button>
        </div>
        <div className="demo-defile flex flex-1 flex-col p-5 @3xl:p-7" data-lenis-prevent>
          <p className="text-[22px] font-semibold tracking-[-0.03em]">{produit.nom}</p>
          <p className="mt-1 text-[14px] text-gris">{produit.description}</p>
          <p className="chiffres mt-3 text-[17px] font-medium">{fcfa(produit.prix)}</p>
          {(produit.options || []).map((o) => (
            <div key={o.nom} className="mt-5">
              <p className="text-[13px] font-semibold">{o.nom}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {o.choix.map((c) => {
                  const actif = choix[o.nom] === c.label;
                  return (
                    <button
                      key={c.label}
                      onClick={() => setChoix((x) => ({ ...x, [o.nom]: c.label }))}
                      className={`min-h-10 rounded-xl px-3.5 text-[13px] transition-all ${
                        actif ? "bg-bleu-pale font-medium text-bleu shadow-[inset_0_0_0_1.5px_var(--color-bleu)]" : "bg-doux hover:bg-ligne"
                      }`}
                    >
                      {c.label}
                      {c.supplement > 0 && <span className="ml-1 text-gris">+{fcfa(c.supplement)}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-auto flex items-center gap-3 pt-6">
            <div className="flex items-center rounded-full bg-doux p-1">
              <button aria-label="Moins" onClick={() => setQuantite((q) => Math.max(1, q - 1))} className="grid size-9 place-items-center rounded-full hover:bg-white">
                <Minus className="size-4" />
              </button>
              <span className="chiffres w-7 text-center text-[15px] font-medium">{quantite}</span>
              <button aria-label="Plus" onClick={() => setQuantite((q) => q + 1)} className="grid size-9 place-items-center rounded-full hover:bg-white">
                <Plus className="size-4" />
              </button>
            </div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => ajouter(produit, choix, quantite)}
              className="flex min-h-12 flex-1 items-center justify-between rounded-full bg-bleu px-5 text-[14px] font-medium text-white"
            >
              Ajouter
              <span className="chiffres">{fcfa(prix)}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ------------------------------------------------------------------ panier et paiement
function Panier({
  ouvert,
  fermer,
  lignes,
  setLignes,
  mode,
  surPaye,
  voirCommercant,
}: {
  ouvert: boolean;
  fermer: () => void;
  lignes: Ligne[];
  setLignes: React.Dispatch<React.SetStateAction<Ligne[]>>;
  mode: Mode;
  surPaye: (c: { numero: string; lignes: Ligne[]; total: number; operateur: string; statut: number }) => void;
  voirCommercant: () => void;
}) {
  const [etape, setEtape] = useState<Etape>("panier");
  const [operateur, setOperateur] = useState<string>("orange");
  const [livraison, setLivraison] = useState<"retrait" | "livraison">("retrait");
  const [numero, setNumero] = useState("");
  const sousTotal = lignes.reduce((s, l) => s + l.quantite * l.prixUnitaire, 0);
  const frais = livraison === "livraison" ? 1000 : 0;
  const total = sousTotal + frais;
  const [recap, setRecap] = useState<{ numero: string; total: number } | null>(null);

  const fermerTout = () => {
    fermer();
    setTimeout(() => setEtape("panier"), 400);
  };

  const payer = () => {
    setEtape("traitement");
    const num = `A-${1043 + Math.floor(Math.random() * 40)}`;
    setTimeout(() => {
      setRecap({ numero: num, total });
      surPaye({ numero: num, lignes, total, operateur, statut: 0 });
      setEtape("confirme");
    }, 2200);
  };

  const quantite = (cle: string, delta: number) =>
    setLignes((ls) => ls.map((l) => (l.cle === cle ? { ...l, quantite: l.quantite + delta } : l)).filter((l) => l.quantite > 0));

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div className="absolute inset-0 z-30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Fermer" className="absolute inset-0 bg-encre/30 backdrop-blur-[3px]" onClick={etape === "traitement" ? undefined : fermerTout} />
          <motion.div
            role="dialog"
            aria-label="Panier"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-2xl @2xl:inset-y-3 @2xl:right-3 @2xl:max-w-[400px] @2xl:rounded-[28px]"
          >
            <div className="flex items-center gap-2 border-b border-ligne px-5 py-4">
              {etape === "paiement" && (
                <button onClick={() => setEtape("panier")} aria-label="Retour" className="grid size-9 place-items-center rounded-full hover:bg-doux">
                  <ArrowLeft className="size-4" />
                </button>
              )}
              <p className="flex-1 text-[15px] font-semibold">
                {etape === "panier" ? "Votre panier" : etape === "paiement" ? "Paiement" : etape === "traitement" ? "Paiement en cours" : "Commande confirmée"}
              </p>
              {etape !== "traitement" && (
                <button onClick={fermerTout} className="rounded-full px-3 py-1.5 text-[13px] text-bleu hover:bg-bleu-pale">
                  Fermer
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {etape === "panier" && (
                <motion.div key="panier" className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}>
                  {lignes.length === 0 ? (
                    <div className="grid flex-1 place-items-center p-8 text-center">
                      <div>
                        <ShoppingBag className="mx-auto size-10 text-gris-clair" strokeWidth={1.4} />
                        <p className="mt-3 text-[15px] font-medium">Votre panier est vide</p>
                        <p className="mt-1 text-[13px] text-gris">Touchez + sur un article pour l&apos;ajouter.</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <ul className="demo-defile min-h-0 flex-1 divide-y divide-ligne px-5" data-lenis-prevent>
                        <AnimatePresence initial={false}>
                          {lignes.map((l) => (
                            <motion.li key={l.cle} layout exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3 py-3.5">
                              <img src={photo(l.produit.photo, 160)} alt="" className="size-14 rounded-xl object-cover" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[14px] font-medium">{l.produit.nom}</p>
                                <p className="truncate text-[12px] text-gris">{Object.values(l.choix).join(" · ") || " "}</p>
                                <p className="chiffres text-[13px]">{fcfa(l.prixUnitaire * l.quantite)}</p>
                              </div>
                              <div className="flex items-center rounded-full bg-doux">
                                <button aria-label="Retirer un" onClick={() => quantite(l.cle, -1)} className="grid size-8 place-items-center">
                                  <Minus className="size-3.5" />
                                </button>
                                <span className="chiffres w-5 text-center text-[13px]">{l.quantite}</span>
                                <button aria-label="Ajouter un" onClick={() => quantite(l.cle, 1)} className="grid size-8 place-items-center">
                                  <Plus className="size-3.5" />
                                </button>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                      <div className="border-t border-ligne p-5">
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              { id: "retrait", label: mode === "cafe" ? "À emporter" : "Retrait", icone: Store },
                              { id: "livraison", label: "Livraison", icone: mode === "cafe" ? Bike : Truck },
                            ] as const
                          ).map((o) => (
                            <button
                              key={o.id}
                              onClick={() => setLivraison(o.id)}
                              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-[13px] transition-all ${
                                livraison === o.id ? "bg-bleu-pale font-medium text-bleu shadow-[inset_0_0_0_1.5px_var(--color-bleu)]" : "bg-doux"
                              }`}
                            >
                              <o.icone className="size-4" />
                              {o.label}
                            </button>
                          ))}
                        </div>
                        <dl className="mt-4 space-y-1.5 text-[13px]">
                          <div className="flex justify-between text-gris">
                            <dt>Sous-total</dt>
                            <dd className="chiffres">{fcfa(sousTotal)}</dd>
                          </div>
                          <div className="flex justify-between text-gris">
                            <dt>Livraison</dt>
                            <dd className="chiffres">{frais ? fcfa(frais) : "Offerte"}</dd>
                          </div>
                          <div className="flex justify-between pt-1 text-[16px] font-semibold">
                            <dt>Total</dt>
                            <dd>
                              <NombreAnime valeur={total} format={fcfa} depuisZero={false} />
                            </dd>
                          </div>
                        </dl>
                        <button onClick={() => setEtape("paiement")} className="mt-4 min-h-12 w-full rounded-full bg-bleu text-[15px] font-medium text-white hover:bg-bleu-fonce">
                          Commander
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {etape === "paiement" && (
                <motion.div key="paiement" className="flex min-h-0 flex-1 flex-col p-5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <p className="text-[13px] font-semibold">Payer avec</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {OPERATEURS.map((o) => {
                      const actif = operateur === o.id;
                      return (
                        <button
                          key={o.id}
                          onClick={() => setOperateur(o.id)}
                          className={`relative flex min-h-14 items-center gap-2.5 rounded-2xl px-3 text-left text-[13px] font-medium transition-all ${
                            actif ? "bg-white shadow-[inset_0_0_0_2px_var(--color-bleu),0_6px_16px_-8px_rgb(10_92_255/0.5)]" : "bg-doux"
                          }`}
                        >
                          <span className="size-7 shrink-0 rounded-lg" style={{ background: o.couleur }} />
                          {o.nom}
                          {actif && (
                            <motion.span layoutId="op-check" className="absolute right-2 top-2 grid size-4 place-items-center rounded-full bg-bleu text-white">
                              <Check className="size-2.5" strokeWidth={3.5} />
                            </motion.span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <label className="mt-5 block text-[13px] font-semibold" htmlFor="tel-demo">
                    Numéro de téléphone
                  </label>
                  <div className="mt-2 flex min-h-12 items-center gap-2 rounded-xl bg-doux px-3 focus-within:shadow-[inset_0_0_0_1.5px_var(--color-bleu)]">
                    <Smartphone className="size-4 text-gris" />
                    <span className="text-[14px] text-gris">+223</span>
                    <input
                      id="tel-demo"
                      inputMode="tel"
                      value={numero}
                      onChange={(e) => setNumero(e.target.value.replace(/[^\d ]/g, "").slice(0, 11))}
                      placeholder="70 00 00 00"
                      className="chiffres min-w-0 flex-1 bg-transparent text-[15px] outline-none"
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-gris">Démonstration : aucun paiement réel, aucun numéro enregistré.</p>
                  <div className="mt-auto">
                    <div className="flex justify-between py-3 text-[15px] font-semibold">
                      <span>À payer</span>
                      <span className="chiffres">{fcfa(total)}</span>
                    </div>
                    <button onClick={payer} className="min-h-12 w-full rounded-full bg-bleu text-[15px] font-medium text-white hover:bg-bleu-fonce">
                      Payer {fcfa(total)}
                    </button>
                  </div>
                </motion.div>
              )}

              {etape === "traitement" && (
                <motion.div key="traitement" className="grid flex-1 place-items-center p-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div>
                    <div className="relative mx-auto size-20">
                      <svg viewBox="0 0 80 80" className="size-20 -rotate-90">
                        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--color-ligne)" strokeWidth="6" />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="var(--color-bleu)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 2.1, ease: [0.65, 0, 0.35, 1] }}
                        />
                      </svg>
                      <Smartphone className="absolute inset-0 m-auto size-7 text-bleu" />
                    </div>
                    <p className="mt-5 text-[16px] font-semibold">Validez sur votre téléphone</p>
                    <p className="mt-1 text-[13px] text-gris">
                      {OPERATEURS.find((o) => o.id === operateur)?.nom} vous demande de confirmer {fcfa(total)}.
                    </p>
                  </div>
                </motion.div>
              )}

              {etape === "confirme" && recap && (
                <motion.div key="confirme" className="flex flex-1 flex-col p-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="grid flex-1 place-items-center">
                    <div>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 16 }}
                        className="mx-auto grid size-20 place-items-center rounded-full bg-succes text-white shadow-[0_16px_40px_-12px_rgb(18_161_80/0.7)]"
                      >
                        <motion.svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.45 }} />
                        </motion.svg>
                      </motion.div>
                      <p className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">Merci, c&apos;est payé.</p>
                      <p className="mt-1 text-[14px] text-gris">
                        Commande <span className="chiffres font-medium text-encre">{recap.numero}</span> · {fcfa(recap.total)}
                      </p>
                      <p className="mt-1 text-[13px] text-gris">Le commerçant vient de la recevoir.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      fermerTout();
                      voirCommercant();
                    }}
                    className="min-h-12 w-full rounded-full bg-encre text-[15px] font-medium text-white"
                  >
                    Voir ce que reçoit le commerçant
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ------------------------------------------------------------------ espace commerçant
function Commercant({
  boutique,
  mode,
  commande,
  avancer,
}: {
  boutique: typeof CAFE;
  mode: Mode;
  commande: { numero: string; lignes: Ligne[]; total: number; operateur: string; statut: number } | null;
  avancer: () => void;
}) {
  const recetteBase = 16000;
  const recette = recetteBase + (commande?.total || 0);
  const actions = mode === "cafe" ? ["Accepter et préparer", "Marquer comme prête", "Marquer comme remise"] : ["Accepter et emballer", "Marquer comme prête", "Marquer comme remise"];

  return (
    <div className="demo-defile h-full bg-doux p-4 @3xl:p-6" data-lenis-prevent>
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] text-gris">Espace commerçant · {boutique.nom}</p>
            <p className="text-[20px] font-semibold tracking-[-0.03em]">Commandes du jour</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium shadow-sm">
            <span className="relative grid size-2 place-items-center">
              <span className="absolute size-2 animate-pulsation rounded-full bg-succes" />
              <span className="size-2 rounded-full bg-succes" />
            </span>
            Ouvert
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <Chiffre libelle="Recette du jour" valeur={recette} format={fcfa} />
          <Chiffre libelle="Commandes" valeur={COMMANDES_PASSEES.length + (commande ? 1 : 0)} />
          <Chiffre libelle="En attente" valeur={commande && commande.statut < 3 ? 1 : 0} />
        </div>

        <AnimatePresence>
          {commande ? (
            <motion.div
              key={commande.numero}
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...ressort, delay: 0.2 }}
              className="relative mt-4 overflow-hidden rounded-3xl bg-white p-5 shadow-[0_0_0_1.5px_var(--color-bleu),0_20px_50px_-24px_rgb(10_92_255/0.55)]"
            >
              <motion.div
                className="absolute inset-0 bg-bleu/10"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 1.6, delay: 0.5 }}
              />
              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="chiffres text-[17px] font-semibold">{commande.numero}</span>
                    <Pastille ton={commande.statut === 3 ? "succes" : commande.statut === 0 ? "info" : "attention"}>{STATUTS[commande.statut]}</Pastille>
                  </div>
                  <p className="mt-1 text-[13px] text-gris">
                    Payée par {OPERATEURS.find((o) => o.id === commande.operateur)?.nom} · à l&apos;instant
                  </p>
                </div>
                <p className="chiffres text-[20px] font-semibold">{fcfa(commande.total)}</p>
              </div>
              <ul className="relative mt-4 space-y-2">
                {commande.lignes.map((l) => (
                  <li key={l.cle} className="flex items-center gap-3 text-[14px]">
                    <img src={photo(l.produit.photo, 120)} alt="" className="size-10 rounded-lg object-cover" />
                    <span className="chiffres font-medium">{l.quantite}×</span>
                    <span className="flex-1">
                      {l.produit.nom}
                      {Object.values(l.choix).length > 0 && <span className="text-gris"> · {Object.values(l.choix).join(", ")}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {/* Suivi */}
              <div className="relative mt-5 flex items-center gap-1.5">
                {STATUTS.map((s, i) => (
                  <div key={s} className="flex-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-ligne">
                      <motion.div className="h-full rounded-full bg-bleu" initial={false} animate={{ width: i <= commande.statut ? "100%" : "0%" }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
                    </div>
                    <p className={`mt-1.5 text-[11px] ${i <= commande.statut ? "text-encre" : "text-gris"}`}>{s}</p>
                  </div>
                ))}
              </div>
              {commande.statut < 3 ? (
                <motion.button whileTap={{ scale: 0.97 }} onClick={avancer} className="relative mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-bleu text-[15px] font-medium text-white hover:bg-bleu-fonce">
                  {mode === "cafe" && commande.statut === 0 && <ChefHat className="size-4" />}
                  {actions[commande.statut]}
                </motion.button>
              ) : (
                <p className="relative mt-5 flex items-center justify-center gap-2 text-[14px] font-medium text-succes">
                  <Check className="size-4" /> Commande remise au client
                </p>
              )}
            </motion.div>
          ) : (
            <div className="mt-4 rounded-3xl border border-dashed border-gris-clair/60 p-6 text-center text-[13px] text-gris">
              Passez une commande côté client : elle arrivera ici en direct.
            </div>
          )}
        </AnimatePresence>

        <p className="mt-6 text-[13px] font-semibold">Plus tôt aujourd&apos;hui</p>
        <ul className="mt-2 divide-y divide-ligne rounded-2xl bg-white">
          {COMMANDES_PASSEES.map((c) => (
            <li key={c.numero} className="flex items-center gap-3 px-4 py-3 text-[13px]">
              <span className="chiffres w-14 font-medium">{c.numero}</span>
              <span className="flex-1 text-gris">
                {c.client} · {c.articles} article{c.articles > 1 ? "s" : ""}
              </span>
              <span className="chiffres hidden text-gris @md:inline">{c.heure}</span>
              <Pastille ton="succes">{c.statut}</Pastille>
              <span className="chiffres w-20 text-right font-medium">{fcfa(c.montant)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Chiffre({ libelle, valeur, format }: { libelle: string; valeur: number; format?: (n: number) => string }) {
  return (
    <div className="rounded-2xl bg-white p-3.5">
      <p className="text-[11.5px] text-gris">{libelle}</p>
      <p className="mt-1 text-[18px] font-semibold tracking-[-0.02em] @3xl:text-[22px]">
        <NombreAnime valeur={valeur} format={format} />
      </p>
    </div>
  );
}
