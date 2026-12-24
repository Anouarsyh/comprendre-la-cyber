/* Outil phare « Vulnérabilités » (#outil-vulns), lot F6, niveau pro. Gabarit unique : v2/outil.js ; styles : v2/vulns.css.
   Calculateur d'abord : vecteur CVSS 4.0 (collé ou construit critère par critère, note calculée par cvss4.js selon la
   spécification du FIRST), puis la menace (exploitation, catalogue KEV, EPSS) et le contexte (exposition, importance de l'actif),
   saisis par l'utilisateur. Aucune requête : ni NVD, ni EPSS, ni KEV ; l'outil dit où lire ces valeurs et de noter la date.
   Priorité et délai : UNIQUEMENT la règle unique du site (calc-prio.js, CYPrio.prio, validée par le CISO, tests/prio.test.mjs) ;
   cet outil n'ajoute aucun poids ni aucun seuil. Les questions « Automatisable » et « Impact technique » s'inspirent des points de
   décision de l'arbre SSVC de la CISA ; elles sont expliquées dans la justification mais ne changent pas la priorité du modèle.
   Exemples : vecteurs officiels du FIRST (vecteurs seulement), et scénarios entièrement fictifs (identifiants DEMO-…).
   Rien n'est enregistré. Contrôles : qa/f6-check.mjs, section 3. Relecture : equipe-amelioration/refonte-2026-12-23/ciso-f6.md. */
(() => {
if (!window.CY) return;
const {$, esc, fmt} = CY;
const BASE = ['AV', 'AC', 'AT', 'PR', 'UI', 'VC', 'VI', 'VA', 'SC', 'SI', 'SA'];
const E_OF = {actif: 'A', public: 'P', aucun: 'U'}, EXPL_OF = {A: 'actif', P: 'public', U: 'aucun'};
/* scénarios fictifs : identifiants DEMO, valeurs inventées pour l'exercice et présentées comme telles */
const DEMO = [
  {id: 'DEMO-2026-0101', v: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A', kev: 'oui', epss: '94', expo: 'internet', crit: 'critique', auto: 'oui', ti: 'total'},
  {id: 'DEMO-2026-0102', v: 'CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:A', kev: 'oui', epss: '3', expo: 'interne', crit: 'important', auto: 'non', ti: 'total'},
  {id: 'DEMO-2026-0103', v: 'CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N/E:P', kev: 'non', epss: '23', expo: 'internet', crit: 'important', auto: 'non', ti: 'partiel'},
  {id: 'DEMO-2026-0104', v: 'CVSS:4.0/AV:A/AC:H/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N/E:U', kev: 'non', epss: '0.4', expo: 'interne', crit: 'standard', auto: 'non', ti: 'partiel'}
];
/* file d'exemple (fictive, reprise du lot R8) : rangée par la règle du site, comparée au rang par CVSS seul */
const QUEUE = [
  {id: 'DEMO-2026-0001', cvss: 9.8, epss: 0.4, kev: false, expo: 'interne', crit: 'standard'},
  {id: 'DEMO-2026-0002', cvss: 8.1, epss: 94.2, kev: true, expo: 'internet', crit: 'critique'},
  {id: 'DEMO-2026-0003', cvss: 7.2, epss: 61.5, kev: true, expo: 'internet', crit: 'important'},
  {id: 'DEMO-2026-0004', cvss: 8.8, epss: 12.3, kev: false, expo: 'interne', crit: 'important'},
  {id: 'DEMO-2026-0005', cvss: 6.1, epss: 21, kev: false, expo: 'internet', crit: 'standard'},
  {id: 'DEMO-2026-0006', cvss: 7.8, epss: 2.7, kev: true, expo: 'interne', crit: 'critique'}
];
const TX = {
 fr: {
  T: 'Quelle faille corriger en premier ?',
  L: 'Saisissez le vecteur CVSS 4.0 de la faille, ce que vous savez de son exploitation et votre contexte : la priorité et le délai s’affichent tout de suite, avec la justification ligne par ligne.',
  demoL: 'Partir d’un exemple fictif', demo: ['Passerelle d’accès à distance exposée', 'Serveur de fichiers interne', 'Portail clients, preuve de concept publique', 'Imprimante du réseau interne'], demoClear: 'Tout effacer',
  demoNote: id => `Exemple chargé : ${id}, entièrement fictif (vecteur, EPSS et KEV inventés pour l’exercice).`, demoNone: 'Aucun exemple chargé : vos propres valeurs.',
  s1: '1. La faille : vecteur CVSS 4.0', vec: 'Vecteur CVSS 4.0', vecPh: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N',
  vecH: 'Collez le vecteur d’un avis de sécurité, ou construisez-le avec les critères ci-dessous. La note est calculée selon la spécification du FIRST (version 4.0, novembre 2023).',
  ex: 'Vecteurs officiels du FIRST (vecteur seulement)', build: 'Construire le vecteur critère par critère', manual: 'Je n’ai que la note publiée (par exemple en CVSS 3.1)',
  note: 'Note CVSS publiée (0 à 10)', noteH: 'Une note CVSS 3.1 et une note 4.0 ne se comparent pas directement : indiquez la version dans votre ticket.',
  bad: 'Ce vecteur ne peut pas être lu :', noLib: 'Le calculateur CVSS n’a pas pu être chargé : rechargez la page, ou saisissez la note à la main.',
  s2: '2. La menace : ce que l’on sait des attaques',
  expl: 'Que sait-on de l’exploitation ?', EXPL: {actif: 'Exploitation active constatée', public: 'Preuve de concept publique', aucun: 'Aucune preuve connue', '?': 'Je ne sais pas'},
  explH: 'Cette réponse règle aussi la maturité de l’exploitation (E) du vecteur, et inversement.',
  kev: 'Inscrite au catalogue KEV de la CISA ?', KEV: {oui: 'Oui', non: 'Non', '?': 'Je ne sais pas'},
  kevH: 'Le catalogue KEV (Known Exploited Vulnerabilities) de l’agence américaine CISA recense les failles dont l’exploitation est prouvée. Cherchez l’identifiant CVE sur la page du catalogue (cisa.gov/known-exploited-vulnerabilities) : absente du catalogue ne veut pas dire « jamais exploitée ».',
  kevForce: 'Inscrite au KEV : l’exploitation est prouvée, la règle la compte comme active quelle que soit la réponse ci-dessus.',
  epss: 'EPSS (en %, facultatif)', epssD: 'Lue le (facultatif)',
  epssH: 'L’EPSS du FIRST estime la probabilité de tentatives d’exploitation dans les 30 jours. Elle est publiée chaque jour pour chaque CVE sur first.org/epss, et de nombreux outils l’affichent. Elle change tous les jours : notez la date de lecture.',
  epssE: 'EPSS invalide : saisissez un pourcentage de 0 à 100 (par exemple 12,5), ou laissez vide.',
  s3: '3. Votre contexte', ssvcH: 'Questions inspirées des points de décision de l’arbre SSVC de la CISA. Ce n’est pas une mise en œuvre officielle de SSVC : la priorité vient de la règle du site.',
  expo: 'Où est exposé l’actif touché ?', EXPO: {internet: 'Exposé sur Internet', interne: 'Réseau interne', isole: 'Isolé', '?': 'Je ne sais pas'},
  expoH: '« Réseau » dans le vecteur (AV:N) veut dire « attaquable à distance », pas « exposé sur Internet » : l’exposition dépend de chez vous.',
  crit: 'Quelle place tient l’actif ?', CRIT: {critique: 'Critique pour l’activité', important: 'Important', standard: 'Standard', '?': 'Je ne sais pas'},
  auto: 'L’attaque est-elle automatisable ?', AUTO: {oui: 'Oui : elle peut viser beaucoup de cibles sans effort', non: 'Non', '?': 'Je ne sais pas'},
  ti: 'Impact technique si elle réussit ?', TI: {total: 'Total : contrôle complet du logiciel ou de ses données', partiel: 'Partiel', '?': 'Je ne sais pas'},
  delays: ['sous 24 à 72 h, avec contournement immédiat', 'sous 7 jours', 'sous 30 jours', 'sous 90 jours', 'à la prochaine maintenance'],
  pname: p => p === 0 ? 'Urgence' : `Priorité ${p}`,
  vS: {urgent: 'Exploitée activement et exposée sur Internet : la règle du site la place en urgence.', floor: 'Exploitée activement : jamais sous la priorité 1, même hors d’Internet.', epss: 'Une EPSS de 10 % ou plus avance la priorité d’un cran.', score: s => `Score de contexte ${s} selon la règle du site.`},
  vMiss: 'Données manquantes : l’hypothèse la plus prudente a été retenue, à confirmer.',
  bar: 'Votre calcul', copyV: 'Copier le vecteur', copyS: 'Copier le résumé', copied: 'Copié dans le presse-papiers.', copyNo: 'Copie automatique impossible : le texte est sélectionné ci-dessous, copiez-le avec Ctrl + C.', copyA: 'Texte à copier', noVec: 'aucun vecteur',
  why: 'Justification, ligne par ligne', eqT: 'Le calcul',
  wCvss: (s, sev, nom) => `CVSS 4.0 : ${s} (${sev}), ${nom}.`, wNote: s => `Note CVSS saisie à la main : ${s}.`, wCvssM: 'CVSS manquant : la règle retient 10, l’hypothèse la plus prudente.',
  wExpo: (k, f, m) => `× ${f} pour l’exposition : ${k}${m ? ' (inconnue : hypothèse prudente)' : ''}.`,
  wCrit: (k, f, m) => `× ${f} pour l’importance de l’actif : ${k}${m ? ' (inconnue : hypothèse prudente)' : ''}.`,
  wExpl: (k, b, kev, m) => `+ ${b} pour l’exploitation : ${k}${kev ? ' (inscrite au catalogue KEV)' : ''}${m ? ' (inconnue : aucune preuve retenue)' : ''}.`,
  wScore: (s, p) => `= score de contexte ${s} : palier ${p} (seuils de la règle : 10 et plus → P1, 7 → P2, 4 → P3, sinon P4).`,
  wEpssNo: 'EPSS non renseignée : elle ne change rien à la priorité.',
  wEpssLow: e => `EPSS ${e} % : sous 10 %, aucun effet. Une EPSS basse ne fait jamais descendre une faille exploitée.`,
  wEpssUp: e => `EPSS ${e} % : 10 % ou plus, la priorité avance d’un cran, sans dépasser P1. L’EPSS est une probabilité, elle ne multiplie pas le score.`,
  wEpssTop: e => `EPSS ${e} % : 10 % ou plus, mais la priorité est déjà P1 ou plus haute.`,
  wFloor: p => `Plancher : ${p} remonte à P1, parce qu’une faille exploitée activement ne descend jamais sous P1, même sur le réseau interne (un attaquant déjà entré s’en sert pour rebondir).`,
  wUrgent: p => `Urgence : ${p} passe en P0, parce que la faille est exploitée activement et exposée sur Internet, dans l’esprit de la décision « Act » de l’arbre SSVC.`,
  eqS: {pal: p => `palier ${p}`, epss: 'EPSS ≥ 10 % : un cran', urgent: 'urgence : exploitée et sur Internet', floor: 'plancher : exploitée'}, eqThen: ' puis ', wFrom: [p => `le palier ${p}`, p => `la priorité ${p} (après l’EPSS)`],
  wAuto: 'Automatisable : dans l’arbre SSVC, cela pousse vers une action plus rapide. Le modèle du site ne le compte pas : à arbitrer dans votre politique.',
  wTi: 'Impact technique total : dans l’arbre SSVC, cela pousse aussi vers une action plus rapide. Même remarque.',
  wEnd: (p, d) => `Priorité retenue : ${p}, à corriger ${d}.`,
  cmpT: 'Ce que disent CVSS, EPSS et KEV', cmpC: ['Signal', 'Votre valeur', 'Ce qu’il mesure', 'Ce qu’il ne dit pas'],
  cmp: [['CVSS 4.0', 'La gravité technique de la faille, de 0 à 10.', 'Si elle est exploitée, ni ce que vaut votre actif.'],
   ['EPSS', 'La probabilité de tentatives d’exploitation dans les 30 jours (prévision du FIRST).', 'Votre exposition ; et une EPSS basse ne rassure pas sur une faille déjà exploitée.'],
   ['KEV', 'Une exploitation réelle, prouvée (catalogue de la CISA).', 'Les failles exploitées qui n’y sont pas encore, ni votre exposition.'],
   ['Règle du site', 'Les trois signaux combinés avec votre contexte.', 'Votre politique réelle : chaque organisation fixe ses délais.']],
  none: 'non renseignée', read: d => ` (lue le ${d})`,
  policy: 'Modèle pédagogique du site, pas une norme : score = CVSS × exposition × criticité + bonus d’exploitation. Une faille exploitée activement (par exemple inscrite au catalogue KEV de la CISA) ne descend jamais sous la priorité 1 (7 jours), même sur le réseau interne : un attaquant déjà entré s’en sert pour rebondir. La CISA impose d’ailleurs aux agences fédérales américaines de corriger les failles du catalogue en deux semaines, sans distinguer Internet et réseau interne. Exploitée et exposée sur Internet, elle passe en urgence : contournement tout de suite, correctif sous 24 à 72 h, dans l’esprit de la décision « Act » de l’arbre SSVC de la CISA. Chaque organisation fixe ses propres délais.',
  limT: 'Ce que l’outil ne vérifie pas', lim: ['Il ne va chercher aucune donnée : ni la NVD, ni l’EPSS, ni le catalogue KEV. Les valeurs sont celles que vous saisissez, à la date où vous les avez lues.', 'Il ne connaît ni les correctifs disponibles, ni vos contournements, ni votre politique réelle : les poids sont ceux d’un modèle pédagogique.', 'Les délais ne sont pas des obligations légales.'],
  sigT: 'Comprendre les signaux',
  sig: [['CVSS', 'Le Common Vulnerability Scoring System, tenu par le FIRST (le forum international des équipes de réponse aux incidents), note de 0 à 10 la gravité technique d’une faille : comment on l’atteint, s’il faut des droits ou un clic de l’utilisateur, ce qu’elle permet. Le score de base ne sait pas si la faille est exploitée, ni ce que vaut l’actif touché.'],
   ['EPSS', 'L’EPSS (Exploit Prediction Scoring System), publié lui aussi par le FIRST, estime chaque jour la probabilité qu’une faille fasse l’objet de tentatives d’exploitation dans les 30 jours. C’est une prévision statistique, pas une certitude : 5 % n’est pas zéro.'],
   ['KEV', 'Le catalogue KEV (Known Exploited Vulnerabilities) de l’agence américaine CISA recense les failles dont l’exploitation réelle est prouvée ; les administrations fédérales américaines doivent corriger ces failles dans des délais imposés (directive BOD 22-01).'],
   ['CVSS 3.1 ou 4.0 ?', 'La version 4.0, publiée fin 2023, garde l’échelle de 0 à 10 mais affine les critères : elle ajoute les « conditions d’attaque », distingue le système vulnérable des systèmes touchés par rebond, et demande d’indiquer les groupes de critères utilisés (CVSS-B pour la base seule, CVSS-BT avec la menace). Un 8,1 en 3.1 et un 8,1 en 4.0 ne se comparent donc pas directement.'],
   ['SSVC', 'L’arbre de décision SSVC de la CISA aboutit à quatre décisions (Track, Track*, Attend, Act) à partir de points comme l’exploitation, l’automatisation, l’impact technique et la place de l’actif. Les questions de contexte de cet outil s’en inspirent, sans en être une mise en œuvre.']],
  qT: 'La même règle sur une file d’exemple', qL: 'Six failles fictives, rangées par la règle du site. Comparez avec le rang par CVSS seul.', qC: ['Rang', 'Faille', 'Signaux', 'Priorité', 'Rang si CVSS seul'],
  qN: {'DEMO-2026-0001': 'Débordement de mémoire dans un module de messagerie interne inutilisé', 'DEMO-2026-0002': 'Contournement d’authentification sur la passerelle d’accès à distance', 'DEMO-2026-0003': 'Injection de commandes dans l’interface d’administration du pare-feu', 'DEMO-2026-0004': 'Exécution de code via le lecteur de documents des postes', 'DEMO-2026-0005': 'Script intersite (XSS) sur le site vitrine', 'DEMO-2026-0006': 'Élévation de privilèges sur le serveur de fichiers'},
  qF: 'Failles, notes, EPSS et statuts KEV fictifs, pour l’exercice.',
  srcT: 'Sources (consultées le 18 décembre 2026)',
  src: [['FIRST, spécification CVSS v4.0 (novembre 2023)', 'https://www.first.org/cvss/v4.0/specification-document'], ['FIRST, EPSS', 'https://www.first.org/epss/'], ['CISA, catalogue des failles exploitées (KEV)', 'https://www.cisa.gov/known-exploited-vulnerabilities'], ['CISA, directive BOD 22-01', 'https://cisa.gov/binding-operational-directive-22-01'], ['CISA, Stakeholder-Specific Vulnerability Categorization (SSVC)', 'https://www.cisa.gov/stakeholder-specific-vulnerability-categorization-ssvc']],
  todo: {
   0: [['Appliquez tout de suite un contournement (couper ou filtrer l’accès exposé, mesure de l’éditeur), puis le correctif sous 24 à 72 h.'], ['Cherchez des traces de compromission : exploitée et exposée, la faille a peut-être déjà servi.'], ['Ouvrez le ticket pour le responsable de l’actif avec ce résumé copié, et l’échéance.']],
   1: [['Corrigez sous 7 jours ; si c’est impossible, documentez un contournement et faites accepter le risque restant.'], ['Ouvrez le ticket pour le responsable de l’actif avec ce résumé copié, et l’échéance.'], ['Vérifiez l’exposition réelle de l’actif : si elle est plus large que prévu, recalculez.']],
   2: [['Planifiez le correctif dans le délai et suivez l’échéance dans votre tableau de bord.'], ['Surveillez l’EPSS et le catalogue KEV : si la faille y entre, recalculez la priorité.'], ['Entraînez-vous à trier une semaine de failles.', '#jeu-triage', 'Jouer à « Trier les failles »']],
   4: [['Traitez-la à la prochaine maintenance, sans l’oublier : notez-la dans le suivi.'], ['Surveillez l’EPSS et le catalogue KEV : si la faille y entre, recalculez la priorité.'], ['Revoyez les six étapes du cycle de gestion des vulnérabilités.', '#article-cycle-vulnerabilites', 'Lire : le cycle des vulnérabilités']],
   miss: ['Complétez les réponses « Je ne sais pas » : l’hypothèse prudente gonfle peut-être la priorité.']
  }
 },
 en: {
  T: 'Which flaw should you fix first?',
  L: 'Enter the flaw’s CVSS 4.0 vector, what you know about its exploitation and your context: the priority and deadline appear straight away, with a line-by-line justification.',
  demoL: 'Start from a fictional example', demo: ['Exposed remote access gateway', 'Internal file server', 'Customer portal, public proof of concept', 'Printer on the internal network'], demoClear: 'Clear everything',
  demoNote: id => `Example loaded: ${id}, entirely fictional (vector, EPSS and KEV made up for practice).`, demoNone: 'No example loaded: your own values.',
  s1: '1. The flaw: CVSS 4.0 vector', vec: 'CVSS 4.0 vector', vecPh: 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N',
  vecH: 'Paste the vector from a security advisory, or build it with the metrics below. The score is calculated according to the FIRST specification (version 4.0, November 2023).',
  ex: 'Official FIRST vectors (vector only)', build: 'Build the vector metric by metric', manual: 'I only have the published score (for example in CVSS 3.1)',
  note: 'Published CVSS score (0 to 10)', noteH: 'A CVSS 3.1 score and a 4.0 score are not directly comparable: state the version in your ticket.',
  bad: 'This vector cannot be read:', noLib: 'The CVSS calculator could not be loaded: reload the page, or enter the score by hand.',
  s2: '2. The threat: what is known about attacks',
  expl: 'What is known about exploitation?', EXPL: {actif: 'Active exploitation observed', public: 'Public proof of concept', aucun: 'No known evidence', '?': 'I don’t know'},
  explH: 'This answer also sets the vector’s exploit maturity (E), and the other way round.',
  kev: 'Listed in CISA’s KEV catalogue?', KEV: {oui: 'Yes', non: 'No', '?': 'I don’t know'},
  kevH: 'The KEV catalogue (Known Exploited Vulnerabilities) of the US agency CISA lists flaws whose exploitation is proven. Look up the CVE identifier on the catalogue page (cisa.gov/known-exploited-vulnerabilities): not in the catalogue does not mean “never exploited”.',
  kevForce: 'Listed in KEV: exploitation is proven, the rule counts it as active whatever the answer above.',
  epss: 'EPSS (in %, optional)', epssD: 'Read on (optional)',
  epssH: 'FIRST’s EPSS estimates the probability of exploitation attempts within 30 days. It is published every day for each CVE on first.org/epss, and many tools display it. It changes daily: note the date you read it.',
  epssE: 'Invalid EPSS: enter a percentage from 0 to 100 (for example 12.5), or leave it empty.',
  s3: '3. Your context', ssvcH: 'Questions inspired by the decision points of CISA’s SSVC tree. This is not an official implementation of SSVC: the priority comes from the site’s rule.',
  expo: 'Where is the affected asset exposed?', EXPO: {internet: 'Exposed to the Internet', interne: 'Internal network', isole: 'Isolated', '?': 'I don’t know'},
  expoH: '“Network” in the vector (AV:N) means “attackable remotely”, not “exposed to the Internet”: exposure depends on your setup.',
  crit: 'How important is the asset?', CRIT: {critique: 'Critical to the business', important: 'Important', standard: 'Standard', '?': 'I don’t know'},
  auto: 'Can the attack be automated?', AUTO: {oui: 'Yes: it can hit many targets with no effort', non: 'No', '?': 'I don’t know'},
  ti: 'Technical impact if it succeeds?', TI: {total: 'Total: full control of the software or its data', partiel: 'Partial', '?': 'I don’t know'},
  delays: ['within 24 to 72 hours, with an immediate workaround', 'within 7 days', 'within 30 days', 'within 90 days', 'at the next maintenance'],
  pname: p => p === 0 ? 'Urgent' : `Priority ${p}`,
  vS: {urgent: 'Actively exploited and exposed to the Internet: the site’s rule makes it urgent.', floor: 'Actively exploited: never below priority 1, even off the Internet.', epss: 'An EPSS of 10% or more moves the priority up one step.', score: s => `Context score ${s} under the site’s rule.`},
  vMiss: 'Missing data: the most cautious assumption was used, to be confirmed.',
  bar: 'Your calculation', copyV: 'Copy the vector', copyS: 'Copy the summary', copied: 'Copied to the clipboard.', copyNo: 'Automatic copy is not available: the text is selected below, copy it with Ctrl + C.', copyA: 'Text to copy', noVec: 'no vector',
  why: 'Justification, line by line', eqT: 'The calculation',
  wCvss: (s, sev, nom) => `CVSS 4.0: ${s} (${sev}), ${nom}.`, wNote: s => `CVSS score entered by hand: ${s}.`, wCvssM: 'Missing CVSS: the rule uses 10, the most cautious assumption.',
  wExpo: (k, f, m) => `× ${f} for exposure: ${k}${m ? ' (unknown: cautious assumption)' : ''}.`,
  wCrit: (k, f, m) => `× ${f} for asset importance: ${k}${m ? ' (unknown: cautious assumption)' : ''}.`,
  wExpl: (k, b, kev, m) => `+ ${b} for exploitation: ${k}${kev ? ' (listed in the KEV catalogue)' : ''}${m ? ' (unknown: no evidence assumed)' : ''}.`,
  wScore: (s, p) => `= context score ${s}: band ${p} (the rule’s thresholds: 10 and above → P1, 7 → P2, 4 → P3, otherwise P4).`,
  wEpssNo: 'EPSS not given: it does not change the priority.',
  wEpssLow: e => `EPSS ${e}%: below 10%, no effect. A low EPSS never lowers an exploited flaw.`,
  wEpssUp: e => `EPSS ${e}%: 10% or more, the priority moves up one step, never above P1. EPSS is a probability; it does not multiply the score.`,
  wEpssTop: e => `EPSS ${e}%: 10% or more, but the priority is already P1 or higher.`,
  wFloor: p => `Floor: ${p} goes up to P1, because an actively exploited flaw never drops below P1, even on the internal network (an attacker who is already inside uses it to move further).`,
  wUrgent: p => `Urgent: ${p} becomes P0, because the flaw is actively exploited and exposed to the Internet, in the spirit of the “Act” decision in the SSVC tree.`,
  eqS: {pal: p => `band ${p}`, epss: 'EPSS ≥ 10%: one step', urgent: 'urgent: exploited and on the Internet', floor: 'floor: exploited'}, eqThen: ' then ', wFrom: [p => `band ${p}`, p => `priority ${p} (after EPSS)`],
  wAuto: 'Automatable: in the SSVC tree, this pushes towards faster action. The site’s model does not count it: decide in your own policy.',
  wTi: 'Total technical impact: in the SSVC tree, this also pushes towards faster action. Same remark.',
  wEnd: (p, d) => `Priority used: ${p}, fix ${d}.`,
  cmpT: 'What CVSS, EPSS and KEV say', cmpC: ['Signal', 'Your value', 'What it measures', 'What it does not say'],
  cmp: [['CVSS 4.0', 'The technical severity of the flaw, from 0 to 10.', 'Whether it is exploited, or what your asset is worth.'],
   ['EPSS', 'The probability of exploitation attempts within 30 days (a FIRST forecast).', 'Your exposure; and a low EPSS is no comfort for a flaw already exploited.'],
   ['KEV', 'Real, proven exploitation (CISA’s catalogue).', 'Exploited flaws not listed yet, or your exposure.'],
   ['The site’s rule', 'The three signals combined with your context.', 'Your actual policy: each organisation sets its own deadlines.']],
  none: 'not given', read: d => ` (read on ${d})`,
  policy: 'The site’s teaching model, not a standard: score = CVSS × exposure × criticality + exploitation bonus. An actively exploited flaw (for example listed in CISA’s KEV catalogue) never drops below priority 1 (7 days), even on the internal network: an attacker who is already inside uses it to move further. CISA requires US federal agencies to fix catalogue flaws within two weeks, with no distinction between the Internet and the internal network. If it is exploited and exposed to the Internet, it becomes urgent: a workaround right away, a fix within 24 to 72 hours, in the spirit of the “Act” decision in CISA’s SSVC tree. Each organisation sets its own deadlines.',
  limT: 'What the tool does not check', lim: ['It fetches no data: not the NVD, not EPSS, not the KEV catalogue. The values are the ones you enter, as of the date you read them.', 'It knows neither the available fixes, nor your workarounds, nor your actual policy: the weights are those of a teaching model.', 'The deadlines are not legal obligations.'],
  sigT: 'Understanding the signals',
  sig: [['CVSS', 'The Common Vulnerability Scoring System, maintained by FIRST (the international Forum of Incident Response and Security Teams), rates the technical severity of a flaw from 0 to 10: how it is reached, whether it needs privileges or a user click, what it allows. The base score does not know whether the flaw is exploited, or what the affected asset is worth.'],
   ['EPSS', 'EPSS (Exploit Prediction Scoring System), also published by FIRST, estimates every day the probability that a flaw will see exploitation attempts in the next 30 days. It is a statistical forecast, not a certainty: 5% is not zero.'],
   ['KEV', 'The KEV catalogue (Known Exploited Vulnerabilities) of the US agency CISA lists flaws whose real-world exploitation is proven; US federal agencies must fix them within set deadlines (directive BOD 22-01).'],
   ['CVSS 3.1 or 4.0?', 'Version 4.0, published in late 2023, keeps the 0 to 10 scale but refines the metrics: it adds “attack requirements”, separates the vulnerable system from the systems hit in a knock-on effect, and asks you to state which metric groups were used (CVSS-B for the base alone, CVSS-BT with threat). So an 8.1 in 3.1 and an 8.1 in 4.0 are not directly comparable.'],
   ['SSVC', 'CISA’s SSVC decision tree leads to four decisions (Track, Track*, Attend, Act) from points such as exploitation, automation, technical impact and the asset’s role. This tool’s context questions are inspired by it, without being an implementation of it.']],
  qT: 'The same rule on a sample queue', qL: 'Six fictional flaws, ranked by the site’s rule. Compare with the rank by CVSS alone.', qC: ['Rank', 'Flaw', 'Signals', 'Priority', 'Rank by CVSS alone'],
  qN: {'DEMO-2026-0001': 'Memory overflow in an unused internal messaging module', 'DEMO-2026-0002': 'Authentication bypass on the remote access gateway', 'DEMO-2026-0003': 'Command injection in the firewall admin interface', 'DEMO-2026-0004': 'Code execution through the workstations’ document reader', 'DEMO-2026-0005': 'Cross-site scripting (XSS) on the public website', 'DEMO-2026-0006': 'Privilege escalation on the file server'},
  qF: 'Fictional flaws, scores, EPSS and KEV statuses, for practice.',
  srcT: 'Sources (consulted on 18 December 2026)',
  src: [['FIRST, CVSS v4.0 specification (November 2023)', 'https://www.first.org/cvss/v4.0/specification-document'], ['FIRST, EPSS', 'https://www.first.org/epss/'], ['CISA, Known Exploited Vulnerabilities catalogue (KEV)', 'https://www.cisa.gov/known-exploited-vulnerabilities'], ['CISA, directive BOD 22-01', 'https://cisa.gov/binding-operational-directive-22-01'], ['CISA, Stakeholder-Specific Vulnerability Categorization (SSVC)', 'https://www.cisa.gov/stakeholder-specific-vulnerability-categorization-ssvc']],
  todo: {
   0: [['Apply a workaround right away (cut or filter the exposed access, vendor mitigation), then the fix within 24 to 72 hours.'], ['Look for signs of compromise: exploited and exposed, the flaw may already have been used.'], ['Open the ticket for the asset owner with this copied summary and the deadline.']],
   1: [['Fix within 7 days; if that is impossible, document a workaround and have the remaining risk accepted.'], ['Open the ticket for the asset owner with this copied summary and the deadline.'], ['Check the asset’s real exposure: if it is wider than expected, recalculate.']],
   2: [['Schedule the fix within the deadline and track it on your dashboard.'], ['Watch EPSS and the KEV catalogue: if the flaw gets listed, recalculate the priority.'], ['Practise triaging a week of flaws.', '#jeu-triage', 'Play “Patch triage”']],
   4: [['Handle it at the next maintenance window, without forgetting it: log it in your tracking.'], ['Watch EPSS and the KEV catalogue: if the flaw gets listed, recalculate the priority.'], ['Review the six steps of the vulnerability management lifecycle.', '#article-cycle-vulnerabilites', 'Read: the vulnerability lifecycle']],
   miss: ['Fill in the answers marked “I don’t know”: the cautious assumption may be inflating the priority.']
  }
 }
};
const L = () => CY.LANG === 'en' ? 'en' : 'fr';
const x = k => TX[L()][k];
const C4 = () => (typeof CVSS4 !== 'undefined' ? CVSS4 : null);
/* état du calcul (rien n'est enregistré) */
let S = null;
const blank = () => ({m: {}, extra: [], E: 'X', manual: false, note: '', expl: '?', kev: '?', epss: '', epssD: '', expo: '?', crit: '?', auto: '?', ti: '?', demo: -1});
function fromMetrics(s, M){
  s.m = {}; BASE.forEach(k => { s.m[k] = M[k]; });
  s.E = M.E || 'X'; if (EXPL_OF[s.E]) s.expl = EXPL_OF[s.E];
  s.extra = (C4() ? C4().ORDER : []).filter(k => !BASE.includes(k) && k !== 'E' && M[k] && M[k] !== 'X').map(k => [k, M[k]]);
}
function load(i){
  const d = DEMO[i], C = C4(), s = blank();
  s.demo = i; Object.assign(s, {kev: d.kev, epss: d.epss, expo: d.expo, crit: d.crit, auto: d.auto, ti: d.ti});
  if (C){ const r = C.parse(d.v); if (r.ok) fromMetrics(s, r.metrics); }
  return s;
}
const complete = () => BASE.every(k => S.m[k]);
const vector = () => complete() ? 'CVSS:4.0/' + [...BASE.map(k => k + ':' + S.m[k]), ...(S.E !== 'X' ? ['E:' + S.E] : []), ...S.extra.map(([k, v]) => k + ':' + v)].join('/') : '';
/* EPSS saisie : null si vide, NaN si invalide, sinon un pourcentage de 0 à 100 */
const epssNum = () => { const t = String(S.epss).trim().replace(',', '.').replace(/\s*%$/, ''); if (!t) return null; const n = +t; return /^\d+(\.\d+)?$/.test(t) && n <= 100 ? n : NaN; };
/* lecture : note, entrée de la règle, résultat (la règle unique décide de tout) */
function calc(){
  const C = C4(), vec = vector();
  let cvss = '', sev = '', nom = '';
  if (S.manual){ const t = String(S.note).trim().replace(',', '.'); cvss = t === '' || isNaN(+t) ? '' : Math.min(10, Math.max(0, +t)); }
  else if (vec && C){ const r = C.parse(vec); if (r.ok){ cvss = C.score(r.metrics); sev = C.TXT[L()].sev[C.severity(cvss)]; nom = r.nomenclature; } }
  const e = epssNum();
  const input = {cvss, expl: S.expl === '?' ? undefined : S.expl, kev: S.kev === 'oui', expo: S.expo === '?' ? undefined : S.expo, crit: S.crit === '?' ? undefined : S.crit};
  if (e !== null && !Number.isNaN(e)) input.epss = e;
  return {r: CYPrio.prio(input), input, cvss, sev, nom, vec, epss: e};
}

/* ---------- vue ---------- */
const radios = (name, key, val) => `<div class="c-vx-opts">${Object.entries(x(key)).map(([k, l]) => `<label class="c-vx-o"><input type="radio" name="${name}" value="${k}"${k === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
const q = (name, key, label, help = '') => `<fieldset class="c-vx-q" id="${name}-f"${help ? ` aria-describedby="${name}-h"` : ''}><legend>${label}</legend>${radios(name, key, S[name.slice(2)])}${help ? `<p class="note" id="${name}-h">${help}</p>` : ''}</fieldset>`;
function metricPicker(){
  const C = C4(); if (!C) return '';
  const T = C.TXT[L()].m, short = v => v.split(/ : |: /)[0];
  return BASE.map(k => `<fieldset class="c-vx-m" id="vm-${k}"><legend><span class="c-vx-k mono">${k}</span> ${esc(T[k][0])}</legend><div class="c-vx-opts">${C.METRICS[k].map(v => `<label class="c-vx-o" title="${esc(T[k][1][v] || v)}"><input type="radio" name="vm-${k}" value="${v}"${S.m[k] === v ? ' checked' : ''}><span><b class="mono">${v}</b> ${esc(short(T[k][1][v] || v))}</span></label>`).join('')}</div></fieldset>`).join('');
}
function view(){
  S = S || load(0);
  const C = C4();
  return CY.tpage('outil-vulns', x('T'), x('L'), [
  '',
  `<div class="c-vx" id="vx">
   <p class="c-vx-bar" id="v-bar" aria-hidden="true"></p>
   <label class="c-vx-f" for="v-vec"><span class="c-vx-fl">${x('s1')}</span><input id="v-vec" class="mono" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="400" placeholder="${x('vecPh')}" value="${esc(vector())}" aria-describedby="v-vec-h v-vec-err" data-t6-main></label>
   <p class="note" id="v-vec-h">${x('vecH')}</p>
   <div id="v-vec-err"></div>
   <div class="c-vx-demo" role="group" aria-labelledby="v-demo-l"><p class="c-vx-dl" id="v-demo-l">${x('demoL')}</p><div class="btns">${x('demo').map((n, i) => `<button type="button" class="alt" data-demo="${i}" aria-pressed="${S.demo === i}">${esc(n)}</button>`).join('')}<button type="button" class="ghost" id="v-clear">${x('demoClear')}</button></div><p class="note" id="v-demo-n">${S.demo >= 0 ? x('demoNote')(DEMO[S.demo].id) : x('demoNone')}</p></div>
   ${C ? `<div class="c-vx-demo" role="group" aria-labelledby="v-ex-l"><p class="c-vx-dl" id="v-ex-l">${x('ex')}</p><div class="btns">${C.EXAMPLES.map(e => `<button type="button" class="ghost" data-cv="${e.id}">${esc(e.label)}</button>`).join('')}</div></div>` : `<p class="note">${x('noLib')}</p>`}
   <label class="chk c-vx-man"><input type="checkbox" id="v-manual"${S.manual ? ' checked' : ''}> ${x('manual')}</label>
   <div id="v-man"${S.manual ? '' : ' hidden'}><label class="c-vx-f" for="v-note">${x('note')}<input id="v-note" type="text" inputmode="decimal" maxlength="5" value="${esc(S.note)}" aria-describedby="v-note-h"></label><p class="note" id="v-note-h">${x('noteH')}</p></div>
   <details class="c-vx-build" id="v-build"${S.manual ? ' hidden' : ''}><summary>${x('build')}</summary><div class="c-vx-grid" id="v-pick">${metricPicker()}</div></details>
   <h3>${x('s2')}</h3>
   ${q('v-expl', 'EXPL', x('expl'), x('explH'))}
   ${q('v-kev', 'KEV', x('kev'), x('kevH'))}
   <p class="note c-vx-force" id="v-kev-force" hidden>${x('kevForce')}</p>
   <div class="c-vx-row"><label class="c-vx-f" for="v-epss">${x('epss')}<input id="v-epss" type="text" inputmode="decimal" maxlength="7" value="${esc(S.epss)}" aria-describedby="v-epss-h"></label><label class="c-vx-f" for="v-epssd">${x('epssD')}<input id="v-epssd" type="date" value="${esc(S.epssD)}"></label></div>
   <p class="note" id="v-epss-h">${x('epssH')}</p><div id="v-epss-err"></div>
   <h3>${x('s3')}</h3><p class="note">${x('ssvcH')}</p>
   ${q('v-expo', 'EXPO', x('expo'), x('expoH'))}
   ${q('v-crit', 'CRIT', x('crit'))}
   ${q('v-auto', 'AUTO', x('auto'))}
   ${q('v-ti', 'TI', x('ti'))}
  </div>`,
  `<h3>${x('why')}</h3><ol class="c-vx-why" id="v-why"></ol><p class="c-t6-eq" id="v-eq"></p>
   <h3>${x('cmpT')}</h3><div class="c-vx-tw"><table class="c-vx-t" id="v-cmp"><thead><tr>${x('cmpC').map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`,
  `<div class="c-vx-copy"><p class="c-vx-sum mono" id="v-sum"></p><div class="btns"><button type="button" class="alt" id="v-copy-v">${x('copyV')}</button><button type="button" class="alt" id="v-copy-s">${x('copyS')}</button></div><p class="note" id="v-copy-st" role="status"></p><textarea id="v-copy-ta" class="mono" rows="3" readonly hidden aria-label="${x('copyA')}"></textarea></div>`,
  `<p class="lim">${x('policy')}</p>
   <h3>${x('limT')}</h3><ul>${x('lim').map(l => `<li>${l}</li>`).join('')}</ul>
   <h3>${x('sigT')}</h3><dl class="c-vx-sig">${x('sig').map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl>
   <details class="c-vx-q2"><summary>${x('qT')}</summary><p>${x('qL')}</p><div class="c-vx-tw" id="v-queue"></div><p class="note">${x('qF')}</p></details>`,
  `<h3>${x('srcT')}</h3><ul class="c-vx-src">${x('src').map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul>`], {todo: x('todo')[0], dyn: true});
}

/* ---------- dessin du résultat ---------- */
const kind = p => p <= 1 ? 'bad' : p === 2 ? 'warn' : 'info';
/* facteurs et score de la règle : jusqu'à deux décimales (0,75 ne doit pas s'afficher 0,8) */
const f2 = n => (+n).toLocaleString(L() === 'en' ? 'en-GB' : 'fr-FR', {maximumFractionDigits: 2});
const noE = e => e === null || Number.isNaN(e);
function draw(){
  if (!document.getElementById('vx')) return;
  const {r, input, cvss, sev, nom, vec, epss} = calc(), P = CYPrio, D = x('delays');
  const miss = r.missing, kev = S.kev === 'oui', pn = x('pname')(r.p), dl = D[r.p];
  /* verdict : mot (priorité · délai) + icône, puis la raison en une phrase */
  const reason = r.why === 'score' ? x('vS').score(f2(r.s)) : x('vS')[r.why];
  CY.tverdict(kind(r.p), `${pn} · ${dl}`, reason + (miss.length ? ' ' + x('vMiss') : ''));
  CY.tstate(miss.length ? 'manque' : 'ok');
  /* barre toujours visible et résumé copiable */
  const exL = x('EXPL')[kev ? 'actif' : S.expl], cv = cvss === '' ? '—' : fmt(cvss);
  $('#v-sum').textContent = [vec && !S.manual ? vec : x('noVec'), `CVSS ${cv}${sev ? ' ' + sev : ''}${nom ? ' ' + nom : ''}`, exL, `KEV ${x('KEV')[S.kev]}`,
    `EPSS ${noE(epss) ? x('none') : fmt(epss) + ' %'}${S.epssD && !noE(epss) ? x('read')(S.epssD) : ''}`, x('EXPO')[S.expo], x('CRIT')[S.crit]].join(' · ') + ` → P${r.p} (${pn}), ${dl}`;
  $('#v-bar').textContent = `CVSS ${cv} → P${r.p} · ${dl}`;
  /* justification ligne par ligne (les facteurs sont ceux de calc-prio.js : CYPrio.EXPO, CRIT, EXPL) */
  const ex0 = r.exploited ? 'actif' : (input.expl || 'aucun'), xo = input.expo || 'internet', xc = input.crit || 'important';
  /* étapes du calcul (règle de calc-prio.js) : palier du score, puis EPSS (un cran), puis plancher ou urgence */
  const pal = r.why === 'score' ? r.p : r.s >= 10 ? 1 : r.s >= 7 ? 2 : r.s >= 4 ? 3 : 4, pe = !noE(epss) && epss >= 10 && pal > 1 ? pal - 1 : pal;
  const W = [
    cvss === '' ? x('wCvssM') : S.manual ? x('wNote')(fmt(cvss)) : x('wCvss')(fmt(cvss), sev, nom),
    x('wExpo')(x('EXPO')[xo], f2(P.EXPO[xo]), miss.includes('expo')),
    x('wCrit')(x('CRIT')[xc], f2(P.CRIT[xc]), miss.includes('crit')),
    x('wExpl')(x('EXPL')[ex0], f2(P.EXPL[ex0]), kev, miss.includes('expl')),
    x('wScore')(f2(r.s), 'P' + pal),
    noE(epss) ? x('wEpssNo') : epss < 10 ? x('wEpssLow')(fmt(epss)) : pe !== pal ? x('wEpssUp')(fmt(epss)) : x('wEpssTop')(fmt(epss))
  ];
  if (r.why === 'floor') W.push(x('wFloor')(x('wFrom')[pe === pal ? 0 : 1]('P' + pe)));
  if (r.why === 'urgent') W.push(x('wUrgent')(x('wFrom')[pe === pal ? 0 : 1]('P' + pe)));
  if (S.auto === 'oui') W.push(x('wAuto'));
  if (S.ti === 'total') W.push(x('wTi'));
  if (miss.length) W.push(P.TXT[L()].missing);
  W.push(x('wEnd')(`P${r.p} (${pn})`, dl));
  $('#v-why').innerHTML = W.map(w => `<li>${esc(w)}</li>`).join('');
  const eq = (v, l) => `<span>${f2(v)}<small>${esc(l)}</small></span>`;
  /* la pastille du score montre le palier ; chaque relèvement (EPSS, plancher, urgence) est une étape de plus, avec sa raison */
  const ES = x('eqS'), to = (p, l) => ` <span class="c-t6-to"><b aria-hidden="true">→</b><i class="sr">${x('eqThen')}</i></span> <span>P${p}<small>${esc(l)}</small></span>`;
  $('#v-eq').innerHTML = `${eq(cvss === '' ? 10 : cvss, cvss === '' ? 'CVSS · ' + CY.t('tpMiss') : 'CVSS')} × ${eq(P.EXPO[xo], x('EXPO')[xo])} × ${eq(P.CRIT[xc], x('CRIT')[xc])} + ${eq(P.EXPL[ex0], x('EXPL')[ex0])} = ${eq(r.s, ES.pal('P' + pal))}`
    + (pe !== pal ? to(pe, ES.epss) : '') + (r.p !== pe ? to(r.p, ES[r.why]) : '');
  /* ce que dit chaque signal, sur cette faille */
  const vals = [cvss === '' ? x('none') : `${fmt(cvss)}${sev ? ' · ' + sev : ''}`, noE(epss) ? x('none') : `${fmt(epss)} %${S.epssD ? x('read')(S.epssD) : ''}`, x('KEV')[S.kev], `P${r.p} · ${dl}`];
  $('#v-cmp tbody').innerHTML = x('cmp').map(([n, a, b], i) => `<tr><th scope="row">${n}</th><td>${esc(vals[i])}</td><td>${a}</td><td>${b}</td></tr>`).join('');
  $('#v-kev-force').hidden = !(kev && S.expl !== 'actif');
  /* que faire maintenant : selon la priorité (P3 comme P2), et d'abord les données manquantes */
  const td = x('todo'), list = td[r.p === 3 ? 2 : r.p];
  CY.ttodo(miss.length ? [[td.miss[0]], ...list.slice(0, 2)] : list);
}
function drawQueue(){
  const el = $('#v-queue'); if (!el) return;
  const byCvss = [...QUEUE].sort((a, b) => b.cvss - a.cvss).map(v => v.id);
  const rows = QUEUE.map(v => ({...v, r: CYPrio.prio({cvss: v.cvss, epss: v.epss, kev: v.kev, expl: v.kev ? 'actif' : 'aucun', expo: v.expo, crit: v.crit})})).sort((a, b) => a.r.p - b.r.p || b.r.s - a.r.s);
  el.innerHTML = `<table class="c-vx-t"><thead><tr>${x('qC').map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((v, i) => `<tr><td>${i + 1}</td><td><span class="mono">${v.id}</span><br>${esc(x('qN')[v.id])}</td><td>CVSS ${fmt(v.cvss)} · EPSS ${fmt(v.epss)} % · KEV ${x('KEV')[v.kev ? 'oui' : 'non']} · ${esc(x('EXPO')[v.expo])} · ${esc(x('CRIT')[v.crit])}</td><td>P${v.r.p} · ${x('delays')[v.r.p]}</td><td>${byCvss.indexOf(v.id) + 1}</td></tr>`).join('')}</tbody></table>`;
}
function syncInputs(){
  const vi = $('#v-vec'); if (vi && document.activeElement !== vi){ vi.value = vector(); CY.tpField(vi, 'v-vec-err', false); $('#v-vec-err').innerHTML = ''; }
  BASE.forEach(k => document.querySelectorAll(`input[name="vm-${k}"]`).forEach(i => { i.checked = i.value === S.m[k]; }));
  ['expl', 'kev', 'expo', 'crit', 'auto', 'ti'].forEach(k => document.querySelectorAll(`input[name="v-${k}"]`).forEach(i => { i.checked = i.value === S[k]; }));
  if (document.activeElement !== $('#v-epss')) $('#v-epss').value = S.epss;
  $('#v-epssd').value = S.epssD; $('#v-note').value = S.note;
  $('#v-manual').checked = S.manual; $('#v-man').hidden = !S.manual; $('#v-build').hidden = S.manual;
  document.querySelectorAll('[data-demo]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.demo === S.demo)));
  $('#v-demo-n').textContent = S.demo >= 0 ? x('demoNote')(DEMO[S.demo].id) : x('demoNone');
}
function copy(txt){
  const st = $('#v-copy-st'), ta = $('#v-copy-ta');
  const fail = () => { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); st.textContent = x('copyNo'); };
  st.textContent = '';
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; st.textContent = x('copied'); }, fail);
  else fail();
}
function init(){
  const box = $('#vx'); if (!box) return;
  const mine = () => { S.demo = -1; };
  box.addEventListener('change', e => {
    const t = e.target, n = t.name || '';
    if (n.startsWith('vm-')){ S.m[n.slice(3)] = t.value; mine(); syncInputs(); }
    else if (/^v-(expl|kev|expo|crit|auto|ti)$/.test(n)){
      S[n.slice(2)] = t.value; mine();
      if (n === 'v-expl'){ S.E = t.value === '?' ? 'X' : E_OF[t.value]; syncInputs(); }
      if (n === 'v-kev' && t.value === 'oui' && S.expl !== 'actif'){ S.expl = 'actif'; S.E = 'A'; syncInputs(); }
    }
    else if (t.id === 'v-manual'){ S.manual = t.checked; syncInputs(); }
    else if (t.id === 'v-epssd'){ S.epssD = /^\d{4}-\d{2}-\d{2}$/.test(t.value) ? t.value : ''; }
    else return;
    draw();
  });
  box.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'v-vec'){
      const raw = t.value.trim(), C = C4(), err = $('#v-vec-err');
      if (!C) return;
      if (!raw){ err.innerHTML = ''; CY.tpField(t, 'v-vec-err', false); S.m = {}; S.extra = []; mine(); syncInputs(); draw(); return; }
      const r = C.parse(raw);
      if (!r.ok){
        const T = C.TXT[L()], msg = o => { const f = T.err[o.code]; return typeof f === 'function' ? f(o.metric || o.value || '', o.value || '') : f; };
        err.innerHTML = `<div class="c-t6-err" role="alert"><strong>${x('bad')}</strong><ul>${r.errors.slice(0, 6).map(o => `<li>${esc(msg(o))}</li>`).join('')}</ul></div>`;
        CY.tpField(t, 'v-vec-err', true); CY.tstate('erreur'); return;
      }
      err.innerHTML = r.warnings.map(w => `<p class="note">${esc(C.TXT[L()].err[w.code])}</p>`).join(''); CY.tpField(t, 'v-vec-err', false);
      fromMetrics(S, r.metrics); S.manual = false; mine(); syncInputs(); draw();
    }
    else if (t.id === 'v-epss'){
      S.epss = t.value.slice(0, 7); mine();
      const bad = Number.isNaN(epssNum()); $('#v-epss-err').innerHTML = bad ? CY.tpAlert('err', 'v-epss-e', esc(x('epssE'))) : ''; CY.tpField(t, 'v-epss-e', bad);
      if (bad){ CY.tstate('erreur'); return; }
      draw();
    }
    else if (t.id === 'v-note'){ S.note = t.value.slice(0, 5); mine(); draw(); }
  });
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-demo]'), cv = e.target.closest('[data-cv]');
    if (d){ S = load(+d.dataset.demo); syncInputs(); draw(); }
    else if (cv && C4()){ const ex = C4().EXAMPLES.find(v => v.id === cv.dataset.cv); if (ex){ fromMetrics(S, C4().parse(ex.v).metrics); S.manual = false; mine(); syncInputs(); draw(); } }
    else if (e.target.id === 'v-clear'){ S = blank(); syncInputs(); draw(); $('#v-vec').focus(); }
  });
  $('#v-copy-v').addEventListener('click', () => copy(vector() || x('noVec')));
  $('#v-copy-s').addEventListener('click', () => copy($('#v-sum').textContent));
  drawQueue(); draw();
}
CY.route('outil-vulns', view, init);
/* pour les contrôles (qa/f6-check.mjs) : lecture seule du calcul affiché */
CY.VULNS = {calc, DEMO, QUEUE, get S(){ return S; }};
})();
