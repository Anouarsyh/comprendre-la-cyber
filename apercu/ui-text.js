/* =========================================================
   Textes de l'interface, FR et EN (lot « dette technique »).
   Bloc de données sorti tel quel de app.js (ancien « const UI = { … } ») : aucune logique, aucune dépendance.
   Chargé juste avant app.js dans index.html ; app.js le reprend sous le nom UI (const UI = UI_TEXT)
   et le complète ensuite (Object.assign(UI.fr, …), etc.), comme avant.
   ========================================================= */
const UI_TEXT = {
 fr: {
  nav:['Articles','Outils','Jeux','À propos','Contact'], footNote:'Contenus personnels, à visée pédagogique. Les exemples cités sont fictifs.', footBase:'Fait à la main, sans traceur ni cookie', top:'Haut de page ↑', theme:'Changer de thème', langLbl:'Langue', loading:'Chargement…',
  sep:' : ', oC:'Comprendre', oP:'Pratiquer', read:'Lire', min:'min', open:'Ouvrir', all:'Tous',
  heroA:'La cybersécurité,', heroB:'en toute clarté.',
  allArt:'Tous les articles',
  contactMe:'Me contacter',
  artT:'Articles', artL:'Cybersécurité, GRC, et quelques détours par l’histoire, la philosophie et la science.',
   next:'Article suivant',
  toolsK:'Boîte à outils', toolsT:'Outils', toolsL:'Des outils simples pour pratiquer. Tout fonctionne dans votre navigateur : rien n’est envoyé.',
  gamesK:'Apprendre en jouant', gamesT:'Jeux et simulations', gamesL:'Quelques minutes pour s’entraîner aux bons réflexes.',
  // risks
  rK:'Outil GRC', rT:'Registre et matrice des risques', rL:'Ajoutez un risque, notez sa probabilité et son impact de 1 à 5 : il se place sur la matrice. Vos données restent dans votre navigateur.',
  levels:['Critique','Élevé','Modéré','Faible'],
  // vulns
  vT:'Le cycle de gestion des vulnérabilités', vL:'Cliquez sur une étape pour voir ce qu’elle produit, puis testez la priorisation sur une file d’attente d’exemple.',
  // password
  pT:'Force d’un mot de passe', pL:'Tapez un mot de passe pour voir son entropie et le temps moyen pour le deviner. Le calcul se fait dans votre navigateur : rien n’est envoyé ni enregistré.',
  pTime:'Temps moyen pour le deviner, selon le stockage :', crack:[['md5','MD5 (obsolète, sans sel)','150 milliards / s'],['sha256','SHA-256 (rapide, déconseillé seul)','20 milliards / s'],['bcrypt10','bcrypt, coût 10 (recommandé)','5 000 / s']], crackSrc:'Vitesses arrondies pour une carte RTX 4090, mesures publiées sur le forum hashcat (décembre 2022) ; bcrypt ramené du coût 5 mesuré au coût 10.', 
  dur:{lt1:'moins d’une seconde', univ:'plus que l’âge de l’univers', u:['milliards d’années','millions d’années','ans','jours','heures','minutes','secondes']},
  // phishing
  phK:'Jeu', phT:'Phishing ou pas ?', phL:'Email, SMS, QR code ou demande de validation : décidez si c’est légitime ou un piège. Deux niveaux, Débutant et Pro ; les entreprises et adresses sont fictives.',
  phPerfect:'Sans faute. Vos réflexes sont solides.', phLow:'Les fraudeurs sont doués : relisez l’article sur le phishing et rejouez.',
  again:'Rejouer', readArticle:'Lire l’article', phOf:(a,b,s)=>`Email ${a} sur ${b} · score ${s}`, from:'De :', att:'Pièce jointe :', legit:'Légitime', phish:'Phishing',
  right:'Bonne réponse', wrong:'Raté', wasPh:'c’était du phishing', wasOk:'c’était un email légitime', nextMail:'Email suivant', myScore:'Voir mon score',
  // chain
  chK:'Simulation', chT:'Arrêtez la chaîne d’attaque', chL:'Une PME fictive est visée. À chacune des sept étapes de la chaîne d’attaque, choisissez la défense la plus utile.',
  chOkSr:' : bonne défense', chKoSr:' : défense manquée', chSrc:'Les sept étapes suivent la « Cyber Kill Chain » (Lockheed Martin, 2011). La dernière étape suit le guide #StopRansomware de la CISA (2023) : les groupes de rançongiciels volent souvent les données en plus de les chiffrer, puis menacent de les publier (double extorsion).',
  chLost:'L’attaque est allée jusqu’au bout. Rejouez pour trouver les bonnes défenses.', chWon:(n,e)=>`Avec vos choix, l’attaque aurait pu être arrêtée dès l’étape ${n} (${e}). Chaque bonne défense supplémentaire est une seconde chance : c’est la défense en profondeur.`,
  chStep:(n,e)=>`Étape ${n} : ${e}`, chGood:'Bonne défense.', chBad:'Ce n’était pas le meilleur choix.', chAns:'La réponse :', chNext:'Étape suivante', chEnd:'Voir le bilan',
  // about & contact
  abK:'À propos',
  abDom:'Domaines', abDomL:['Gouvernance, risque et conformité (GRC) : registre des risques, politiques de sécurité, préparation ISO 27001.','Gestion des vulnérabilités : organisation du cycle, priorisation, indicateurs.','Sensibilisation : phishing, mots de passe, bonnes pratiques au quotidien.','Intelligence artificielle : automatiser des tâches répétitives et utiliser l’IA en sécurité.'],
  abNote:'Les contenus de ce site sont personnels et ne représentent aucune organisation.',
  coK:'Contact', coT:'Me contacter', coL:'Une question sur un article, un outil ou un jeu, une erreur à signaler, une idée de sujet : écrivez-moi.',
  coSoon:'Les coordonnées de contact arrivent bientôt.', coTips:'Pour un échange efficace', coTipsL:['La page concernée : article, outil ou jeu.','Votre question, ou ce que vous avez remarqué.','Aucune donnée sensible : ni mot de passe, ni information confidentielle.'],
  nfK:'Oups', nfT:'Page introuvable', home:'Retour à l’accueil',
  tools:[['outil-risques','Registre et matrice des risques','Notez vos risques, évaluez-les et voyez-les se placer sur une matrice 5 × 5.'],['outil-vulns','Cycle de gestion des vulnérabilités','Explorez les six étapes et calculez la priorité réelle d’une faille.'],['outil-mdp','Force d’un mot de passe','Mesurez l’entropie d’un mot de passe et le temps qu’il faudrait pour le deviner.']],
  games:[['jeu-phishing','Phishing ou pas ?','Treize messages en niveau Débutant (emails, SMS, QR code), neuf en niveau Pro : à vous de démasquer les faux. Chaque réponse est expliquée.'],['jeu-attaque','Arrêtez la chaîne d’attaque','Une attaque en sept étapes : choisissez la bonne défense à chacune.']],
  term:['inventaire --réseau demo','42 actifs trouvés · 3 sans responsable','scan --vulnérabilités','● CRITIQUE','passerelle VPN   exploit actif · Internet','● ÉLEVÉ','serveur web      exploit public','● FAIBLE','poste de test    isolé','prioriser --contexte','P1 sous 7 jours : passerelle VPN','scan · réseau-demo']
 },
 en: {
   /* lot F6 : les autres textes anglais sont dans data-en.js (EN_UI), chargé seulement en anglais, avant le premier affichage */
  tools:[['outil-risques','Risk register and matrix','Record your risks, rate them and watch them land on a 5 × 5 matrix.'],['outil-vulns','Vulnerability management lifecycle','Explore the six steps and calculate the real priority of a flaw.'],['outil-mdp','Password strength','Measure a password’s entropy and how long it would take to guess.']],
  games:[['jeu-phishing','Phishing or not?','Thirteen messages at Beginner level (emails, texts, a QR code), nine at Pro: spot the fakes. Every answer is explained.'],['jeu-attaque','Stop the attack chain','A seven-step attack: choose the right defence at each one.']],
 }
};
/* lot F6 : textes anglais de data-en.js si celui-ci a été exécuté avant (outils de test qui insèrent tous les scripts) */
if (typeof EN_UI !== 'undefined') for (const k in EN_UI) if (!(k in UI_TEXT.en)) UI_TEXT.en[k] = EN_UI[k];
