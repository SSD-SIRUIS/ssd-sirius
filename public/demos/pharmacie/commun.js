// Données partagées de la démonstration « Pharmacie Horizon » (pharmacie fictive) : le repère, le plan, l'ordonnance d'exemple.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const REPERE = "En face de la station d'essence, à côté de la mosquée";
// Une écriture illisible, dessinée : aucune vraie ordonnance, aucun nom de médicament.
function trait(x, y, l, g) {
  let d = `M${x} ${y}`, r = g * 97 + 13;
  const h = () => (r = (r * 73 + 41) % 101) / 101;
  while (l > 0) { const p = 5 + h() * 6, a = 5 + h() * 9; d += `q${(p * 0.3).toFixed(1)} ${(-a).toFixed(1)} ${(p * 0.6).toFixed(1)} ${(-a * 0.2).toFixed(1)}t${(p * 0.5).toFixed(1)} ${(a * 0.2).toFixed(1)}`; if (h() > 0.8) { d += `m${(5 + h() * 4).toFixed(1)} 0`; l -= 8; } l -= p * 1.1; }
  return d;
}
function ordonnance(g = 1) {
  const L = [[34, 150 + (g % 3) * 14], [66, 96], [112, 170], [144, 110], [190, 136 + (g % 2) * 20], [222, 88]];
  return `<svg class="ordo" viewBox="0 0 300 380" role="img" aria-label="Ordonnance d'exemple"><rect width="300" height="380" fill="#fdfdfb"/><rect x="24" y="24" width="30" height="30" rx="7" fill="#dfe8ee"/><path d="M39 31v16M31 39h16" stroke="#6b8798" stroke-width="4"/><rect x="64" y="28" width="104" height="8" rx="4" fill="#aebcc5"/><rect x="64" y="43" width="72" height="6" rx="3" fill="#d3dbe0"/><path d="M24 76h252" stroke="#d3dbe0" stroke-width="1.5"/><g fill="none" stroke="#24407c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${L.map(([y, l], i) => `<path d="${trait(i % 2 ? 52 : 28, y + 78, l, g * 7 + i)}"/>`).join("")}<path d="M176 346c10-34 22-34 18-8s16-22 24-14-8 20 6 12 20-22 34-10" stroke-width="2.4"/></g><circle cx="78" cy="334" r="27" fill="none" stroke="#7a5aa6" stroke-width="2" opacity=".6"/><circle cx="78" cy="334" r="19" fill="none" stroke="#7a5aa6" stroke-width="1.3" opacity=".6"/></svg>`;
}
// Le plan : l'avenue, la station d'essence en face, la mosquée à côté, la pharmacie et sa croix.
const PLAN = `<svg class="plan" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Plan : ${esc(REPERE)}"><rect class="p-sol" width="1200" height="420"/><g class="p-bat"><rect x="-20" y="-20" width="230" height="170" rx="10"/><rect x="270" y="-20" width="170" height="170" rx="10"/><rect x="880" y="-20" width="360" height="170" rx="10"/><rect x="-20" y="290" width="230" height="170" rx="10"/><rect x="760" y="290" width="130" height="170" rx="10"/><rect x="950" y="290" width="300" height="170" rx="10"/></g><path class="p-rue" d="M-20 220h1240M240-20v460M850-20v460" stroke-width="58"/><path class="p-axe" d="M-20 220h1240" stroke-width="2.5" stroke-dasharray="22 18"/>
<g class="p-lieu"><rect x="500" y="300" width="200" height="96" rx="12"/><rect x="660" y="24" width="150" height="118" rx="12"/></g><rect class="p-phar" x="490" y="24" width="150" height="118" rx="12"/>
<g class="p-ico"><path d="M578 366v-32h26v32M573 366h36M604 344l10 7v11a4 4 0 0 0 8 0v-16l-9-9M583 341h16"/><path d="M712 106V86a23 23 0 0 1 46 0v20zM735 63v-9M772 106V72M767 72a5 5 0 0 1 10 0"/></g><g class="p-txt"><text x="600" y="325">Station</text><text x="735" y="130">Mosquée</text></g>
<g class="p-croix"><circle cx="565" cy="83" r="34"/><path d="M558 66h14v10h10v14h-10v10h-14V90h-10V76h10z"/></g></svg>`;
