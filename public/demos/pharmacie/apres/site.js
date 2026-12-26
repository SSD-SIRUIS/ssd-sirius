/* Le site de la pharmacie (simulation) : l'ouverture suit le bouton du comptoir, la demande part directement sur son écran. */
const $ = (i) => document.getElementById(i), parler = (m) => { if (parent !== window) parent.postMessage(m, location.origin); };
const C = { garde: false, ferme: false, type: "photo", photo: false, mot: "", nom: "", tel: "", suivi: null };
$("plan").innerHTML = PLAN; $("rep").textContent = REPERE; $("ord").innerHTML = ordonnance(2);
function ouverture() {
  document.body.className = C.garde ? "garde" : C.ferme ? "ferme" : "";
  $("etat").textContent = C.garde ? "De garde cette nuit." : C.ferme ? "Fermé aujourd'hui." : "Ouvert jusqu'à 22\u00a0h.";
  $("sous").textContent = (C.garde ? "Ouvert toute la nuit, jusqu'à demain 8\u00a0h. " : C.ferme ? "On rouvre demain à 8\u00a0h. " : "") + REPERE + ".";
  $("hor").innerHTML = [["Du lundi au samedi", "8 h à 22 h"], ["Dimanche", "9 h à 13 h"], ["Cette nuit", C.garde ? "De garde, ouvert jusqu'à 8 h" : "Pas de garde"], ["Prochaine garde", C.garde ? "Mardi soir" : "Vendredi soir"]].map(([a, b]) => `<div class="${a === "Cette nuit" && C.garde ? "on" : ""}"><dt>${a}</dt><dd>${b.replace(/ h/g, "\u00a0h")}</dd></div>`).join("");
}
const tete = (t) => `<div class="ft"><h2>${t}</h2><button class="x" data-fermer="1">Fermer</button></div>`;
function feuille() {
  if (C.suivi) return suivi();
  $("fc").innerHTML = `${tete("Demander un médicament")}<div class="seg" role="radiogroup">${[["photo", "J'ai une ordonnance"], ["mot", "J'écris le nom"]].map(([v, t]) => `<button role="radio" aria-checked="${C.type === v}" data-type="${v}">${t}</button>`).join("")}</div>
  ${C.type === "photo" ? (C.photo ? `<div class="ph">${ordonnance(3)}<div><b>Votre photo est prête</b><span>C'est une ordonnance d'exemple.</span><button class="lien" data-photo="0">Reprendre la photo</button></div></div>` : `<button class="pr" data-photo="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>Prendre l'ordonnance en photo</button>`) : `<label class="ch"><span>Le nom, comme sur la boîte</span><input id="fm" autocomplete="off" value="${esc(C.mot)}"></label>`}
  <div class="dx"><label class="ch"><span>Votre prénom</span><input id="fn" autocomplete="off" placeholder="Sali" value="${esc(C.nom)}"></label><label class="ch"><span>Votre WhatsApp</span><input id="ft" inputmode="tel" autocomplete="off" placeholder="00 00 00 00" value="${esc(C.tel)}"></label></div>
  <p class="pt2">Seule l'équipe de la pharmacie voit votre demande. Gardez l'ordonnance : il faudra l'apporter.</p><p class="err" id="err" role="alert"></p><button class="btn lg" data-envoi="1">Envoyer au pharmacien</button>`;
}
const DIT = {
  regarde: ["Le pharmacien regarde.", "Vous recevez sa réponse ici et sur WhatsApp."],
  oui: ["Oui, nous l'avons.", "Venez avec votre ordonnance."],
  non: ["Pas aujourd'hui.", "Voulez-vous qu'on vous écrive quand il arrive ?"],
  attend: ["C'est noté.", "On vous écrit dès qu'il arrive."],
  refus: ["C'est noté.", "Merci de nous avoir demandé."],
  arrive: ["Ce que vous attendiez est là.", "Venez avec votre ordonnance."],
};
function suivi() { const s = C.suivi, [t, p] = DIT[s.etat], ouv = s.etat === "oui" || s.etat === "arrive";
  $("fc").innerHTML = `${tete(s.etat === "non" && s.partie ? "Il en manque un." : t)}<p class="rien">${ouv ? `${C.garde ? "Nous sommes de garde, ouverts toute la nuit" : C.ferme ? "Nous rouvrons demain à 8\u00a0h" : "Nous sommes ouverts jusqu'à 22\u00a0h"}. ` : ""}${s.etat === "non" && s.partie ? "Le reste de votre ordonnance est là. " : ""}${p}</p>
  ${s.etat === "non" ? '<div class="ch2"><button class="btn" data-rep="1">Oui, écrivez-moi</button><button class="btn b2" data-rep="0">Non merci</button></div>' : ""}
  ${s.etat === "regarde" || s.etat === "attend" ? `<div class="demo"><p><b>Vous êtes le client.</b> Passez maintenant du côté de la pharmacie : ${s.etat === "regarde" ? "votre demande vient d'arriver au comptoir." : "le médicament est dans la liste à commander."}</p><button class="btn" data-comptoir="1">Voir le comptoir</button></div>` : ""}${s.etat === "non" ? "" : '<button class="btn b2 lg" data-neuf="1">Nouvelle demande</button>'}`; }
const tout = () => { ouverture(); if ($("feu").open) feuille(); };
function envoyer() {
  if (C.type === "photo" ? !C.photo : !C.mot.trim()) { $("err").textContent = C.type === "photo" ? "Prenez d'abord l'ordonnance en photo." : "Écrivez d'abord le nom."; return; }
  const ref = "p" + Date.now(); C.suivi = { ref, etat: "regarde" };
  parler({ type: "sirius-pharma-demande", demande: { ref, nom: C.nom.trim() || "Visiteur", type: C.type, mot: C.type === "mot" ? C.mot.trim() : "" } });
  C.photo = false; C.mot = ""; feuille(); $("feu").scrollTop = 0;
}
document.addEventListener("click", (e) => {
  if (e.target === $("feu")) return $("feu").close();
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (D.demande) { feuille(); $("feu").showModal(); $("feu").scrollTop = 0; return; }
  if (D.fermer) return $("feu").close();
  if (D.envoi) return envoyer();
  if (D.comptoir) return parler({ type: "sirius-demo-ouvrir", ecran: "comptoir" });
  if (D.rep) { C.suivi.etat = D.rep === "1" ? "attend" : "refus"; parler({ type: "sirius-pharma-reponse", ref: C.suivi.ref, oui: D.rep === "1" }); return feuille(); }
  if (D.neuf) C.suivi = null; else if (D.type) C.type = D.type; else if (D.photo) C.photo = D.photo === "1"; else return;
  feuille(); if (D.type) $("fm")?.focus();
});
document.addEventListener("input", (e) => { const k = { fm: "mot", fn: "nom", ft: "tel" }[e.target.id]; if (k) C[k] = e.target.value; });
addEventListener("message", (e) => { if (e.origin !== location.origin || !e.data) return; const m = e.data;
  if (m.type === "sirius-pharma-ouverture") { C.garde = !!m.garde; C.ferme = !!m.ferme; tout(); }
  if (m.type === "sirius-pharma-etat" && C.suivi?.ref === m.ref && DIT[m.etat]) { C.suivi.etat = m.etat; C.suivi.partie = !!m.partie; tout(); } });
tout();
