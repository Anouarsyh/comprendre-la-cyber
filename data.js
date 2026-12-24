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
  email: 'anouar.sayah03@gmail.com',           // adresse de contact publique
  linkedin: 'https://www.linkedin.com/in/sayahanouar/',        // lien complet vers ton profil LinkedIn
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
slug: 'faux-conseiller-bancaire',
pub: '2026-12-18',
cat: 'Cybersécurité',
titre: 'Faux conseiller bancaire : l’arnaque qui affiche le numéro de votre banque',
chapo: 'Le numéro affiché est celui de votre agence, la voix est calme, l’interlocuteur connaît votre nom. Tout semble vrai, sauf une chose : votre banque ne vous demanderait jamais ce qu’il vous demande.',
outil: ['#jeu-phishing', 'S’entraîner à repérer les demandes piégées avec « Phishing ou pas ? »'],
min: 5},
{
slug: 'mettre-a-jour-ses-appareils',
pub: '2026-12-18',
cat: 'Cybersécurité',
titre: 'Mises à jour : pourquoi il ne faut plus les repousser',
chapo: 'Téléphone, ordinateur, box, caméra connectée, applications : chaque mise à jour referme des failles déjà connues. La repousser, c’est laisser la porte ouverte à ceux qui les connaissent aussi.',
outil: ['#outil-vulns', 'Voir comment les professionnels décident quelles failles corriger en premier'],
min: 4},
{
slug: 'wifi-public-vpn',
pub: '2026-12-18',
cat: 'Cybersécurité',
titre: 'Wi-Fi public, VPN et partage de connexion : ce qui est vraiment risqué aujourd’hui',
chapo: 'Pendant longtemps, le conseil était simple : jamais de Wi-Fi public. Depuis que presque tous les sites chiffrent leurs échanges, le danger a changé de place. Voici ce qui compte encore, et ce qui compte moins.',
outil: ['#outil-entetes', 'Voir les protections HTTPS qu’un site demande au navigateur'],
min: 4},
{
slug: 'questionnaire-securite-client-assureur',
pub: '2026-12-16',
cat: 'GRC',
titre: 'Répondre au questionnaire sécurité d’un client ou d’un assureur',
chapo: 'Un client important vous envoie cinquante questions sur votre sécurité, ou votre assureur fait dépendre le contrat d’un formulaire. Bien répondre, c’est dire vrai, pouvoir le prouver et transformer chaque « non » en plan d’action.',
outil: ['#outil-diagnostic', 'Faire le point avant de répondre avec l’auto-diagnostic NIST CSF 2.0'],
min: 4},
{
slug: 'qui-garde-les-gardiens',
pub: '2026-12-16',
cat: 'Philosophie',
titre: 'Qui garde les gardiens ? De Juvénal aux comptes administrateurs',
chapo: 'Toute sécurité finit par confier les clés à quelqu’un. Une vieille question latine, posée à propos d’un mari jaloux, résume le problème mieux que bien des normes : qui surveille ceux qui surveillent ?',
outil: ['#outil-diagnostic', 'Faire le point avec l’auto-diagnostic NIST CSF 2.0'],
min: 4},
{
slug: 'fraude-president-deepfake',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Fraude au président à l’heure des deepfakes',
chapo: 'Une voix familière au téléphone, un visage connu en visioconférence, un virement urgent et confidentiel. Inutile de jouer au détecteur de faux : la parade, c’est une vérification que l’imitation ne peut pas passer.',
outil: ['#jeu-phishing', 'S’entraîner à repérer les demandes piégées avec « Phishing ou pas ? »'],
min: 4},
{
slug: 'compte-pirate-premiere-heure',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Compte piraté : que faire dans la première heure',
chapo: 'Mot de passe refusé, messages envoyés en votre nom, connexion inconnue : dans les minutes qui suivent, l’ordre des gestes compte autant que les gestes eux-mêmes.',
outil: ['#outil-mdp', 'Tester la force de votre nouveau mot de passe'],
min: 4},
{
slug: 'prompt-injection-ia',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Injection de prompt : sécuriser les assistants IA en entreprise',
chapo: 'Un assistant IA qui lit vos emails et agit pour vous peut obéir à la mauvaise personne. Comprendre l’injection de prompt, c’est comprendre pourquoi, et comment limiter ce qu’il peut faire s’il se laisse tromper.',
outil: ['#jeu-ia', 'Jouer à « Assistant IA : sûr ou piégé ? »'],
min: 4},
{
slug: 'passkeys-mfa',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Passkeys et MFA résistante au phishing',
chapo: 'Un code reçu par SMS protège d’un mot de passe volé, mais pas d’un faux site qui le relaie en direct. Les passkeys changent la donne : elles refusent de fonctionner ailleurs que sur le vrai site.',
outil: ['#jeu-phishing', 'Repérer les faux messages avec le jeu « Phishing ou pas ? »'],
min: 4},
{
slug: 'sauvegarde-rancongiciel',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Rançongiciel : la sauvegarde qui sauve vraiment',
chapo: 'Avoir des sauvegardes ne suffit pas : les attaquants les cherchent et les détruisent en premier. Voici comment en garder une qu’ils ne peuvent pas toucher, et prouver qu’elle permet de redémarrer.',
outil: ['#outil-risques', 'Inscrire le risque rançongiciel dans un registre'],
min: 4},
{
slug: 'cycle-vulnerabilites',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Le cycle de gestion des vulnérabilités, sans jargon',
chapo: 'Scanner ne suffit pas. Ce qui protège vraiment, c’est une boucle : savoir ce qu’on possède, trouver les failles, choisir les bonnes, les corriger, vérifier, puis recommencer.',
outil: ['#outil-vulns', 'Explorer le cycle et calculer une priorité'],
min: 2},
{
slug: 'grc-en-5-minutes',
pub: '2026-12-15',
cat: 'GRC',
titre: 'La GRC en 5 minutes : gouvernance, risque, conformité',
chapo: 'Trois mots qui font peur, une idée simple : décider qui fait quoi, savoir ce qui peut mal tourner, et respecter les règles qui s’appliquent à vous.',
outil: ['#outil-risques', 'Remplir un registre des risques'],
min: 2},
{
slug: 'reperer-phishing',
pub: '2026-12-15',
cat: 'Cybersécurité',
titre: 'Repérer un email de phishing en 30 secondes',
chapo: 'Beaucoup d’attaques commencent par un simple message. Six vérifications rapides suffisent à en déjouer la plupart.',
outil: ['#jeu-phishing', 'S’entraîner avec le jeu « Phishing ou pas ? »'],
min: 2},
{
slug: 'histoire-chiffrement',
pub: '2026-12-15',
cat: 'Histoire',
titre: 'Des messages secrets au cadenas HTTPS : une brève histoire du chiffrement',
chapo: 'De Jules César à l’ordinateur quantique, la cryptographie est une course de vingt siècles entre ceux qui cachent et ceux qui cherchent.',
outil: ['#outil-mdp', 'Mesurer la force d’un mot de passe'],
min: 2},
{
slug: 'risque-incertitude',
pub: '2026-12-15',
cat: 'Philosophie',
titre: 'Risque ou incertitude ? Ce que Pascal, Knight et Taleb apprennent aux équipes sécurité',
chapo: 'Nos matrices de risques donnent une impression de précision. La philosophie et l’histoire des idées rappellent ce qu’elles ne peuvent pas mesurer.',
outil: ['#outil-risques', 'Essayer la matrice des risques'],
min: 2},
{
slug: 'mots-de-passe-longs',
pub: '2026-12-15',
cat: 'Science',
titre: 'Pourquoi un mot de passe long bat un mot de passe compliqué',
chapo: 'Un peu de mathématiques suffit à comprendre pourquoi « P@ssw0rd! » est faible et pourquoi une phrase de passe tient tête aux ordinateurs.',
outil: ['#outil-mdp', 'Tester un mot de passe'],
min: 2}
];
/* lot 5 de la V3 (V3-24) : le corps de chaque article est dans articles/fr/<slug>.js, chargé avec sa route ; « min » = mots du corps ÷ 220 (qa/v3-contenus-check.mjs) */
const CORPS_LIEN = (A, l) => A.forEach(a => Object.defineProperty(a, 'corps', {get: () => ((globalThis.CORPS || {})[l] || {})[a.slug] || '', configurable: true}));
CORPS_LIEN(ARTICLES, 'fr');

