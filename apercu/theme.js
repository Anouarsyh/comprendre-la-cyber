/* theme.js · réglage d'affichage (light, dark, auto ; « terminal » enregistré → dark) et univers posés avant le premier affichage, sans flash ; la CSP interdit le script en ligne. Détails : ARCHITECTURE.md, V3-18. */
try {
  var d = document.documentElement, t = localStorage.getItem('cyber-theme'), c = {light: '#F7F6F2', dark: '#12161F'};
  if (t === 'terminal') { t = 'dark'; localStorage.setItem('cyber-theme', t); }
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (c[t]) { d.dataset.theme = t; var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c[t]; }
  var h = (location.hash.slice(1) || 'accueil').split('/')[0];
  if (!('statique' in d.dataset)) d.dataset.univers = /^(comprendre|articles|fiches|glossaire|debuter)$|^(article|fiche)-./.test(h) ? 'comprendre'
    : /^(pratiquer|outils|jeux|jeux-pedagogiques|jeux-detente)$|^(outil|jeu)-./.test(h) ? 'pratiquer' : 'transverse';
} catch (e) {}
