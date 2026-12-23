// Données partagées de la démonstration « La Table de Sira » (restaurant fictif) : la carte, les quartiers livrés, le plan.
const PLATS = {
  poulet: { nom: "Poulet braisé, alloco", court: "Poulet braisé", dans: "Cuit au charbon, servi avec du riz", prix: 4500, un: "le poulet braisé" },
  capitaine: { nom: "Capitaine braisé", court: "Capitaine braisé", photo: "poisson", dans: "Un poisson entier, braisé à la commande", prix: 6000, un: "le capitaine" },
  gras: { nom: "Riz au gras", court: "Riz au gras", photo: "riz-gras", dans: "Riz à la tomate, dés d'alloco, sauce relevée", prix: 2500, un: "le riz au gras" },
  tomate: { nom: "Riz sauce tomate", court: "Riz sauce tomate", photo: "riz-tomate", dans: "Riz blanc, sauce tomate mijotée", prix: 2000, un: "le riz sauce tomate" },
  alloco: { nom: "Alloco", court: "Alloco", dans: "Une assiette de bananes plantain frites", prix: 1000, un: "l'alloco" },
  bissap: { nom: "Bissap", court: "Bissap", dans: "Un verre bien frais, fait maison", prix: 500, un: "le bissap" },
};
for (const [id, p] of Object.entries(PLATS)) p.photo = `../photos/${p.photo || id}.jpg`;
const QUARTIERS = { "Hamdallaye": [1000, 25], "ACI 2000": [500, 15], "Lafiabougou": [1000, 25], "Badalabougou": [1500, 40], "Hippodrome": [1500, 40], "Kalaban Coura": [2000, 50] };
const f0 = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const totalPlats = (l) => Object.entries(l).reduce((s, [id, n]) => s + PLATS[id].prix * n, 0);
// Un plan dessiné : la rue, la pharmacie, le portail bleu et la position du client.
const PLAN = `<svg class="plan" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Position du client sur le plan"><rect width="400" height="190" fill="#eef0ec"/><g fill="#e0e4dc"><rect x="14" y="12" width="92" height="50" rx="5"/><rect x="146" y="12" width="70" height="50" rx="5"/><rect x="232" y="12" width="60" height="50" rx="5"/><rect x="14" y="112" width="92" height="66" rx="5"/><rect x="232" y="112" width="58" height="66" rx="5"/><rect x="334" y="12" width="60" height="50" rx="5"/><rect x="334" y="112" width="60" height="66" rx="5"/></g><g stroke="#fff" stroke-linecap="round"><path d="M-10 87h420" stroke-width="30"/><path d="M126-10v210M312-10v210" stroke-width="22"/></g><rect x="146" y="112" width="70" height="66" rx="5" fill="#d5e8da"/><path d="M181 128v32M165 144h32" stroke="#1c8a4a" stroke-width="11"/><g><rect x="238" y="108" width="34" height="9" rx="2" fill="#2467c9"/></g><g transform="translate(255 102)"><path d="M0 0C-15-17-20-25-20-34a20 20 0 0 1 40 0C20-25 15-17 0 0z" fill="#a3123f"/><circle cy="-34" r="7.500" fill="#fff"/></g></svg>`;
