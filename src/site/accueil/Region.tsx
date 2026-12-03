"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import carte from "@/data/carte-afrique-ouest.json";
import Apparition from "../ui/Apparition";

type Ville = { id: string; nom: string; x: number; y: number };
const villes = carte.villes as Ville[];
const bamako = villes.find((v) => v.id === "bamako")!;
const autres = villes.filter((v) => v.id !== "bamako");
// Position des étiquettes, pour qu'aucune ne chevauche un arc.
const ETIQUETTE: Record<string, [number, number, "start" | "end"]> = {
  dakar: [1.4, -1.6, "start"],
  conakry: [1.5, 2.4, "start"],
  abidjan: [1.5, 2.2, "start"],
  ouagadougou: [0, -2.4, "middle" as "start"],
  niamey: [1.4, -1.4, "start"],
  bamako: [-1.6, 3.4, "end"],
};

const arc = (a: Ville, b: Ville) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  return `M ${a.x} ${a.y} Q ${mx} ${my - dist * 0.35} ${b.x} ${b.y}`;
};

const PAYS = ["Mali", "Sénégal", "Côte d'Ivoire", "Guinée", "Burkina Faso", "Niger"];

export default function Region() {
  const ref = useRef<HTMLDivElement>(null);
  const vu = useInView(ref, { once: true, margin: "-20% 0px" });
  const reduit = useReducedMotion();
  const W = carte.largeur;
  const H = carte.hauteur;

  return (
    <section className="overflow-hidden bg-white py-28 md:py-40" aria-labelledby="region-titre">
      <div className="conteneur">
        <Apparition className="max-w-3xl">
          <p className="surtitre">Notre terrain</p>
          <h2 id="region-titre" className="titre-section mt-3">
            Basés à Bamako. Au service de l&apos;Afrique de l&apos;Ouest.
          </h2>
          <p className="chapeau mt-5">
            Les paiements mobiles de la région, les connexions qui coupent, les usages de vos clients : nous les connaissons, parce que nous les vivons.
          </p>
        </Apparition>

        <div ref={ref} className="relative mx-auto mt-14 max-w-5xl">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Carte de l'Afrique de l'Ouest : des liaisons partent de Bamako vers Dakar, Conakry, Abidjan, Ouagadougou et Niamey">
            <defs>
              <linearGradient id="arc-degrade" x1="0" x2="1">
                <stop offset="0%" stopColor="#0a5cff" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0a5cff" />
              </linearGradient>
              <radialGradient id="halo">
                <stop offset="0%" stopColor="#0a5cff" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0a5cff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g>
              {carte.points.map(([x, y, k], i) => (
                <circle key={i} cx={x} cy={y} r={0.26} fill={k ? "#b7cdfb" : "#e6e6eb"} />
              ))}
            </g>
            <circle cx={bamako.x} cy={bamako.y} r={9} fill="url(#halo)" />
            {autres.map((v, i) => (
              <g key={v.id}>
                <motion.path
                  d={arc(bamako, v)}
                  fill="none"
                  stroke="url(#arc-degrade)"
                  strokeWidth={0.32}
                  strokeLinecap="round"
                  initial={{ pathLength: reduit ? 1 : 0 }}
                  animate={vu ? { pathLength: 1 } : undefined}
                  transition={{ duration: 1.4, delay: 0.3 + i * 0.18, ease: [0.65, 0, 0.35, 1] }}
                />
                {vu && !reduit && (
                  <circle r={0.5} fill="#0a5cff">
                    <animateMotion dur={`${2.6 + i * 0.3}s`} begin={`${1.8 + i * 0.18}s`} repeatCount="indefinite" path={arc(bamako, v)} />
                  </circle>
                )}
                <motion.g initial={{ opacity: reduit ? 1 : 0 }} animate={vu ? { opacity: 1 } : undefined} transition={{ delay: 1.2 + i * 0.18 }}>
                  <circle cx={v.x} cy={v.y} r={0.75} fill="#fff" stroke="#0a5cff" strokeWidth={0.35} />
                  <text
                    x={v.x + ETIQUETTE[v.id][0]}
                    y={v.y + ETIQUETTE[v.id][1]}
                    textAnchor={v.id === "ouagadougou" ? "middle" : ETIQUETTE[v.id][2]}
                    className="fill-encre text-[2px] font-semibold"
                  >
                    {v.nom}
                  </text>
                </motion.g>
              </g>
            ))}
            <circle cx={bamako.x} cy={bamako.y} r={1.1} fill="#0a5cff" />
            {!reduit && (
              <circle cx={bamako.x} cy={bamako.y} r={1.1} fill="none" stroke="#0a5cff" strokeWidth={0.25}>
                <animate attributeName="r" from="1.1" to="5" dur="2.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.8" to="0" dur="2.4s" repeatCount="indefinite" />
              </circle>
            )}
            <text x={bamako.x + ETIQUETTE.bamako[0]} y={bamako.y + ETIQUETTE.bamako[1]} textAnchor="end" className="fill-bleu text-[2.4px] font-bold">
              Bamako
            </text>
          </svg>
        </div>

        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
          {PAYS.map((p, i) => (
            <Apparition as="li" key={p} delai={i * 0.05} y={10} className="rounded-full bg-doux px-4 py-2 text-[15px] font-medium">
              {p}
            </Apparition>
          ))}
        </ul>
      </div>
    </section>
  );
}
