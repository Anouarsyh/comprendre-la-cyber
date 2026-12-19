/* Applique le thème choisi avant l'affichage, pour éviter un flash de l'autre thème.
   Dans un fichier à part (et non en ligne) pour que la politique de sécurité du contenu puisse interdire tout script en ligne.
   « auto » suit le réglage clair ou sombre de l'appareil (sombre → Nuit, clair → Jour) ; sans choix enregistré, le site reste en Nuit.
   Les couleurs de la barre du navigateur sont les mêmes que TH_COLOR dans app.js et que --background dans tokens.css. */
try {
  var t = localStorage.getItem('cyber-theme'), c = {dark:'#121316', light:'#f6f4ef', terminal:'#03100a'};
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (c[t]) { document.documentElement.dataset.theme = t; var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c[t]; }
} catch (e) {}
