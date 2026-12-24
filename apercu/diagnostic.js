/* =========================================================
   Auto-diagnostic NIST CSF 2.0 (pédagogique, 100 % local).
   Vingt questions réparties sur les six fonctions du cadre
   (Gouverner, Identifier, Protéger, Détecter, Répondre, Rétablir),
   une échelle de 0 à 4 et « Sans objet ».
   Les réponses restent dans le navigateur (localStorage, clé cyber-diag) ;
   l’export JSON passe par un lien Blob local, l’impression par window.print().
   Aucune requête réseau. Questions, échelle et conseils sont propres au site.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, head, store} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : x;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'cyber-diag';

/* Fonctions du CSF 2.0 et questions : catégorie de rattachement (ref) et poids pour départager les priorités (3 = réduit le plus le risque) */
const FN = ['gv', 'id', 'pr', 'de', 'rs', 'rc'];
const Q = [
  {id: 'gv1', fn: 'gv', ref: 'GV.RR', w: 2}, {id: 'gv2', fn: 'gv', ref: 'GV.PO', w: 1}, {id: 'gv3', fn: 'gv', ref: 'GV.RM', w: 2}, {id: 'gv4', fn: 'gv', ref: 'GV.SC', w: 1},
  {id: 'id1', fn: 'id', ref: 'ID.AM', w: 2}, {id: 'id2', fn: 'id', ref: 'ID.RA', w: 1}, {id: 'id3', fn: 'id', ref: 'ID.IM', w: 1},
  {id: 'pr1', fn: 'pr', ref: 'PR.AA', w: 3}, {id: 'pr2', fn: 'pr', ref: 'PR.AT', w: 2}, {id: 'pr3', fn: 'pr', ref: 'PR.PS', w: 3}, {id: 'pr4', fn: 'pr', ref: 'PR.DS', w: 3},
  {id: 'de1', fn: 'de', ref: 'DE.CM', w: 2}, {id: 'de2', fn: 'de', ref: 'DE.CM', w: 1}, {id: 'de3', fn: 'de', ref: 'DE.AE', w: 2},
  {id: 'rs1', fn: 'rs', ref: 'RS.MA', w: 3}, {id: 'rs2', fn: 'rs', ref: 'RS.MI', w: 2}, {id: 'rs3', fn: 'rs', ref: 'RS.CO', w: 2},
  {id: 'rc1', fn: 'rc', ref: 'RC.RP', w: 2}, {id: 'rc2', fn: 'rc', ref: 'RC.RP', w: 2}, {id: 'rc3', fn: 'rc', ref: 'RC.CO', w: 1}
];
const LEVELS = [0, 1, 2, 3, 4];

/* Textes. Pour chaque question : [question, précision, premier pas (niveaux 0 et 1), étape suivante (niveaux 2 et 3)] */
const S = {
 fr: {
  K: 'Boîte à outils', T: 'Auto-diagnostic NIST CSF 2.0',
  Lead: 'Vingt questions simples, réparties sur les six fonctions du NIST Cybersecurity Framework 2.0, pour faire le point en une dizaine de minutes : un score par fonction, un graphique et vos trois priorités. Tout reste dans votre navigateur.',
  back: '← Tous les outils',
  local: 'Rien n’est envoyé : vos réponses restent dans ce navigateur (stockage local) jusqu’à ce que vous les effaciez.',
  disclaimerT: 'À lire avant de commencer',
  disclaimer: 'Autodiagnostic à visée pédagogique : il donne une première image de vos pratiques, il ne remplace ni un audit ni une certification (le NIST ne délivre d’ailleurs pas de certification CSF). Le NIST Cybersecurity Framework (CSF) 2.0 est un cadre public et gratuit, publié en février 2024 par le NIST, l’institut américain des normes et de la technologie. Les questions, l’échelle et les conseils de cet outil sont propres à ce site : ils ne viennent pas du NIST et n’engagent pas le NIST.',
  org: 'Organisation (facultatif)', orgHint: 'Affiché seulement dans votre rapport et votre export. Reste dans ce navigateur.', orgPh: 'Ex. : Atelier Martin',
  progress: (a, n) => `${a} question${a > 1 ? 's' : ''} sur ${n}`,
  saved: h => `Réponses enregistrées dans ce navigateur à ${h}.`, notSaved: 'Aucune réponse enregistrée pour l’instant.',
  toResults: 'Voir mes résultats', clear: 'Effacer mes réponses', clearQ: 'Effacer toutes les réponses et le nom de l’organisation ?', clearYes: 'Oui, tout effacer', clearNo: 'Annuler', cleared: 'Toutes les réponses ont été effacées.',
  scaleT: 'L’échelle de réponse',
  lv: [['Pas commencé', 'Rien n’est en place, ou vous ne savez pas.'],
    ['Débuté', 'Quelques actions ponctuelles et informelles, qui reposent sur une ou deux personnes.'],
    ['En cours', 'En place pour une partie de l’organisation, en partie écrit, pas toujours appliqué.'],
    ['Maîtrisé', 'En place partout, écrit, appliqué régulièrement et vérifié.'],
    ['Optimisé', 'Mesuré, revu régulièrement et amélioré à partir de l’expérience.']],
  na: ['Sans objet', 'Cette pratique ne concerne pas votre organisation : elle est retirée du calcul.'],
  levelW: 'Niveau', qW: 'Question',
  fn: {
    gv: ['Gouverner', 'Govern', 'Fixer le cap : rôles, règles, risques acceptés, fournisseurs.'],
    id: ['Identifier', 'Identify', 'Savoir ce que l’on doit protéger et ce qui le menace.'],
    pr: ['Protéger', 'Protect', 'Mettre en place les protections de base.'],
    de: ['Détecter', 'Detect', 'Repérer une attaque en cours.'],
    rs: ['Répondre', 'Respond', 'Agir face à un incident détecté.'],
    rc: ['Rétablir', 'Recover', 'Revenir à un fonctionnement normal.']
  },
  q: {
    gv1: ['Une personne est clairement chargée de la cybersécurité, avec du temps et des moyens pour s’en occuper.', 'Bon niveau : le rôle est écrit, la direction le soutient et chacun sait à qui s’adresser.',
      'Désignez une personne référente pour la sécurité, décrivez son rôle en quelques lignes et faites-le annoncer par la direction.', 'Réservez-lui un temps défini chaque mois et un petit budget, et prévoyez une personne suppléante.'],
    gv2: ['Des règles de sécurité écrites existent, sont connues du personnel et relues au moins une fois par an.', 'Par exemple : une charte d’une ou deux pages sur les mots de passe, les appareils, les données et le signalement d’un incident.',
      'Rédigez une charte courte (mots de passe, appareils, données, que faire en cas de doute) et faites-la lire à chaque arrivée.', 'Fixez une date de relecture annuelle et vérifiez par quelques contrôles simples que les règles sont appliquées.'],
    gv3: ['La direction a décidé quels risques cyber sont acceptables et les suit comme les autres risques de l’activité.', 'Par exemple : les risques cyber figurent dans le registre des risques et sont revus en réunion de direction.',
      'Listez avec la direction les cinq scénarios qui feraient le plus de mal (rançongiciel, fraude au virement, fuite de données…) et décidez pour chacun : réduire, transférer, éviter ou accepter.', 'Inscrivez ces risques dans un registre, avec une personne responsable pour chacun, et revoyez-les chaque trimestre.'],
    gv4: ['Vos prestataires et fournisseurs (informatique, hébergement, logiciels) sont choisis et suivis en tenant compte de la sécurité.', 'Par exemple : des clauses de sécurité dans les contrats, la liste des accès dont ils disposent, une revue annuelle.',
      'Faites la liste des prestataires qui ont accès à vos systèmes ou à vos données, et de ce qu’ils peuvent y faire.', 'Ajoutez des exigences de sécurité aux contrats (alerte en cas d’incident, sauvegardes, restitution des données en fin de contrat) et revoyez leurs accès chaque année.'],
    id1: ['Vous tenez à jour la liste de vos appareils, logiciels, services en ligne et données importantes, avec une personne responsable pour chacun.', 'On ne protège bien que ce que l’on connaît : un ordinateur oublié ou un service en ligne abandonné sont des portes d’entrée classiques.',
      'Commencez un inventaire simple dans un tableur : appareils, comptes en ligne, logiciels, et où se trouvent les données importantes.', 'Mettez l’inventaire à jour à chaque arrivée, départ ou achat, et comparez-le chaque trimestre à ce qui est réellement connecté.'],
    id2: ['Vous savez quelles activités et données sont vitales, et vous évaluez régulièrement ce qui pourrait les menacer.', 'Par exemple : une analyse de risques revue chaque année et une veille sur les failles qui touchent vos logiciels.',
      'Repérez les trois activités sans lesquelles l’organisation s’arrête, puis ce dont elles dépendent (données, logiciels, prestataires).', 'Faites une analyse de risques chaque année et abonnez-vous aux alertes de sécurité des éditeurs de vos principaux logiciels.'],
    id3: ['Les leçons des incidents, des exercices et des contrôles se traduisent en améliorations concrètes.', 'Par exemple : après chaque incident ou exercice, une courte réunion et une liste d’actions suivies jusqu’au bout.',
      'Après le prochain incident, même mineur, notez ce qui s’est passé, ce qui a fonctionné et une action à mener.', 'Tenez une seule liste d’améliorations, avec des responsables et des dates, et faites-en le point chaque trimestre.'],
    pr1: ['Chaque personne a son propre compte avec les seuls droits utiles, la double authentification protège les accès sensibles, et les comptes des personnes parties sont fermés rapidement.', 'Accès sensibles : messagerie, accès à distance, comptes d’administration et services en ligne essentiels.',
      'Activez la double authentification sur la messagerie et les comptes d’administration, et fermez dès maintenant les comptes des personnes parties.', 'Séparez les comptes d’administration des comptes de tous les jours et revoyez les droits de chacun deux fois par an.'],
    pr2: ['Le personnel est sensibilisé régulièrement aux pièges courants (hameçonnage, fraude au président, mots de passe) et sait signaler un doute.', 'Par exemple : une courte session chaque année, des rappels réguliers et un moyen simple de signaler un message suspect.',
      'Organisez une session courte sur l’hameçonnage et la fraude au virement, et indiquez à qui signaler un message suspect.', 'Faites des rappels courts plusieurs fois par an avec des cas concrets, et une formation plus poussée pour les personnes qui administrent les systèmes.'],
    pr3: ['Les mises à jour de sécurité sont installées rapidement sur les ordinateurs, téléphones, serveurs et équipements réseau, et les logiciels qui n’en reçoivent plus sont retirés.', 'Un logiciel qui ne reçoit plus de correctifs (un ancien système d’exploitation, par exemple) garde ses failles pour toujours.',
      'Activez les mises à jour automatiques partout où c’est possible et repérez les appareils qui ne reçoivent plus de correctifs.', 'Fixez un délai d’installation (par exemple quatorze jours, beaucoup moins pour une faille déjà exploitée) et suivez-le.'],
    pr4: ['Les données importantes sont sauvegardées régulièrement, au moins une copie est hors d’atteinte (hors ligne ou non modifiable), et la restauration est testée.', 'Une sauvegarde jamais restaurée est une promesse, pas une garantie. Les données sensibles sont aussi chiffrées.',
      'Mettez en place une sauvegarde automatique des données importantes, avec une copie déconnectée ou non modifiable.', 'Testez une restauration complète au moins deux fois par an et chiffrez les ordinateurs portables et les supports amovibles.'],
    de1: ['Les ordinateurs et serveurs ont une protection qui détecte les logiciels malveillants et les comportements suspects, et ses alertes arrivent à quelqu’un.', 'Par exemple : un antivirus moderne ou un outil de détection sur les postes, dont les alertes vont à une personne ou à un prestataire.',
      'Vérifiez que chaque appareil a une protection active et à jour, et que ses alertes arrivent dans une boîte surveillée.', 'Regroupez les alertes dans une seule console et vérifiez chaque mois qu’aucun appareil n’est sans protection.'],
    de2: ['Les connexions et l’activité inhabituelles sont surveillées : nouvel appareil sur le réseau, connexion depuis un pays inattendu, accès en pleine nuit.', 'Les journaux (logs) des services importants sont gardés plusieurs mois pour pouvoir enquêter.',
      'Activez les alertes de connexion inhabituelle de votre messagerie et de vos services en ligne, et vérifiez que leurs journaux sont conservés.', 'Regroupez les journaux des services importants, gardez-les au moins six mois et choisissez les événements qui doivent déclencher une alerte.'],
    de3: ['Quand une alerte ou un signalement arrive, une personne qui sait quoi faire l’examine, juge sa gravité et fait remonter ce qui doit l’être.', 'Une alerte que personne ne lit ne protège de rien.',
      'Désignez qui lit les alertes et les signalements, et écrivez en une page comment juger la gravité et qui prévenir.', 'Fixez des délais de traitement selon la gravité et faites le point chaque mois sur les alertes reçues et les fausses alertes.'],
    rs1: ['Un plan de réponse aux incidents existe (qui décide, qui appeler, quelles premières actions) et il a déjà été répété.', 'Gardez aussi une fiche réflexe imprimée : pendant un rançongiciel, les documents en ligne peuvent être inaccessibles.',
      'Rédigez une fiche réflexe d’une page : qui décide, numéros utiles (prestataire, assurance, autorités), premières actions. Gardez-en une copie imprimée.', 'Faites un exercice sur table au moins une fois par an (un scénario de rançongiciel, par exemple) et corrigez le plan ensuite.'],
    rs2: ['Vous savez contenir rapidement un incident : isoler un appareil, bloquer un compte, changer des mots de passe, couper un accès.', 'Par exemple : la façon de déconnecter un poste du réseau ou de suspendre un compte est connue et a été essayée.',
      'Notez comment déconnecter un appareil du réseau et suspendre un compte, et vérifiez que deux personnes savent le faire.', 'Entraînez-vous à ces gestes pendant les exercices, mesurez le temps nécessaire et réduisez-le.'],
    rs3: ['Vous savez qui informer en cas d’incident et dans quels délais : direction, clients, partenaires, autorités.', 'Par exemple, une violation de données personnelles doit en général être notifiée à l’autorité de protection des données dans les 72 heures (RGPD).',
      'Listez les personnes et organismes à prévenir selon le type d’incident, avec leurs coordonnées et les délais légaux qui vous concernent.', 'Préparez des modèles de messages (personnel, clients, autorité) et désignez qui valide chaque communication.'],
    rc1: ['Un plan de reprise fixe l’ordre de remise en route des services et la durée d’arrêt acceptable pour chacun.', 'Par exemple : la messagerie et la facturation d’abord, en moins de 24 heures ; le reste ensuite.',
      'Classez vos services par ordre de remise en route et indiquez pour chacun combien de temps vous pouvez vous en passer.', 'Écrivez les étapes de reprise de chaque service prioritaire et vérifiez qu’elles tiennent dans les délais fixés.'],
    rc2: ['La reprise a déjà été essayée : un service a réellement été reconstruit à partir des sauvegardes, après avoir vérifié qu’elles étaient saines.', 'Avant de restaurer, on vérifie que la sauvegarde n’est ni infectée ni abîmée.',
      'Faites un premier essai : restaurez un dossier ou une machine de test à partir des sauvegardes et notez le temps nécessaire.', 'Essayez chaque année la reprise complète d’un service prioritaire, en vérifiant l’intégrité des sauvegardes avant de vous en servir.'],
    rc3: ['Pendant la reprise, le personnel et les personnes concernées à l’extérieur sont tenus informés, avec des messages validés.', 'Par exemple : un point régulier en interne et un message public relu par la direction.',
      'Décidez qui parle au nom de l’organisation pendant une crise et par quel moyen de secours si la messagerie est coupée.', 'Préparez des modèles de messages de reprise et un rythme de points d’étape pendant la crise.']
  },
  keep: 'Gardez ce niveau : revoyez cette pratique une fois par an et partagez ce qui fonctionne.',
  resT: 'Vos résultats', overallT: 'Score global', outOf: 'sur 100', provisional: (a, n) => `Provisoire : ${a} réponse${a > 1 ? 's' : ''} sur ${n}.`, complete: n => `Calculé sur vos ${n} réponses.`,
  noAns: 'Répondez à une première question pour voir votre score.',
  bands: [['Fondations à poser', 'Les bases sont encore à construire. Commencez par vos trois priorités : elles réduisent déjà nettement le risque.'],
    ['Bases à consolider', 'Des pratiques existent, mais elles reposent encore sur peu de personnes et peu d’écrits. Consolidez en priorité vos trois points faibles.'],
    ['Socle en place', 'Un socle solide existe. L’enjeu est maintenant de l’appliquer partout et de le vérifier régulièrement.'],
    ['Pratique solide', 'Une pratique solide. Gardez le rythme : mesurez, testez et améliorez en continu.']],
  chartT: 'Score par fonction', chartAria: l => `Graphique radar des scores par fonction. ${l}.`, noScore: 'pas de réponse',
  jump: n => `Aller aux questions : ${n}`, answered: (a, n) => `${a} / ${n}`,
  prioK: 'Plan d’action', prioT: 'Vos trois priorités', prioL: 'Les pratiques au niveau le plus bas, en commençant par celles qui réduisent le plus le risque.',
  prioNone: 'Répondez à quelques questions pour voir vos priorités.', prioAllNA: 'Toutes vos réponses sont « Sans objet » : il n’y a rien à prioriser.',
  prioN: i => `Priorité ${i}`, now: 'Niveau actuel', target: 'Objectif', stepW: 'Prochaine étape',
  sumT: 'Synthèse', best: (n, s) => `Fonction la plus avancée : ${n} (${s} sur 100).`, worst: (n, s) => `Fonction à renforcer en premier : ${n} (${s} sur 100).`,
  missing: l => `Sans réponse pour l’instant : ${l}.`, naCount: n => `${n} question${n > 1 ? 's' : ''} marquée${n > 1 ? 's' : ''} « Sans objet », retirée${n > 1 ? 's' : ''} du calcul.`,
  keepT: 'Garder une trace', keepL: 'Le fichier JSON et le rapport sont produits dans cette page, sans rien envoyer.',
  nextT: 'Et après ?', nextP: 'Ce score est un point de départ. Notez les risques liés à vos fonctions les plus faibles dans le registre des risques, traitez-les dans l’ordre, puis refaites ce diagnostic dans quelques mois pour mesurer vos progrès.',
  nextPriv: 'Ces liens ouvrent d’autres pages du site : aucune réponse ni aucun score n’est transmis.',
  nextSvc: 'Ouvrir le registre des risques', nextContact: 'Une question ? Me contacter',
  json: 'Exporter en JSON', print: 'Imprimer le rapport', jsonDone: f => `Fichier ${f} prêt : il est enregistré par votre navigateur.`,
  howT: 'Comment le score est calculé',
  how: ['Chaque réponse vaut de 0 à 4 points. « Sans objet » et les questions sans réponse sont retirés du calcul.',
    'Score d’une fonction : la moyenne de ses réponses, ramenée sur 100.',
    'Score global : la moyenne des fonctions qui ont au moins une réponse. Chaque fonction pèse autant, quel que soit son nombre de questions.',
    'Priorités : les trois pratiques au niveau le plus bas ; à niveau égal, celles qui réduisent le plus le risque passent devant (double authentification, mises à jour, sauvegardes, plan de réponse).',
    'Chaque question renvoie à une catégorie du CSF 2.0, par exemple GV.RR (rôles, responsabilités et autorités) ou PR.DS (sécurité des données).',
    'L’échelle de 0 à 4 est propre à cet outil. Ce ne sont pas les « niveaux de mise en œuvre » (Tiers) du CSF, qui décrivent la façon dont l’organisation gère le risque dans son ensemble.'],
  ann: (s, a, n) => `Score global ${s} sur 100, ${a} réponse${a > 1 ? 's' : ''} sur ${n}.`,
  lessons: 'À retenir', lessonsL: ['Un autodiagnostic sert à décider par où commencer, pas à obtenir une note.',
    'Refaites-le dans six mois avec les mêmes personnes : c’est la progression qui compte.',
    'Gouverner est au centre du CSF 2.0 : sans responsable ni décision de la direction, les autres fonctions s’essoufflent.'],
  risks: 'Ouvrir le registre des risques', grc: 'Lire : la GRC en 5 minutes',
  repT: 'Rapport d’autodiagnostic NIST CSF 2.0', repDate: 'Date', repOrg: 'Organisation', repAns: 'Détail des réponses', repCols: ['Réf.', 'Question', 'Réponse'], repFnCols: ['Fonction', 'Score', 'Réponses'],
  repFoot: 'Rapport produit localement dans le navigateur : aucune donnée n’a été envoyée.', unanswered: 'sans réponse',
  sel: 'Votre réponse'
 },
 en: {
  K: 'Toolbox', T: 'NIST CSF 2.0 self-assessment',
  Lead: 'Twenty plain questions across the six functions of the NIST Cybersecurity Framework 2.0, to take stock in about ten minutes: a score per function, a chart and your top three priorities. Everything stays in your browser.',
  back: '← All tools',
  local: 'Nothing is sent: your answers stay in this browser (local storage) until you clear them.',
  disclaimerT: 'Read this first',
  disclaimer: 'An educational self-assessment: it gives a first picture of your practices, it is not an audit or a certification (NIST does not offer a CSF certification anyway). The NIST Cybersecurity Framework (CSF) 2.0 is a free public framework, published in February 2024 by NIST, the US National Institute of Standards and Technology. The questions, scale and advice in this tool are this site’s own: they do not come from NIST and NIST does not endorse them.',
  org: 'Organisation (optional)', orgHint: 'Only shown in your report and export. Stays in this browser.', orgPh: 'e.g. Martin Workshop',
  progress: (a, n) => `${a} of ${n} question${n > 1 ? 's' : ''}`,
  saved: h => `Answers saved in this browser at ${h}.`, notSaved: 'No answers saved yet.',
  toResults: 'See my results', clear: 'Clear my answers', clearQ: 'Clear every answer and the organisation name?', clearYes: 'Yes, clear everything', clearNo: 'Cancel', cleared: 'All answers have been cleared.',
  scaleT: 'The answer scale',
  lv: [['Not started', 'Nothing is in place, or you don’t know.'],
    ['Initial', 'A few one-off, informal actions that depend on one or two people.'],
    ['In progress', 'In place for part of the organisation, partly written down, not always applied.'],
    ['Managed', 'In place everywhere, written down, applied consistently and checked.'],
    ['Optimised', 'Measured, reviewed regularly and improved from experience.']],
  na: ['Not applicable', 'This practice does not concern your organisation: it is left out of the score.'],
  levelW: 'Level', qW: 'Question',
  fn: {
    gv: ['Govern', '', 'Set the direction: roles, rules, accepted risks, suppliers.'],
    id: ['Identify', '', 'Know what you must protect and what threatens it.'],
    pr: ['Protect', '', 'Put the basic safeguards in place.'],
    de: ['Detect', '', 'Spot an attack in progress.'],
    rs: ['Respond', '', 'Act on a detected incident.'],
    rc: ['Recover', '', 'Get back to normal operations.']
  },
  q: {
    gv1: ['One person is clearly in charge of cybersecurity, with the time and means to look after it.', 'Good level: the role is written down, leadership backs it and everyone knows who to turn to.',
      'Name a security lead, describe the role in a few lines and have leadership announce it.', 'Set aside a fixed amount of their time each month and a small budget, and name a deputy.'],
    gv2: ['Written security rules exist, staff know them and they are reviewed at least once a year.', 'For example: a one- or two-page policy on passwords, devices, data and how to report an incident.',
      'Write a short policy (passwords, devices, data, what to do when in doubt) and have every newcomer read it.', 'Set a yearly review date and check with a few simple spot checks that the rules are followed.'],
    gv3: ['Leadership has decided which cyber risks are acceptable and tracks them like the organisation’s other risks.', 'For example: cyber risks are in the risk register and reviewed at leadership meetings.',
      'With leadership, list the five scenarios that would hurt most (ransomware, payment fraud, data leak…) and decide for each: reduce, transfer, avoid or accept.', 'Put these risks in a register, with an owner for each, and review them every quarter.'],
    gv4: ['Your providers and suppliers (IT, hosting, software) are chosen and followed up with security in mind.', 'For example: security clauses in contracts, a list of the access they have, a yearly review.',
      'List the providers who can access your systems or data, and what they can do there.', 'Add security requirements to contracts (incident alerts, backups, return of data when the contract ends) and review their access every year.'],
    id1: ['You keep an up-to-date list of your devices, software, online services and important data, with an owner for each.', 'You can only protect what you know about: a forgotten computer or an abandoned online service is a classic way in.',
      'Start a simple inventory in a spreadsheet: devices, online accounts, software, and where the important data lives.', 'Update the inventory with every arrival, departure or purchase, and compare it each quarter with what is actually connected.'],
    id2: ['You know which activities and data are vital, and you regularly assess what could threaten them.', 'For example: a risk assessment reviewed every year and a watch on flaws affecting your software.',
      'Pick out the three activities without which the organisation stops, then what they depend on (data, software, providers).', 'Run a risk assessment every year and subscribe to the security alerts of your main software vendors.'],
    id3: ['Lessons from incidents, exercises and checks turn into concrete improvements.', 'For example: after each incident or exercise, a short meeting and a list of actions followed through to the end.',
      'After the next incident, even a minor one, write down what happened, what worked and one action to take.', 'Keep a single list of improvements, with owners and dates, and review it every quarter.'],
    pr1: ['Everyone has their own account with only the rights they need, multi-factor authentication protects sensitive access, and leavers’ accounts are closed quickly.', 'Sensitive access: email, remote access, admin accounts and key online services.',
      'Turn on multi-factor authentication for email and admin accounts, and close leavers’ accounts right away.', 'Separate admin accounts from everyday accounts and review everyone’s rights twice a year.'],
    pr2: ['Staff are regularly made aware of common traps (phishing, CEO fraud, passwords) and know how to report a doubt.', 'For example: a short session every year, regular reminders and an easy way to report a suspicious message.',
      'Run a short session on phishing and payment fraud, and tell people who to report a suspicious message to.', 'Send short reminders several times a year with real cases, and give deeper training to the people who run the systems.'],
    pr3: ['Security updates are installed quickly on computers, phones, servers and network equipment, and software that no longer gets them is retired.', 'Software that no longer gets fixes (an old operating system, for example) keeps its flaws forever.',
      'Turn on automatic updates wherever you can and find the devices that no longer receive fixes.', 'Set a deadline for installing updates (for example fourteen days, much less for a flaw already being exploited) and track it.'],
    pr4: ['Important data is backed up regularly, at least one copy is out of reach (offline or unchangeable), and restoring is tested.', 'A backup that has never been restored is a promise, not a guarantee. Sensitive data is encrypted too.',
      'Set up automatic backups of important data, with one copy that is disconnected or cannot be changed.', 'Test a full restore at least twice a year and encrypt laptops and removable media.'],
    de1: ['Computers and servers have protection that detects malware and suspicious behaviour, and its alerts reach someone.', 'For example: modern antivirus or a detection tool on devices, whose alerts go to a person or a provider.',
      'Check that every device has active, up-to-date protection and that its alerts land in a watched inbox.', 'Bring the alerts together in one console and check every month that no device is unprotected.'],
    de2: ['Unusual sign-ins and activity are watched: a new device on the network, a sign-in from an unexpected country, access in the middle of the night.', 'The logs of important services are kept for several months so that you can investigate.',
      'Turn on the unusual sign-in alerts of your email and online services, and check that their logs are kept.', 'Bring together the logs of important services, keep them for at least six months and choose the events that should raise an alert.'],
    de3: ['When an alert or a report comes in, someone who knows what to do looks at it, judges how serious it is and escalates what needs to be.', 'An alert nobody reads protects nothing.',
      'Decide who reads alerts and reports, and write one page on how to judge severity and who to tell.', 'Set handling times by severity and review each month the alerts received and the false alarms.'],
    rs1: ['An incident response plan exists (who decides, who to call, what first steps) and it has already been rehearsed.', 'Keep a printed quick-reference sheet too: during ransomware, online documents may be out of reach.',
      'Write a one-page quick-reference sheet: who decides, useful numbers (provider, insurer, authorities), first steps. Keep a printed copy.', 'Run a tabletop exercise at least once a year (a ransomware scenario, for example) and fix the plan afterwards.'],
    rs2: ['You know how to contain an incident quickly: isolate a device, block an account, change passwords, cut off access.', 'For example: how to disconnect a computer from the network or suspend an account is known and has been tried.',
      'Write down how to disconnect a device from the network and suspend an account, and check that two people can do it.', 'Practise these moves during exercises, time them and bring the time down.'],
    rs3: ['You know who to inform after an incident and by when: leadership, customers, partners, authorities.', 'For example, under the GDPR a personal data breach generally has to be reported to the data protection authority within 72 hours.',
      'List the people and bodies to inform for each type of incident, with their contact details and the legal deadlines that apply to you.', 'Prepare message templates (staff, customers, authority) and decide who approves each communication.'],
    rc1: ['A recovery plan sets the order in which services are brought back and how long each can acceptably be down.', 'For example: email and invoicing first, within 24 hours; the rest afterwards.',
      'Rank your services in the order they should come back and note how long you can do without each one.', 'Write the recovery steps for each priority service and check that they fit the deadlines you set.'],
    rc2: ['Recovery has already been tried: a service was actually rebuilt from backups, after checking they were clean.', 'Before restoring, check that the backup is neither infected nor damaged.',
      'Run a first trial: restore a folder or a test machine from backups and note how long it takes.', 'Each year, try a full recovery of a priority service, checking the integrity of the backups before using them.'],
    rc3: ['During recovery, staff and the people concerned outside are kept informed, with approved messages.', 'For example: regular internal updates and a public message reviewed by leadership.',
      'Decide who speaks for the organisation during a crisis and through which backup channel if email is down.', 'Prepare recovery message templates and a schedule of progress updates during the crisis.']
  },
  keep: 'Keep this level: review the practice once a year and share what works.',
  resT: 'Your results', overallT: 'Overall score', outOf: 'out of 100', provisional: (a, n) => `Provisional: ${a} of ${n} answers.`, complete: n => `Based on your ${n} answers.`,
  noAns: 'Answer a first question to see your score.',
  bands: [['Foundations to lay', 'The basics still need building. Start with your top three priorities: they already cut the risk significantly.'],
    ['Basics to strengthen', 'Practices exist, but they still depend on few people and little in writing. Strengthen your three weakest points first.'],
    ['A solid base', 'A solid base is in place. The goal now is to apply it everywhere and check it regularly.'],
    ['Strong practice', 'Strong practice. Keep it up: measure, test and keep improving.']],
  chartT: 'Score by function', chartAria: l => `Radar chart of the scores by function. ${l}.`, noScore: 'no answer',
  jump: n => `Go to the questions: ${n}`, answered: (a, n) => `${a} / ${n}`,
  prioK: 'Action plan', prioT: 'Your top three priorities', prioL: 'The practices at the lowest level, starting with those that cut the risk the most.',
  prioNone: 'Answer a few questions to see your priorities.', prioAllNA: 'All your answers are “Not applicable”: there is nothing to prioritise.',
  prioN: i => `Priority ${i}`, now: 'Current level', target: 'Target', stepW: 'Next step',
  sumT: 'Summary', best: (n, s) => `Most advanced function: ${n} (${s} out of 100).`, worst: (n, s) => `Function to strengthen first: ${n} (${s} out of 100).`,
  missing: l => `No answers yet: ${l}.`, naCount: n => `${n} question${n > 1 ? 's' : ''} marked “Not applicable”, left out of the score.`,
  keepT: 'Keep a record', keepL: 'The JSON file and the report are produced in this page, without sending anything.',
  nextT: 'What next?', nextP: 'This score is a starting point. Note the risks linked to your weakest functions in the risk register, handle them in order, then retake this self-assessment in a few months to measure your progress.',
  nextPriv: 'These links open other pages of the site: no answer or score is passed on.',
  nextSvc: 'Open the risk register', nextContact: 'A question? Contact me',
  json: 'Export as JSON', print: 'Print the report', jsonDone: f => `File ${f} ready: your browser saves it.`,
  howT: 'How the score is calculated',
  how: ['Each answer is worth 0 to 4 points. “Not applicable” and unanswered questions are left out of the score.',
    'Function score: the average of its answers, scaled to 100.',
    'Overall score: the average of the functions with at least one answer. Each function weighs the same, whatever its number of questions.',
    'Priorities: the three practices at the lowest level; at equal level, those that cut the risk the most come first (multi-factor authentication, updates, backups, response plan).',
    'Each question points to a CSF 2.0 category, for example GV.RR (Roles, Responsibilities, and Authorities) or PR.DS (Data Security).',
    'The 0 to 4 scale is this tool’s own. It is not the CSF “Implementation Tiers”, which describe how the organisation manages risk as a whole.'],
  ann: (s, a, n) => `Overall score ${s} out of 100, ${a} of ${n} answers.`,
  lessons: 'Key points', lessonsL: ['A self-assessment helps you decide where to start, not get a grade.',
    'Do it again in six months with the same people: progress is what counts.',
    'Govern sits at the centre of CSF 2.0: without an owner and leadership decisions, the other functions run out of steam.'],
  risks: 'Open the risk register', grc: 'Read: GRC in 5 minutes',
  repT: 'NIST CSF 2.0 self-assessment report', repDate: 'Date', repOrg: 'Organisation', repAns: 'Answers in detail', repCols: ['Ref.', 'Question', 'Answer'], repFnCols: ['Function', 'Score', 'Answers'],
  repFoot: 'Report produced locally in the browser: no data was sent.', unanswered: 'no answer',
  sel: 'Your answer'
 }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(tr) : typo(v);
const s = k => tr(S[L()][k]);
const fnName = f => typo(S[L()].fn[f][0]);
const qText = (id, i) => typo(S[L()].q[id][i]);
const lvName = v => v === 'na' ? s('na')[0] : s('lv')[v][0];
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* ---------- état : chargé depuis le navigateur, enregistré à chaque réponse ---------- */
function load(){
  const raw = store.get(KEY, null), st = {answers: {}, org: '', saved: null};
  if (raw && typeof raw === 'object'){
    if (raw.answers && typeof raw.answers === 'object') Q.forEach(q => { const v = raw.answers[q.id]; if (v === 'na' || (Number.isInteger(v) && v >= 0 && v <= 4)) st.answers[q.id] = v; });
    if (typeof raw.org === 'string') st.org = raw.org.slice(0, 80);
    if (typeof raw.saved === 'string') st.saved = raw.saved;
  }
  return st;
}
let ST = load();
function save(){
  ST.saved = new Date().toISOString();
  store.set(KEY, {v: 1, answers: ST.answers, org: ST.org, saved: ST.saved});
  showSaved();
}

/* ---------- calcul ---------- */
function compute(){
  const fns = FN.map(f => {
    const qs = Q.filter(q => q.fn === f), vals = qs.map(q => ST.answers[q.id]).filter(v => v !== undefined && v !== 'na');
    const na = qs.filter(q => ST.answers[q.id] === 'na').length;
    return {id: f, n: qs.length, answered: qs.filter(q => ST.answers[q.id] !== undefined).length, scored: vals.length, na,
      score: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 4 * 100) : null};
  });
  const sc = fns.filter(f => f.score !== null), answered = Q.filter(q => ST.answers[q.id] !== undefined).length;
  const overall = sc.length ? Math.round(sc.reduce((a, f) => a + f.score, 0) / sc.length) : null;
  const prio = Q.map((q, i) => ({q, i, v: ST.answers[q.id]})).filter(x => typeof x.v === 'number')
    .sort((a, b) => a.v - b.v || b.q.w - a.q.w || a.i - b.i).slice(0, 3);
  const na = Q.filter(q => ST.answers[q.id] === 'na').length;
  return {fns, overall, answered, na, prio, total: Q.length};
}
const band = v => v < 25 ? 0 : v < 50 ? 1 : v < 75 ? 2 : 3;
const bandCls = v => v === null ? 'c0' : ['c4', 'c3', 'c2', 'c1'][band(v)];
const stepFor = x => x.v >= 4 ? s('keep') : qText(x.q.id, x.v <= 1 ? 2 : 3);

/* ---------- radar en SVG (couleurs du thème) ---------- */
const RX = 180, RY = 150, RR = 92;
const ang = i => (-90 + i * 60) * Math.PI / 180;
const pt = (i, r) => [RX + r * Math.cos(ang(i)), RY + r * Math.sin(ang(i))];
const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
let CUR = null, ANIM = 0;
function radar(){
  const rings = [.25, .5, .75, 1].map(k => `<polygon class="dg-ring${k === 1 ? ' out' : ''}" points="${FN.map((f, i) => P(...pt(i, RR * k))).join(' ')}"/>`).join('');
  const axes = FN.map((f, i) => { const [x, y] = pt(i, RR); return `<line class="dg-axis" x1="${RX}" y1="${RY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const lbls = FN.map((f, i) => {
    const [x, y] = pt(i, RR + 20), c = Math.cos(ang(i)), anchor = Math.abs(c) < .2 ? 'middle' : c > 0 ? 'start' : 'end';
    const dy = i === 0 ? -14 : i === 3 ? 10 : -3;
    return `<text class="dg-lbl" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}"><tspan>${esc(fnName(f))}</tspan><tspan class="dg-lbl2" x="${x.toFixed(1)}" dy="15" data-sc="${f}">—</tspan></text>`;
  }).join('');
  return `<svg class="dg-radar" viewBox="0 0 360 300" role="img" aria-labelledby="dg-radar-t"><title id="dg-radar-t"></title><g aria-hidden="true">${rings}${axes}<polygon class="dg-area" points=""/>${FN.map(f => `<circle class="dg-pt" r="4.5" data-pt="${f}"/>`).join('')}${lbls}</g></svg>`;
}
function setRadar(vals){
  const svg = document.querySelector('.dg-radar'); if (!svg) return;
  const ps = vals.map((v, i) => pt(i, RR * Math.max(0, v) / 100));
  svg.querySelector('.dg-area').setAttribute('points', ps.map(p => P(...p)).join(' '));
  FN.forEach((f, i) => { const c = svg.querySelector(`[data-pt="${f}"]`); c.setAttribute('cx', ps[i][0].toFixed(1)); c.setAttribute('cy', ps[i][1].toFixed(1)); });
}
function drawRadar(r, animate){
  const svg = document.querySelector('.dg-radar'); if (!svg) return;
  const target = r.fns.map(f => f.score ?? 0);
  r.fns.forEach(f => { const el = svg.querySelector(`[data-sc="${f.id}"]`); el.textContent = f.score === null ? '—' : String(f.score); });
  FN.forEach((f, i) => svg.querySelector(`[data-pt="${f}"]`).classList.toggle('empty', r.fns[i].score === null));
  svg.querySelector('title').textContent = s('chartAria')(r.fns.map(f => `${fnName(f.id)}${sep()}${f.score === null ? s('noScore') : f.score + ' / 100'}`).join(', '));
  cancelAnimationFrame(ANIM);
  if (!animate || calm() || !CUR){ CUR = target; setRadar(CUR); return; }
  const from = CUR.slice(), t0 = performance.now(), d = 520;
  const step = now => {
    const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
    CUR = from.map((v, i) => v + (target[i] - v) * e); setRadar(CUR);
    if (p < 1 && document.body.contains(svg)) ANIM = requestAnimationFrame(step);
  };
  ANIM = requestAnimationFrame(step);
}

/* ---------- page ---------- */
function question(q, k){
  const T = S[L()].q[q.id], v = ST.answers[q.id], name = 'dg-' + q.id;
  const opt = (val, i) => {
    const lbl = val === 'na' ? s('na')[0] : s('lv')[val][0], id = `${name}-${val}`;
    return `<label class="dg-opt${val === 'na' ? ' na' : ''}" for="${id}"><input type="radio" id="${id}" name="${name}" value="${val}" data-q="${q.id}"${v === val ? ' checked' : ''} aria-describedby="dg-lv-${val}"><span class="dg-o"><b aria-hidden="true">${val === 'na' ? '–' : val}</b><span>${esc(lbl)}</span></span></label>`;
  };
  return `<fieldset class="dg-q" id="dg-q-${q.id}" aria-describedby="dg-h-${q.id}"><legend><span class="dg-qn mono">${s('qW')} ${k}</span><span class="dg-qt">${esc(typo(T[0]))}</span></legend>
   <p class="dg-hint" id="dg-h-${q.id}"><span class="dg-ref mono" title="NIST CSF 2.0">${q.ref}</span> ${esc(typo(T[1]))}</p>
   <div class="dg-opts">${LEVELS.map(opt).join('')}${opt('na')}</div>
   <p class="dg-cur" data-cur="${q.id}" aria-hidden="true">${curText(q.id)}</p></fieldset>`;
}
function curText(id){
  const v = ST.answers[id]; if (v === undefined) return '';
  const d = v === 'na' ? s('na') : s('lv')[v];
  return `<b>${esc(s('sel'))}${sep()}${v === 'na' ? '' : v + ' · '}${esc(d[0])}</b> — ${esc(d[1])}`;
}
function view(){
  const lv = s('lv'), na = s('na');
  let k = 0;
  const sections = FN.map(f => {
    const F = S[L()].fn[f], qs = Q.filter(q => q.fn === f);
    return `<section class="dg-fn" id="dg-f-${f}" aria-labelledby="dg-fh-${f}"><div class="dg-fh"><span class="dg-code mono" aria-hidden="true">${f.toUpperCase()}</span><div><h2 id="dg-fh-${f}" tabindex="-1">${esc(typo(F[0]))}${F[1] ? ` <small lang="en">${F[1]}</small>` : ''}</h2><p class="muted">${esc(typo(F[2]))}</p></div></div>${qs.map(q => question(q, ++k)).join('')}</section>`;
  }).join('');
  return head(s('K'), s('T'), s('Lead'), 'outil-diagnostic') + `<div class="wrap dg-wrap"><p><a class="back" href="#outils">${s('back')}</a></p>
  <div class="dg-top">
   <div class="panelbox dg-start">
    <p class="dg-local"><span class="dg-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>${esc(s('local'))}</p>
    <label class="dg-org" for="dg-org">${esc(s('org'))}<input id="dg-org" type="text" maxlength="80" autocomplete="organization" placeholder="${esc(s('orgPh'))}" value="${esc(ST.org)}" aria-describedby="dg-org-h"></label>
    <p class="note" id="dg-org-h">${esc(s('orgHint'))}</p>
    <div class="dg-prog"><span class="dg-bar" aria-hidden="true"><i id="dg-bar"></i></span><span class="dg-prog-t mono" id="dg-prog"></span></div>
    <p class="note" id="dg-saved"></p>
    <div class="btns"><a class="btn alt" href="#dg-res" id="dg-to-res">${esc(s('toResults'))}</a><button type="button" class="alt" id="dg-clear">${esc(s('clear'))}</button></div>
    <div class="dg-confirm" id="dg-confirm" hidden><p id="dg-confirm-q">${esc(s('clearQ'))}</p><div class="btns"><button type="button" class="dg-danger" id="dg-clear-yes" aria-describedby="dg-confirm-q">${esc(s('clearYes'))}</button><button type="button" class="alt" id="dg-clear-no">${esc(s('clearNo'))}</button></div></div>
   </div>
   <aside class="panelbox dg-disc" aria-labelledby="dg-disc-h"><h2 id="dg-disc-h">${esc(s('disclaimerT'))}</h2><p>${esc(s('disclaimer'))}</p>
    <h3>${esc(s('scaleT'))}</h3><dl class="dg-scale">${lv.map((x, i) => `<div><dt><b class="mono">${i}</b> ${esc(x[0])}</dt><dd id="dg-lv-${i}">${esc(x[1])}</dd></div>`).join('')}<div><dt><b class="mono">–</b> ${esc(na[0])}</dt><dd id="dg-lv-na">${esc(na[1])}</dd></div></dl>
   </aside>
  </div>
  <p class="dg-sr" id="dg-live" role="status" aria-live="polite"></p>
  <div class="dg-grid">
   <div class="dg-qs">${sections}</div>
   <aside class="dg-aside" id="dg-res" tabindex="-1" aria-labelledby="dg-res-h">
    <div class="panelbox dg-res">
     <h2 id="dg-res-h">${esc(s('resT'))}</h2>
     <div class="dg-overall"><p class="dg-big"><span class="dg-sr">${esc(s('overallT'))}${sep()}</span><b id="dg-score">—</b> <span class="muted">${esc(s('outOf'))}</span></p><div><span class="pill c0" id="dg-band"></span><p class="note" id="dg-basis"></p></div></div>
     <h3 class="dg-h3">${esc(s('chartT'))}</h3>
     ${radar()}
     <ul class="dg-fns" id="dg-fns">${FN.map(f => `<li><button type="button" class="dg-jump" data-jump="${f}"><span class="dg-fnn">${esc(fnName(f))}</span><span class="dg-mbar" aria-hidden="true"><i data-bar="${f}"></i></span><span class="dg-fns-s mono" data-fs="${f}"></span><span class="dg-sr" data-fsr="${f}"></span></button></li>`).join('')}</ul>
    </div>
   </aside>
  </div>
  <section class="dg-after" aria-labelledby="dg-prio-h">
   <div class="sec-h"><div><span class="kicker">${esc(s('prioK'))}</span><h2 id="dg-prio-h">${esc(s('prioT'))}</h2><p class="muted">${esc(s('prioL'))}</p></div></div>
   <ol class="dg-prio" id="dg-prio"></ol>
   <div class="dg-two">
    <div class="panelbox"><h3>${esc(s('sumT'))}</h3><div id="dg-sum"></div></div>
    <div class="panelbox"><h3>${esc(s('keepT'))}</h3><p class="note">${esc(s('keepL'))}</p><div class="btns"><button type="button" class="glowb" id="dg-json">${esc(s('json'))}</button><button type="button" class="alt" id="dg-print">${esc(s('print'))}</button></div><p class="note" id="dg-file" role="status" aria-live="polite"></p></div>
   </div>
   <aside class="dg-next" aria-labelledby="dg-next-h"><div><h3 id="dg-next-h">${esc(s('nextT'))}</h3><p>${esc(s('nextP'))}</p><p class="note">${esc(s('nextPriv'))}</p></div>
    <div class="btns"><a class="btn glow" href="#outil-risques">${esc(s('nextSvc'))} <span class="arrow" aria-hidden="true">→</span></a><a class="btn alt" href="#contact" id="dg-next-contact">${esc(s('nextContact'))}</a></div></aside>
   <details class="dg-how"><summary>${esc(s('howT'))}</summary><div class="dg-how-b"><ul>${s('how').map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>
  </section>
  <div class="box"><span class="kicker">${esc(s('lessons'))}</span><ul>${s('lessonsL').map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="btns"><a class="btn alt" href="#outil-risques">${esc(s('risks'))}</a><a class="btn alt" href="#article-grc-en-5-minutes">${esc(s('grc'))}</a></div></div>
  <section class="dg-report" id="dg-report" aria-hidden="true"></section>
  </div>`;
}

/* ---------- mise à jour des résultats ---------- */
function showSaved(){
  const el = $('#dg-saved'); if (!el) return;
  el.textContent = ST.saved && Object.keys(ST.answers).length ? s('saved')(new Date(ST.saved).toLocaleTimeString(L() === 'en' ? 'en-GB' : 'fr-FR', {hour: '2-digit', minute: '2-digit'})) : s('notSaved');
}
function update(animate){
  const r = compute();
  $('#dg-prog').textContent = s('progress')(r.answered, r.total);
  $('#dg-bar').style.width = (r.answered / r.total * 100) + '%';
  showSaved();
  const sc = $('#dg-score'), bd = $('#dg-band');
  sc.textContent = r.overall === null ? '—' : r.overall;
  bd.className = 'pill ' + bandCls(r.overall);
  bd.hidden = r.overall === null;
  bd.textContent = r.overall === null ? '' : s('bands')[band(r.overall)][0];
  $('#dg-basis').textContent = r.overall === null ? s('noAns') : r.answered < r.total ? s('provisional')(r.answered, r.total) : s('complete')(r.total);
  r.fns.forEach(f => {
    const bar = document.querySelector(`[data-bar="${f.id}"]`);
    bar.style.width = (f.score ?? 0) + '%'; bar.className = bandCls(f.score);
    document.querySelector(`[data-fs="${f.id}"]`).textContent = f.score === null ? '—' : f.score;
    document.querySelector(`[data-fsr="${f.id}"]`).textContent = `${sep()}${f.score === null ? s('noScore') : f.score + ' / 100'}, ${s('answered')(f.answered, f.n)}. ${s('jump')(fnName(f.id))}`;
  });
  drawRadar(r, animate);
  /* priorités */
  const pl = $('#dg-prio');
  if (!r.prio.length) pl.innerHTML = `<li class="dg-empty panelbox"><p>${esc(r.answered ? s('prioAllNA') : s('prioNone'))}</p></li>`;
  else pl.innerHTML = r.prio.map((x, i) => `<li class="panelbox dg-p"><div class="dg-p-h"><span class="dg-p-n mono">${esc(s('prioN')(i + 1))}</span><span class="dg-ref mono">${x.q.ref}</span><span class="dg-p-f">${esc(fnName(x.q.fn))}</span></div>
     <p class="dg-p-q">${esc(qText(x.q.id, 0))}</p>
     <p class="dg-p-lv"><span class="pill ${['c4', 'c3', 'c2', 'c1', 'c1'][x.v]}">${esc(s('now'))}${sep()}${x.v} · ${esc(lvName(x.v))}</span>${x.v < 4 ? `<span class="dg-arrow" aria-hidden="true">→</span><span class="pill c0">${esc(s('target'))}${sep()}${x.v + 1} · ${esc(lvName(x.v + 1))}</span>` : ''}</p>
     <p class="dg-p-s"><b>${esc(s('stepW'))}${sep()}</b>${esc(stepFor(x))}</p>
     <a class="link-arrow" href="#dg-q-${x.q.id}" data-goq="${x.q.id}">${esc(s('qW'))} ${Q.indexOf(x.q) + 1} <span class="arrow" aria-hidden="true">→</span></a></li>`).join('');
  /* synthèse */
  const out = [];
  if (r.overall === null) out.push(`<p>${esc(s('noAns'))}</p>`);
  else {
    out.push(`<p><b>${esc(s('bands')[band(r.overall)][0])}</b>${sep()}${esc(s('bands')[band(r.overall)][1])}</p>`);
    const sc2 = r.fns.filter(f => f.score !== null), best = sc2.reduce((a, f) => f.score > a.score ? f : a), worst = sc2.reduce((a, f) => f.score < a.score ? f : a);
    const li = [];
    if (sc2.length > 1 && best.score !== worst.score){ li.push(s('best')(fnName(best.id), best.score)); li.push(s('worst')(fnName(worst.id), worst.score)); }
    const miss = r.fns.filter(f => f.answered === 0).map(f => fnName(f.id));
    if (miss.length) li.push(s('missing')(miss.join(', ')));
    if (r.na) li.push(s('naCount')(r.na));
    if (li.length) out.push(`<ul>${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  }
  $('#dg-sum').innerHTML = out.join('');
  return r;
}
let LIVE_T = 0;
function announce(r){
  clearTimeout(LIVE_T);
  LIVE_T = setTimeout(() => { const el = $('#dg-live'); if (el && r.overall !== null) el.textContent = s('ann')(r.overall, r.answered, r.total); }, 700);
}

/* ---------- export JSON (Blob local) et rapport imprimable ---------- */
const today = () => new Date().toISOString().slice(0, 10);
function exportData(){
  const r = compute();
  return {
    tool: s('T'), framework: 'NIST Cybersecurity Framework (CSF) 2.0', generated: new Date().toISOString(), language: L(),
    organisation: ST.org || null, disclaimer: s('disclaimer'),
    scale: LEVELS.map(v => ({value: v, label: s('lv')[v][0], description: s('lv')[v][1]})).concat([{value: 'na', label: s('na')[0], description: s('na')[1]}]),
    overall: {score: r.overall, label: r.overall === null ? null : s('bands')[band(r.overall)][0], answered: r.answered, notApplicable: r.na, questions: r.total},
    functions: r.fns.map(f => ({id: f.id.toUpperCase(), name: fnName(f.id), score: f.score, answered: f.answered, questions: f.n, notApplicable: f.na})),
    priorities: r.prio.map((x, i) => ({rank: i + 1, question: x.q.id, category: x.q.ref, function: fnName(x.q.fn), level: x.v, nextStep: stepFor(x)})),
    answers: Q.map((q, i) => { const v = ST.answers[q.id]; return {n: i + 1, id: q.id, function: q.fn.toUpperCase(), category: q.ref, question: qText(q.id, 0), value: v === undefined ? null : v, label: v === undefined ? null : lvName(v)}; })
  };
}
function download(){
  const name = `autodiagnostic-csf-2.0-${today()}.json`;
  const blob = new Blob([JSON.stringify(exportData(), null, 2) + '\n'], {type: 'application/json'});
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; a.hidden = true;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  const el = $('#dg-file'); if (el){ el.textContent = ''; setTimeout(() => { el.textContent = s('jsonDone')(name); }, 60); }
}
function buildReport(){
  const el = $('#dg-report'); if (!el) return;
  const r = compute(), d = new Date().toLocaleDateString(L() === 'en' ? 'en-GB' : 'fr-FR', {day: 'numeric', month: 'long', year: 'numeric'});
  const svg = document.querySelector('.dg-radar');
  const fc = s('repFnCols'), ac = s('repCols');
  el.innerHTML = `<h1>${esc(s('repT'))}</h1>
   <p class="dg-r-meta">${ST.org ? `<span>${esc(s('repOrg'))}${sep()}<b>${esc(ST.org)}</b></span>` : ''}<span>${esc(s('repDate'))}${sep()}${esc(d)}</span></p>
   <p class="dg-r-disc">${esc(s('disclaimer'))}</p>
   <div class="dg-r-top"><div><p class="dg-r-score">${esc(s('overallT'))}${sep()}<b>${r.overall === null ? '—' : r.overall}</b> / 100</p>
    ${r.overall === null ? '' : `<p><b>${esc(s('bands')[band(r.overall)][0])}</b>${sep()}${esc(s('bands')[band(r.overall)][1])}</p><p>${esc(r.answered < r.total ? s('provisional')(r.answered, r.total) : s('complete')(r.total))}</p>`}
    <table><thead><tr>${fc.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.fns.map(f => `<tr><td>${esc(fnName(f.id))} <small>(${f.id.toUpperCase()})</small></td><td>${f.score === null ? '—' : f.score + ' / 100'}</td><td>${f.answered} / ${f.n}</td></tr>`).join('')}</tbody></table></div>
    ${svg ? `<div class="dg-r-chart">${svg.outerHTML.replace(' role="img" aria-labelledby="dg-radar-t"', ' aria-hidden="true"').replace(/<title[^>]*>.*?<\/title>/, '')}</div>` : ''}</div>
   <h2>${esc(s('prioT'))}</h2>
   ${r.prio.length ? `<ol>${r.prio.map(x => `<li><b>${x.q.ref} · ${esc(fnName(x.q.fn))}</b> (${esc(s('now'))}${sep()}${x.v} · ${esc(lvName(x.v))})<br>${esc(qText(x.q.id, 0))}<br><i>${esc(s('stepW'))}${sep()}</i>${esc(stepFor(x))}</li>`).join('')}</ol>` : `<p>${esc(s('prioNone'))}</p>`}
   <h2>${esc(s('repAns'))}</h2>
   <table class="dg-r-ans"><thead><tr>${ac.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${Q.map((q, i) => { const v = ST.answers[q.id]; return `<tr><td>${i + 1}. ${q.ref}</td><td>${esc(qText(q.id, 0))}</td><td>${v === undefined ? esc(s('unanswered')) : (v === 'na' ? '' : v + ' · ') + esc(lvName(v))}</td></tr>`; }).join('')}</tbody></table>
   <p class="dg-r-foot">${esc(s('repFoot'))}</p>`;
}
const onBeforePrint = () => { if ($('#dg-report')) buildReport(); };
window.addEventListener('beforeprint', onBeforePrint);

/* ---------- interactions ---------- */
function goTo(el, focusEl){
  if (!el) return;
  el.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'});
  (focusEl || el).focus({preventScroll: true});
}
function init(){
  CUR = null;
  update(false);
  const qs = document.querySelector('.dg-qs');
  qs.addEventListener('change', e => {
    const inp = e.target.closest('input[type=radio][data-q]'); if (!inp) return;
    const id = inp.dataset.q, v = inp.value === 'na' ? 'na' : +inp.value;
    ST.answers[id] = v; save();
    const cur = document.querySelector(`[data-cur="${id}"]`); if (cur) cur.innerHTML = curText(id);
    announce(update(true));
  });
  const org = $('#dg-org');
  org.addEventListener('input', () => { ST.org = org.value.slice(0, 80); save(); });
  $('#dg-to-res').addEventListener('click', e => { e.preventDefault(); goTo($('#dg-res')); });
  $('#dg-fns').addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) goTo($('#dg-f-' + b.dataset.jump), $('#dg-fh-' + b.dataset.jump)); });
  $('#dg-prio').addEventListener('click', e => {
    const a = e.target.closest('[data-goq]'); if (!a) return;
    e.preventDefault();
    const fs = $('#dg-q-' + a.dataset.goq), sel = fs.querySelector('input:checked') || fs.querySelector('input');
    goTo(fs, sel);
  });
  const conf = $('#dg-confirm'), clr = $('#dg-clear');
  const closeConf = back => { conf.hidden = true; clr.setAttribute('aria-expanded', 'false'); if (back) clr.focus(); };
  clr.setAttribute('aria-expanded', 'false'); clr.setAttribute('aria-controls', 'dg-confirm');
  clr.addEventListener('click', () => { conf.hidden = false; clr.setAttribute('aria-expanded', 'true'); $('#dg-clear-yes').focus(); });
  $('#dg-clear-no').addEventListener('click', () => closeConf(true));
  conf.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); closeConf(true); } });
  $('#dg-clear-yes').addEventListener('click', () => {
    ST = {answers: {}, org: '', saved: null};
    try { localStorage.removeItem(KEY); } catch(e){}
    document.querySelectorAll('.dg-qs input[type=radio]').forEach(i => { i.checked = false; });
    document.querySelectorAll('[data-cur]').forEach(p => { p.innerHTML = ''; });
    org.value = ''; $('#dg-file').textContent = '';
    closeConf(true);
    update(true);
    const el = $('#dg-live'); el.textContent = ''; setTimeout(() => { el.textContent = s('cleared'); }, 60);
  });
  $('#dg-json').addEventListener('click', download);
  $('#dg-print').addEventListener('click', () => { buildReport(); window.print(); });
  /* « Prendre contact » : seul le type de besoin est présélectionné dans le formulaire, aucune donnée du diagnostic ne suit */
}
CY.route('outil-diagnostic', view, init);
})();
