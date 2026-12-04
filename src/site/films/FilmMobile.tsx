"use client";

// Film 02 — « La technologie en mouvement ».
// Le téléphone arrive tourné en 3D et se met face à nous ; à chaque écran, un
// objet en sort (lieu, historique, commande, notification). Puis il pivote vers
// un ordinateur qui porte la plateforme centrale ; les objets la rejoignent le
// long de liaisons lumineuses. Maquettes de démonstration, rien de réel.

import { motion, useTransform, type MotionValue } from "motion/react";
import { Bell, Check, Home, Package, Search, ShoppingBag, User } from "lucide-react";
import FilmDefilant, { type EtapeFilm } from "./FilmDefilant";
import { Objet3D, type NomObjet } from "../ui/Objets3D";

const ETAPES: EtapeFilm[] = [
  { de: 0, a: 0.24, texte: "L'application : ce que vos usagers ont en main." },
  { de: 0.24, a: 0.37, texte: "Un espace personnel, avec son historique." },
  { de: 0.37, a: 0.5, texte: "Une demande ou une commande, suivie étape par étape." },
  { de: 0.5, a: 0.64, texte: "De l'autre côté, l'interface professionnelle la reçoit." },
  { de: 0.64, a: 1, texte: "Et une plateforme centrale fait fonctionner l'ensemble." },
];

const ECRANS = [Accueil, Espace, Commande, Pro];
// Plage de chaque écran sur la timeline.
const PLAGES: [number, number][] = [[0, 0.24], [0.24, 0.37], [0.37, 0.5], [0.5, 1]];
// L'objet qui sort de chaque écran, et sa place autour du téléphone (cqw).
const SORTIES: { nom: NomObjet; x: number; y: number }[] = [
  { nom: "epingle-carte", x: 25, y: 9 },
  { nom: "dossier", x: 66, y: 7 },
  { nom: "sac", x: 68, y: 33 },
  { nom: "cloche", x: 24, y: 35 },
];

export default function FilmMobile() {
  return (
    <FilmDefilant
      id="film-mobile"
      surtitre="Écosystèmes mobiles"
      message={<>Des expériences mobiles <span className="accent-serif text-bleu">connectées</span> à des plateformes qui font fonctionner l&apos;ensemble.</>}
      etapes={ETAPES}
      hauteur={320}
      sombre
      mention="Maquettes de démonstration"
    >
      {(p) => <Scene p={p} />}
    </FilmDefilant>
  );
}

const sortie = (t: number) => 1 - Math.pow(1 - t, 3);

function Scene({ p }: { p: MotionValue<number> }) {
  // Le téléphone : arrivée en rotation, face caméra, puis pivot vers la plateforme.
  const telO = useTransform(p, [0, 0.05], [0, 1]);
  const telRY = useTransform(p, [0, 0.14, 0.64, 0.8], [-38, 0, 0, 24], { ease: sortie });
  const telRX = useTransform(p, [0, 0.14], [12, 0], { ease: sortie });
  const telX = useTransform(p, [0.64, 0.8], [0, -27], { ease: sortie });
  const telS = useTransform(p, [0, 0.14, 0.64, 0.8], [0.86, 1, 1, 0.86], { ease: sortie });
  const transformTel = useTransform([telX, telRY, telRX, telS], ([x, ry, rx, sc]: number[]) => `translateX(${x}cqw) rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc})`);
  const reflet = useTransform(p, [0, 0.16], ["-60%", "160%"]);
  // La plateforme sur son ordinateur.
  const ordiO = useTransform(p, [0.66, 0.76], [0, 1]);
  const ordiRY = useTransform(p, [0.66, 0.84], [-34, -14], { ease: sortie });
  const ordiX = useTransform(p, [0.66, 0.84], [10, 0], { ease: sortie });
  const transformOrdi = useTransform([ordiX, ordiRY], ([x, ry]: number[]) => `translateX(${x}cqw) rotateY(${ry}deg)`);
  const halo = useTransform(p, [0, 0.5, 1], [0.3, 0.45, 0.75]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[22px] bg-[#0b0d14] ring-1 ring-white/10 [container-type:inline-size] [perspective:120cqw]" role="img" aria-label="Animation : une application mobile reliée à une interface professionnelle et à une plateforme centrale">
      <motion.div style={{ opacity: halo }} className="absolute inset-0 bg-[radial-gradient(45%_60%_at_50%_55%,rgb(10_92_255/0.55),transparent_70%)]" />
      <div className="absolute inset-x-[10cqw] bottom-[3cqw] h-[6cqw] rounded-[50%] bg-bleu/20 blur-[3cqw]" />

      {/* La plateforme centrale, sur un ordinateur portable */}
      <motion.div style={{ opacity: ordiO, transform: transformOrdi, transformStyle: "preserve-3d" }} className="absolute left-[44cqw] top-[7cqw] w-[51cqw]">
        <div className="rounded-t-[1.6cqw] bg-[#1c1d22] p-[0.9cqw] ring-1 ring-white/15">
          <div className="h-[29cqw] overflow-hidden rounded-[0.8cqw] bg-white">
            <div className="flex h-[2.6cqw] items-center gap-[0.5cqw] bg-[#f6f6f8] px-[1cqw]">
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="size-[0.7cqw] rounded-full" style={{ background: c }} />)}
              <span className="ml-[1cqw] text-[0.95cqw] text-gris">Plateforme centrale</span>
            </div>
            <div className="grid grid-cols-3 gap-[0.9cqw] p-[1.2cqw]">
              {[["Commandes", "128"], ["Usagers actifs", "2 410"], ["Paiements", "97 %"]].map(([l, v]) => (
                <div key={l} className="rounded-[0.8cqw] bg-doux p-[0.9cqw]">
                  <p className="text-[0.9cqw] text-gris">{l}</p>
                  <p className="chiffres text-[2cqw] font-semibold tracking-[-0.03em] text-encre">{v}</p>
                </div>
              ))}
              <div className="col-span-2 h-[15cqw] rounded-[0.8cqw] bg-doux p-[1cqw]">
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                  {[18, 26, 22, 31, 28, 36, 33, 38].map((h, i) => <rect key={i} x={i * 12.5 + 2} y={40 - h} width="8" height={h} rx="1.5" fill={i === 7 ? "#0a5cff" : "#c9d6f5"} />)}
                </svg>
              </div>
              <div className="h-[15cqw] space-y-[0.7cqw] rounded-[0.8cqw] bg-doux p-[0.9cqw]">
                {["Reçue", "En préparation", "Livrée"].map((s, i) => (
                  <div key={s} className="flex items-center gap-[0.5cqw] rounded-[0.6cqw] bg-white p-[0.6cqw] text-[0.9cqw] text-encre">
                    <span className={`size-[0.8cqw] rounded-full ${["bg-bleu", "bg-attention", "bg-succes"][i]}`} />{s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mx-[-3cqw] h-[1.4cqw] rounded-b-[1.2cqw] bg-[linear-gradient(#d9dbe3,#8d909b)]" />
      </motion.div>

      {/* Les liaisons lumineuses téléphone → plateforme */}
      <svg viewBox="0 0 100 56.25" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {CHEMINS.map((c, i) => <Liaison key={i} p={p} c={c} i={i} />)}
      </svg>

      {/* Les objets qui sortent des écrans */}
      {SORTIES.map((o, i) => <Sortie key={o.nom} p={p} o={o} i={i} />)}

      {/* Le téléphone */}
      <motion.div style={{ opacity: telO, transform: transformTel }} className="absolute left-1/2 top-[3cqw] -ml-[10.5cqw] h-[48cqw] w-[21cqw] rounded-[3cqw] bg-[linear-gradient(145deg,#2a2b31,#121317)] p-[0.8cqw] shadow-[0_3cqw_6cqw_-2cqw_rgb(0_0_0/0.7)] ring-1 ring-white/15">
        <div className="relative h-full w-full overflow-hidden rounded-[2.3cqw] bg-white">
          <div className="absolute left-1/2 top-[0.8cqw] z-10 h-[1.6cqw] w-[6cqw] -translate-x-1/2 rounded-full bg-black" />
          {ECRANS.map((E, i) => <Ecran key={i} p={p} i={i}><E /></Ecran>)}
          <motion.div style={{ x: reflet }} className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)]" />
        </div>
      </motion.div>
    </div>
  );
}

function Sortie({ p, o, i }: { p: MotionValue<number>; o: (typeof SORTIES)[number]; i: number }) {
  const debut = PLAGES[i][0] + (i === 0 ? 0.1 : 0.02);
  const k = useTransform(p, [debut, debut + 0.08], [0, 1], { ease: sortie });
  // Vers la plateforme à la fin.
  const r = useTransform(p, [0.74 + i * 0.02, 0.86 + i * 0.02], [0, 1], { ease: (t) => t * t });
  const x = useTransform([k, r], ([a, b]: number[]) => `${46 + (o.x - 46) * a + (66 - o.x) * b}cqw`);
  const y = useTransform([k, r], ([a, b]: number[]) => `${22 + (o.y - 22) * a + (20 - o.y) * b}cqw`);
  const scale = useTransform([k, r], ([a, b]: number[]) => (0.2 + 0.8 * a) * (1 - 0.8 * b));
  const opacity = useTransform([k, r], ([a, b]: number[]) => Math.min(a * 2, 1) * (1 - b));
  return (
    <motion.div style={{ x, y, scale, opacity }} className="absolute left-0 top-0 z-10 w-[9cqw]">
      <div style={{ filter: "drop-shadow(0 0 1.2cqw rgb(120 160 255 / 0.55))" }}>
        <Objet3D nom={o.nom} taille={160} className="h-auto w-full motion-safe:animate-flotte" />
      </div>
    </motion.div>
  );
}

function Ecran({ p, i, children }: { p: MotionValue<number>; i: number; children: React.ReactNode }) {
  const [a, b] = PLAGES[i];
  const o = useTransform(p, i === 0 ? [b - 0.02, b + 0.02] : i === 3 ? [a - 0.02, a + 0.02] : [a - 0.02, a + 0.02, b - 0.02, b + 0.02], i === 0 ? [1, 0] : i === 3 ? [0, 1] : [0, 1, 1, 0]);
  const x = useTransform(p, [a - 0.02, a + 0.02], i === 0 ? ["0%", "0%"] : ["12%", "0%"]);
  return (
    <motion.div style={{ opacity: o, x }} className="absolute inset-0 px-[1.4cqw] pb-[1.2cqw] pt-[3.4cqw] text-encre">
      {children}
    </motion.div>
  );
}

// Trois liaisons, chacune parcourue par des points lumineux pilotés par le défilement.
const CHEMINS = [
  [[33, 17], [38, 13], [41, 14], [45, 15]],
  [[33, 27], [38, 27], [41, 25], [45, 25]],
  [[33, 37], [38, 41], [41, 37], [45, 35]],
] as const;
const bezier = (c: (typeof CHEMINS)[number], t: number) => {
  const u = 1 - t;
  const f = (k: 0 | 1) => u * u * u * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t * t * t * c[3][k];
  return [f(0), f(1)];
};

function Liaison({ p, c, i }: { p: MotionValue<number>; c: (typeof CHEMINS)[number]; i: number }) {
  const l = useTransform(p, [0.72, 0.84], [0, 1], { clamp: true });
  const d = `M${c[0][0]} ${c[0][1]} C${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]} ${c[3][0]} ${c[3][1]}`;
  return (
    <g>
      <motion.path d={d} fill="none" stroke="#5b8cff" strokeWidth="0.3" strokeOpacity="0.7" style={{ pathLength: l }} />
      {[0, 0.5].map((dec) => <Point key={dec} p={p} c={c} dec={dec + i * 0.17} />)}
    </g>
  );
}

function Point({ p, c, dec }: { p: MotionValue<number>; c: (typeof CHEMINS)[number]; dec: number }) {
  const t = useTransform(p, (v) => ((v - 0.8) * 7 + dec) % 1);
  const cx = useTransform(t, (v) => bezier(c, v)[0]);
  const cy = useTransform(t, (v) => bezier(c, v)[1]);
  const o = useTransform(p, [0.8, 0.84], [0, 1]);
  return <motion.circle r="0.45" fill="#9db9ff" style={{ cx, cy, opacity: o }} />;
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
