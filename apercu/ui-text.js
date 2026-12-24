/* =========================================================
   Textes de l'interface, FR et EN (lot « dette technique »).
   Bloc de données sorti tel quel de app.js (ancien « const UI = { … } ») : aucune logique, aucune dépendance.
   Chargé juste avant app.js dans index.html ; app.js le reprend sous le nom UI (const UI = UI_TEXT)
   et le complète ensuite (Object.assign(UI.fr, …), etc.), comme avant.
   ========================================================= */
const UI_TEXT = {
 fr: {
  nav:['Articles','Outils','Jeux','À propos','Contact'], footNote:'Contenus personnels, à visée pédagogique. Les exemples cités sont fictifs.', footBase:'Fait à la main, sans traceur ni cookie', top:'Haut de page ↑', theme:'Changer de thème', langLbl:'Langue', loading:'Chargement…',
  sep:' : ', oC:'Comprendre', oP:'Pratiquer', read:'Lire', min:'min', minRead:'min de lecture', open:'Ouvrir', all:'Tous',
  badge:'Nouveau',
  heroA:'La cybersécurité,', heroB:'en toute clarté.', heroLead:'Des articles qui vont droit au but, des outils à essayer dans votre navigateur et des jeux pour aiguiser vos réflexes. Comprenez comment naissent les attaques, et comment les arrêter.',
  readArt:'Explorer les articles', tryTools:'Essayer les outils',
  latest:'Les articles à la une', allArt:'Tous les articles',
  contactMe:'Me contacter',
  artT:'Articles', artL:'Cybersécurité, GRC, et quelques détours par l’histoire, la philosophie et la science.',
  tryIt:'À essayer', practice:'Passez à la pratique', next:'Article suivant',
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
  nav:['Articles','Tools','Games','About','Contact'], footNote:'Personal content, for learning purposes. All examples are fictional.', footBase:'Handmade, no trackers, no cookies', top:'Back to top ↑', theme:'Switch theme', langLbl:'Language', loading:'Loading…',
  sep:': ', oC:'Understand', oP:'Practise', read:'Read', min:'min', minRead:'min read', open:'Open', all:'All',
  badge:'New',
  heroA:'Cybersecurity,', heroB:'without the fog.', heroLead:'Straight-talking articles, hands-on tools that run in your browser and games that sharpen your instincts. See how attacks happen, and how to stop them.',
  readArt:'Explore the articles', tryTools:'Try the tools',
  latest:'Featured reads', allArt:'All articles',
  contactMe:'Contact me',
  artT:'Articles', artL:'Cybersecurity, GRC, and a few detours through history, philosophy and science.',
  tryIt:'Try it', practice:'Put it into practice', next:'Next article',
  toolsK:'Toolbox', toolsT:'Tools', toolsL:'Simple tools to practise with. Everything runs in your browser: nothing is sent.',
  gamesK:'Learn by playing', gamesT:'Games and simulations', gamesL:'A few minutes to train the right reflexes.',
  rK:'GRC tool', rT:'Risk register and matrix', rL:'Add a risk, rate its likelihood and impact from 1 to 5: it lands on the matrix. Your data stays in your browser.',
  levels:['Critical','High','Moderate','Low'],
  vT:'The vulnerability management lifecycle', vL:'Click a step to see what it produces, then test prioritisation on a sample queue.',
  pT:'Password strength', pL:'Type a password to see its entropy and the average time needed to guess it. The calculation runs in your browser: nothing is sent or stored.',
  pTime:'Average time to guess it, depending on storage:', crack:[['md5','MD5 (obsolete, unsalted)','150 billion / s'],['sha256','SHA-256 (fast, not advised alone)','20 billion / s'],['bcrypt10','bcrypt, cost 10 (recommended)','5,000 / s']], crackSrc:'Rounded speeds for an RTX 4090 card, measurements published on the hashcat forum (December 2022); bcrypt scaled from the measured cost 5 to cost 10.', 
  dur:{lt1:'less than a second', univ:'longer than the age of the universe', u:['billion years','million years','years','days','hours','minutes','seconds']},
  phK:'Game', phT:'Phishing or not?', phL:'Email, text message, QR code or approval request: decide whether it is legitimate or a trap. Two levels, Beginner and Pro; the companies and addresses are fictional.',
  phPerfect:'Flawless. Your reflexes are solid.', phLow:'Fraudsters are skilled: reread the phishing article and play again.',
  again:'Play again', readArticle:'Read the article', phOf:(a,b,s)=>`Email ${a} of ${b} · score ${s}`, from:'From:', att:'Attachment:', legit:'Legitimate', phish:'Phishing',
  right:'Correct', wrong:'Missed', wasPh:'it was phishing', wasOk:'it was a legitimate email', nextMail:'Next email', myScore:'See my score',
  chK:'Simulation', chT:'Stop the attack chain', chL:'A fictional small business is targeted. At each of the seven steps of the attack chain, choose the most useful defence.',
  chOkSr:': good defence', chKoSr:': defence missed', chSrc:'The seven steps follow the “Cyber Kill Chain” (Lockheed Martin, 2011). The last step follows CISA’s #StopRansomware Guide (2023): ransomware groups often steal data as well as encrypting it, then threaten to publish it (double extortion).',
  chLost:'The attack went all the way. Play again to find the right defences.', chWon:(n,e)=>`With your choices, the attack could have been stopped as early as step ${n} (${e}). Each extra good defence is a second chance: that is defence in depth.`,
  chStep:(n,e)=>`Step ${n}: ${e}`, chGood:'Good defence.', chBad:'That wasn’t the best choice.', chAns:'The answer:', chNext:'Next step', chEnd:'See the result',
  abK:'About',
  abDom:'Areas', abDomL:['Governance, risk and compliance (GRC): risk register, security policies, ISO 27001 preparation.','Vulnerability management: organising the lifecycle, prioritisation, indicators.','Awareness: phishing, passwords, everyday good practice.','Artificial intelligence: automating repetitive tasks and using AI safely in security.'],
  abNote:'The content of this site is personal and does not represent any organisation.',
  coK:'Contact', coT:'Contact me', coL:'A question about an article, a tool or a game, a mistake to report, an idea for a topic: write to me.',
  coSoon:'Contact details are coming soon.', coTips:'For a useful exchange', coTipsL:['The page concerned: article, tool or game.','Your question, or what you noticed.','No sensitive data: no passwords, no confidential information.'],
  nfK:'Oops', nfT:'Page not found', home:'Back to home',
  tools:[['outil-risques','Risk register and matrix','Record your risks, rate them and watch them land on a 5 × 5 matrix.'],['outil-vulns','Vulnerability management lifecycle','Explore the six steps and calculate the real priority of a flaw.'],['outil-mdp','Password strength','Measure a password’s entropy and how long it would take to guess.']],
  games:[['jeu-phishing','Phishing or not?','Thirteen messages at Beginner level (emails, texts, a QR code), nine at Pro: spot the fakes. Every answer is explained.'],['jeu-attaque','Stop the attack chain','A seven-step attack: choose the right defence at each one.']],
  term:['inventory --network demo','42 assets found · 3 without an owner','scan --vulnerabilities','● CRITICAL','VPN gateway      active exploit · Internet','● HIGH','web server       public exploit','● LOW','test machine     isolated','prioritise --context','P1 within 7 days: VPN gateway','scan · demo-network']
 }
};
