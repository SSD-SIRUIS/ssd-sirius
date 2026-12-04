"use client";

// Film 02 — « La technologie en mouvement ».
// Un téléphone parcourt quatre écrans d'une même application (maquettes de
// démonstration), puis s'écarte : on découvre la plateforme centrale à laquelle
// il est relié, avec l'interface professionnelle et le tableau de bord.

import { motion, useTransform, type MotionValue } from "motion/react";
import { Bell, Check, Home, Package, Search, ShoppingBag, User } from "lucide-react";
import FilmDefilant, { type EtapeFilm } from "./FilmDefilant";

const ETAPES: EtapeFilm[] = [
  { de: 0, a: 0.17, texte: "L'application : ce que vos usagers ont en main." },
  { de: 0.17, a: 0.34, texte: "Un espace personnel, avec son historique." },
  { de: 0.34, a: 0.52, texte: "Une demande ou une commande, suivie étape par étape." },
  { de: 0.52, a: 0.7, texte: "De l'autre côté, l'interface professionnelle la reçoit." },
  { de: 0.7, a: 1, texte: "Et une plateforme centrale fait fonctionner l'ensemble." },
];

const ECRANS = [Accueil, Espace, Commande, Pro];

export default function FilmMobile() {
  return (
    <FilmDefilant
      id="film-mobile"
      surtitre="Écosystèmes mobiles"
      message={<>Des expériences mobiles <span className="accent-serif text-bleu">connectées</span> à des plateformes qui font fonctionner l&apos;ensemble.</>}
      etapes={ETAPES}
      hauteur={300}
      sombre
      mention="Maquettes de démonstration"
    >
      {(p) => <Scene p={p} />}
    </FilmDefilant>
  );
}

function Scene({ p }: { p: MotionValue<number> }) {
  const telX = useTransform(p, [0.62, 0.8], ["0cqw", "-30cqw"]);
  const telS = useTransform(p, [0, 0.08, 0.62, 0.8], [0.85, 1, 1, 0.78]);
  const telO = useTransform(p, [0, 0.06], [0, 1]);
  const centre = useTransform(p, [0.7, 0.84], [0, 1]);
  const centreX = useTransform(p, [0.7, 0.84], ["6cqw", "0cqw"]);
  const halo = useTransform(p, [0, 0.5, 1], [0.25, 0.45, 0.7]);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[22px] bg-[#0b0d14] ring-1 ring-white/10 [container-type:inline-size]" role="img" aria-label="Animation : une application mobile reliée à une interface professionnelle et à une plateforme centrale">
      <motion.div style={{ opacity: halo }} className="absolute inset-0 bg-[radial-gradient(45%_60%_at_50%_55%,rgb(10_92_255/0.55),transparent_70%)]" />

      {/* La plateforme centrale */}
      <motion.div style={{ opacity: centre, x: centreX }} className="absolute left-[38cqw] top-[7cqw] h-[42cqw] w-[54cqw] overflow-hidden rounded-[1.4cqw] bg-white ring-1 ring-white/20">
        <div className="flex h-[3cqw] items-center gap-[0.5cqw] bg-[#f6f6f8] px-[1.2cqw]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-[0.75cqw] rounded-full" style={{ background: c }} />)}
          <span className="ml-[1cqw] text-[1cqw] text-gris">Plateforme centrale</span>
        </div>
        <div className="grid grid-cols-3 gap-[1cqw] p-[1.4cqw]">
          {[["Commandes", "128"], ["Usagers actifs", "2 410"], ["Paiements", "97 %"]].map(([l, v]) => (
            <div key={l} className="rounded-[0.8cqw] bg-doux p-[1cqw]">
              <p className="text-[0.95cqw] text-gris">{l}</p>
              <p className="chiffres text-[2.2cqw] font-semibold tracking-[-0.03em] text-encre">{v}</p>
            </div>
          ))}
          <div className="col-span-2 h-[19cqw] rounded-[0.8cqw] bg-doux p-[1cqw]">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
              {[18, 26, 22, 31, 28, 36, 33, 38].map((h, i) => <rect key={i} x={i * 12.5 + 2} y={40 - h} width="8" height={h} rx="1.5" fill={i === 7 ? "#0a5cff" : "#c9d6f5"} />)}
            </svg>
          </div>
          <div className="h-[19cqw] space-y-[0.8cqw] rounded-[0.8cqw] bg-doux p-[1cqw]">
            {["Reçue", "En préparation", "Livrée"].map((s, i) => (
              <div key={s} className="flex items-center gap-[0.6cqw] rounded-[0.6cqw] bg-white p-[0.7cqw] text-[0.95cqw] text-encre">
                <span className={`size-[0.9cqw] rounded-full ${["bg-bleu", "bg-attention", "bg-succes"][i]}`} />{s}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Les liaisons téléphone → plateforme */}
      <svg viewBox="0 0 100 56.25" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <Liaison p={p} d="M30 20 C34 20 34 16 38 16" />
        <Liaison p={p} d="M30 30 C34 30 34 30 38 30" />
        <Liaison p={p} d="M30 40 C34 40 34 44 38 44" />
      </svg>

      {/* Le téléphone */}
      <motion.div style={{ x: telX, scale: telS, opacity: telO }} className="absolute left-1/2 top-[3cqw] -ml-[11cqw] h-[50cqw] w-[22cqw] rounded-[3cqw] bg-[#1a1a1d] p-[0.8cqw] shadow-[0_3cqw_6cqw_-2cqw_rgb(0_0_0/0.6)] ring-1 ring-white/10">
        <div className="relative h-full w-full overflow-hidden rounded-[2.3cqw] bg-white">
          <div className="absolute left-1/2 top-[0.8cqw] z-10 h-[1.6cqw] w-[6cqw] -translate-x-1/2 rounded-full bg-black" />
          {ECRANS.map((E, i) => <Ecran key={i} p={p} i={i}><E /></Ecran>)}
        </div>
      </motion.div>
    </div>
  );
}

function Ecran({ p, i, children }: { p: MotionValue<number>; i: number; children: React.ReactNode }) {
  const a = i * 0.17;
  const b = a + 0.17;
  const o = useTransform(p, i === 0 ? [b - 0.03, b + 0.03] : i === 3 ? [a - 0.03, a + 0.03] : [a - 0.03, a + 0.03, b - 0.03, b + 0.03], i === 0 ? [1, 0] : i === 3 ? [0, 1] : [0, 1, 1, 0]);
  const x = useTransform(p, [a - 0.03, a + 0.03], i === 0 ? ["0%", "0%"] : ["12%", "0%"]);
  return (
    <motion.div style={{ opacity: o, x }} className="absolute inset-0 px-[1.4cqw] pb-[1.2cqw] pt-[3.4cqw] text-encre">
      {children}
    </motion.div>
  );
}

function Liaison({ p, d }: { p: MotionValue<number>; d: string }) {
  const l = useTransform(p, [0.76, 0.9], [0, 1], { clamp: true });
  return <motion.path d={d} fill="none" stroke="#5b8cff" strokeWidth="0.35" strokeDasharray="1 1" style={{ pathLength: l }} />;
}

// ---- Écrans de démonstration (maquettes originales, rien de réel)
const T = ({ w, c = "bg-ligne" }: { w: string; c?: string }) => <span className={`block h-[0.7cqw] rounded-full ${c}`} style={{ width: w }} />;

function Accueil() {
  return (
    <div className="flex h-full flex-col">
      <p className="text-[1.5cqw] font-semibold">Bonjour Awa</p>
      <div className="mt-[0.8cqw] flex items-center gap-[0.6cqw] rounded-[0.8cqw] bg-doux px-[0.8cqw] py-[0.7cqw] text-[0.9cqw] text-gris"><Search className="size-[1cqw]" />Rechercher</div>
      <div className="mt-[1cqw] rounded-[1cqw] bg-bleu p-[1cqw] text-white"><p className="text-[1.1cqw] font-semibold">Nouveau service</p><span className="mt-[0.5cqw] block h-[0.6cqw] w-2/3 rounded-full bg-white/50" /></div>
      <div className="mt-[1cqw] grid grid-cols-2 gap-[0.7cqw]">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-square rounded-[0.8cqw] bg-doux p-[0.7cqw]"><span className="block size-[2cqw] rounded-[0.5cqw] bg-bleu-pale" /><span className="mt-[0.6cqw] block h-[0.6cqw] w-3/4 rounded-full bg-ligne" /></div>)}</div>
      <Nav actif={0} />
    </div>
  );
}
function Espace() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-[0.8cqw]"><span className="size-[3cqw] rounded-full bg-bleu-pale" /><div className="space-y-[0.4cqw]"><T w="7cqw" c="bg-encre" /><T w="5cqw" /></div></div>
      <p className="mt-[1.4cqw] text-[1.1cqw] font-semibold">Historique</p>
      {[0, 1, 2, 3].map((i) => <div key={i} className="mt-[0.7cqw] flex items-center justify-between rounded-[0.7cqw] bg-doux p-[0.8cqw]"><div className="space-y-[0.4cqw]"><T w="8cqw" c="bg-encre/70" /><T w="5cqw" /></div><Check className="size-[1.2cqw] text-succes" /></div>)}
      <Nav actif={3} />
    </div>
  );
}
function Commande() {
  return (
    <div className="flex h-full flex-col">
      <p className="text-[1.3cqw] font-semibold">Suivi de la commande</p>
      <div className="mt-[1.2cqw] space-y-[1.3cqw]">
        {["Reçue", "Payée", "En préparation", "Livrée"].map((s, i) => (
          <div key={s} className="flex items-center gap-[0.8cqw]">
            <span className={`grid size-[1.8cqw] place-items-center rounded-full ${i < 3 ? "bg-bleu text-white" : "bg-ligne"}`}>{i < 3 && <Check className="size-[1cqw]" />}</span>
            <span className={`text-[1.05cqw] ${i < 3 ? "font-medium" : "text-gris"}`}>{s}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto rounded-[0.8cqw] bg-doux p-[1cqw] text-[1cqw]"><p className="text-gris">Code de remise</p><p className="chiffres text-[1.8cqw] font-semibold tracking-[0.2em]">4 8 2 7</p></div>
    </div>
  );
}
function Pro() {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between"><p className="text-[1.3cqw] font-semibold">Espace pro</p><Bell className="size-[1.3cqw] text-bleu" /></div>
      <div className="mt-[1cqw] rounded-[1cqw] bg-encre p-[1cqw] text-white"><p className="text-[0.9cqw] text-white/60">Aujourd&apos;hui</p><p className="chiffres text-[2.2cqw] font-semibold">42 500 F</p></div>
      {[0, 1, 2].map((i) => <div key={i} className="mt-[0.8cqw] flex items-center gap-[0.7cqw] rounded-[0.7cqw] ring-1 ring-ligne p-[0.8cqw]"><ShoppingBag className="size-[1.2cqw] text-bleu" /><div className="flex-1 space-y-[0.35cqw]"><T w="7cqw" c="bg-encre/70" /><T w="4cqw" /></div><span className="rounded-full bg-bleu px-[0.6cqw] py-[0.2cqw] text-[0.8cqw] text-white">Accepter</span></div>)}
      <Nav actif={2} />
    </div>
  );
}
function Nav({ actif }: { actif: number }) {
  return (
    <div className="mt-auto flex justify-around border-t border-ligne pt-[0.8cqw]">
      {[Home, Search, Package, User].map((I, i) => <I key={i} className={`size-[1.4cqw] ${i === actif ? "text-bleu" : "text-gris-clair"}`} />)}
    </div>
  );
}
