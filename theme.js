/* Applique le réglage d'affichage et l'univers avant le premier affichage (pas de flash). Fichier à part : la CSP interdit le script en ligne.
   Réglages (lot 3 de la V3) : Clair (défaut, data-theme="light" de la page), Sombre, Auto (résolu ici comme dans app.js).
   Terminal est retiré : une valeur « terminal » encore enregistrée devient « dark » (P-1). Couleurs de la barre du navigateur
   = TH_COLOR d'app.js = --bg de v3/tokens.css. Univers d'après l'adresse (même table que univOf d'app.js, en plus court) ; pages statiques et 404.html : fixé dans la page (data-statique). */
try {
  var d = document.documentElement, t = localStorage.getItem('cyber-theme'), c = {light: '#F7F6F2', dark: '#12161F'};
  if (t === 'terminal') { t = 'dark'; localStorage.setItem('cyber-theme', t); }
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (c[t]) { d.dataset.theme = t; var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c[t]; }
  var h = (location.hash.slice(1) || 'accueil').split('/')[0];
  if (!('statique' in d.dataset)) d.dataset.univers = /^(comprendre|articles|fiches|glossaire|debuter)$|^(article|fiche)-./.test(h) ? 'comprendre'
    : /^(pratiquer|outils|jeux|jeux-pedagogiques|jeux-detente)$|^(outil|jeu)-./.test(h) ? 'pratiquer' : 'transverse';
} catch (e) {}
