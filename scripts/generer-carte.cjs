// Génère src/data/carte-afrique-ouest.json : la carte en points de l'Afrique de l'Ouest
// utilisée sur l'accueil. À relancer seulement si l'on change la zone ou les pays.
//   node scripts/generer-carte.cjs
const fs = require("fs");
const path = require("path");
const DM = require("dotted-map").default || require("dotted-map");

const region = { lat: { min: 3.5, max: 25 }, lng: { min: -18.5, max: 16.5 } };
const height = 64;
const PAYS = ["MLI", "SEN", "CIV", "GIN", "BFA", "NER"];
const VILLES = [
  { id: "bamako", nom: "Bamako", lat: 12.6392, lng: -8.0029 },
  { id: "dakar", nom: "Dakar", lat: 14.7167, lng: -17.4677 },
  { id: "abidjan", nom: "Abidjan", lat: 5.36, lng: -4.0083 },
  { id: "conakry", nom: "Conakry", lat: 9.6412, lng: -13.5784 },
  { id: "ouagadougou", nom: "Ouagadougou", lat: 12.3714, lng: -1.5197 },
  { id: "niamey", nom: "Niamey", lat: 13.5116, lng: 2.1254 },
];

const base = new DM({ height, grid: "diagonal", region });
const cibles = new DM({ height, grid: "diagonal", region, countries: PAYS });
const cle = (p) => `${p.x.toFixed(2)}:${p.y.toFixed(2)}`;
const set = new Set(cibles.getPoints().map(cle));
const r = (n) => Math.round(n * 100) / 100;
const points = base.getPoints().map((p) => [r(p.x), r(p.y), set.has(cle(p)) ? 1 : 0]);
const villes = VILLES.map((v) => {
  const p = base.addPin({ lat: v.lat, lng: v.lng });
  return { id: v.id, nom: v.nom, x: r(p.x), y: r(p.y) };
});
const out = { largeur: base.image.width, hauteur: base.image.height, points, villes };
fs.writeFileSync(path.join(__dirname, "..", "src", "data", "carte-afrique-ouest.json"), JSON.stringify(out));
console.log(points.length, "points,", points.filter((p) => p[2]).length, "dans les pays visés", out.largeur, out.hauteur);
