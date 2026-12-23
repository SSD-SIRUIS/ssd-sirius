// Chargé avant l'affichage : même sur un réseau lent, aucun clic ne part vers le vrai WhatsApp.
(() => {
  // Rien n'est envoyé : le bouton WhatsApp passe la demande au côté agence de la démonstration.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="wa.me"]');
    if (!a || window.parent === window) return;
    e.preventDefault();
    window.parent.postMessage({ type: "sirius-demo-demande", texte: new URL(a.href).searchParams.get("text") }, location.origin);
  });
})();
