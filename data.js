/* =========================================================
   TES INFORMATIONS : remplis ce bloc, tout le site se met à jour.
   Les textes anglais des articles, outils et jeux sont dans data-en.js.
   Laisse '' (vide) tant que tu n'as pas l'information :
   la ligne est alors masquée sur le site.
   ========================================================= */
const SITE = {
  nomSite: 'Comprendre la cyber',   // nom du site (modifiable)
  nom: '',             // ton nom tel qu'il doit apparaître
  titre: '',           // ex : Consultant en cybersécurité et GRC
  ville: '',           // ex : Casablanca, Maroc
  photo: '',           // nom du fichier photo placé à côté de index.html, ex : 'photo.jpg'
  experience: '',      // ex : 8 ans en sécurité des systèmes d'information
  certifications: [],  // ex : ['ISO 27001 Lead Implementer', 'CompTIA Security+']
  bio: '',             // 2 ou 3 phrases sur ton parcours
  email: '',           // adresse de contact publique
  linkedin: '',        // lien complet vers ton profil LinkedIn
  github: '',          // lien complet vers ton profil GitHub
  tarif: '',           // ex : 'Session d’une heure : 10 $'

  // Version anglaise (affichée quand le visiteur choisit EN).
  // Laisse vide pour reprendre le texte français.
  nomSite_en: 'Understanding Cyber', // nom du site en anglais
  titre_en: '',        // ex : Cybersecurity and GRC consultant
  ville_en: '',        // ex : Casablanca, Morocco
  experience_en: '',   // ex : 8 years in information security
  bio_en: '',          // 2 ou 3 phrases en anglais
  tarif_en: '',        // ex : 'One-hour session: $10'
};

const ARTICLES = [
{
slug: 'cycle-vulnerabilites',
cat: 'Cybersécurité',
titre: 'Le cycle de gestion des vulnérabilités, sans jargon',
chapo: 'Scanner ne suffit pas. Ce qui protège vraiment, c’est une boucle : savoir ce qu’on possède, trouver les failles, choisir les bonnes, les corriger, vérifier, puis recommencer.',
outil: ['#outil-vulns', 'Explorer le cycle et calculer une priorité'],
corps: `
<p>Une vulnérabilité est une faiblesse dans un logiciel, une configuration ou un processus, qu’un attaquant peut exploiter. Chaque année, des dizaines de milliers de nouvelles vulnérabilités sont publiées sous un identifiant CVE : plus de 40 000 rien qu’en 2024. Aucune équipe ne peut tout corriger tout de suite. La vraie question n’est donc pas « avons-nous des failles ? » mais « corrigeons-nous les bonnes, assez vite ? ». La réponse tient en une boucle de six étapes.</p>
<h2>1. Inventaire : on ne protège pas ce qu’on ne connaît pas</h2>
<p>Tout commence par la liste des actifs : serveurs, postes de travail, applications, équipements réseau, services cloud. Pour chacun, on note qui en est responsable et à quel point il est critique pour l’activité. Un serveur oublié, jamais mis à jour, est souvent la porte d’entrée d’une attaque.</p>
<h2>2. Découverte : trouver les failles</h2>
<p>Scanners de vulnérabilités, bulletins de sécurité des éditeurs, tests d’intrusion, signalements de chercheurs : toutes ces sources alimentent une liste unique, sans doublons. L’objectif est d’avoir une vue régulière, pas une photo une fois par an.</p>
<h2>3. Priorisation : la vraie compétence</h2>
<p>Le score CVSS, noté de 0 à 10 (version 4.0 depuis fin 2023), mesure la gravité technique d’une faille, pas le risque pour <em>votre</em> organisation. Pour prioriser, on ajoute trois questions :</p>
<ul>
<li><strong>Est-elle exploitée ?</strong> Le catalogue KEV (<em>Known Exploited Vulnerabilities</em>) de l’agence américaine CISA recense les failles dont l’exploitation réelle est avérée. Le score EPSS, publié par le FIRST, estime la probabilité qu’une faille soit exploitée dans les 30 prochains jours.</li>
<li><strong>Est-elle exposée ?</strong> Une faille sur un service accessible depuis Internet passe avant la même faille sur un serveur isolé.</li>
<li><strong>L’actif est-il critique ?</strong> Le serveur de paie n’a pas le même poids que la machine de test.</li>
</ul>
<h2>4. Remédiation : corriger, contourner ou assumer</h2>
<p>On applique le correctif quand c’est possible. Sinon, on réduit le risque autrement : désactiver un service, filtrer un accès, isoler une machine. Si l’on décide de ne rien faire, la décision est écrite, signée par le responsable de l’actif et revue à date fixe : c’est une acceptation du risque, pas un oubli.</p>
<h2>5. Vérification : faire confiance, mais contrôler</h2>
<p>Un ticket fermé ne prouve pas qu’une faille a disparu : le correctif a pu échouer, ou ne s’appliquer qu’à une partie des machines. On relance un scan ou un test ciblé pour le confirmer.</p>
<h2>6. Pilotage : apprendre de la boucle</h2>
<p>Quelques indicateurs suffisent : délai moyen de correction par niveau de priorité, part des failles corrigées dans les délais, nombre de failles critiques ouvertes depuis plus de 30 jours. Ils montrent où la boucle coince et nourrissent le tour suivant.</p>
<blockquote>Erreur fréquente : traiter toutes les failles « critiques » au score CVSS de la même façon. Une faille notée 9 sur un serveur isolé peut passer après ; une faille notée 7, exploitée et exposée sur Internet, non.</blockquote>
`},
{
slug: 'grc-en-5-minutes',
cat: 'GRC',
titre: 'La GRC en 5 minutes : gouvernance, risque, conformité',
chapo: 'Trois mots qui font peur, une idée simple : décider qui fait quoi, savoir ce qui peut mal tourner, et respecter les règles qui s’appliquent à vous.',
outil: ['#outil-risques', 'Remplir un registre des risques'],
corps: `
<p>Derrière le sigle GRC se cachent trois questions que toute organisation, même une petite entreprise de dix personnes, doit savoir trancher : qui décide, qu’est-ce qui peut mal tourner, et quelles règles faut-il respecter ?</p>
<h2>Gouvernance : qui décide ?</h2>
<p>La gouvernance fixe le cadre : qui est responsable de la sécurité, avec quel budget, quelles politiques (mots de passe, sauvegardes, accès, usage des outils d’IA), et comment la direction suit le sujet. Sans gouvernance, la sécurité reste l’affaire d’une seule personne technique, qui n’a pas le pouvoir d’arbitrer.</p>
<h2>Risque : qu’est-ce qui peut mal tourner ?</h2>
<p>Un risque se décrit en une phrase : <em>une menace</em> exploite <em>une faiblesse</em> sur <em>un actif</em>, avec <em>un impact</em>. Exemple : « un rançongiciel chiffre le serveur de fichiers faute de sauvegarde hors ligne, et l’activité s’arrête une semaine ».</p>
<p>On l’évalue souvent en multipliant la probabilité par l’impact, chacun noté de 1 à 5. Puis on choisit l’une des quatre options classiques de traitement, issues de la norme ISO/IEC 27005 :</p>
<ul>
<li><strong>Réduire</strong> : ajouter une mesure (sauvegardes, authentification forte…).</li>
<li><strong>Transférer</strong> : assurance, clause contractuelle avec un prestataire. Attention : on partage les conséquences financières, mais la responsabilité reste chez vous.</li>
<li><strong>Éviter</strong> : arrêter l’activité ou le service à l’origine du risque.</li>
<li><strong>Accepter</strong> : en connaissance de cause, par écrit.</li>
</ul>
<h2>Conformité : quelles règles s’appliquent ?</h2>
<p>Ce sont les obligations légales, réglementaires et contractuelles ; elles varient selon le pays et le secteur. Au Maroc, par exemple, deux textes reviennent souvent : la loi 09-08 sur la protection des données personnelles, dont le respect est contrôlé par la CNDP, et la loi 05-20 relative à la cybersécurité, dont l’autorité nationale est la DGSSI. Le RGPD européen s’applique aussi hors de l’Union, à toute organisation qui propose ses services à des personnes qui s’y trouvent ou suit leur comportement.</p>
<p>À côté des lois, des référentiels internationaux servent de cadre : ISO/IEC 27001:2022 pour le système de management de la sécurité de l’information (93 mesures de sécurité en annexe), et le NIST Cybersecurity Framework 2.0, organisé en six fonctions : gouverner, identifier, protéger, détecter, répondre, rétablir.</p>
<h2>L’outil central : le registre des risques</h2>
<p>Un simple tableau suffit pour commencer : le risque, l’actif concerné, la probabilité, l’impact, le score, le traitement choisi, le responsable et l’action prévue. Revu chaque trimestre, il devient le tableau de bord de la sécurité.</p>
<blockquote>Conformité ne veut pas dire sécurité. On peut cocher toutes les cases d’un audit et rester vulnérable. La conformité est un plancher, pas un plafond.</blockquote>
`},
{
slug: 'reperer-phishing',
cat: 'Cybersécurité',
titre: 'Repérer un email de phishing en 30 secondes',
chapo: 'Beaucoup d’attaques commencent par un simple message. Six vérifications rapides suffisent à en déjouer la plupart.',
outil: ['#jeu-phishing', 'S’entraîner avec le jeu « Phishing ou pas ? »'],
corps: `
<p>Le phishing (ou hameçonnage) consiste à se faire passer pour quelqu’un de confiance (banque, transporteur, collègue) pour obtenir un mot de passe, un paiement ou l’ouverture d’un fichier piégé. Il arrive par email, mais aussi par SMS, messagerie ou QR code. Voici la routine avant de cliquer.</p>
<h2>Les six vérifications</h2>
<ol class="steps">
<li><div><strong>L’expéditeur.</strong> Regardez l’adresse complète, pas seulement le nom affiché. Une lettre changée (« entreprlse » au lieu d’« entreprise ») ou un domaine rallongé (« banque-verification… ») doit alerter.</div></li>
<li><div><strong>L’urgence.</strong> « Votre compte sera suspendu dans 24 h », « réponse immédiate exigée » : la pression sert à vous empêcher de réfléchir.</div></li>
<li><div><strong>Le lien.</strong> Survolez-le (ou faites un appui long sur mobile) pour voir la vraie adresse. Un QR code n’est qu’un lien caché. Dans le doute, passez par l’application ou le site que vous connaissez déjà.</div></li>
<li><div><strong>La pièce jointe.</strong> Une facture inattendue, un fichier .html, .zip ou .iso, ou un document qui demande d’« activer le contenu » sont des signaux classiques.</div></li>
<li><div><strong>La demande.</strong> Mot de passe, code reçu par SMS, virement urgent et confidentiel, changement de coordonnées bancaires : aucune organisation sérieuse ne vous les demande par email.</div></li>
<li><div><strong>La vérification.</strong> En cas de doute, contactez la personne par un autre canal, avec un numéro que vous avez déjà, pas celui du message.</div></li>
</ol>
<h2>Et les fautes d’orthographe ?</h2>
<p>C’était un bon indice. Avec les outils d’IA, les messages frauduleux sont désormais souvent bien écrits, parfois personnalisés avec votre nom. Fiez-vous plutôt à la demande et au contexte.</p>
<h2>J’ai cliqué, que faire ?</h2>
<p>Pas de panique, mais pas de silence non plus. Mot de passe saisi ? Changez-le tout de suite, partout où il est réutilisé, et activez la double authentification. Pièce jointe ouverte ? Déconnectez l’appareil du réseau. Coordonnées bancaires données ? Appelez votre banque. Et prévenez votre service informatique : plus l’alerte est rapide, plus les dégâts sont limités.</p>
<blockquote>Le bon réflexe n’est pas de tout deviner, mais de ralentir : un message qui vous presse mérite toujours une vérification par un autre canal.</blockquote>
`},
{
slug: 'histoire-chiffrement',
cat: 'Histoire',
titre: 'Des messages secrets au cadenas HTTPS : une brève histoire du chiffrement',
chapo: 'De Jules César à l’ordinateur quantique, la cryptographie est une course de vingt siècles entre ceux qui cachent et ceux qui cherchent.',
outil: ['#outil-mdp', 'Mesurer la force d’un mot de passe'],
corps: `
<p>Cacher un message pour que seul son destinataire le lise : le problème est aussi vieux que l’écriture, et presque chaque méthode a fini par tomber. Petit voyage jusqu’au cadenas de votre navigateur.</p>
<h2>César et le décalage des lettres</h2>
<p>Selon l’historien Suétone, Jules César chiffrait sa correspondance en décalant chaque lettre de trois rangs dans l’alphabet : A devient D, B devient E. Simple, et efficace tant que l’adversaire ignore la méthode.</p>
<h2>Al-Kindi invente la cryptanalyse</h2>
<p>Au IX<sup>e</sup> siècle, à Bagdad, le savant Al-Kindi décrit une idée décisive : dans une langue, certaines lettres reviennent plus souvent que d’autres. En comptant les symboles d’un message chiffré, on retrouve les lettres qu’ils cachent. C’est l’analyse fréquentielle, et elle rend vulnérables tous les chiffres à simple substitution.</p>
<h2>Le chiffre « indéchiffrable »</h2>
<p>Au XVI<sup>e</sup> siècle apparaît un chiffre qui change de décalage à chaque lettre selon un mot-clé. Décrit d’abord par Giovan Battista Bellaso en 1553, il passe à la postérité sous le nom de Blaise de Vigenère. Il résiste trois siècles, jusqu’aux travaux de Charles Babbage (restés inédits) puis de Friedrich Kasiski, qui publie sa méthode en 1863.</p>
<h2>Enigma et la naissance de l’informatique</h2>
<p>La machine Enigma de l’armée allemande semblait inviolable. Dès la fin de 1932, le mathématicien polonais Marian Rejewski parvient pourtant à en reconstituer le fonctionnement. En juillet 1939, les Polonais partagent leurs résultats avec les services français et britanniques. À Bletchley Park, Alan Turing et Gordon Welchman conçoivent des machines, les « bombes », pour retrouver les réglages quotidiens. C’est aussi pour Bletchley Park qu’est construit en 1944 Colossus, l’un des premiers calculateurs électroniques, destiné à casser un autre chiffre allemand.</p>
<h2>La révolution de la clé publique</h2>
<p>En 1976, Whitfield Diffie et Martin Hellman montrent que deux inconnus peuvent convenir d’un secret commun en n’échangeant que des messages publics. En 1977, Rivest, Shamir et Adleman présentent RSA, qui permet aussi de signer. En 2001, l’algorithme Rijndael, conçu par les Belges Joan Daemen et Vincent Rijmen, devient la norme AES.</p>
<p>Ces idées travaillent ensemble derrière chaque cadenas de votre navigateur : un échange de clé hérité de Diffie-Hellman, une signature (RSA ou courbes elliptiques) qui prouve l’identité du site, et un chiffrement rapide comme AES pour les données.</p>
<h2>Et demain ?</h2>
<p>Un ordinateur quantique assez puissant pourrait casser RSA et les courbes elliptiques ; des échanges enregistrés aujourd’hui pourraient alors être déchiffrés. Le NIST a donc publié en août 2024 ses premières normes de cryptographie post-quantique (FIPS 203, 204 et 205). La migration a commencé : plusieurs grands navigateurs utilisent déjà un échange de clé hybride, classique et post-quantique (ML-KEM).</p>
<blockquote>La leçon d’Auguste Kerckhoffs (1883) tient toujours : la sécurité d’un système doit reposer sur le secret de la clé, pas sur le secret de la méthode.</blockquote>
`},
{
slug: 'risque-incertitude',
cat: 'Philosophie',
titre: 'Risque ou incertitude ? Ce que Pascal, Knight et Taleb apprennent aux équipes sécurité',
chapo: 'Nos matrices de risques donnent une impression de précision. La philosophie et l’histoire des idées rappellent ce qu’elles ne peuvent pas mesurer.',
outil: ['#outil-risques', 'Essayer la matrice des risques'],
corps: `
<p>Une matrice de risques colorée donne une impression de maîtrise : chaque menace a sa case, chaque case son score. Mais que mesure-t-on vraiment ? Trois penseurs, à trois époques, aident à répondre.</p>
<h2>1654 : on apprend à calculer le hasard</h2>
<p>Dans leur correspondance de 1654, Blaise Pascal et Pierre de Fermat résolvent le « problème des partis » : comment partager équitablement les mises d’un jeu interrompu ? Leur réponse pose les bases du calcul des probabilités. Pour la première fois, l’avenir devient quelque chose que l’on peut chiffrer.</p>
<h2>1921 : risque contre incertitude</h2>
<p>L’économiste Frank Knight, dans <em>Risk, Uncertainty and Profit</em>, distingue deux situations. Le <strong>risque</strong>, quand on connaît les issues possibles et leurs probabilités, comme au jeu de dés. L’<strong>incertitude</strong>, quand on ne les connaît pas. La plupart des menaces cyber relèvent davantage de la seconde : l’attaquant s’adapte, et l’historique ne dit pas tout.</p>
<h2>2007 : le cygne noir</h2>
<p>Nassim Nicholas Taleb popularise l’idée du « cygne noir » : un événement rare, à fort impact, que tout le monde juge évident après coup. L’attaque de 2020 contre la chaîne logicielle de SolarWinds, ou la panne mondiale de juillet 2024 causée par une mise à jour défectueuse d’un logiciel de sécurité, en donnent une idée : une dépendance commune cède, et des milliers d’organisations sont touchées d’un coup. Nos tableaux ne voient pas venir ce genre d’événement.</p>
<h2>Ce que cela change en pratique</h2>
<ul>
<li><strong>Utiliser la matrice comme une conversation, pas comme une vérité.</strong> Les notes de 1 à 5 sont des rangs, pas des mesures : un score de 12 ne vaut pas « deux fois » un score de 6. La matrice sert à comparer et à décider.</li>
<li><strong>Préparer l’imprévu plutôt que le prédire.</strong> Sauvegardes testées, plan de reprise, exercices de crise : ils servent quelle que soit la cause.</li>
<li><strong>Se méfier du théâtre de sécurité.</strong> Bruce Schneier désigne ainsi les mesures qui rassurent sans protéger. La question à poser : qu’est-ce que cette mesure empêche réellement ?</li>
</ul>
<h2>Un détour par les stoïciens</h2>
<p>Le philosophe Épictète invitait à distinguer ce qui dépend de nous de ce qui n’en dépend pas. On ne contrôle ni les attaquants ni les failles publiées demain. On contrôle la préparation, la vitesse de réaction et la qualité des décisions.</p>
<blockquote>Gérer le risque, ce n’est pas supprimer l’incertitude. C’est décider lucidement malgré elle.</blockquote>
`},
{
slug: 'mots-de-passe-longs',
cat: 'Science',
titre: 'Pourquoi un mot de passe long bat un mot de passe compliqué',
chapo: 'Un peu de mathématiques suffit à comprendre pourquoi « P@ssw0rd! » est faible et pourquoi une phrase de passe tient tête aux ordinateurs.',
outil: ['#outil-mdp', 'Tester un mot de passe'],
corps: `
<p>On nous a longtemps imposé des mots de passe « compliqués », à changer tous les trois mois. Les recommandations actuelles disent presque l’inverse.</p>
<h2>L’entropie, en une formule</h2>
<p>Pour un mot de passe tiré <em>au hasard</em>, sa force se mesure en bits d’entropie : <strong>longueur × log₂(nombre de symboles possibles)</strong>. Chaque bit ajouté double le nombre d’essais nécessaires pour le deviner.</p>
<ul>
<li>8 caractères aléatoires parmi les 94 symboles du clavier : environ 52 bits.</li>
<li>12 lettres minuscules aléatoires : environ 56 bits, donc plus fort.</li>
<li>6 mots tirés au hasard dans une liste de 7 776 (méthode Diceware) : environ 78 bits.</li>
<li>16 caractères aléatoires du clavier : environ 105 bits.</li>
</ul>
<p>La longueur pèse plus que la variété : chaque caractère ajouté apporte de 4,7 à 6,6 bits, alors que passer de 26 à 94 symboles n’en ajoute qu’environ 1,9 par caractère.</p>
<h2>Le piège : les humains ne sont pas aléatoires</h2>
<p>La formule suppose un vrai tirage au sort. « P@ssw0rd! » contient majuscule, chiffre et symbole, mais suit des règles que les logiciels de cassage connaissent par cœur : un mot du dictionnaire, des substitutions évidentes, un symbole à la fin. Sa force réelle est bien inférieure à ce que la formule annonce.</p>
<h2>Ce que recommandent les spécialistes</h2>
<p>Le guide SP 800-63B du NIST américain, qui fait référence bien au-delà des États-Unis, demande depuis 2025 aux services en ligne : au moins 15 caractères pour un mot de passe seul (8 avec un second facteur), aucune règle de composition, aucun changement périodique forcé sans signe de compromission, le refus des mots de passe ayant fuité, et l’acceptation des gestionnaires.</p>
<h2>La méthode simple</h2>
<ol>
<li>Un gestionnaire de mots de passe pour générer et retenir un mot de passe unique par site.</li>
<li>Une phrase de passe longue, faite de mots tirés au hasard, pour le gestionnaire lui-même.</li>
<li>La double authentification partout où c’est possible (plutôt par application que par SMS), car même un bon mot de passe peut fuiter, et les clés d’accès (passkeys) quand un site les propose : elles résistent au phishing.</li>
</ol>
<blockquote>Long, aléatoire, unique, et confié à un gestionnaire : voilà un bon mot de passe.</blockquote>
`}
];

const CYCLE = [
 {nom:'Inventaire', quoi:'Recenser les actifs (serveurs, postes, applications, cloud) avec leur responsable et leur criticité.', sortie:'Une liste d’actifs à jour, classée par importance.', kpi:'Part des actifs couverts par les scans.'},
 {nom:'Découverte', quoi:'Trouver les vulnérabilités : scanners, bulletins des éditeurs, tests d’intrusion, signalements.', sortie:'Une liste unique de failles, dédoublonnée.', kpi:'Fréquence des scans, délai entre publication et détection.'},
 {nom:'Priorisation', quoi:'Croiser la gravité (CVSS) avec l’exploitation réelle, l’exposition et la criticité de l’actif.', sortie:'Une file d’attente ordonnée avec un délai cible par faille.', kpi:'Nombre de failles prioritaires ouvertes.'},
 {nom:'Remédiation', quoi:'Corriger, contourner (filtrage, désactivation) ou accepter formellement le risque.', sortie:'Correctifs appliqués, exceptions signées et datées.', kpi:'Délai moyen de correction par priorité.'},
 {nom:'Vérification', quoi:'Rescanner ou tester pour prouver que la faille a disparu.', sortie:'Tickets fermés sur preuve.', kpi:'Taux de réouverture.'},
 {nom:'Pilotage', quoi:'Mesurer, rendre compte, ajuster la politique et recommencer.', sortie:'Un tableau de bord pour la direction.', kpi:'Part des failles corrigées dans les délais.'}
];

const BACKLOG = [
 {id:'VULN-01', nom:'Exécution de code à distance sur la passerelle VPN', cvss:9.8, expl:'actif', expo:'internet', crit:'critique'},
 {id:'VULN-02', nom:'Injection SQL dans l’application RH interne', cvss:8.6, expl:'public', expo:'interne', crit:'important'},
 {id:'VULN-03', nom:'Faille critique sur un serveur de test isolé', cvss:9.1, expl:'aucun', expo:'isole', crit:'standard'},
 {id:'VULN-04', nom:'Bibliothèque JavaScript obsolète sur le site vitrine', cvss:6.1, expl:'public', expo:'internet', crit:'standard'},
 {id:'VULN-05', nom:'Élévation de privilèges sur les postes de travail', cvss:7.8, expl:'actif', expo:'interne', crit:'important'},
 {id:'VULN-06', nom:'Chiffrement TLS faible sur une imprimante réseau', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard'}
];

const PHISH = [
 {de:'Banque Atlas <securite@banqueatlas-verification.example.net>', objet:'Action requise : votre compte sera suspendu sous 24 h', corps:'Bonjour,\n\nSuite à une activité inhabituelle, votre accès en ligne sera suspendu dans les 24 heures.\nPour éviter la suspension, confirmez vos identifiants ici : <span class="fake">banqueatlas-verification.example.net/connexion</span>\n\nService sécurité', pj:'', piege:true, why:['Le domaine n’est pas celui de la banque : il est rallongé avec « -verification ».','L’urgence (24 h) sert à vous faire agir sans réfléchir.','Une banque ne demande jamais vos identifiants par email.']},
 {de:'Service RH <rh@entreprise.example>', objet:'Rappel : campagne des entretiens annuels', corps:'Bonjour à toutes et à tous,\n\nLa campagne des entretiens annuels se déroule jusqu’au 31 janvier. Vos managers vous proposeront un créneau.\nLe guide de l’entretien est disponible sur l’intranet habituel, rubrique Ressources humaines.\n\nL’équipe RH', pj:'', piege:false, why:['L’expéditeur est le domaine habituel de l’entreprise.','Aucune urgence, aucune donnée demandée, aucun lien à cliquer.','Il renvoie vers un outil que vous connaissez déjà.']},
 {de:'ColisExpress <suivi@colisexpress-livraison.example.info>', objet:'Votre colis est bloqué : frais de douane de 12,90 MAD', corps:'Votre colis n° 7781-2209 est retenu au centre de tri.\nRéglez les frais de 12,90 MAD avant ce soir pour éviter son retour à l’expéditeur : <span class="fake">colisexpress-livraison.example.info/payer</span>', pj:'', piege:true, why:['Un petit montant rassure : le but est de récupérer votre numéro de carte.','Attendiez-vous vraiment un colis de ce transporteur ?','Le domaine ne correspond pas au site officiel du transporteur.']},
 {de:'Karim, Directeur général <k.directeur.entreprise@mail-perso.example>', objet:'Urgent et confidentiel', corps:'Bonjour,\n\nJe suis en réunion et ne peux pas être joint. J’ai besoin que tu effectues un virement de 85 000 MAD aujourd’hui pour finaliser une acquisition. Le sujet est strictement confidentiel, n’en parle à personne.\nJe t’envoie les coordonnées bancaires dans un instant.', pj:'', piege:true, why:['C’est la « fraude au président » : autorité, urgence et secret.','L’adresse est une messagerie personnelle, pas celle de l’entreprise.','Toute demande de virement inhabituelle se vérifie par téléphone, avec un numéro connu.']},
 {de:'CloudNote <no-reply@comptes.cloudnote.example>', objet:'Nouvelle connexion à votre compte', corps:'Nouvelle connexion détectée depuis Chrome sur Windows, Casablanca, aujourd’hui à 09:12.\n\nSi c’est vous, vous n’avez rien à faire.\nSinon, ouvrez l’application CloudNote et changez votre mot de passe depuis vos paramètres.', pj:'', piege:false, why:['Le message informe sans exiger d’action immédiate.','Il ne contient aucun lien : il vous renvoie vers l’application que vous utilisez déjà.','Le domaine correspond au service.']},
 {de:'Partage de documents <partage@docs-cloudnote-share.example.com>', objet:'Facture_2026 a été partagée avec vous', corps:'Un document a été partagé avec vous.\nOuvrez la pièce jointe et connectez-vous avec votre adresse professionnelle pour le consulter.', pj:'Facture_2026.html', piege:true, why:['Une pièce jointe .html qui demande de « se connecter » est un faux formulaire de connexion.','Vous ne savez pas qui partage ce document.','Le domaine imite un service connu avec des mots ajoutés.']},
 {de:'Support informatique <support-it@entreprlse.example>', objet:'Votre boîte mail est pleine à 98 %', corps:'Votre quota de messagerie est presque atteint. Les nouveaux messages seront refusés.\nValidez votre compte pour obtenir 5 Go supplémentaires : <span class="fake">entreprlse.example/quota</span>', pj:'', piege:true, why:['Regardez bien le domaine : « entreprlse » avec un L à la place du I.','Le support informatique ne demande pas de « valider » un compte par lien.','Le prétexte technique et la menace de perte de messages poussent à agir vite.']},
 {de:'Club de lecture Médina <lettre@clubmedina.example>', objet:'Notre sélection de décembre', corps:'Bonjour,\n\nVoici les trois livres retenus ce mois-ci, avec les dates de nos prochaines rencontres.\n\nVous recevez cette lettre car vous êtes inscrit à notre club. Pour ne plus la recevoir, utilisez le lien de désinscription en bas de page.', pj:'', piege:false, why:['Une lettre d’information à laquelle vous êtes inscrit, au contenu attendu.','Aucune demande d’argent, d’identifiants ou d’action urgente.','Le lien de désinscription est un élément normal d’une lettre légitime.']}
];

const CHAIN = [
 {etape:'Reconnaissance', sc:'L’attaquant collecte les noms et adresses email du service comptabilité d’une PME, à partir de son site et des réseaux sociaux.', ch:['Changer tous les mots de passe chaque semaine','Limiter les informations publiées et sensibiliser l’équipe au phishing ciblé','Acheter un antivirus plus cher'], ok:1, ex:'On ne peut pas empêcher la collecte d’informations publiques, mais on peut en publier moins et préparer les personnes ciblées à reconnaître un message trop bien renseigné.'},
 {etape:'Armement', sc:'Il prépare un document Word piégé par une macro, déguisé en facture.', ch:['Bloquer par stratégie les macros des fichiers venant d’Internet','Désactiver le pare-feu pour accélérer le réseau','Rien : cette étape se passe chez l’attaquant'], ok:0, ex:'L’étape se passe chez l’attaquant, mais on peut rendre son arme inutile à l’avance : des macros bloquées par défaut pour les fichiers venus d’Internet neutralisent toute une famille d’attaques.'},
 {etape:'Livraison', sc:'La fausse facture est envoyée par email à la comptable.', ch:['Demander à la comptable de ne plus ouvrir de factures','Filtrer la messagerie et analyser les pièces jointes dans un bac à sable','Supprimer la messagerie'], ok:1, ex:'Le filtrage et l’analyse des pièces jointes arrêtent une grande partie des messages piégés avant qu’ils n’arrivent dans la boîte.'},
 {etape:'Exploitation', sc:'Le document est ouvert et la macro tente d’exécuter du code sur le poste.', ch:['Des postes à jour et des utilisateurs sans droits d’administrateur','Un écran de veille plus court','Un mot de passe Wi-Fi plus long'], ok:0, ex:'Les mises à jour ferment les failles connues et l’absence de droits d’administrateur limite fortement ce que le code malveillant peut faire.'},
 {etape:'Installation', sc:'Un programme s’installe pour rester présent au redémarrage.', ch:['Redémarrer le poste chaque soir','Une solution de détection et réponse sur les postes (EDR)','Changer le fond d’écran de l’entreprise'], ok:1, ex:'Un EDR repère les comportements anormaux, comme l’ajout d’un programme au démarrage, et peut isoler le poste.'},
 {etape:'Commande et contrôle', sc:'Le programme contacte le serveur de l’attaquant pour recevoir des ordres.', ch:['Filtrer les connexions sortantes (DNS, proxy) et surveiller les flux','Couper Internet pour toute l’entreprise','Ajouter un deuxième antivirus'], ok:0, ex:'Le filtrage DNS et web bloque les domaines malveillants connus, et la surveillance des flux révèle les connexions régulières vers des serveurs inconnus.'},
 {etape:'Actions sur l’objectif', sc:'L’attaquant tente de copier les données puis de tout chiffrer pour demander une rançon.', ch:['Payer la rançon rapidement','Des sauvegardes hors ligne testées et un réseau segmenté','Éteindre les écrans'], ok:1, ex:'La segmentation limite la propagation et des sauvegardes hors ligne testées permettent de redémarrer sans dépendre de l’attaquant.'}
];
