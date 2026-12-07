// Mode clair / sombre du site public.
// Le choix du visiteur est mémorisé ; sans choix, le site suit le réglage de l'appareil.
export const CLE_MODE = "sirius-site-mode";

export const modeSiteScript = `(function(){try{var d=document.documentElement,m=localStorage.getItem('${CLE_MODE}'),q=window.matchMedia('(prefers-color-scheme: dark)');function a(){var c=localStorage.getItem('${CLE_MODE}');d.setAttribute('data-mode',c||(q.matches?'sombre':'clair'));}a();q.addEventListener('change',a);}catch(e){}})();`;
