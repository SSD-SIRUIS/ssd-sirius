/* Le site du restaurant (simulation) : la carte suit la cuisine, la commande part directement sur son écran. */
const $ = (i) => document.getElementById(i), parler = (m) => { if (parent !== window) parent.postMessage(m, location.origin); };
const C = { l: {}, mode: "livraison", q: "Hamdallaye", pos: false, rep: "", nom: "", tel: "", paie: "especes", billet: 0, finis: [], suivi: null };
const nb = () => Object.values(C.l).reduce((a, b) => a + b, 0), frais = () => (C.mode === "livraison" ? QUARTIERS[C.q][0] : 0), total = () => totalPlats(C.l) + frais();
$("plan").innerHTML = PLAN;
$("qua").innerHTML = Object.entries(QUARTIERS).map(([q, [p, m]]) => `<li><b>${q}</b><span>${m} min</span><em>${f0(p)} FCFA</em></li>`).join("");
const pas = (id) => `<div class="pas"><button data-moins="${id}" aria-label="Retirer : ${PLATS[id].nom}">−</button><b>${C.l[id]}</b><button data-plus="${id}" aria-label="Ajouter : ${PLATS[id].nom}">+</button></div>`;
function carte() {
  $("gri").innerHTML = Object.entries(PLATS).map(([id, p], i) => { const fini = C.finis.includes(id);
    return `<article class="p ${i < 2 ? "gd" : ""} ${fini ? "fini" : ""}" data-plat="${id}"><div class="im"><img src="${p.photo}" alt="${p.nom}"${i < 2 ? ' fetchpriority="high"' : ' loading="lazy"'}>${fini ? "<span>Terminé pour aujourd'hui</span>" : ""}</div><div class="tx"><h3>${p.nom}</h3><p>${p.dans}</p></div><div class="ac"><b>${f0(p.prix)} <small>FCFA</small></b>${fini ? "" : C.l[id] ? pas(id) : `<button class="aj" data-plus="${id}" aria-label="Ajouter : ${p.nom}">Ajouter</button>`}</div></article>`; }).join("");
}
function panier() { const n = nb(); $("nbp").textContent = n; $("pan").classList.toggle("on", n > 0); $("bar").hidden = !n || $("feu").open; $("bar").innerHTML = `<span>${n} ${n > 1 ? "articles" : "article"}</span><b>Commander</b><span>${f0(totalPlats(C.l))} FCFA</span>`; }
const seg = (nom, v, l) => `<div class="seg" role="radiogroup">${l.map(([id, t]) => `<button role="radio" aria-checked="${v === id}" data-${nom}="${id}">${t}</button>`).join("")}</div>`;
function billets() { const t = total(), l = [[0, "Le compte exact"]]; [10000, 5000].forEach((b) => { const m = Math.ceil(t / b) * b; if (m > t && !l.some((x) => x[0] === m)) l.push([m, m > b ? `${m / b} billets de ${f0(b)}` : `Un billet de ${f0(b)}`]); }); return l.sort((x, y) => x[0] - y[0]); }
function feuille() {
  if (C.suivi) return suivi();
  if (!nb()) { $("fc").innerHTML = `<div class="ft"><h2>Ma commande</h2><button class="x" data-fermer aria-label="Fermer">Fermer</button></div><p class="rien">Votre commande est vide. Choisissez un plat sur la carte.</p><button class="btn" data-fermer>Voir la carte</button>`; return; }
  const B = billets(); if (!B.some((b) => b[0] === C.billet)) C.billet = 0;
  $("fc").innerHTML = `<div class="ft"><h2>Ma commande</h2><button class="x" data-fermer>Fermer</button></div>
  <ul class="li">${Object.keys(C.l).map((id) => `<li><img src="${PLATS[id].photo}" alt=""><div><b>${PLATS[id].nom}</b><span>${f0(PLATS[id].prix * C.l[id])} FCFA</span></div>${pas(id)}</li>`).join("")}</ul>
  <h3>Où voulez-vous manger ?</h3>${seg("mode", C.mode, [["livraison", "Chez moi"], ["emporter", "À emporter"], ["place", "Sur place"]])}
  ${C.mode === "livraison" ? `<label class="ch"><span>Votre quartier</span><select id="fq">${Object.entries(QUARTIERS).map(([q, [p]]) => `<option value="${q}" ${q === C.q ? "selected" : ""}>${q}, ${f0(p)} FCFA</option>`).join("")}</select></label>
  ${C.pos ? `<div class="pos">${PLAN}<p>Votre position est ajoutée.</p></div>` : `<button class="btn b2 lg" data-pos="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/></svg>Envoyer ma position</button>`}
  <label class="ch"><span>Un repère pour le livreur</span><input id="fr" autocomplete="off" placeholder="Après la pharmacie, le portail bleu" value="${esc(C.rep)}"></label>` : ""}
  <div class="dx"><label class="ch"><span>Votre prénom</span><input id="fn" autocomplete="off" placeholder="Awa" value="${esc(C.nom)}"></label><label class="ch"><span>Votre WhatsApp</span><input id="ft" inputmode="tel" autocomplete="off" placeholder="00 00 00 00" value="${esc(C.tel)}"></label></div>
  <h3>Comment payez-vous ?</h3>${seg("paie", C.paie, [["especes", "En espèces"], ["telephone", "Par téléphone"]])}
  ${C.paie === "especes" && C.mode === "livraison" ? `<h3>Vous payez avec un billet de combien ?</h3><div class="bi">${B.map(([v, t]) => `<button role="radio" aria-checked="${v === C.billet}" data-billet="${v}">${t}</button>`).join("")}</div>${C.billet ? `<p class="mon">Le livreur arrive avec <b>${f0(C.billet - total())} FCFA</b> de monnaie.</p>` : ""}` : ""}
  <dl><div><dt>Plats</dt><dd>${f0(totalPlats(C.l))} FCFA</dd></div>${frais() ? `<div><dt>Livraison à ${C.q}</dt><dd>${f0(frais())} FCFA</dd></div>` : ""}<div class="to"><dt>Total</dt><dd>${f0(total())} FCFA</dd></div></dl><p class="err" id="err" role="alert"></p><button class="btn lg" data-envoi="1">Commander, ${f0(total())} FCFA</button>`;
}
const ETAPES = { livraison: ["En cuisine", "En route"], emporter: ["En cuisine", "Prête"], place: ["En cuisine", "À table"] };
function suivi() { const s = C.suivi, L = ETAPES[s.mode], i = Math.min(s.etat, L.length - 1);
  $("fc").innerHTML = `<div class="ft"><h2>${i ? { livraison: "C'est en route.", emporter: "C'est prêt.", place: "Bon appétit." }[s.mode] : "C'est en cuisine."}</h2><button class="x" data-fermer>Fermer</button></div><p class="rien">${s.numero ? `Commande ${s.numero}. ` : ""}${i ? "Bon appétit, et merci." : s.mode === "livraison" ? "On vous écrit sur WhatsApp quand le livreur part." : "On vous écrit sur WhatsApp quand c'est prêt."}</p><ol class="et">${L.map((t, k) => `<li class="${k < i ? "ok" : k === i ? "ici" : ""}"><i></i>${t}</li>`).join("")}</ol>
  <div class="demo"><p><b>Vous êtes le client.</b> Passez maintenant du côté du restaurant : votre commande vient de s'afficher en cuisine.</p><button class="btn" data-cuisine="1">Voir la cuisine</button></div><button class="btn b2 lg" data-neuf="1">Nouvelle commande</button>`; }
let td; function dit(t) { $("dit").textContent = t; $("dit").classList.add("vu"); clearTimeout(td); td = setTimeout(() => $("dit").classList.remove("vu"), 2200); }
function tout() { carte(); panier(); if ($("feu").open) { const y = $("feu").scrollTop; feuille(); $("feu").scrollTop = y; } }
function ouvrir() { feuille(); if (!$("feu").open) $("feu").showModal(); $("feu").scrollTop = 0; panier(); }
function envoyer() {
  if (C.mode === "livraison" && !C.pos && !C.rep.trim()) { $("err").textContent = "Envoyez votre position ou écrivez un repère, pour que le livreur vous trouve."; return; }
  const ref = "s" + Date.now(); C.suivi = { ref, etat: 0, mode: C.mode };
  parler({ type: "sirius-resto-commande", commande: { ref, nom: C.nom.trim() || "Visiteur", l: { ...C.l }, mode: C.mode, q: C.mode === "livraison" ? C.q : null, rep: C.rep.trim(), pos: C.pos, paie: C.paie, billet: C.paie === "especes" ? C.billet : 0 } });
  C.l = {}; C.billet = 0; tout(); $("feu").scrollTop = 0;
}
document.addEventListener("click", (e) => {
  if (e.target === $("feu")) return $("feu").close();
  const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
  if (b.id === "pan" || b.id === "bar") return ouvrir();
  if (D.fermer !== undefined) return $("feu").close();
  if (D.plus) { C.suivi = null; C.l[D.plus] = (C.l[D.plus] || 0) + 1; tout(); document.querySelector(`${$("feu").open ? "#fc" : "#gri"} [data-plus=${D.plus}]`)?.focus({ preventScroll: true }); return; }
  if (D.moins) { if (!--C.l[D.moins]) delete C.l[D.moins]; tout(); return; }
  if (D.mode) C.mode = D.mode; else if (D.paie) C.paie = D.paie; else if (D.billet !== undefined) C.billet = +D.billet; else if (D.pos) C.pos = true;
  else if (D.envoi) return envoyer(); else if (D.cuisine) return parler({ type: "sirius-demo-ouvrir", ecran: "cuisine" }); else if (D.neuf) { C.suivi = null; $("feu").close(); return; } else return;
  tout();
});
document.addEventListener("input", (e) => { const k = { fr: "rep", fn: "nom", ft: "tel" }[e.target.id]; if (k) C[k] = e.target.value; });
document.addEventListener("change", (e) => { if (e.target.id === "fq") { C.q = e.target.value; tout(); } });
$("feu").addEventListener("close", panier);
addEventListener("message", (e) => { if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === "sirius-resto-carte") { const avant = C.finis; C.finis = e.data.finis; let ote = 0; C.finis.forEach((id) => { if (C.l[id]) { delete C.l[id]; ote = 1; } }); tout(); if (ote) dit("Un plat vient d'être terminé. Il est retiré de votre commande."); }
  if (e.data.type === "sirius-resto-etat" && C.suivi?.ref === e.data.ref) { C.suivi.etat = e.data.etat; C.suivi.numero = e.data.numero; tout(); } });
tout();
