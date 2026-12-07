"use client";

// L'instrument du héros : un grand disque blanc, façon cadran d'ingénierie, autour d'un
// globe tourné vers l'Afrique (photo Unsplash). Rien n'y est décoratif pour rien :
// - les six capsules en bas = les six étapes de notre méthode, qui s'allument tour à tour ;
// - les trois jauges en haut = nos trois expertises (web, mobile, logiciels métier) ;
// - les coordonnées = Bamako, où le studio est basé ;
// - le repère bleu sur le globe = l'Afrique de l'Ouest.
// Les anneaux tournent lentement (arrêtés si l'utilisateur réduit les animations).

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ETAPES } from "../contenu";

const C = 500; // centre du dessin (viewBox 1000 × 1000)
// Arrondi à 2 décimales : le serveur et le navigateur doivent produire exactement le même dessin.
const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = (r: number, a: number) => [r2(C + r * Math.cos(((a - 90) * Math.PI) / 180)), r2(C + r * Math.sin(((a - 90) * Math.PI) / 180))] as const;
const arc = (r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const COURTS = ["Cadrage", "Conception", "Architecture", "Développement", "Tests", "Mise en service"];

export default function Instrument({ photo }: { photo: string }) {
  const reduit = useReducedMotion();
  const [etape, setEtape] = useState(0);
  useEffect(() => {
    if (reduit) return;
    const id = window.setInterval(() => setEtape((e) => (e + 1) % 6), 1800);
    return () => window.clearInterval(id);
  }, [reduit]);
  const tourne = (duree: number, sens = 1) =>
    reduit ? undefined : { transformOrigin: `${C}px ${C}px`, animation: `instrument-tour ${duree}s linear infinite ${sens < 0 ? "reverse" : ""}` };

  return (
    <div className="@container relative aspect-square w-full select-none text-encre">
      <style>{`@keyframes instrument-tour { to { transform: rotate(360deg); } }`}</style>
      <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <filter id="instrument-ombre" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="34" stdDeviation="36" floodColor="#0c1220" floodOpacity="0.28" />
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0c1220" floodOpacity="0.08" />
          </filter>
          <path id="instrument-texte-bas" d={`M ${pt(352, 232).join(" ")} A 352 352 0 0 0 ${pt(352, 128).join(" ")}`} />
        </defs>

        {/* Arcs extérieurs, hors du disque, qui tournent lentement */}
        <g style={tourne(90)}>
          <path d={arc(468, 300, 352)} fill="none" stroke="currentColor" strokeWidth="2" />
          <path d={arc(468, 20, 48)} fill="none" stroke="currentColor" strokeWidth="2" />
          <path d={arc(458, 316, 330)} fill="none" stroke="currentColor" strokeWidth="18" />
          <path d={arc(476, 150, 205)} fill="none" stroke="#b8b8c0" strokeWidth="1.5" />
          <path d={arc(458, 168, 176)} fill="none" stroke="currentColor" strokeWidth="18" />
        </g>
        <g style={tourne(140, -1)}>
          <path d={arc(490, 60, 112)} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 9" />
          <path d={arc(490, 236, 262)} fill="none" stroke="currentColor" strokeWidth="1.5" />
        </g>

        {/* Le disque blanc, avec ses trois molettes à droite et sa pastille en bas à gauche */}
        <g filter="url(#instrument-ombre)">
          <circle cx={C} cy={C} r="410" fill="#fdfdfd" />
          {[62, 90, 118].map((a) => {
            const [x, y] = pt(418, a);
            return <circle key={a} cx={x} cy={y} r="40" fill="#fdfdfd" />;
          })}
          <rect x="150" y="770" width="120" height="58" rx="29" fill="#fdfdfd" transform="rotate(28 210 799)" />
        </g>
        {[62, 90, 118].map((a, i) => {
          const [x, y] = pt(418, a);
          const [dx, dy] = [r2(Math.cos((i * 70 - 40) * (Math.PI / 180)) * 18), r2(Math.sin((i * 70 - 40) * (Math.PI / 180)) * 18)];
          return (
            <g key={a}>
              <circle cx={x} cy={y} r="27" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx={x + dx} cy={y + dy} r="4.5" fill="currentColor" />
            </g>
          );
        })}
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={178 + i * 22} cy={790 + i * 12} r={i === 1 ? 5 : 3.5} fill={i === 1 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" />)}

        {/* Graduations : elles tournent à l'inverse des arcs */}
        <g style={tourne(200, -1)}>
          {Array.from({ length: 120 }, (_, i) => {
            const a = i * 3;
            const long = i % 10 === 0;
            const [x0, y0] = pt(long ? 372 : 380, a);
            const [x1, y1] = pt(390, a);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={long ? "currentColor" : "var(--color-gris-clair)"} strokeWidth={long ? 2 : 1.2} />;
          })}
        </g>
        <path d={arc(340, 210, 330)} fill="none" stroke="#e4e4e8" strokeWidth="10" strokeLinecap="round" />
        <path d={arc(340, 230, 262)} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        <path d={arc(262, 300, 420)} fill="none" stroke="currentColor" strokeWidth="12" />
        <path d={arc(262, 140, 200)} fill="none" stroke="#d7d7dc" strokeWidth="12" />
        <path d={arc(250, 0, 360)} fill="none" stroke="#ececf0" strokeWidth="1.5" />

        {/* Coordonnées de Bamako, en code-barres et en clair */}
        <g>
          {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 4, 1, 2].map((w, i, l) => (
            <rect key={i} x="772" y={380 + l.slice(0, i).reduce((s, v) => s + v + 4, 0)} width={i % 3 === 0 ? 92 : 70} height={w} fill="currentColor" opacity={0.85} />
          ))}
        </g>
        <text x="772" y="578" fontFamily="ui-monospace, monospace" fontSize="15" fill="currentColor">N 12.639</text>
        <text x="772" y="600" fontFamily="ui-monospace, monospace" fontSize="15" fill="#8a8a93">O 8.002</text>

        {/* Texte courbe du bas */}
        <text fontFamily="ui-monospace, monospace" fontSize="15" letterSpacing="3" fill="#6e6e73">
          <textPath href="#instrument-texte-bas" startOffset="50%" textAnchor="middle">BAMAKO · AFRIQUE DE L&apos;OUEST</textPath>
        </text>
      </svg>

      {/* Le globe, net, au cœur du cadran */}
      <div className="absolute left-1/2 top-1/2 aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full shadow-[inset_0_0_0_6px_#fdfdfd,0_0_0_1px_rgb(0_0_0/0.06)]">
        <img src={`https://images.unsplash.com/photo-${photo}?w=900&h=900&fit=crop&crop=entropy&auto=format&q=82`} alt="Un globe terrestre tourné vers l'Afrique" className="h-full w-full scale-[1.35] object-cover" />
        {/* Réticule et repère : l'Afrique de l'Ouest */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <circle cx="50" cy="50" r="24" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.4" />
          <circle cx="50" cy="50" r="12" fill="rgb(255 255 255 / 0.12)" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.3" />
          <path d="M50 22 V30 M50 70 V78 M22 50 H30 M70 50 H78" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.4" />
          <circle cx="50" cy="50" r="1.2" fill="#fff" />
        </svg>
      </div>
      <span className="absolute left-1/2 top-1/2 grid size-[3.2%] -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: "40.5%", top: "41%" }}>
        {!reduit && <span className="absolute inset-0 animate-ping rounded-full bg-bleu/60" />}
        <span className="relative size-full rounded-full border-2 border-white bg-bleu shadow-[0_0_0_4px_rgb(10_92_255/0.25)]" />
      </span>

      {/* Les trois expertises */}
      <div className="absolute left-[29%] top-[11.5%] flex gap-[3.2%] text-[clamp(6px,1.05cqw,11px)]">
        {["Web", "Mobile", "Métier"].map((t, i) => (
          <div key={t} className="flex items-center gap-1.5">
            <svg viewBox="0 0 20 20" className="size-[2.6em]" aria-hidden>
              <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d={`M10 10 L10 1 A9 9 0 ${i === 2 ? 1 : 0} 1 ${r2(10 + 9 * Math.sin(((i + 1) * 120 * Math.PI) / 180))} ${r2(10 - 9 * Math.cos(((i + 1) * 120 * Math.PI) / 180))} Z`} fill="currentColor" />
            </svg>
            <span className="font-mono uppercase tracking-[0.08em] text-encre/70">{t}</span>
          </div>
        ))}
      </div>

      {/* Six étapes, du cadrage à la mise en service */}
      <div className="absolute left-[12%] top-[33%] text-encre">
        <p className="text-[clamp(20px,7.5cqw,84px)] font-bold leading-none tracking-[-0.06em]">0{etape + 1}</p>
        <p className="mt-[0.4em] inline-block bg-sombre px-[0.6em] py-[0.15em] font-mono text-[clamp(6px,1.2cqw,13px)] text-white">ÉTAPE · {String(etape + 1).padStart(2, "0")}/06</p>
        <p className="mt-[0.3em] w-[9em] text-[clamp(7px,1.35cqw,14px)] font-semibold leading-tight">{COURTS[etape]}</p>
      </div>
      <div className="absolute bottom-[21%] left-1/2 flex -translate-x-1/2 gap-[0.9%]" style={{ width: "40%" }} aria-label="Les six étapes de notre méthode">
        {ETAPES.map((e, i) => (
          <span
            key={e.numero}
            title={e.titre}
            className={`grid aspect-[3/5] flex-1 place-items-center rounded-full border-[1.5px] font-mono text-[clamp(6px,1.05cqw,11px)] transition-colors duration-500 ${
              i === etape ? "border-bleu bg-bleu text-white" : i < etape ? "border-encre bg-sombre text-white" : "border-encre bg-fond text-encre"
            }`}
          >
            {e.numero}
          </span>
        ))}
      </div>
    </div>
  );
}
