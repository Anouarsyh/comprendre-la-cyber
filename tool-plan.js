/* =========================================================
   Plan de réponse à incident express (pédagogique, 100 % local).
   Treize questions en quatre étapes (organisation, contacts,
   outils essentiels, protections) produisent un plan d’une page :
   la première heure, qui appelle qui, qui prévenir et quand,
   et les points faibles à traiter en priorité.
   Les réponses restent dans le navigateur (localStorage, clé cyber-plan) ;
   l’impression passe par window.print(), la copie par le presse-papiers.
   Aucune requête réseau. Textes propres au site, sans valeur de conseil juridique.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, head, store} = CY;
const L = () => CY.LANG;
/* typographie française : espace insécable avant « : ; ! ? » et à l’intérieur des guillemets */
const typo = x => L() === 'fr' && typeof x === 'string' ? x.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ') : x;
const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'cyber-plan';
const NSTEP = 4;

/* Champs : étape (st), type, options. Les rôles sont des fonctions, jamais des noms ; les numéros sont facultatifs. */
const F = [
  {id: 'org', st: 0, ty: 'text'},
  {id: 'size', st: 0, ty: 'radio', req: 1, o: ['s1', 's2', 's3', 's4']},
  {id: 'sector', st: 0, ty: 'select', req: 1, o: ['com', 'svc', 'sante', 'ind', 'btp', 'hcr', 'reg', 'asso', 'trans', 'autre']},
  {id: 'remote', st: 0, ty: 'radio', req: 1, o: ['yes', 'no']},
  {id: 'it', st: 1, ty: 'radio', req: 1, o: ['int', 'ext', 'both', 'none']},
  {id: 'itRole', st: 1, ty: 'role', phone: 'itPhone'},
  {id: 'decider', st: 1, ty: 'role', phone: 'decPhone'},
  {id: 'assets', st: 2, ty: 'check', req: 1, o: ['mail', 'compta', 'clients', 'site', 'prod', 'files', 'apps', 'bank', 'mobile']},
  {id: 'sensitive', st: 2, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'downtime', st: 2, ty: 'radio', req: 1, o: ['h', 'd', 'w']},
  {id: 'backup', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'mfa', st: 3, ty: 'radio', req: 1, o: ['all', 'some', 'no', 'unk']},
  {id: 'insur', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk']},
  {id: 'contract', st: 3, ty: 'radio', req: 1, o: ['yes', 'no', 'unk', 'na']}
];
const PHONES = ['itPhone', 'decPhone'];
const NQ = F.filter(f => f.id !== 'org').length;
const PHONE_OK = v => !v || (/^[+0-9 ().\/-]{0,25}$/.test(v) && (v.match(/\d/g) || []).length >= 3);

const S = {
 fr: {
  K: 'Boîte à outils', T: 'Plan de réponse à incident express',
  Lead: 'Treize questions en quatre étapes, environ cinq minutes : vous repartez avec un plan d’une page à imprimer, pour savoir quoi faire dans la première heure d’une cyberattaque. Pensé pour les petites structures sans équipe de sécurité.',
  back: '← Tous les outils',
  local: 'Rien n’est envoyé : vos réponses restent dans ce navigateur (stockage local) jusqu’à ce que vous les effaciez.',
  saved: h => `Réponses enregistrées dans ce navigateur à ${h}.`, notSaved: 'Aucune réponse enregistrée pour l’instant.',
  clear: 'Effacer mes réponses', clearQ: 'Effacer toutes les réponses, les numéros de téléphone et le plan ?', clearYes: 'Oui, tout effacer', clearNo: 'Annuler', cleared: 'Toutes les réponses ont été effacées.',
  discT: 'À lire avant de commencer',
  disc: 'Outil pédagogique : ce plan ne constitue pas un avis juridique. Vérifiez vos obligations avec un professionnel ou auprès de l’autorité compétente.',
  discMore: 'Le plan reprend des repères publics (RGPD, services officiels d’assistance) et des réflexes de base. Il ne remplace ni un plan de continuité complet ni l’aide d’un spécialiste pendant une crise.',
  steps: ['Votre organisation', 'Qui appeler', 'Vos outils essentiels', 'Vos protections'],
  stepLead: ['Quelques repères pour adapter le plan à votre structure.', 'Des fonctions plutôt que des noms : le plan reste valable si une personne change de poste.', 'Ce qui doit tourner pour que l’activité continue.', 'Ce qui limite les dégâts le jour où l’incident arrive.'],
  progress: (i, n, name) => `Étape ${i} sur ${n} : ${name}`,
  stepsLbl: 'Étapes du questionnaire', done: 'terminée', current: 'en cours',
  prev: '← Étape précédente', next: 'Étape suivante →', gen: 'Générer mon plan',
  req: 'obligatoire', opt: 'facultatif',
  errOne: n => `Il manque une réponse : ${n}.`, errMany: (k, n) => `Il manque ${k} réponses : ${n}.`,
  errPhone: 'Numéro de téléphone : utilisez seulement des chiffres, des espaces et les signes + ( ) . -',
  errPick: 'Choisissez une réponse.', errAssets: 'Cochez au moins un outil.', errPhoneShort: 'Ce numéro ne semble pas valide.',
  q: {
    org: ['Nom de l’organisation', 'Affiché seulement en haut de votre plan. Reste dans ce navigateur.', 'Ex. : Atelier Martin'],
    size: ['Combien de personnes travaillent dans votre structure ?', ''],
    sector: ['Votre secteur d’activité', ''],
    remote: ['Des personnes travaillent-elles à distance ?', 'Télétravail, accès depuis la maison ou en déplacement.'],
    it: ['Qui s’occupe de votre informatique ?', ''],
    itRole: ['Votre contact informatique en cas de problème (fonction)', 'Ex. : responsable informatique, prestataire informatique'],
    decider: ['Qui prend les décisions pendant la crise ? (fonction)', 'Ex. : gérance, direction générale'],
    itPhone: ['Numéro du contact informatique', ''], decPhone: ['Numéro de la personne qui décide', ''],
    assets: ['Quels outils sont indispensables à votre activité ?', 'Cochez tout ce qui s’applique.'],
    sensitive: ['Ces outils contiennent-ils des données personnelles sensibles ou nombreuses ?', 'Par exemple : données de santé, coordonnées bancaires, pièces d’identité, données d’enfants, ou des milliers de clients.'],
    downtime: ['Combien de temps pouvez-vous travailler sans vos outils principaux ?', ''],
    backup: ['Avez-vous une sauvegarde hors ligne de vos données importantes ?', 'Hors ligne : une copie déconnectée du réseau (disque débranché, sauvegarde isolée chez un prestataire), qu’un rançongiciel ne peut pas chiffrer en même temps que le reste.'],
    mfa: ['La double authentification protège-t-elle la messagerie et les accès à distance ?', 'Un code ou une validation sur téléphone en plus du mot de passe.'],
    insur: ['Avez-vous une assurance qui couvre les cyberattaques ?', 'Contrat cyber dédié, ou garantie incluse dans un autre contrat.'],
    contract: ['Votre contrat avec le prestataire informatique prévoit-il une intervention en cas d’incident ?', 'Délai d’intervention, horaires, numéro d’urgence, ce qui est inclus.']
  },
  phoneHint: 'Facultatif. Ce numéro reste uniquement sur cet appareil, dans le stockage local du navigateur : il n’est jamais envoyé. Vous pouvez aussi l’écrire à la main sur la version imprimée.',
  o: {
    size: {s1: '1 à 9 personnes', s2: '10 à 49', s3: '50 à 249', s4: '250 et plus'},
    sector: {com: 'Commerce, distribution', svc: 'Services aux entreprises, conseil', sante: 'Santé, social, médico-social', ind: 'Industrie, production', btp: 'Bâtiment, travaux publics', hcr: 'Hôtellerie, restauration, tourisme', reg: 'Profession réglementée (avocat, expert-comptable, notaire…)', asso: 'Association', trans: 'Transport, logistique', autre: 'Autre secteur'},
    remote: {yes: 'Oui, au moins en partie', no: 'Non'},
    it: {int: 'Une personne en interne', ext: 'Un prestataire informatique externe', both: 'Les deux', none: 'Personne n’en est clairement chargé'},
    assets: {mail: 'Messagerie (e-mails)', compta: 'Comptabilité, facturation, paie', clients: 'Fichiers clients ou patients', site: 'Site web ou boutique en ligne', prod: 'Machines de production, caisses ou équipements connectés', files: 'Serveur ou espace de fichiers partagé', apps: 'Logiciels métier (gestion commerciale, planning, ERP…)', bank: 'Accès bancaires et paiements', mobile: 'Téléphones et ordinateurs portables'},
    sensitive: {yes: 'Oui', no: 'Non', unk: 'Je ne sais pas'},
    downtime: {h: 'Quelques heures au plus', d: 'Un à trois jours', w: 'Une semaine ou plus'},
    backup: {yes: 'Oui', no: 'Non', unk: 'Je ne sais pas'},
    mfa: {all: 'Oui, partout', some: 'En partie', no: 'Non', unk: 'Je ne sais pas'},
    insur: {yes: 'Oui', no: 'Non', unk: 'Je ne sais pas'},
    contract: {yes: 'Oui', no: 'Non', unk: 'Je ne sais pas', na: 'Pas de prestataire'}
  },
  pick: 'Choisissez…',
  defDecider: 'La direction', defIt: {int: 'Responsable informatique', ext: 'Prestataire informatique', both: 'Responsable informatique', none: 'Contact informatique (à désigner)'},
  planK: 'Votre plan', planT: 'Plan de réponse à incident', planL: 'Relisez-le, imprimez-le et rangez une copie papier à portée de main : le jour d’une attaque, les ordinateurs peuvent être inaccessibles.',
  print: 'Imprimer / enregistrer en PDF', copy: 'Copier le texte', edit: 'Modifier mes réponses',
  copied: 'Texte du plan copié dans le presse-papiers.', copyFail: 'Copie impossible ici : sélectionnez le texte du plan et copiez-le à la main.',
  generated: 'Votre plan est prêt.',
  docT: 'Plan de réponse à incident', for: 'Pour', on: 'Préparé le',
  keepPaper: 'Gardez cette page imprimée hors des ordinateurs : pendant une attaque, ils peuvent être inaccessibles.',
  h1: '1. La première heure', h2: '2. Qui appelle qui', h3: '3. Qui prévenir, et quand', h4: '4. Vos points faibles à traiter',
  first: {
    log: 'Notez l’heure, ce que vous avez vu et sur quel appareil, sur papier ou sur un téléphone non touché. Ce journal servira à l’enquête, à l’assurance et à la plainte.',
    isolate: 'Isolez les appareils touchés : débranchez le câble réseau et coupez le Wi-Fi.',
    isolateRemote: 'Demandez aux personnes à distance de se déconnecter du VPN et des accès à distance.',
    noOff: r => `N’éteignez pas à l’aveugle : un appareil allumé mais isolé garde des traces utiles à l’enquête. Demandez d’abord l’avis de : ${r}.`,
    prod: 'Machines de production, caisses, équipements connectés : mettez-les dans un état sûr avec la personne qui les connaît avant de les déconnecter.',
    evidence: 'Préservez les preuves : ne supprimez rien, ne réinstallez rien, ne lancez pas de nettoyage. Photographiez les écrans et messages suspects, gardez les e-mails piégés.',
    call: (a, b) => `Appelez : ${a}, puis prévenez : ${b}.`,
    callNone: b => `Prévenez : ${b}. Sans contact informatique, faites-vous aider par cybermalveillance.gouv.fr ou le 17Cyber.`,
    pwd: 'Changez les mots de passe depuis un appareil sain, jamais depuis un poste touché : messagerie et comptes d’administration d’abord. Fermez les sessions ouvertes et activez la double authentification.',
    pwdBank: 'Changez les mots de passe depuis un appareil sain, jamais depuis un poste touché : messagerie, comptes d’administration et accès bancaires d’abord. Fermez les sessions ouvertes et activez la double authentification.',
    bank: 'Des virements ou des accès bancaires sont en jeu ? Appelez votre banque tout de suite pour bloquer ou rappeler les opérations.',
    ransom: 'Ne payez pas de rançon et ne répondez pas à l’attaquant : payer ne garantit ni le retour des données ni leur discrétion.',
    comms: 'Prévenez l’équipe par un canal hors de la messagerie (téléphone, SMS) si celle-ci est touchée.',
    commsClients: 'Prévenez l’équipe par un canal hors de la messagerie (téléphone, SMS) si celle-ci est touchée, et préparez un message pour vos clients.'
  },
  chain: {
    witness: r => `La personne qui constate l’incident appelle : ${r}.`,
    it: (a, b) => `${a} fait un point de situation avec : ${b}, qui décide d’isoler ou d’arrêter.`,
    ext: a => `${a} déclenche le prestataire informatique, selon le contrat.`,
    ins: a => `${a} prévient l’assureur et ouvre une déclaration de sinistre.`,
    bank: a => `${a} prévient la banque si des paiements sont touchés.`,
    team: a => `${a} informe l’équipe, puis les clients et partenaires si nécessaire.`,
    auth: a => `${a} prévient les autorités et services ci-dessous.`
  },
  num: 'n°', numBlank: 'n° : ________________',
  notifyCols: ['Qui', 'Quand', 'Dans quel cas'],
  likely: 'Vous concerne probablement', check: 'À vérifier',
  notify: {
    cnil: ['CNIL', 'Dans les 72 heures après avoir eu connaissance de la violation.', 'Des données personnelles sont touchées (fuite, perte, chiffrement, accès non autorisé), sauf si la violation ne présente pas de risque pour les personnes (RGPD, article 33). Informez aussi les personnes concernées si le risque est élevé (article 34), et notez chaque violation dans votre registre interne. Site : cnil.fr.'],
    police: ['Police ou gendarmerie (plainte)', 'Dès que possible.', 'Toute attaque : la plainte sert à l’enquête, à la banque et à l’assurance.'],
    police72: ['Police ou gendarmerie (plainte)', 'Dès que possible, et au plus tard 72 heures après avoir constaté l’attaque si vous voulez être indemnisé par une assurance.', 'Toute attaque. L’indemnisation des pertes liées à une cyberattaque est subordonnée au dépôt de plainte dans ce délai (Code des assurances, article L12-10-1).'],
    help: ['cybermalveillance.gouv.fr et 17Cyber (17cyber.gouv.fr)', 'Dès les premières heures.', 'Dispositif national d’assistance aux victimes : diagnostic en ligne, conseils et mise en relation avec des prestataires de proximité.'],
    anssi: ['ANSSI (CERT-FR)', 'Sans délai.', 'Seulement si votre organisation est une entité régulée (opérateur d’importance vitale, entité soumise à NIS ou NIS 2). Sinon, passez par cybermalveillance.gouv.fr.'],
    sante: ['Signalement des incidents de santé (signalement-sante.gouv.fr)', 'Sans délai.', 'Établissements et services de santé soumis à l’obligation de déclarer les incidents graves de sécurité des systèmes d’information, accompagnés par le CERT Santé.'],
    ins: ['Votre assureur', 'Dans le délai prévu au contrat, souvent court.', 'Appelez d’abord sa ligne d’assistance si le contrat en prévoit une.'],
    insUnk: ['Votre assureur', 'Dès aujourd’hui, avant tout incident.', 'Vérifiez si un contrat existant vous couvre et dans quel délai déclarer un sinistre.'],
    bank: ['Votre banque', 'Immédiatement.', 'Virements frauduleux, accès bancaires ou moyens de paiement compromis.']
  },
  prio: p => `Priorité ${p}`,
  gaps: {
    backupNo: 'Pas de sauvegarde hors ligne : mettez en place une copie déconnectée de vos données importantes, puis testez une restauration.',
    backupUnk: 'Sauvegarde hors ligne incertaine : vérifiez qu’une copie déconnectée existe vraiment et qu’elle se restaure.',
    itNone: 'Aucun contact informatique désigné : choisissez une personne ou un prestataire à appeler, avec un numéro joignable en urgence.',
    mfaNo: 'Pas de double authentification : activez-la d’abord sur la messagerie et les accès à distance.',
    mfaPart: 'Double authentification partielle ou inconnue : vérifiez qu’elle protège la messagerie, les accès à distance et les comptes d’administration.',
    contractNo: 'Le contrat informatique ne prévoit pas d’intervention en cas d’incident : demandez un délai d’intervention écrit et un numéro d’urgence.',
    contractUnk: 'Relisez le contrat de votre prestataire : délai d’intervention, horaires et numéro d’urgence en cas d’incident.',
    insNo: 'Pas d’assurance cyber : comparez une garantie adaptée à votre taille ; beaucoup incluent une assistance d’urgence.',
    insUnk: 'Assurance incertaine : vérifiez si un contrat existant couvre les cyberattaques et son délai de déclaration.',
    short: 'Vous ne pouvez pas vous arrêter plus de quelques heures : vérifiez que la restauration de vos outils tient dans ce délai, et dans quel ordre les remettre en route.',
    sens: 'Données sensibles : listez où elles se trouvent et qui y accède. C’est la base de votre registre RGPD et de toute notification.',
    sensUnk: 'Données personnelles mal connues : faites la liste de ce que vous conservez, où, et qui y accède.',
    big: 'À votre taille, ce plan express ne suffit pas : prévoyez un plan de continuité et de reprise complet, testé par un exercice.',
    none: 'Aucun point faible majeur dans vos réponses. Gardez ce niveau : testez ce plan par un exercice de trente minutes une fois par an.'
  },
  tipTest: 'Relisez ce plan chaque année, et après chaque changement de prestataire ou d’outil.',
  docFoot: 'Préparé dans votre navigateur avec l’outil « Plan de réponse à incident express » : aucune donnée n’a été envoyée.',
  nextT: 'Et après ?', nextP: 'Ce plan est une première base. Un regard extérieur aide à l’adapter à votre contexte : qui fait quoi, quels contrats revoir, et comment le tester par un exercice.',
  nextPriv: 'Ces liens ouvrent d’autres pages du site : aucune réponse n’est transmise.',
  nextSvc: 'Voir les services', nextContact: 'Prendre contact',
  lessons: 'À retenir', lessonsL: ['Pendant une attaque, on ne réfléchit pas bien : un plan court, écrit à l’avance, évite les gestes irréversibles.', 'Isoler sans éteindre, préserver les preuves, appeler les bonnes personnes : l’ordre compte autant que les gestes.', 'Une sauvegarde hors ligne testée reste la meilleure assurance contre un rançongiciel.'],
  readArt: 'Lire : compte piraté, la première heure', readBak: 'Lire : la sauvegarde contre les rançongiciels', diag: 'Faire l’auto-diagnostic NIST CSF 2.0'
 },
 en: {
  K: 'Toolbox', T: 'Express incident response plan',
  Lead: 'Thirteen questions in four steps, about five minutes: you leave with a one-page plan to print, so you know what to do in the first hour of a cyberattack. Designed for small organisations without a security team.',
  back: '← All tools',
  local: 'Nothing is sent: your answers stay in this browser (local storage) until you clear them.',
  saved: h => `Answers saved in this browser at ${h}.`, notSaved: 'No answers saved yet.',
  clear: 'Clear my answers', clearQ: 'Clear all the answers, the phone numbers and the plan?', clearYes: 'Yes, clear everything', clearNo: 'Cancel', cleared: 'All the answers have been cleared.',
  discT: 'Read this before you start',
  disc: 'Educational tool: this plan is not legal advice. Check your obligations with a professional or with the relevant authority.',
  discMore: 'The plan draws on public references (the GDPR, official help services) and basic reflexes. It does not replace a full continuity plan or a specialist’s help during a crisis.',
  steps: ['Your organisation', 'Who to call', 'Your essential tools', 'Your safeguards'],
  stepLead: ['A few facts to fit the plan to your organisation.', 'Job titles rather than names: the plan still works when someone changes role.', 'What must keep running for the business to carry on.', 'What limits the damage on the day an incident happens.'],
  progress: (i, n, name) => `Step ${i} of ${n}: ${name}`,
  stepsLbl: 'Questionnaire steps', done: 'done', current: 'current',
  prev: '← Previous step', next: 'Next step →', gen: 'Generate my plan',
  req: 'required', opt: 'optional',
  errOne: n => `One answer is missing: ${n}.`, errMany: (k, n) => `${k} answers are missing: ${n}.`,
  errPhone: 'Phone number: use only digits, spaces and the signs + ( ) . -',
  errPick: 'Choose an answer.', errAssets: 'Tick at least one tool.', errPhoneShort: 'This number does not look valid.',
  q: {
    org: ['Organisation name', 'Shown only at the top of your plan. Stays in this browser.', 'E.g. Martin Workshop'],
    size: ['How many people work in your organisation?', ''],
    sector: ['Your sector', ''],
    remote: ['Do people work remotely?', 'Working from home, remote access, or on the road.'],
    it: ['Who looks after your IT?', ''],
    itRole: ['Your IT contact when something goes wrong (job title)', 'E.g. IT manager, IT provider'],
    decider: ['Who makes the decisions during a crisis? (job title)', 'E.g. managing director, owner'],
    itPhone: ['IT contact’s number', ''], decPhone: ['Decision-maker’s number', ''],
    assets: ['Which tools does your business depend on?', 'Tick all that apply.'],
    sensitive: ['Do these tools hold sensitive or large amounts of personal data?', 'For example: health data, bank details, ID documents, children’s data, or thousands of customers.'],
    downtime: ['How long can you work without your main tools?', ''],
    backup: ['Do you have an offline backup of your important data?', 'Offline: a copy disconnected from the network (an unplugged drive, an isolated backup at a provider) that ransomware cannot encrypt along with everything else.'],
    mfa: ['Does multi-factor authentication protect email and remote access?', 'A code or a phone approval on top of the password.'],
    insur: ['Do you have insurance that covers cyberattacks?', 'A dedicated cyber policy, or cover included in another policy.'],
    contract: ['Does your contract with your IT provider include help during an incident?', 'Response time, hours, emergency number, what is included.']
  },
  phoneHint: 'Optional. This number stays only on this device, in the browser’s local storage: it is never sent. You can also write it by hand on the printed copy.',
  o: {
    size: {s1: '1 to 9 people', s2: '10 to 49', s3: '50 to 249', s4: '250 or more'},
    sector: {com: 'Retail, distribution', svc: 'Business services, consulting', sante: 'Health and social care', ind: 'Manufacturing, production', btp: 'Construction', hcr: 'Hospitality, food, tourism', reg: 'Regulated profession (lawyer, accountant, notary…)', asso: 'Non-profit', trans: 'Transport, logistics', autre: 'Other sector'},
    remote: {yes: 'Yes, at least in part', no: 'No'},
    it: {int: 'Someone in-house', ext: 'An external IT provider', both: 'Both', none: 'Nobody is clearly in charge'},
    assets: {mail: 'Email', compta: 'Accounting, invoicing, payroll', clients: 'Customer or patient records', site: 'Website or online shop', prod: 'Production machines, tills or connected equipment', files: 'Server or shared file storage', apps: 'Business software (sales, scheduling, ERP…)', bank: 'Online banking and payments', mobile: 'Phones and laptops'},
    sensitive: {yes: 'Yes', no: 'No', unk: 'I don’t know'},
    downtime: {h: 'A few hours at most', d: 'One to three days', w: 'A week or more'},
    backup: {yes: 'Yes', no: 'No', unk: 'I don’t know'},
    mfa: {all: 'Yes, everywhere', some: 'Partly', no: 'No', unk: 'I don’t know'},
    insur: {yes: 'Yes', no: 'No', unk: 'I don’t know'},
    contract: {yes: 'Yes', no: 'No', unk: 'I don’t know', na: 'No provider'}
  },
  pick: 'Choose…',
  defDecider: 'Management', defIt: {int: 'IT manager', ext: 'IT provider', both: 'IT manager', none: 'IT contact (to be named)'},
  planK: 'Your plan', planT: 'Incident response plan', planL: 'Read it over, print it and keep a paper copy close at hand: on the day of an attack, the computers may be out of reach.',
  print: 'Print / save as PDF', copy: 'Copy the text', edit: 'Edit my answers',
  copied: 'Plan text copied to the clipboard.', copyFail: 'Copying is not possible here: select the plan text and copy it by hand.',
  generated: 'Your plan is ready.',
  docT: 'Incident response plan', for: 'For', on: 'Prepared on',
  keepPaper: 'Keep this page printed, away from the computers: during an attack, they may be out of reach.',
  h1: '1. The first hour', h2: '2. Who calls whom', h3: '3. Who to notify, and when', h4: '4. Your gaps to fix',
  first: {
    log: 'Write down the time, what you saw and on which device, on paper or on a phone that was not affected. This log will help the investigation, the insurer and the police report.',
    isolate: 'Isolate the affected devices: unplug the network cable and turn off Wi-Fi.',
    isolateRemote: 'Ask remote workers to disconnect from the VPN and remote access.',
    noOff: r => `Don’t switch off blindly: a device that is on but isolated keeps traces useful to the investigation. Ask first: ${r}.`,
    prod: 'Production machines, tills, connected equipment: put them in a safe state with the person who knows them before disconnecting them.',
    evidence: 'Preserve the evidence: delete nothing, reinstall nothing, run no clean-up. Photograph suspicious screens and messages, keep the malicious emails.',
    call: (a, b) => `Call: ${a}, then alert: ${b}.`,
    callNone: b => `Alert: ${b}. With no IT contact, get help from your national cyber help service or a trusted provider.`,
    pwd: 'Change passwords from a clean device, never from an affected one: email and admin accounts first. Sign out open sessions and turn on multi-factor authentication.',
    pwdBank: 'Change passwords from a clean device, never from an affected one: email, admin accounts and online banking first. Sign out open sessions and turn on multi-factor authentication.',
    bank: 'Are transfers or online banking involved? Call your bank straight away to block or recall the payments.',
    ransom: 'Don’t pay a ransom and don’t reply to the attacker: paying guarantees neither getting the data back nor keeping it private.',
    comms: 'Alert the team through a channel outside email (phone, text) if email is affected.',
    commsClients: 'Alert the team through a channel outside email (phone, text) if email is affected, and prepare a message for your customers.'
  },
  chain: {
    witness: r => `Whoever spots the incident calls: ${r}.`,
    it: (a, b) => `${a} briefs ${b}, who decides whether to isolate or shut down.`,
    ext: a => `${a} calls in the IT provider, under the contract.`,
    ins: a => `${a} alerts the insurer and opens a claim.`,
    bank: a => `${a} alerts the bank if payments are affected.`,
    team: a => `${a} informs the team, then customers and partners if needed.`,
    auth: a => `${a} notifies the authorities and services below.`
  },
  num: 'no.', numBlank: 'no.: ________________',
  notifyCols: ['Who', 'When', 'In which case'],
  likely: 'Probably applies to you', check: 'To check',
  notify: {
    gdpr: ['Data protection authority (EU and EEA: GDPR)', 'Within 72 hours of becoming aware of the breach.', 'Personal data is affected (leak, loss, encryption, unauthorised access), unless the breach is unlikely to result in a risk to people (GDPR, Article 33). Also inform the people affected if the risk is high (Article 34), and record every breach internally. Outside the EU and EEA, check which authority and deadline apply where you are.'],
    police: ['Police (report)', 'As soon as possible.', 'Any attack: a report is often needed by your bank and your insurer. Check how cybercrime is reported where you are.'],
    help: ['National cybersecurity agency or CERT', 'In the first hours.', 'Many countries run a help service for victims, and regulated organisations may have to notify (for example under NIS 2 in the EU). Check which body applies locally.'],
    ins: ['Your insurer', 'Within the deadline set in the policy, often short.', 'Call its emergency line first if the policy includes one.'],
    insUnk: ['Your insurer', 'Today, before any incident.', 'Check whether an existing policy covers you and how quickly a claim must be made.'],
    bank: ['Your bank', 'Immediately.', 'Fraudulent transfers, online banking or payment means compromised.']
  },
  prio: p => `Priority ${p}`,
  gaps: {
    backupNo: 'No offline backup: set up a disconnected copy of your important data, then test a restore.',
    backupUnk: 'Offline backup uncertain: check that a disconnected copy really exists and that it can be restored.',
    itNone: 'No IT contact named: choose a person or a provider to call, with a number that answers in an emergency.',
    mfaNo: 'No multi-factor authentication: turn it on first for email and remote access.',
    mfaPart: 'Multi-factor authentication partial or unknown: check that it protects email, remote access and admin accounts.',
    contractNo: 'Your IT contract includes no help during an incident: ask for a written response time and an emergency number.',
    contractUnk: 'Reread your provider’s contract: response time, hours and emergency number during an incident.',
    insNo: 'No cyber insurance: compare cover suited to your size; many policies include emergency assistance.',
    insUnk: 'Insurance uncertain: check whether an existing policy covers cyberattacks and its claim deadline.',
    short: 'You cannot stop for more than a few hours: check that restoring your tools fits in that time, and in which order to bring them back.',
    sens: 'Sensitive data: list where it is and who can access it. It is the basis of your GDPR records and of any notification.',
    sensUnk: 'Personal data not well known: list what you keep, where, and who can access it.',
    big: 'At your size, this express plan is not enough: plan for full business continuity and recovery, tested through an exercise.',
    none: 'No major gap in your answers. Keep it up: test this plan with a thirty-minute exercise once a year.'
  },
  tipTest: 'Review this plan every year, and after any change of provider or tool.',
  docFoot: 'Prepared in your browser with the “Express incident response plan” tool: no data was sent.',
  nextT: 'What next?', nextP: 'This plan is a first base. An outside view helps fit it to your context: who does what, which contracts to review, and how to test it with an exercise.',
  nextPriv: 'These links open other pages of the site: no answer is passed on.',
  nextSvc: 'See the services', nextContact: 'Get in touch',
  lessons: 'Key points', lessonsL: ['During an attack, nobody thinks clearly: a short plan written in advance prevents irreversible mistakes.', 'Isolate without switching off, preserve the evidence, call the right people: the order matters as much as the actions.', 'A tested offline backup remains the best insurance against ransomware.'],
  readArt: 'Read: hacked account, the first hour', readBak: 'Read: backups against ransomware', diag: 'Take the NIST CSF 2.0 self-assessment'
 }
};
const tr = v => typeof v === 'function' ? (...a) => typo(v(...a)) : Array.isArray(v) ? v.map(tr) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x)])) : typo(v);
const s = k => tr(S[L()][k]);
const sep = () => L() === 'fr' ? ' : ' : ': ';

/* ---------- état : chargé depuis le navigateur, enregistré à chaque réponse ---------- */
const blank = () => ({a: {assets: []}, step: 0, done: false, saved: null});
function load(){
  const raw = store.get(KEY, null), st = blank();
  if (!raw || typeof raw !== 'object' || !raw.a || typeof raw.a !== 'object') return st;
  F.forEach(f => {
    const v = raw.a[f.id];
    if (f.ty === 'check'){ if (Array.isArray(v)) st.a.assets = v.filter(x => f.o.includes(x)); }
    else if (f.o){ if (f.o.includes(v)) st.a[f.id] = v; }
    else if (typeof v === 'string') st.a[f.id] = v.slice(0, 80);
  });
  PHONES.forEach(p => { const v = raw.a[p]; if (typeof v === 'string') st.a[p] = v.slice(0, 25); });
  if (Number.isInteger(raw.step) && raw.step >= 0 && raw.step < NSTEP) st.step = raw.step;
  st.done = raw.done === true;
  if (typeof raw.saved === 'string') st.saved = raw.saved;
  return st;
}
let ST = load();
function save(){ ST.saved = new Date().toISOString(); store.set(KEY, ST); }

/* ---------- formulaire ---------- */
const qLabel = id => s('q')[id][0];
const reqMark = () => `<span class="pl-req">(${esc(s('req'))})</span>`;
function hint(id, txt){ return txt ? `<p class="pl-hint" id="pl-h-${id}">${esc(txt)}</p>` : ''; }
function phoneField(p){
  const v = ST.a[p] || '';
  return `<div class="pl-phone"><label for="pl-${p}">${esc(qLabel(p))} <span class="pl-optl">(${esc(s('opt'))})</span></label>
   <input id="pl-${p}" name="${p}" type="tel" inputmode="tel" autocomplete="off" maxlength="25" value="${esc(v)}" aria-describedby="pl-phone-note pl-e-${p}">
   <p class="pl-ferr" id="pl-e-${p}"></p></div>`;
}
function field(f){
  const Q = s('q')[f.id], O = s('o')[f.id], cur = ST.a[f.id];
  const desc = [Q[1] ? `pl-h-${f.id}` : '', `pl-e-${f.id}`].filter(Boolean).join(' ');
  if (f.ty === 'text') return `<div class="pl-q pl-q-text"><label for="pl-${f.id}">${esc(Q[0])} <span class="pl-optl">(${esc(s('opt'))})</span></label>
   <input id="pl-${f.id}" name="${f.id}" type="text" maxlength="80" autocomplete="organization" placeholder="${esc(Q[2])}" value="${esc(cur || '')}" aria-describedby="${desc}">${hint(f.id, Q[1])}<p class="pl-ferr" id="pl-e-${f.id}"></p></div>`;
  if (f.ty === 'role') return `<div class="pl-q pl-q-role"><label for="pl-${f.id}">${esc(Q[0])}</label>
   <input id="pl-${f.id}" name="${f.id}" type="text" maxlength="80" autocomplete="off" placeholder="${esc(Q[1])}" value="${esc(cur || '')}" aria-describedby="pl-roles-note">
   ${phoneField(f.phone)}</div>`;
  if (f.ty === 'select') return `<div class="pl-q pl-q-select"><label for="pl-${f.id}">${esc(Q[0])} ${reqMark()}</label>
   <select id="pl-${f.id}" name="${f.id}" aria-describedby="${desc}" required><option value="">${esc(s('pick'))}</option>${f.o.map(o => `<option value="${o}"${cur === o ? ' selected' : ''}>${esc(O[o])}</option>`).join('')}</select>${hint(f.id, Q[1])}<p class="pl-ferr" id="pl-e-${f.id}"></p></div>`;
  const multi = f.ty === 'check';
  return `<fieldset class="pl-q pl-fs${multi ? ' pl-multi' : ''}" id="pl-q-${f.id}" aria-describedby="${desc}"><legend>${esc(Q[0])} ${reqMark()}</legend>${hint(f.id, Q[1])}
   <div class="pl-opts">${f.o.map(o => { const on = multi ? (ST.a.assets || []).includes(o) : cur === o; return `<label class="pl-opt"><input type="${multi ? 'checkbox' : 'radio'}" name="${f.id}" value="${o}"${on ? ' checked' : ''}><span>${esc(O[o])}</span></label>`; }).join('')}</div>
   <p class="pl-ferr" id="pl-e-${f.id}"></p></fieldset>`;
}
function stepHTML(i){
  const fs = F.filter(f => f.st === i);
  const notes = i === 1 ? `<p class="pl-hint" id="pl-roles-note">${esc(s('stepLead')[1])}</p><p class="pl-phone-note" id="pl-phone-note"><span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>${esc(s('phoneHint'))}</p>` : `<p class="pl-hint">${esc(s('stepLead')[i])}</p>`;
  return `<section class="pl-step" id="pl-step-${i}" data-step="${i}" aria-labelledby="pl-sh-${i}"${ST.step === i ? '' : ' hidden'}>
   <h2 id="pl-sh-${i}" tabindex="-1"><span class="pl-sn mono" aria-hidden="true">0${i + 1}</span>${esc(s('steps')[i])}</h2>${notes}
   ${fs.map(field).join('')}</section>`;
}
function view(){
  const lock = '<span class="pl-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>';
  return head(s('K'), s('T'), s('Lead'), 'outil-plan') + `<div class="wrap pl-wrap"><p><a class="back" href="#outils">${s('back')}</a></p>
  <div class="pl-top">
   <div class="panelbox pl-start">
    <p class="pl-local">${lock}${esc(s('local'))}</p>
    <p class="note" id="pl-saved"></p>
    <div class="btns"><button type="button" class="alt" id="pl-clear" aria-expanded="false" aria-controls="pl-confirm">${esc(s('clear'))}</button></div>
    <div class="pl-confirm" id="pl-confirm" hidden><p id="pl-confirm-q">${esc(s('clearQ'))}</p><div class="btns"><button type="button" class="pl-danger" id="pl-clear-yes" aria-describedby="pl-confirm-q">${esc(s('clearYes'))}</button><button type="button" class="alt" id="pl-clear-no">${esc(s('clearNo'))}</button></div></div>
   </div>
   <aside class="panelbox pl-disc" aria-labelledby="pl-disc-h"><h2 id="pl-disc-h">${esc(s('discT'))}</h2><p class="pl-disc1">${esc(s('disc'))}</p><p>${esc(s('discMore'))}</p></aside>
  </div>
  <p class="pl-sr" id="pl-live" role="status" aria-live="polite"></p>
  <div class="pl-form-wrap panelbox">
   <div class="pl-prog">
    <p class="pl-prog-t" id="pl-prog"></p>
    <span class="pl-bar" aria-hidden="true"><i id="pl-bar"></i></span>
    <ol class="pl-steps" id="pl-steps" aria-label="${esc(s('stepsLbl'))}">${s('steps').map((n, i) => `<li data-si="${i}"><span class="pl-dot mono" aria-hidden="true">${i + 1}</span><span class="pl-sl">${esc(n)}</span><span class="pl-sr" data-sst="${i}"></span></li>`).join('')}</ol>
   </div>
   <form id="pl-form" novalidate>
    <div class="pl-err" id="pl-err" role="alert"></div>
    ${[0, 1, 2, 3].map(stepHTML).join('')}
    <div class="pl-nav btns"><button type="button" class="alt" id="pl-prev">${esc(s('prev'))}</button><button type="submit" class="glowb" id="pl-next">${esc(s('next'))}</button></div>
   </form>
  </div>
  <section class="pl-plan" id="pl-plan" aria-labelledby="pl-plan-h"${ST.done ? '' : ' hidden'}>
   <div class="pl-plan-h"><div><span class="kicker">${esc(s('planK'))}</span><h2 id="pl-plan-h" tabindex="-1">${esc(s('planT'))}</h2><p class="muted">${esc(s('planL'))}</p></div>
    <div class="pl-actions btns"><button type="button" class="glowb" id="pl-print">${esc(s('print'))}</button><button type="button" class="alt" id="pl-copy">${esc(s('copy'))}</button><button type="button" class="alt" id="pl-edit">${esc(s('edit'))}</button></div></div>
   <p class="note pl-copy-st" id="pl-copy-st" role="status" aria-live="polite"></p>
   <div class="pl-doc" id="pl-doc"></div>
  </section>
  <aside class="pl-next" aria-labelledby="pl-next-h"><div><h3 id="pl-next-h">${esc(s('nextT'))}</h3><p>${esc(s('nextP'))}</p><p class="note">${esc(s('nextPriv'))}</p></div>
   <div class="btns"><a class="btn glow" href="#services">${esc(s('nextSvc'))} <span class="arrow" aria-hidden="true">→</span></a><a class="btn alt" href="#contact">${esc(s('nextContact'))}</a></div></aside>
  <div class="box pl-lessons"><span class="kicker">${esc(s('lessons'))}</span><ul>${s('lessonsL').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
   <div class="btns"><a class="btn alt" href="#article-compte-pirate-premiere-heure">${esc(s('readArt'))}</a><a class="btn alt" href="#article-sauvegarde-rancongiciel">${esc(s('readBak'))}</a><a class="btn alt" href="#outil-diagnostic">${esc(s('diag'))}</a></div></div>
  </div>`;
}

/* ---------- plan : données, puis HTML et texte ---------- */
const roleIt = () => (ST.a.itRole || '').trim() || s('defIt')[ST.a.it || 'int'];
const roleDec = () => (ST.a.decider || '').trim() || s('defDecider');
const has = x => (ST.a.assets || []).includes(x);
function buildPlan(){
  const A = ST.a, fr = L() === 'fr', T = s('first'), C = s('chain'), N = s('notify'), G = s('gaps');
  const it = {t: roleIt(), ph: (A.itPhone || '').trim()}, dec = {t: roleDec(), ph: (A.decPhone || '').trim()};
  const noIt = A.it === 'none' && !(A.itRole || '').trim();
  /* 1. première heure */
  const first = [T.log, T.isolate + (A.remote === 'yes' ? ' ' + T.isolateRemote : ''), T.noOff(noIt ? dec.t : it.t)];
  if (has('prod')) first.push(T.prod);
  first.push(T.evidence);
  first.push(noIt ? {txt: T.callNone(dec.t), who: [dec]} : {txt: T.call(it.t, dec.t), who: [it, dec]});
  first.push(has('bank') ? T.pwdBank : T.pwd);
  if (has('bank')) first.push(T.bank);
  first.push(T.ransom);
  first.push(has('clients') ? T.commsClients : T.comms);
  /* 2. qui appelle qui */
  const chain = [{txt: C.witness(noIt ? dec.t : it.t)}];
  if (!noIt) chain.push({txt: C.it(it.t, dec.t)});
  if (A.it === 'both' && A.contract !== 'na') chain.push({txt: C.ext(it.t)});
  if (A.insur !== 'no') chain.push({txt: C.ins(dec.t)});
  if (has('bank')) chain.push({txt: C.bank(dec.t)});
  chain.push({txt: C.team(dec.t)}, {txt: C.auth(dec.t)});
  /* 3. qui prévenir */
  const personal = has('clients') || A.sensitive !== 'no';
  const notify = fr ? [
    {r: N.cnil, tag: personal ? 'likely' : 'check'},
    {r: A.insur === 'no' ? N.police : N.police72, tag: 'likely'},
    {r: N.help, tag: 'likely'},
    {r: N.anssi, tag: 'check'}
  ] : [
    {r: N.gdpr, tag: personal ? 'likely' : 'check'},
    {r: N.police, tag: 'likely'},
    {r: N.help, tag: 'check'}
  ];
  if (fr && A.sector === 'sante') notify.push({r: N.sante, tag: 'check'});
  if (A.insur === 'yes') notify.push({r: N.ins, tag: 'likely'});
  else if (A.insur === 'unk') notify.push({r: N.insUnk, tag: 'check'});
  if (has('bank')) notify.push({r: N.bank, tag: 'likely'});
  /* 4. points faibles */
  const gaps = [];
  const g = (p, t) => gaps.push({p, t});
  if (A.backup === 'no') g(1, G.backupNo); else if (A.backup === 'unk') g(1, G.backupUnk);
  if (A.it === 'none') g(1, G.itNone);
  if (A.mfa === 'no') g(has('mail') || A.remote === 'yes' ? 1 : 2, G.mfaNo);
  else if (A.mfa === 'some' || A.mfa === 'unk') g(2, G.mfaPart);
  if (A.it === 'ext' || A.it === 'both'){ if (A.contract === 'no') g(2, G.contractNo); else if (A.contract === 'unk') g(2, G.contractUnk); }
  if (A.downtime === 'h' && A.backup === 'yes') g(2, G.short);
  if (A.sensitive === 'yes') g(2, G.sens); else if (A.sensitive === 'unk') g(2, G.sensUnk);
  if (A.insur === 'unk') g(2, G.insUnk); else if (A.insur === 'no') g(3, G.insNo);
  if (A.size === 's3' || A.size === 's4') g(3, G.big);
  gaps.sort((x, y) => x.p - y.p);
  const O = s('o');
  const meta = [A.org ? `${s('for')}${sep()}${A.org.trim()}` : '', `${s('on')}${sep()}${new Date().toLocaleDateString(fr ? 'fr-FR' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}`,
    A.size ? O.size[A.size] : '', A.sector ? O.sector[A.sector] : ''].filter(Boolean);
  return {meta, first, chain, notify, gaps};
}
const txtOf = x => typeof x === 'string' ? x : x.txt;
const phoneHTML = who => (who || []).map(w => `<span class="pl-num">${esc(w.t)} · ${w.ph ? `${esc(s('num'))} <b>${esc(w.ph)}</b>` : esc(s('numBlank'))}</span>`).join('');
const phoneTxt = who => (who || []).map(w => `   ${w.t} · ${w.ph ? s('num') + ' ' + w.ph : s('numBlank')}`).join('\n');
function planHTML(P){
  const cols = s('notifyCols'), pc = ['', 'c4', 'c2', 'c0'];
  return `<div class="pl-dh"><p class="pl-dt">${esc(s('docT'))}</p><p class="pl-meta">${P.meta.map(m => `<span>${esc(m)}</span>`).join('')}</p><p class="pl-keep">${esc(s('keepPaper'))}</p></div>
   <section class="pl-b" aria-labelledby="pl-d1"><h3 id="pl-d1">${esc(s('h1'))}</h3><ol class="pl-check">${P.first.map(x => `<li><span class="pl-box" aria-hidden="true"></span><span>${esc(txtOf(x))}${x.who ? `<span class="pl-nums">${phoneHTML(x.who)}</span>` : ''}</span></li>`).join('')}</ol></section>
   <section class="pl-b" aria-labelledby="pl-d2"><h3 id="pl-d2">${esc(s('h2'))}</h3><ol class="pl-chain">${P.chain.map(x => `<li><span>${esc(x.txt)}${x.who ? `<span class="pl-nums">${phoneHTML(x.who)}</span>` : ''}</span></li>`).join('')}</ol></section>
   <section class="pl-b" aria-labelledby="pl-d3"><h3 id="pl-d3">${esc(s('h3'))}</h3><ul class="pl-notify">${P.notify.map(n => `<li><p class="pl-nw"><b>${esc(n.r[0])}</b> <span class="pill ${n.tag === 'likely' ? 'c2' : 'c0'}">${esc(s(n.tag))}</span></p><p class="pl-nt"><span class="pl-nl">${esc(cols[1])}${sep()}</span>${esc(n.r[1])}</p><p class="pl-nc"><span class="pl-nl">${esc(cols[2])}${sep()}</span>${esc(n.r[2])}</p></li>`).join('')}</ul></section>
   <section class="pl-b" aria-labelledby="pl-d4"><h3 id="pl-d4">${esc(s('h4'))}</h3>${P.gaps.length ? `<ol class="pl-gaps">${P.gaps.map(x => `<li class="pl-g${x.p}"><span class="pill ${pc[x.p]}">${esc(s('prio')(x.p))}</span> <span>${esc(x.t)}</span></li>`).join('')}</ol>` : `<p class="pl-none">${esc(s('gaps').none)}</p>`}<p class="pl-tip">${esc(s('tipTest'))}</p></section>
   <p class="pl-dfoot"><b>${esc(s('disc'))}</b> ${esc(s('docFoot'))}</p>`;
}
function planText(P){
  const cols = s('notifyCols'), out = [s('docT').toUpperCase(), P.meta.join(' · '), s('keepPaper'), '', s('h1')];
  P.first.forEach(x => { out.push('[ ] ' + txtOf(x)); if (x.who) out.push(phoneTxt(x.who)); });
  out.push('', s('h2'));
  P.chain.forEach((x, i) => { out.push(`${i + 1}. ${x.txt}`); if (x.who) out.push(phoneTxt(x.who)); });
  out.push('', s('h3'));
  P.notify.forEach(n => out.push(`- ${n.r[0]} (${s(n.tag)})`, `  ${cols[1]}${sep()}${n.r[1]}`, `  ${cols[2]}${sep()}${n.r[2]}`));
  out.push('', s('h4'));
  if (P.gaps.length) P.gaps.forEach(x => out.push(`- ${s('prio')(x.p)}${sep()}${x.t}`)); else out.push(s('gaps').none);
  out.push(s('tipTest'), '', s('disc'), s('docFoot'));
  return out.join('\n').replace(/ /g, ' ') + '\n';
}
function renderPlan(){ const d = $('#pl-doc'); if (d) d.innerHTML = planHTML(buildPlan()); }

/* ---------- lecture du formulaire, validation, étapes ---------- */
function readForm(){
  const fm = $('#pl-form'); if (!fm) return;
  F.forEach(f => {
    if (f.ty === 'check') ST.a.assets = [...fm.querySelectorAll(`input[name="${f.id}"]:checked`)].map(i => i.value);
    else if (f.ty === 'radio'){ const c = fm.querySelector(`input[name="${f.id}"]:checked`); if (c) ST.a[f.id] = c.value; else delete ST.a[f.id]; }
    else { const el = fm.elements[f.id]; if (el) ST.a[f.id] = el.value.slice(0, 80); }
  });
  PHONES.forEach(p => { const el = fm.elements[p]; if (el) ST.a[p] = el.value.slice(0, 25); });
}
function setErr(id, msg){
  const e = $('#pl-e-' + id); if (e) e.textContent = msg || '';
  const box = $('#pl-q-' + id), inp = $('#pl-' + id);
  if (box) box.classList.toggle('pl-bad', !!msg);
  const targets = box ? box.querySelectorAll('input') : inp ? [inp] : [];
  targets.forEach(x => { if (msg) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid'); });
}
function validate(step){
  const bad = [];
  F.filter(f => f.st === step).forEach(f => {
    let msg = '';
    if (f.req){
      if (f.ty === 'check' && !(ST.a.assets || []).length) msg = s('errAssets');
      else if (f.ty !== 'check' && !ST.a[f.id]) msg = s('errPick');
    }
    setErr(f.id, msg);
    if (msg) bad.push({id: f.id, label: qLabel(f.id)});
    if (f.phone){
      const v = (ST.a[f.phone] || '').trim();
      const pm = v && !/^[+0-9 ().\/-]*$/.test(v) ? s('errPhone') : v && !PHONE_OK(v) ? s('errPhoneShort') : '';
      setErr(f.phone, pm);
      if (pm) bad.push({id: f.phone, label: qLabel(f.phone)});
    }
  });
  return bad;
}
function showErrors(bad){
  const box = $('#pl-err');
  if (!bad.length){ box.textContent = ''; box.classList.remove('on'); return; }
  const names = bad.map(b => b.label).join(L() === 'fr' ? ' ; ' : '; ');
  box.textContent = '';
  box.classList.add('on');
  /* le contenu est inséré après un court délai pour que la région d’alerte soit relue à chaque tentative */
  setTimeout(() => { box.textContent = bad.length === 1 ? s('errOne')(names) : s('errMany')(bad.length, names); }, 40);
  const first = bad[0], target = $('#pl-q-' + first.id) ? $('#pl-q-' + first.id).querySelector('input') : $('#pl-' + first.id);
  if (target) target.focus();
}
function showStep(i, focus){
  ST.step = i;
  document.querySelectorAll('.pl-step').forEach(sec => { sec.hidden = +sec.dataset.step !== i; });
  const names = s('steps');
  $('#pl-prog').textContent = s('progress')(i + 1, NSTEP, names[i]);
  $('#pl-bar').style.width = ((i + 1) / NSTEP * 100) + '%';
  document.querySelectorAll('#pl-steps li').forEach(li => {
    const k = +li.dataset.si;
    li.classList.toggle('on', k === i); li.classList.toggle('ok', k < i);
    if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    li.querySelector('[data-sst]').textContent = k < i ? ` (${s('done')})` : k === i ? ` (${s('current')})` : '';
  });
  $('#pl-prev').hidden = i === 0;
  $('#pl-next').textContent = i === NSTEP - 1 ? s('gen') : s('next');
  showErrors([]);
  if (focus){
    const h = $('#pl-sh-' + i);
    if (h){ h.focus({preventScroll: true}); $('#pl-form').closest('.pl-form-wrap').scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'}); }
  }
}
function showSaved(){
  const el = $('#pl-saved'); if (!el) return;
  const any = Object.keys(ST.a).some(k => k === 'assets' ? ST.a.assets.length : ST.a[k]);
  el.textContent = ST.saved && any ? s('saved')(new Date(ST.saved).toLocaleTimeString(L() === 'en' ? 'en-GB' : 'fr-FR', {hour: '2-digit', minute: '2-digit'})) : s('notSaved');
}
function live(msg){ const el = $('#pl-live'); if (!el) return; el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 60); }
function generate(){
  for (let i = 0; i < NSTEP; i++){
    const bad = validate(i);
    if (bad.length){ if (ST.step !== i) showStep(i, false); showErrors(bad); return false; }
  }
  ST.done = true; save(); showSaved();
  renderPlan();
  const sec = $('#pl-plan'); sec.hidden = false;
  sec.scrollIntoView({behavior: calm() ? 'auto' : 'smooth', block: 'start'});
  $('#pl-plan-h').focus({preventScroll: true});
  live(s('generated'));
  return true;
}
function copyText(){
  const st = $('#pl-copy-st'), txt = planText(buildPlan());
  const ok = () => { st.textContent = ''; setTimeout(() => { st.textContent = s('copied'); }, 40); };
  const fallback = () => {
    let done = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.setAttribute('aria-hidden', 'true'); ta.tabIndex = -1; ta.className = 'pl-sr';
      document.body.appendChild(ta); ta.select();
      done = typeof document.execCommand === 'function' && document.execCommand('copy');
      ta.remove();
    } catch(e){ done = false; }
    if (done) ok(); else { st.textContent = ''; setTimeout(() => { st.textContent = s('copyFail'); }, 40); }
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback);
    else fallback();
  } catch(e){ fallback(); }
  return txt;
}

/* ---------- interactions ---------- */
function init(){
  const fm = $('#pl-form');
  showStep(ST.step, false);
  showSaved();
  if (ST.done) renderPlan();
  const onEdit = e => {
    readForm(); save(); showSaved();
    const t = e.target, id = t.name;
    if (id && (t.type === 'radio' || t.type === 'checkbox' || t.tagName === 'SELECT')){ const f = F.find(x => x.id === id); if (f && $('#pl-e-' + id) && $('#pl-e-' + id).textContent) setErr(id, ''); }
    if (ST.done) renderPlan();
  };
  fm.addEventListener('change', onEdit);
  fm.addEventListener('input', onEdit);
  fm.addEventListener('submit', e => {
    e.preventDefault(); readForm();
    const bad = validate(ST.step);
    if (bad.length){ showErrors(bad); return; }
    save();
    if (ST.step < NSTEP - 1) showStep(ST.step + 1, true);
    else generate();
  });
  $('#pl-prev').addEventListener('click', () => { readForm(); if (ST.step > 0){ showStep(ST.step - 1, true); save(); } });
  $('#pl-print').addEventListener('click', () => { renderPlan(); if (typeof window.print === 'function') window.print(); });
  $('#pl-copy').addEventListener('click', copyText);
  $('#pl-edit').addEventListener('click', () => { showStep(0, true); save(); });
  const conf = $('#pl-confirm'), clr = $('#pl-clear');
  const closeConf = back => { conf.hidden = true; clr.setAttribute('aria-expanded', 'false'); if (back) clr.focus(); };
  clr.addEventListener('click', () => { conf.hidden = false; clr.setAttribute('aria-expanded', 'true'); $('#pl-clear-yes').focus(); });
  $('#pl-clear-no').addEventListener('click', () => closeConf(true));
  conf.addEventListener('keydown', e => { if (e.key === 'Escape'){ e.preventDefault(); closeConf(true); } });
  $('#pl-clear-yes').addEventListener('click', () => {
    ST = blank();
    try { localStorage.removeItem(KEY); } catch(e){}
    fm.querySelectorAll('input').forEach(i => { if (i.type === 'radio' || i.type === 'checkbox') i.checked = false; else i.value = ''; });
    fm.querySelectorAll('select').forEach(x => { x.value = ''; });
    F.forEach(f => setErr(f.id, '')); PHONES.forEach(p => setErr(p, ''));
    $('#pl-plan').hidden = true; $('#pl-doc').innerHTML = ''; $('#pl-copy-st').textContent = '';
    showStep(0, false); showSaved();
    closeConf(true);
    live(s('cleared'));
  });
}
CY.route('outil-plan', view, init);
CY.planTool = {key: KEY, text: () => planText(buildPlan()), questions: NQ};
})();
