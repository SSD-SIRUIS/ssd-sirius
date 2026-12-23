// Pages de la démonstration « Agence immobilière » (données fictives), affichées dans une iframe du site.
// Dates calculées à partir d'aujourd'hui : écrites pour le 23 décembre 2026, elles suivent le calendrier.
(() => {
  const jourMois = (d) => d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + d.toLocaleDateString("fr-FR", { month: "long" });
  document.querySelectorAll("main *").forEach((e) => {
    if (e.children.length && !e.classList.contains("ver")) return;
    e.childNodes.forEach((n) => {
      if (n.nodeType !== 3) return;
      n.data = n.data.replace(/(\d{1,2}) décembre( 2026)?/g, (_, j, an) => { const d = new Date(); d.setDate(d.getDate() - Math.max(1, 23 - j)); return jourMois(d) + (an ? " " + d.getFullYear() : ""); });
    });
  });
  document.addEventListener("submit", (e) => e.preventDefault());
})();
