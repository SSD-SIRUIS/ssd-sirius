"use client";

// Scène 3D du hero : une architecture logicielle en trois couches (données,
// services, interfaces) dont les modules s'assemblent, reliés par des flux.
// Légère par construction : géométries partagées, aucune texture, pas d'ombres,
// rendu suspendu hors écran, version allégée sur les appareils modestes.

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const BLEU = new THREE.Color("#0a5cff");
const BLANC = new THREE.Color("#ffffff");
const ASSEMBLAGE = 2.6; // secondes

type Module = { cible: THREE.Vector3; depart: THREE.Vector3; rotDepart: THREE.Euler; taille: [number, number, number]; accent: boolean; delai: number };

// Hasard reproductible : la même composition à chaque visite.
function hasard(graine: number) {
  let a = graine;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COUCHES = [
  { y: -1.25, grille: [[-1.2, -0.6], [0, -0.6], [1.2, -0.6], [-1.2, 0.6], [0, 0.6], [1.2, 0.6]], taille: [0.95, 0.22, 0.95] as [number, number, number] },
  { y: 0, grille: [[-0.9, -0.55], [0.45, -0.55], [-0.9, 0.7], [0.45, 0.7], [1.5, 0.05]], taille: [0.85, 0.3, 0.85] as [number, number, number] },
  { y: 1.25, grille: [[-0.6, 0], [0.6, 0], [0, -1.1], [0, 1.1]], taille: [0.7, 0.18, 0.7] as [number, number, number] },
];
const ACCENTS = new Set(["1-4", "2-0", "0-1"]);

function construire(leger: boolean): Module[] {
  const r = hasard(7);
  const mods: Module[] = [];
  COUCHES.forEach((c, i) => {
    c.grille.forEach(([x, z], j) => {
      if (leger && i === 0 && j > 3) return;
      const cible = new THREE.Vector3(x, c.y, z);
      const depart = cible.clone().add(new THREE.Vector3((r() - 0.5) * 7, (r() - 0.5) * 5, (r() - 0.5) * 6));
      mods.push({
        cible,
        depart,
        rotDepart: new THREE.Euler((r() - 0.5) * 2.4, (r() - 0.5) * 2.4, (r() - 0.5) * 2.4),
        taille: c.taille,
        accent: ACCENTS.has(`${i}-${j}`),
        delai: 0.15 + i * 0.25 + j * 0.06,
      });
    });
  });
  return mods;
}

const adoucir = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4);

function Modules({ mods, immobile, debut }: { mods: Module[]; immobile: boolean; debut: React.MutableRefObject<number | null> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const geos = useMemo(() => {
    const m = new Map<string, THREE.BufferGeometry>();
    mods.forEach((x) => {
      const k = x.taille.join();
      if (!m.has(k)) m.set(k, new RoundedBoxGeometry(...x.taille, 3, 0.07));
    });
    return m;
  }, [mods]);
  const matBlanc = useMemo(() => new THREE.MeshStandardMaterial({ color: BLANC, roughness: 0.35, metalness: 0.05 }), []);
  const matBleu = useMemo(() => new THREE.MeshStandardMaterial({ color: BLEU, roughness: 0.3, metalness: 0.1, emissive: BLEU, emissiveIntensity: 0.25 }), []);

  useFrame(({ clock }) => {
    if (debut.current === null) debut.current = clock.elapsedTime;
    const t = immobile ? 99 : clock.elapsedTime - debut.current;
    mods.forEach((m, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      const k = adoucir((t - m.delai) / ASSEMBLAGE);
      mesh.position.lerpVectors(m.depart, m.cible, k);
      mesh.rotation.set(m.rotDepart.x * (1 - k), m.rotDepart.y * (1 - k), m.rotDepart.z * (1 - k));
      // Une respiration à peine perceptible une fois la structure en place.
      if (k >= 1 && !immobile) mesh.position.y = m.cible.y + Math.sin(clock.elapsedTime * 0.9 + i) * 0.025;
    });
  });

  return (
    <>
      {mods.map((m, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }} geometry={geos.get(m.taille.join())} material={m.accent ? matBleu : matBlanc} position={m.depart} />
      ))}
    </>
  );
}

function Plateaux({ immobile, debut }: { immobile: boolean; debut: React.MutableRefObject<number | null> }) {
  const groupe = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(4.2, 0.02, 3.1), []);
  const bords = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  const matPlan = useMemo(() => new THREE.MeshBasicMaterial({ color: "#eaf1ff", transparent: true, opacity: 0.55, depthWrite: false }), []);
  const matBord = useMemo(() => new THREE.LineBasicMaterial({ color: BLEU, transparent: true, opacity: 0.35 }), []);
  useFrame(({ clock }) => {
    if (!groupe.current || debut.current === null) return;
    const t = immobile ? 99 : clock.elapsedTime - debut.current;
    groupe.current.children.forEach((c, i) => {
      const k = adoucir((t - i * 0.2) / 1.6);
      c.scale.setScalar(0.6 + 0.4 * k);
      ((c as THREE.Group).children as THREE.Mesh[]).forEach((o) => {
        const mat = o.material as THREE.Material & { opacity: number };
        mat.opacity = (o.type === "Mesh" ? 0.55 : 0.35) * k;
      });
    });
  });
  return (
    <group ref={groupe}>
      {COUCHES.map((c, i) => (
        <group key={i} position={[0.15, c.y - 0.2, 0]}>
          <mesh geometry={geo} material={matPlan.clone()} />
          <lineSegments geometry={bords} material={matBord.clone()} />
        </group>
      ))}
    </group>
  );
}

// Les flux : des liaisons verticales entre couches, parcourues par des points lumineux.
function Flux({ mods, leger, immobile, debut }: { mods: Module[]; leger: boolean; immobile: boolean; debut: React.MutableRefObject<number | null> }) {
  const paires = useMemo(() => {
    const p: [THREE.Vector3, THREE.Vector3][] = [];
    const parCouche = (y: number) => mods.filter((m) => m.cible.y === y).map((m) => m.cible);
    const [c0, c1, c2] = COUCHES.map((c) => parCouche(c.y));
    c1.forEach((a, i) => p.push([c0[i % c0.length], a]));
    c2.forEach((a, i) => p.push([c1[(i * 2) % c1.length], a]));
    return p;
  }, [mods]);
  const lignes = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints(paires.flat());
    return g;
  }, [paires]);
  const matLigne = useMemo(() => new THREE.LineBasicMaterial({ color: BLEU, transparent: true, opacity: 0 }), []);
  const points = useRef<(THREE.Mesh | null)[]>([]);
  const geoPoint = useMemo(() => new THREE.SphereGeometry(0.045, 12, 12), []);
  const matPoint = useMemo(() => new THREE.MeshBasicMaterial({ color: BLEU }), []);
  const nb = leger ? Math.min(4, paires.length) : paires.length;

  useFrame(({ clock }) => {
    if (debut.current === null) return;
    const t = immobile ? 99 : clock.elapsedTime - debut.current;
    const visible = adoucir((t - ASSEMBLAGE) / 1);
    matLigne.opacity = 0.45 * visible;
    for (let i = 0; i < nb; i++) {
      const m = points.current[i];
      if (!m) continue;
      const [a, b] = paires[i];
      const k = immobile ? 0.5 : (clock.elapsedTime * 0.35 + i * 0.27) % 1;
      m.position.lerpVectors(a, b, k);
      m.scale.setScalar(visible);
    }
  });

  return (
    <>
      <lineSegments geometry={lignes} material={matLigne} />
      {Array.from({ length: nb }, (_, i) => (
        <mesh key={i} ref={(el) => { points.current[i] = el; }} geometry={geoPoint} material={matPoint} scale={0} />
      ))}
    </>
  );
}

// Réaction limitée au curseur : la structure s'oriente à peine vers lui.
function Orientation({ children, immobile }: { children: React.ReactNode; immobile: boolean }) {
  const g = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  useFrame(() => {
    if (!g.current || immobile) return;
    g.current.rotation.y += (pointer.x * 0.18 - g.current.rotation.y) * 0.04;
    g.current.rotation.x += (-pointer.y * 0.08 - g.current.rotation.x) * 0.04;
  });
  return <group ref={g}>{children}</group>;
}

export default function Scene3D({ immobile = false }: { immobile?: boolean }) {
  const hote = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const leger = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const n = navigator as Navigator & { deviceMemory?: number };
    return (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4 || window.innerWidth < 640;
  }, []);
  const mods = useMemo(() => construire(leger), [leger]);
  const debut = useRef<number | null>(null);

  useEffect(() => {
    const el = hote.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hote} className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={leger ? 1 : [1, 1.75]}
        frameloop={immobile ? "demand" : visible ? "always" : "never"}
        gl={{ antialias: !leger, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [6.2, 4.6, 7.4], fov: 32 }}
        onCreated={({ camera }) => camera.lookAt(0.2, 0, 0)}
      >
        <ambientLight intensity={1.1} />
        <hemisphereLight args={["#ffffff", "#c9d8ff", 0.9]} />
        <directionalLight position={[4, 8, 5]} intensity={1.6} />
        <directionalLight position={[-6, 2, -3]} intensity={0.5} color="#8fb1ff" />
        <Orientation immobile={immobile}>
          <Plateaux immobile={immobile} debut={debut} />
          <Modules mods={mods} immobile={immobile} debut={debut} />
          <Flux mods={mods} leger={leger} immobile={immobile} debut={debut} />
        </Orientation>
      </Canvas>
    </div>
  );
}
