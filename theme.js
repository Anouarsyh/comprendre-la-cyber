/* Applique le thème choisi avant l'affichage (pas de flash). Fichier à part : la CSP interdit le script en ligne.
   Sans choix : clair (data-theme="light" de la page). « auto » : clair si l'appareil est en clair, sinon sombre, comme app.js.
   Couleurs de la barre du navigateur = TH_COLOR d'app.js = --background de tokens.css. */
try {
  var t = localStorage.getItem('cyber-theme'), c = {dark:'#121316', light:'#f6f4ef', terminal:'#03100a'};
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (c[t]) { document.documentElement.dataset.theme = t; var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c[t]; }
} catch (e) {}
