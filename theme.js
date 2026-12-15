/* Applique le thème choisi avant l'affichage, pour éviter un flash de l'autre thème.
   Dans un fichier à part (et non en ligne) pour que la politique de sécurité du contenu puisse interdire tout script en ligne. */
try { var t = localStorage.getItem('cyber-theme'); if (t === 'dark' || t === 'light' || t === 'terminal') document.documentElement.dataset.theme = t; } catch (e) {}
