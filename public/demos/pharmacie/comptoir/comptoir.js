/* Simulation : l'assistant reçoit les demandes sur WhatsApp et les pose devant le pharmacien, qui répond en un geste.
   Les règles sont écrites ici, sans service extérieur : rien n'est envoyé. L'assistant ne conseille jamais un médicament
   et n'écrit jamais son nom au client : les noms ne sont que sur l'écran du comptoir. */
const $ = i => document.getElementById(i), parler = m => { if (parent !== window) parent.postMessage(m, location.origin); };
const SOIR = 1152, MATIN = 485; // 19 h 12 le soir, 8 h 05 le lendemain
const E = { v: 'demandes', conv: 'moussa', auto: true, min: SOIR, matin: false, garde: false, ferme: false, neuve: null, num: 1, seq: 20,
  dem: [
    { n: -3, nom: 'Adama', conv: 'adama', type: 'photo', g: 5, t: 1138 },
    { n: -2, nom: 'Mme Coulibaly', conv: 'coulibaly', type: 'mot', mot: 'Metformine 850 mg', t: 1144 },
    { n: -1, nom: 'Ibrahim', conv: 'ibrahim', type: 'photo', g: 8, t: 1149 }],
  cde: [
    { id: 1, nom: 'Amlodipine 10 mg', att: [{ nom: 'Oumar', conv: 'oumar' }, { nom: 'Mme Traoré' }, { nom: 'M. Sangaré' }] },
    { id: 2, nom: 'Salbutamol, spray', att: [{ nom: 'Kadiatou' }, { nom: 'M. Diarra' }] },
    { id: 3, nom: 'Carbamazépine 200 mg', att: [{ nom: 'Mme Keïta' }] }],
  convs: {
    moussa: { nom: 'Moussa', o: 9, f: [['c', 'Bonsoir, vous êtes ouverts ?', '19:10'], ['a', "Bonsoir Moussa, je suis l'assistant de la Pharmacie Horizon. Oui, nous sommes ouverts jusqu'à 22 h.", '19:10']] },
    ibrahim: { nom: 'Ibrahim', o: 8, dem: -1, f: [['c', 'Bonsoir, vous avez tout ça ?', '19:09', 0, 8], ['a', 'J\'ai bien reçu votre ordonnance. Le pharmacien la regarde, et je vous réponds ici.', '19:09']] },
    awa: { nom: 'Awa', o: 7, vous: 'Une question sur un enfant qui a de la fièvre', f: [['c', 'Mon enfant a de la fièvre, je lui donne combien ?', '19:07'], ['a', 'Je ne peux pas répondre à ça : c\'est au pharmacien. Je le préviens tout de suite. Si son état est grave, allez au centre de santé le plus proche.', '19:07'], ['s', 'L\'assistant vous a prévenu. À vous de répondre.']] },
    coulibaly: { nom: 'Mme Coulibaly', o: 6, dem: -2, f: [['c', 'Vous avez metformine 850 ?', '19:04'], ['a', 'Je demande au pharmacien. Je vous réponds ici.', '19:04']] },
    adama: { nom: 'Adama', o: 5, dem: -3, f: [['c', 'C\'est pour mon père', '18:58', 0, 5], ['a', 'J\'ai bien reçu votre ordonnance. Le pharmacien la regarde, et je vous réponds ici.', '18:58']] },
    oumar: { nom: 'Oumar', o: 4, f: [['c', 'Bonjour, voici mon ordonnance', '16:20', 0, 4], ['a', 'Nous ne l\'avons pas aujourd\'hui. Voulez-vous qu\'on vous écrive quand il arrive ?', '16:24'], ['c', 'Oui s\'il vous plaît', '16:25'], ['a', 'C\'est noté. On vous écrit dès qu\'il arrive.', '16:25']] },
    fanta: { nom: 'Fanta', o: 3, f: [['c', 'C\'est où exactement ?', '15:02'], ['a', REPERE + ', à l\'ACI 2000.', '15:02'], ['c', 'Merci', '15:03'], ['a', 'Avec plaisir.', '15:03']] } } };
const hm = () => String(E.min / 60 | 0).padStart(2, '0') + ':' + String(E.min % 60).padStart(2, '0'), bon = () => E.matin ? 'Bonjour' : 'Bonsoir';
const OUV = () => E.ferme ? 'Nous rouvrons demain à 8 h.' : E.garde ? 'Nous sommes de garde, ouverts toute la nuit.' : 'Nous sommes ouverts jusqu\'à 22 h.';
const DIRE = { oui: () => `Oui, nous l'avons. ${OUV()} Venez avec votre ordonnance.`, non: () => 'Nous ne l\'avons pas aujourd\'hui. Voulez-vous qu\'on vous écrive quand il arrive ?', partie: () => 'Il manque un médicament, le reste de votre ordonnance est là. Voulez-vous qu\'on vous écrive quand il arrive ?', arrive: () => `Ce que vous attendiez est là. ${OUV()} Venez avec votre ordonnance.` };
const pers = n => n > 1 ? `${n} personnes l'attendent` : n ? '1 personne l\'attend' : 'Demandé, personne n\'attend';
/* --- l'assistant --- */
const poser = d => { d = { n: E.num++, t: E.min, jour: E.matin, g: E.num + 9, ...d }; E.dem.push(d); E.neuve = d.n; return d; };
function repondre(id, txt, photo) {
  const c = E.convs[id], t = txt.toLowerCase().replace(/’/g, "'"), dis = (x, n) => ({ x, n }), vous = (info, x) => { c.vous = info; return dis(x, [`${c.nom} attend votre réponse`, info + '. L\'assistant vous laisse la main.']); };
  if (/fièvre|dose|posolog|(?:donne|prendre|prends|donner).*(?:combien|quoi)|combien.*(?:donne|prendre|prends|comprimé|cuill|fois)|que prendre|quoi prendre|enceinte|allerg|vomi|douleur|mal (?:à|au|aux)|j'ai mal|bébé|toux|tousse|palu|diarrh|effet|mélanger|remplacer|équivalent|conseil/.test(t)) return vous(/fièvre/.test(t) ? 'Une question sur la fièvre' : 'Une question de santé', 'Je ne peux pas répondre à ça : c\'est au pharmacien. Je le préviens tout de suite. Si l\'état est grave, allez au centre de santé le plus proche.');
  if (photo) { const d = poser({ nom: c.nom, conv: id, type: 'photo', g: photo }); c.dem = d.n; c.item = null; return dis('J\'ai bien reçu votre ordonnance. Le pharmacien la regarde, et je vous réponds ici.', [`Nouvelle demande, ${c.nom}`, 'Son ordonnance est posée au comptoir.']); }
  if (c.item && /^(oui|ok|d'accord|yes|volontiers|s'il)/.test(t)) { inscrire(c, id); return dis('C\'est noté. On vous écrit dès qu\'il arrive.', [`${c.nom} attend`, 'C\'est ajouté à la liste à commander.']); }
  if (c.item && /^(non|pas la peine|laisse)/.test(t)) { c.item = null; return dis('D\'accord. Merci de nous avoir demandé.'); }
  if (/pas content|mécontent|erreur|trompé|rembours|plainte/.test(t)) return vous('Un client n\'est pas content', `Je suis désolé, ${c.nom}. Je préviens le pharmacien tout de suite : il vous répond ici.`);
  if (/(?:voir|parler|appeler|joindre).*(?:pharmacien|quelqu'un|docteur)/.test(t)) return vous('Veut parler au pharmacien', `Je le préviens tout de suite. Il vous répond ici. Vous pouvez aussi venir : ${OUV()[0].toLowerCase() + OUV().slice(1)}`);
  if (/livr/.test(t)) return dis('Non. Un médicament se remet au comptoir, avec les explications du pharmacien.');
  if (/promo|remise|réduc|rabais|moins cher/.test(t)) return dis('Une pharmacie ne fait pas de promotion. Le pharmacien vous donne le prix au comptoir.');
  if (/prix|coûte|c'est combien|fait combien|combien (?:ça )?(?:fait|coût)/.test(t)) return vous('Demande un prix', 'Je ne donne pas les prix ici. Je transmets au pharmacien : il vous répond.');
  if (/garde|ouvert|ferm|heure|dimanche|cette nuit/.test(t)) return dis(E.ferme ? 'Nous sommes fermés aujourd\'hui. Nous rouvrons demain à 8 h.' : E.garde ? 'Oui, nous sommes de garde cette nuit. Vous pouvez venir à toute heure.' : /garde|nuit/.test(t) ? 'Pas cette nuit. Nous sommes ouverts jusqu\'à 22 h, et de garde vendredi soir.' : /dimanche/.test(t) ? 'Le dimanche, nous sommes ouverts de 9 h à 13 h.' : OUV());
  if (/(?:^|[ ,])où(?=$|[ ,?!.])|adresse|situé|trouve|quartier|position/.test(t)) return dis(REPERE + ', à l\'ACI 2000.');
  if (/merci|au revoir/.test(t)) return dis('Avec plaisir.');
  const m = txt.match(/(?:avez|as|cherche|cherchons|besoin|faut|voudrais|veux|dispo\w*)[\s-]*(?:vous|tu)?[\s-]*(?:de |d'|du |des |la |le |les |l'|un |une )*(.*)/i), mot = m && m[1].replace(/\s*(?:svp|stp|s'il (?:vous|te) pla[iî]t)?[ ?.!]*$/i, '').trim();
  if (mot && mot.length > 2 && !/^(ça|cela|tout ça|ce médicament|un médicament|médicaments?)$/i.test(mot)) { const d = poser({ nom: c.nom, conv: id, type: 'mot', mot: mot[0].toUpperCase() + mot.slice(1, 60) }); c.dem = d.n; c.item = null; return dis('Je demande au pharmacien. Je vous réponds ici.', [`Nouvelle demande, ${c.nom}`, 'Sa question est posée au comptoir.']); }
  if (m) return dis('Envoyez-moi la photo de votre ordonnance, ou écrivez le nom du médicament. Je demande au pharmacien.');
  if (c.dem && /urgent|vite|alors|réponse/.test(t)) return dis('Le pharmacien regarde votre demande. Je vous réponds dès qu\'il a vérifié.');
  if (/bonjour|bonsoir|salut|allo/.test(t)) return dis(`${bon()} ${c.nom}, je suis l'assistant de la Pharmacie Horizon. Vous cherchez un médicament ? Envoyez-moi la photo de votre ordonnance.`);
  return vous('Une question sans réponse', 'Je transmets votre question au pharmacien. Il vous répond ici.');
}
function inscrire(c, id) { const i = E.cde.find(x => x.id === c.item); if (i) i.att.push({ nom: c.nom, conv: id, ref: c.ref }); c.item = null; etatSite(c, 'attend'); }
/* --- le comptoir --- */
const depuis = d => { if (E.matin && !d.jour) return 'hier soir'; const m = E.min - d.t; return m < 1 ? 'à l\'instant' : `il y a ${m} ${m > 1 ? 'minutes' : 'minute'}`; };
function demandes() { const V = Object.entries(E.convs).filter(([, c]) => c.vous);
  return `<div class="tete"><div><h1>Vous l'avez ?</h1><p>Regardez, puis touchez votre réponse. Le client la reçoit tout de suite sur WhatsApp.</p></div></div>
  ${V.length ? `<div class="msg"><p><b>${V.length > 1 ? V.length + ' messages vous attendent' : '1 message vous attend'}</b><span>${V.map(([, c]) => `${esc(c.nom)} : ${esc(c.vous[0].toLowerCase() + c.vous.slice(1))}`).join('. ')}.</span></p><button data-voir="${V[0][0]}">Répondre</button></div>` : ''}
  <div class="cards">${[...E.dem].reverse().map(d => `<article class="t ${E.neuve === d.n ? 'neuf' : ''}"><div class="th"><h2>${esc(d.nom)}</h2><span class="${E.matin && !d.jour || E.min - d.t >= 10 ? 'long' : ''}">${depuis(d)}</span></div>
  ${d.type === 'photo' ? `<button class="zo" data-zoom="${d.n}" aria-label="Agrandir l'ordonnance de ${esc(d.nom)}">${ordonnance(d.g)}<em>Agrandir</em></button>` : `<div class="zo mo"><span>${esc(d.nom)} cherche</span><b>${esc(d.mot)}</b></div>`}
  <div class="rep"><button class="ac" data-oui="${d.n}">Je l'ai</button><button class="ac no" data-non="${d.n}">Je ne l'ai pas</button></div></article>`).join('') || '<p class="vi">Aucune demande. Vous êtes à jour.</p>'}</div>`; }
function commander() { const L = [...E.cde].sort((a, b) => b.att.length - a.att.length);
  return `<div class="tete"><div><h1>À commander</h1><p>Ce qui vous manquait${E.matin ? ' hier' : ' aujourd\'hui'}. Le plus attendu est en haut.</p></div>${L.length ? '<button class="btn" data-copier="1">Copier la liste</button>' : ''}</div>
  ${L.length ? `<ul class="mc">${L.map(i => `<li class="${E.neufi === i.id ? 'neuf' : ''}"><b>${esc(i.nom)}</b><p><strong>${i.att.length}</strong>${pers(i.att.length).replace(/^\d+ /, '')}</p><button data-arrive="${i.id}">Arrivé</button></li>`).join('')}</ul>` : '<p class="vi">Rien à commander.</p>'}
  <div class="jeu essai"><p>${E.matin ? '<b>Le carton est arrivé.</b> Touchez « Arrivé » : ceux qui attendent reçoivent un message.' : '<b>À vous d\'essayer.</b> Avancez à demain matin, quand le grossiste livre.'}</p><button data-matin="1">${E.matin ? 'Revenir au soir' : 'Aller à demain, 8 h'}</button></div>`; }
const inter = (id, on, a, b) => `<button class="int" role="switch" aria-checked="${on}" data-${id}="1"><div><b>${a}</b><span>${b}</span></div><i></i></button>`;
function gardes() { return `<div class="tete"><div><h1>Gardes et ouverture</h1><p>Un bouton, et le site l'écrit. L'assistant le dit aussi à ceux qui demandent.</p></div></div><div class="as">${inter('garde', E.garde, 'De garde cette nuit', E.garde ? 'Le site l\'affiche en ce moment' : 'Vous restez ouvert jusqu\'à demain, 8 h')}${inter('ferme', E.ferme, 'Fermé aujourd\'hui', E.ferme ? 'Le site l\'affiche en ce moment' : 'Un jour férié, un imprévu')}
  <section class="voit"><span>Ce que vos clients lisent sur le site</span><b>${E.garde ? 'De garde cette nuit.' : E.ferme ? 'Fermé aujourd\'hui.' : 'Ouvert jusqu\'à 22&nbsp;h.'}</b></section></div>`; }
function assistant() { return `<div class="tete"><div><h1>L'assistant</h1><p>Une intelligence artificielle préparée pour votre pharmacie. Elle connaît vos horaires, votre adresse et vos gardes.</p></div></div><div class="as">${inter('auto', E.auto, E.auto ? 'Il répond sur WhatsApp' : 'Il est en pause', E.auto ? 'Même quand il y a du monde au comptoir' : 'Vous répondez à tous les messages')}
  <div class="dx"><section><h2>Ce qu'il fait</h2><ul><li>Donner vos horaires, vos gardes et votre adresse</li><li>Recevoir l'ordonnance et la poser devant vous</li><li>Envoyer votre réponse au client</li><li>Le prévenir quand le médicament arrive</li></ul></section><section class="ja"><h2>Ce qu'il ne fait jamais</h2><ul><li>Lire l'ordonnance à votre place</li><li>Conseiller un médicament</li><li>Donner une dose</li><li>Écrire le nom d'un médicament au client</li></ul></section></div></div>`; }
/* --- le WhatsApp de la pharmacie --- */
const POINTS = '<i></i><i></i><i></i>', V = '<svg class="vv" viewBox="0 0 18 11"><path d="M1 6l3.500 3.500L11 2M7.500 8.500l1 1L15 2"/></svg>', av = n => `<span class="av">${esc(n.replace(/^(Mme|M\.) /, '')[0])}</span>`;
const PHOTO = 'Envoyer la photo de l\'ordonnance';
function idees(c) { return c.item ? ['Oui, écrivez-moi', 'Non merci'] : c.dem ? ['C\'est urgent', 'Vous êtes où ?', 'Merci'] : [PHOTO, 'Mon enfant a de la fièvre, je lui donne combien ?', 'Vous êtes de garde cette nuit ?', 'Vous livrez ?']; }
function whatsapp(ecrit) { const c = E.convs[E.conv], der = c => c.f.filter(m => m[0] !== 's').at(-1), moi = !E.auto || c.vous;
  $('wl').innerHTML = Object.entries(E.convs).sort((a, b) => b[1].o - a[1].o).map(([id, x]) => { const m = der(x); return `<button class="w ${id === E.conv ? 'on' : ''}" data-w="${id}">${av(x.nom)}<span class="wt"><b>${esc(x.nom)}</b><span>${m[0] === 'c' ? '' : V}${esc(m[1])}</span></span><time>${m[2]}${x.vous ? '<em>1</em>' : ''}</time></button>`; }).join('');
  $('wc').innerHTML = `<div class="wh"><button class="ret" data-w="" aria-label="Retour aux discussions"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>${av(c.nom)}<div><b>${esc(c.nom)}</b><span>${ecrit ? 'L\'assistant écrit…' : 'en ligne'}</span></div></div>
  <div class="wf"><p class="wj">${E.matin && !c.hier ? 'Hier' : 'Aujourd\'hui'}</p>${c.f.map((m, i) => m[0] === 's' ? `<p class="wj">${esc(m[1])}</p>` : `<div class="wm ${m[0]} ${m[3] && i === c.f.length - 1 ? 'neuf' : ''}">${m[0] === 'a' ? "<em>L'assistant</em>" : ''}${m[4] ? `<span class="im">${ordonnance(m[4])}</span>` : ''}${esc(m[1])}<small>${m[2]}${m[0] === 'c' ? '' : V}</small></div>`).join('')}${ecrit ? `<div class="wm a ecrit">${POINTS}</div>` : ''}</div>
  ${moi ? `<div class="bas"><p><b>À vous de répondre.</b> ${E.auto ? 'L\'assistant se tait dans cette discussion.' : 'L\'assistant est en pause.'}</p><form><input autocomplete="off" aria-label="Votre réponse" placeholder="Votre réponse au client"><button>Envoyer</button></form></div>` : `<div class="bas jeu"><p><b>À vous d'essayer.</b> Écrivez à la place du client, l'assistant répond.</p><div class="pu">${idees(c).map(p => `<button type="button" data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div><form><input autocomplete="off" aria-label="Message du client" placeholder="Écrire comme le client"><button>Envoyer</button></form></div>`}`; bas(); }
/* --- affichage --- */
const VUES = { demandes, commander, gardes, assistant }, bas = () => document.querySelectorAll('.wf').forEach(f => { f.scrollTop = f.scrollHeight; });
function vue(v = E.v) { const y = v === E.v ? $('vue').scrollTop : 0; E.v = v; document.body.dataset.v = v; $('vue').innerHTML = VUES[v](); $('vue').scrollTop = y; document.querySelectorAll('nav button').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.toggleAttribute('aria-current', b.dataset.v === v); }); }
function tout(ecrit) { vue(); whatsapp(ecrit); $('nbd').textContent = $('nbw').textContent = E.dem.length || ''; $('etat').className = E.auto ? '' : 'off'; $('etat').innerHTML = `<i></i>${E.auto ? 'L\'assistant répond' : 'Assistant en pause'}<b>${hm()}</b>`; if (E.neuve && document.body.dataset.m === 'comptoir' && E.v === 'demandes') { document.querySelector('.t.neuf')?.scrollIntoView({ block: 'nearest' }); E.neuve = null; } E.neufi = null; }
function mode(m, dire) { document.body.dataset.m = m; if (E.neuve && m === 'comptoir') { E.v = 'demandes'; tout(); } $('note').classList.remove('vu'); bas(); if (dire) parler({ type: 'sirius-demo-mode', mode: m }); }
let tn, defaire; function noter([a, b], retour) { defaire = retour; b = b.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»'); $('note').innerHTML = `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>${retour ? '<button data-annule="1">Annuler</button>' : ''}`; $('note').classList.add('vu'); clearTimeout(tn); tn = setTimeout(() => $('note').classList.remove('vu'), retour ? 6500 : innerWidth <= 800 ? 3600 : 5200); }
const jour = c => { if (E.matin && !c.hier) { c.hier = c.f.length; c.f.push(['s', 'Aujourd\'hui']); } };
const dire = (c, x) => { jour(c); c.f.push(['a', x, hm(), 1]); c.o = E.seq++; }, etatSite = (c, etat, partie) => { if (c?.ref) parler({ type: 'sirius-pharma-etat', ref: c.ref, etat, partie }); }, etatOuv = () => parler({ type: 'sirius-pharma-ouverture', garde: E.garde, ferme: E.ferme });
let occupe = false;
function envoyer(txt) { txt = txt.trim(); const id = E.conv, c = E.convs[id]; if (!txt || occupe) return; E.min++; jour(c); c.o = E.seq++;
  if (!E.auto || c.vous) { c.f.push(['moi', txt, hm(), 1]); c.vous = null; tout(); return; }
  const photo = txt === PHOTO ? E.num + 2 : 0; if (photo) txt = 'Vous avez ça ?'; c.f.push(['c', txt, hm(), 1, photo]); occupe = true; tout(true);
  setTimeout(() => { const r = repondre(id, txt, photo); dire(c, r.x); if (c.vous) c.f.push(['s', 'L\'assistant vous a prévenu. À vous de répondre.']); occupe = false; tout(); if (r.n) noter(r.n); }, 1100); }
/* les deux réponses du pharmacien ; « Annuler » remet la demande à sa place */
function repond(d, x, apres) { const c = E.convs[d.conv], i = E.dem.indexOf(d); E.dem.splice(i, 1); E.min++; const n = c.f.length; c.dem = null; dire(c, x); apres?.(c); tout();
  return () => { E.dem.splice(i, 0, d); c.f.length = n; if (c.hier >= n) c.hier = 0; c.dem = d.n; c.item = null; etatSite(c, 'regarde'); tout(); }; }
function oui(n) { const d = E.dem.find(x => x.n === n), x = DIRE.oui(); noter([`Réponse envoyée à ${d.nom}`, `« ${x} »`], repond(d, x, c => etatSite(c, 'oui'))); }
let M; function manque(n) { const d = E.dem.find(x => x.n === n); if (d.type === 'mot') return non(d, d.mot, false); M = { d, nom: '', partie: false }; dessine(); $('aj').showModal(); }
function dessine() { $('ajc').innerHTML = `<div class="ah"><h2>Qu'est-ce qui manque ?</h2><button data-ferm="1">Fermer</button></div><label>Le nom du médicament<input id="an" autocomplete="off" value="${esc(M.nom)}"></label><div class="pu">${E.cde.slice(0, 3).map(i => `<button data-nom="${esc(i.nom)}">${esc(i.nom)}</button>`).join('')}</div><label>Et le reste de l'ordonnance ?</label><div class="seg">${[[false, 'Il manque tout'], [true, 'J\'ai le reste']].map(([v, t]) => `<button aria-pressed="${M.partie === v}" data-partie="${+v}">${t}</button>`).join('')}</div><button class="btn" data-valide="1" ${M.nom.trim() ? '' : 'disabled'}>Répondre à ${esc(M.d.nom)}</button>`; }
function non(d, nom, partie) { nom = nom.trim(); let i = E.cde.find(x => x.nom.toLowerCase() === nom.toLowerCase()), cree = !i; if (!i) E.cde.push(i = { id: Date.now(), nom, att: [] }); E.neufi = i.id;
  const x = partie ? DIRE.partie() : DIRE.non(), id = d.conv, annule = repond(d, x, c => { c.item = i.id; etatSite(c, 'non', partie); }), c = E.convs[id];
  // Au comptoir, le client répond tout seul ; dans sa discussion, c'est au visiteur de le faire.
  const r = setTimeout(() => { if (!c.item || id === 'visiteur' || document.body.dataset.m !== 'comptoir') return; c.f.push(['c', 'Oui', hm(), 1]); inscrire(c, id); dire(c, 'C\'est noté. On vous écrit dès qu\'il arrive.'); E.neufi = i.id; tout(); noter([`${d.nom} a dit oui`, `${nom} : ${pers(i.att.length)}.`]); }, 2600);
  noter([`Question envoyée à ${d.nom}`, '« Voulez-vous qu\'on vous écrive quand il arrive ? »'], () => { clearTimeout(r); if (cree) E.cde = E.cde.filter(z => z !== i); annule(); }); }
function arrive(id) { const i = E.cde.find(x => x.id === id), k = E.cde.indexOf(i), n = i.att.length, faits = []; E.cde.splice(k, 1); E.min++;
  i.att.forEach(a => { const c = a.conv && E.convs[a.conv]; if (c) { faits.push([c, c.f.length, c.hier]); dire(c, DIRE.arrive()); etatSite(a, 'arrive'); } }); tout();
  noter(n ? [n > 1 ? `${n} personnes sont prévenues` : `${i.att[0].nom} est au courant`, '« Ce que vous attendiez est là. »'] : ['C\'est rangé', 'Personne n\'attendait ce médicament.'], () => { E.cde.splice(k, 0, i); faits.forEach(([c, l, h]) => { c.f.length = l; c.hier = h; }); i.att.forEach(a => etatSite(a, 'attend')); tout(); }); }
document.addEventListener('click', e => { if (e.target === $('aj')) return $('aj').close(); const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.mode) return mode(D.mode, 1);
  if (D.w !== undefined) { if (D.w) { E.conv = D.w; whatsapp(); } document.body.dataset.w = D.w ? 'chat' : 'liste'; bas(); return; }
  if (D.v) { $('note').classList.remove('vu'); vue(D.v); return tout(); } if (D.p) return envoyer(D.p);
  if (D.voir) { E.conv = D.voir; document.body.dataset.w = 'chat'; whatsapp(); return mode('whatsapp', 1); }
  if (D.annule) { $('note').classList.remove('vu'); defaire?.(); defaire = null; return; }
  if (D.oui) return oui(+D.oui); if (D.non) return manque(+D.non); if (D.arrive) return arrive(+D.arrive);
  if (D.zoom) { const d = E.dem.find(x => x.n === +D.zoom); $('ajc').innerHTML = `<div class="ah"><h2>${esc(d.nom)}</h2><button data-ferm="1">Fermer</button></div>${ordonnance(d.g)}`; return $('aj').showModal(); }
  if (D.nom) { M.nom = D.nom; return dessine(); } if (D.partie) { M.partie = D.partie === '1'; return dessine(); } if (D.ferm) return $('aj').close(); if (D.valide) { $('aj').close(); return non(M.d, M.nom, M.partie); }
  if (D.copier) { navigator.clipboard?.writeText(E.cde.map(i => i.nom).join('\n')).catch(() => {}); return noter(['Liste copiée', 'Collez-la dans votre commande au grossiste.']); }
  if (D.matin) { E.matin = !E.matin; E.min = E.matin ? MATIN : SOIR; E.garde = E.ferme = false; etatOuv(); return tout(); }
  if (D.garde) { E.garde = !E.garde; E.ferme = false; etatOuv(); return tout(); } if (D.ferme) { E.ferme = !E.ferme; E.garde = false; etatOuv(); return tout(); } if (D.auto) { E.auto = !E.auto; return tout(); } });
document.addEventListener('input', e => { if (e.target.id === 'an') { M.nom = e.target.value; document.querySelector('[data-valide]').disabled = !M.nom.trim(); } });
document.addEventListener('submit', e => { e.preventDefault(); envoyer(e.target.querySelector('input').value); });
/* --- ce qui vient du site : une demande, une réponse, ou un message WhatsApp --- */
function duSite(o) { const nom = String(o.nom).slice(0, 30), photo = o.type === 'photo', mot = String(o.mot || '').slice(0, 60); if (!photo && !mot) return; E.min++;
  const c = E.convs.visiteur = { nom, ref: o.ref, f: E.convs.visiteur?.f || [], hier: E.convs.visiteur?.hier }, d = poser({ nom, conv: 'visiteur', type: photo ? 'photo' : 'mot', mot: mot && mot[0].toUpperCase() + mot.slice(1), g: 3 }); c.dem = d.n;
  dire(c, `${bon()} ${nom}, votre demande est bien arrivée. Le pharmacien la regarde, et je vous réponds ici.`); E.conv = 'visiteur'; document.body.dataset.w = 'chat'; E.v = 'demandes'; tout(); noter([`Nouvelle demande, ${nom}`, 'Elle vient du site.']); }
addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; const m = e.data, c = E.convs.visiteur;
  if (m.type === 'sirius-demo-mode') mode(m.mode === 'whatsapp' ? 'whatsapp' : 'comptoir');
  if (m.type === 'sirius-pharma-demande' && m.demande) duSite(m.demande);
  if (m.type === 'sirius-pharma-reponse' && c?.item && c.ref === m.ref) { c.f.push(['c', m.oui ? 'Oui, écrivez-moi' : 'Non merci', hm(), 1]); if (m.oui) inscrire(c, 'visiteur'); else c.item = null; dire(c, m.oui ? 'C\'est noté. On vous écrit dès qu\'il arrive.' : 'D\'accord. Merci de nous avoir demandé.'); tout(); }
  if (m.type === 'sirius-demo-demande' && m.texte && !occupe) { E.convs.visiteur ??= { nom: 'Visiteur', f: [], o: 0 }; E.convs.visiteur.vous = null; E.conv = 'visiteur'; document.body.dataset.w = 'chat'; envoyer(String(m.texte).slice(0, 400)); } });
tout(); parler({ type: 'sirius-demo-prete' });
