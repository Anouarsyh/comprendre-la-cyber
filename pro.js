/* =========================================================
   Services pour les professionnels, mentions légales et confidentialité.
   - #services : offres, déroulé, engagements, questions fréquentes ;
   - #contact : coordonnées (email affiché au clic, LinkedIn, GitHub) et formulaire « Demande de devis »
     qui prépare un email (lien mailto:), affiché seulement si SITE.email est renseigné (data.js) ;
     sans aucune coordonnée, la page oriente vers les outils gratuits et les services ;
   - #mentions-legales et #confidentialite : décrivent le fonctionnement réel du site.
   Rien n’est envoyé ni enregistré par ce module : pas de requête réseau, pas de stockage
   (sauf l’effacement, à la demande, des réglages gardés dans ce navigateur).
   Les champs personnels (nom, ville, email, tarif) sont masqués tant qu’ils sont vides.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, head, icon, svgi, ICONS, UI} = CY;
const $ = s => document.querySelector(s);
const L = () => CY.LANG;
const S = k => CY.S(k);
const SITE_ = () => (typeof SITE !== 'undefined' ? SITE : {});
/* typographie française : espace insécable avant « : » et dans les guillemets, espace fine avant « ; ! ? » */
const typo = x => x.replace(/ :/g, ' :').replace(/ ([;!?])/g, ' $1').replace(/« /g, '« ').replace(/ »/g, ' »');
const deep = v => typeof v === 'string' ? typo(v) : typeof v === 'function' ? (...a) => deep(v(...a)) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
const okMail = e => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(e || ''));
const email = () => okMail(SITE_().email) ? SITE_().email : '';
/* profils publics : seulement des adresses https sur le bon domaine (sinon la ligne reste masquée) */
const okUrl = (u, re) => { u = String(u || '').trim(); return re.test(u) && !/["'<>\s]/.test(u) ? u : ''; };
const linkedin = () => okUrl(SITE_().linkedin, /^https:\/\/(www\.)?linkedin\.com\//);
const github = () => okUrl(SITE_().github, /^https:\/\/github\.com\//);
const hasContact = () => !!(email() || linkedin() || github());
const MSG_MIN = 20, MSG_MAX = 1500;
const UPDATED = {fr: '15 décembre 2026', en: '15 December 2026'};

/* ---------- icônes (24 × 24, trait seul, même épaisseur et mêmes bouts arrondis que les autres) ---------- */
Object.assign(ICONS, {
  'services': '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A2.5 2.5 0 0 1 11.5 3h1A2.5 2.5 0 0 1 15 5.5V7"/><path d="M3 12.5h18"/><path d="M12 11v3"/>',
  'mentions-legales': '<path d="M13.5 21H6a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 6 3h8l4.5 4.5V11"/><path d="M14 3v4.5h4.5"/><path d="M8 9h3M8 12.5h5M8 16h2.5"/><circle cx="17.5" cy="15.5" r="3"/><path d="m16 18.2-.6 2.8 2.1-1 2.1 1-.6-2.8"/>',
  'confidentialite': '<path d="M12 2.8 4.5 5.6v5.6c0 4.6 3.1 8.6 7.5 10 4.4-1.4 7.5-5.4 7.5-10V5.6z"/><rect x="9" y="11" width="6" height="5" rx="1.2"/><path d="M10.3 11V9.7a1.7 1.7 0 0 1 3.4 0V11"/>',
  'pro-check': '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'pro-plain': '<path d="M5 4h14v12H9l-4 4z"/><path d="M9 9h6M9 12.5h4"/>',
  'pro-neutral': '<path d="M12 4v16M7 20h10"/><path d="M4 8h16"/><path d="m4 8-2.5 6a3 3 0 0 0 5 0zM20 8l-2.5 6a3 3 0 0 0 5 0z"/>',
  'pro-notrack': '<path d="m3 3 18 18"/><path d="M10.6 6.1Q11.3 6 12 6c5 0 8.5 4 9.5 6-.4.9-1.3 2.2-2.6 3.4M6.6 7.6C4.6 8.9 3.1 10.8 2.5 12c1 2 4.5 6 9.5 6 1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  'pro-local': '<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 17v3.5"/><path d="m9.5 10.5 2 2 3.5-3.5"/>'
});

/* ---------- textes ---------- */
const TX = {
 fr: {
  K: 'Services pour les professionnels', crumb: 'Services',
  T: 'La sécurité, sans la complexité',
  lead: 'Une offre indépendante et concrète pour les TPE, PME, ETI, associations, équipes informatiques et toutes les personnes qui veulent apprendre la cyber, en France comme à l’international : vous former, vous faire aider sur un sujet précis, ou aller plus loin après un outil gratuit. Une seule personne s’occupe de votre demande, du premier échange à la restitution.',
  by: 'Par',
  chips: ['Aucun produit à vendre', 'Pratique avant tout', 'Vos données au strict minimum', 'En langage clair'],
  chipsLbl: 'Principes',
  fam: {K: 'Trois façons de travailler ensemble', T: 'Choisissez ce qui vous <em>convient</em>',
   L: 'Apprendre le domaine, vous faire aider sur une question précise, ou aller plus loin après un outil gratuit. Chaque demande commence par un email court, et le devis vient avant tout travail.',
   items: [
    {id: 'learn', ic: 'fam-edu', t: 'Formation et sessions', d: 'Apprendre la cyber à votre niveau : initiation, montée en compétence, préparation d’un poste ou d’un examen, atelier d’équipe.', s: 'Initiation, montée en compétence, équipes', go: 'Voir les formats'},
    {id: 'help', ic: 'conseils', t: 'Accompagnement sur un sujet précis', d: 'Une question, un blocage, une décision à prendre : un regard extérieur et une réponse claire, sur votre cas.', s: 'Un regard extérieur sur votre cas', go: 'Voir les sujets'},
    {id: 'offers', ic: 'services', t: 'Outils gratuits et services sur devis', d: 'Essayez d’abord un outil gratuit du site, puis faites-vous accompagner pour aller jusqu’au bout.', s: 'Sept offres à partir des outils gratuits', go: 'Voir les sept offres'}
   ]},
  learn: {K: 'Formation et sessions', T: 'Apprendre la cyber, <em>à votre niveau</em>',
   L: 'Des sessions en visio pour comprendre le domaine, progresser ou préparer une étape, avec vos questions et vos exemples. Les articles, outils et jeux du site servent de support.',
   whoT: 'Pour qui',
   who: [
    ['decouvrir', 'Débuter', 'Curieux, étudiant ou en reconversion : les notions de base, le vocabulaire et une carte des métiers, pour savoir par où commencer.'],
    ['outil-labo', 'Monter en compétence', 'Vous travaillez déjà dans l’informatique (développement, systèmes, support) et voulez intégrer la sécurité à votre quotidien.'],
    ['outil-diagnostic', 'Préparer une étape', 'Un entretien, une prise de poste ou un examen : revoir les notions clés, vous entraîner sur des cas concrets et combler les manques.'],
    ['entreprise', 'Former une équipe', 'Une initiation ou une sensibilisation pour vos collègues, construite à partir de vos outils et de vos usages.']
   ],
   fmtT: 'Trois formats',
   fmts: [
    ['1 h', 'Session individuelle', 'Une heure en visio sur le sujet de votre choix, pour débloquer une question ou faire le point.'],
    ['Sur mesure', 'Parcours sur plusieurs séances', 'Un programme construit avec vous selon votre objectif, avec des exercices entre les séances et un point d’étape à chaque fois.'],
    ['Groupe', 'Petit groupe ou équipe', 'Une séance pour plusieurs personnes : initiation, sensibilisation ou approfondissement d’un thème.']
   ],
   getT: 'Ce que vous obtenez',
   get: ['Des explications claires, à votre rythme, avec vos exemples.', 'De la pratique avec les outils et les jeux du site.', 'Un mémo récapitulatif après chaque séance.', 'Des pistes pour continuer seul : ressources et prochaines étapes.'],
   note: 'Ces sessions sont indépendantes : elles ne délivrent aucune certification et ne sont liées à aucun organisme de certification. Le format et le tarif sont convenus par email avant la première séance.',
   btn: 'Demander une session'},
  help: {K: 'Accompagnement', T: 'Un regard extérieur sur <em>votre sujet</em>',
   L: 'Vous avez une question précise et pas le temps de devenir spécialiste : on la traite ensemble, sur votre cas, et vous repartez avec une réponse écrite.',
   exT: 'Exemples de sujets',
   ex: [
    ['outil-diagnostic', 'Répondre au questionnaire de sécurité d’un client ou d’un assureur'],
    ['outil-mdp', 'Choisir un gestionnaire de mots de passe, une sauvegarde ou une double authentification'],
    ['jeu-config', 'Relire une configuration, une politique ou une procédure avant de la diffuser'],
    ['outil-vulns', 'Comprendre une alerte, un rapport de scan ou un email suspect'],
    ['jeu-ia', 'Encadrer l’usage des assistants IA dans votre équipe'],
    ['outil-risques', 'Préparer un audit, une démarche ISO 27001 ou un rendez-vous avec un prestataire']
   ],
   howT: 'Comment ça marche',
   how: [['Vous décrivez le sujet', 'Quelques lignes par email suffisent, sans donnée sensible.'], ['Une session de travail', 'En visio, sur votre cas, avec vos documents si besoin.'], ['Une réponse écrite', 'Une synthèse courte : ce qu’il faut faire, dans quel ordre, et pourquoi.']],
   btn: 'Décrire mon sujet'},
  needs: [['formation', 'Formation et sessions'], ['accomp', 'Accompagnement sur un sujet précis']],
  go: {K: 'Formation et accompagnement', svc: 'Voir les services',
   priv: 'Le bouton ouvre votre messagerie avec un email prérempli. Le site n’envoie et n’enregistre rien.',
   art: ['Vous voulez maîtriser ce sujet ?', 'Une session d’une heure en visio pour reprendre ce sujet à votre niveau, avec vos questions. Ou un accompagnement sur votre propre cas, sur devis.', 'Demander une session'],
   tool: ['Besoin d’aide pour l’appliquer chez vous ?', 'L’outil reste gratuit. Pour aller plus loin, je peux vous accompagner sur votre cas ou vous expliquer la démarche en session, sur devis.', 'Parler de mon cas'],
   game: ['Envie de comprendre ce qu’il y a derrière ?', 'Une session d’une heure en visio pour approfondir les notions du jeu, seul ou en équipe, à votre niveau. Sur devis.', 'Demander une session'],
   fun: ['Envie d’apprendre la cyber ?', 'Des sessions en visio pour débuter ou progresser, à votre niveau, seul ou en équipe. Sur devis.', 'Demander une session'],
   subjS: 'Demande de session', subjA: 'Demande d’accompagnement', bTopic: 'Sujet',
   bLevel: 'Mon niveau (débutant, étudiant, en reconversion, déjà dans l’informatique…)', bWant: 'Ce que je veux comprendre ou savoir faire',
   bFmt: 'Format souhaité (session individuelle, plusieurs séances, groupe ou équipe)', bCase: 'Mon contexte (sans donnée sensible)', bFrom: 'Envoyé depuis la page'},
  nav: {lead: 'Apprendre la cyber, vous faire aider ou aller plus loin après un outil gratuit. Devis par email, rien n’est stocké.', quote: 'Demander un devis'},
  up: {
   k: 'Aller plus loin', lead: 'L’outil reste gratuit et complet. Si vous préférez être accompagné, deux services sont proposés sur devis, selon votre contexte.',
   btn: 'Demander un devis', svc: 'Voir le détail sur la page Services', contact: 'Prendre contact',
   noRes: 'Lancez d’abord l’outil pour pouvoir joindre un résumé.',
   priv: 'Le bouton ouvre votre messagerie avec un email prérempli, que vous relisez et envoyez si vous le souhaitez. Le site n’envoie et n’enregistre rien.',
   subj: 'Demande de devis', bSvc: 'Service', bSum: 'Résumé de mon résultat', bNeed: 'Mon besoin (à compléter)', bFrom: 'Envoyé depuis l’outil',
   email: {t: 'Faire sécuriser votre messagerie', tool: 'Vérificateur SPF, DKIM et DMARC', need: 'mail',
    inc: 'Joindre à l’email la note et les verdicts de mon analyse (sans mes enregistrements ni mon domaine)',
    s: [['Je corrige pour vous', 'Je recense vos services d’envoi, je corrige SPF, DKIM et DMARC, puis je fais passer DMARC à p=reject par étapes, sans bloquer vos propres emails.'],
        ['Rapport détaillé et plan d’action personnalisé', 'Une lecture commentée de vos enregistrements et de vos rapports DMARC, les corrections classées par priorité, et un calendrier réaliste pour votre équipe.']]},
   plan: {t: 'Un plan adapté, relu et testé', tool: 'Plan de réponse à incident express', need: 'incident',
    inc: 'Joindre à l’email un résumé de mon plan : taille, secteur et nombre de points faibles (sans noms ni numéros)',
    s: [['Je l’adapte et le relis avec vous', 'Votre plan relu avec vous et adapté à vos outils, à vos contrats et à vos prestataires, avec un annuaire de crise complet.'],
        ['Rapport détaillé et plan d’action personnalisé', 'Vos points faibles analysés, les mesures à prendre en premier (sauvegardes, double authentification, contrats) et un exercice sur table pour tester le plan.']]}
  },
  offersK: 'Outils gratuits et services sur devis', offersT: 'Des offres simples, pour <em>avancer</em>',
  offersL: 'Chaque offre s’appuie sur un outil gratuit du site : essayez-le d’abord en autonomie, puis faites-vous accompagner si vous voulez aller plus loin.',
  pb: 'Le problème', who: 'Pour qui', get: 'Ce que vous obtenez', res: 'Le résultat', fmt: 'Format type', tryTool: 'Essayer gratuitement :', talk: 'Parler de ce besoin', talkFree: 'Commencer par l’outil gratuit', eduGames: 'les jeux pédagogiques',
  offers: [
   {id: 'diag', ic: 'outil-diagnostic', to: 'outil-diagnostic', t: 'Diagnostic de maturité NIST CSF 2.0',
    d: 'Savoir où vous en êtes, fonction par fonction, et par quoi commencer.',
    pb: 'Vous ne savez pas dire, éléments à l’appui, où en est votre sécurité ni par quoi commencer.',
    res: 'Une feuille de route priorisée, que la direction peut valider et que l’équipe peut suivre seule.',
    who: 'Dirigeants et responsables informatiques qui veulent une image fidèle de leur sécurité, sans lancer un audit lourd.',
    get: ['Un état des lieux sur les six fonctions du CSF 2.0, de « Gouverner » à « Rétablir ».', 'Un niveau par fonction, avec ce qui le justifie.', 'Trois à cinq priorités, classées selon leur effet sur le risque.', 'Une feuille de route courte, réaliste pour votre équipe.'],
    fmt: 'Quelques entretiens courts en visio, puis une restitution commentée.'},
   {id: 'vulns', ic: 'outil-vulns', to: 'outil-vulns', t: 'Priorisation des vulnérabilités',
    d: 'Transformer des rapports de scan interminables en une liste d’actions claire.',
    pb: 'Les rapports de scan s’accumulent : des centaines d’alertes, et aucune règle claire pour décider quoi corriger d’abord.',
    res: 'Une file de corrections triée, des délais cibles et des règles écrites que l’équipe applique d’un scan à l’autre.',
    who: 'Équipes qui reçoivent des centaines d’alertes de scan et ne savent pas par où commencer.',
    get: ['Une méthode de tri adaptée à votre contexte : exploitation, exposition, criticité, et pas seulement le score CVSS.', 'Votre file actuelle triée, avec des délais cibles.', 'Des règles écrites : qui corrige quoi, dans quel délai, et comment accepter un risque.', 'Quelques indicateurs simples pour suivre les progrès.'],
    fmt: 'Un atelier de travail sur vos exports de scan (anonymisés si vous le préférez), puis une note de méthode.'},
   {id: 'risques', ic: 'outil-risques', to: 'outil-risques', t: 'Analyse de risques et registre',
    d: 'Formaliser ce qui peut mal tourner, et décider quoi traiter en premier.',
    pb: 'On vous demande de présenter vos risques (client, assureur, ISO 27001), ou vous voulez simplement y voir clair, mais rien n’est encore formalisé.',
    res: 'Un registre et un plan de traitement à jour, avec un responsable par action, que vous pouvez présenter et faire vivre.',
    who: 'Structures qui doivent formaliser leurs risques : demande d’un client, d’un assureur, préparation à l’ISO 27001, ou simple besoin d’y voir clair.',
    get: ['Un registre des risques lisible : actif, scénario, probabilité, impact, responsable.', 'Une matrice qui montre où concentrer l’effort.', 'Un plan de traitement (réduire, transférer, éviter, accepter) avec un responsable par action.', 'Un modèle réutilisable pour la mise à jour, dans un format ouvert.'],
    fmt: 'Des ateliers courts avec les personnes qui connaissent vos activités, puis un registre livré sous forme de tableur.'},
   {id: 'sensib', ic: 'fam-edu', to: 'jeux-pedagogiques', t: 'Sensibilisation des équipes',
    d: 'Phishing, mots de passe, IA : les bons réflexes, sans jargon ni culpabilisation.',
    pb: 'Face au phishing, aux mots de passe ou aux assistants IA, chacun fait à sa façon : il n’y a pas encore de réflexes partagés.',
    res: 'Une équipe qui sait repérer et signaler un message suspect, avec un mémo d’une page pour garder les bons réflexes.',
    who: 'Petites équipes, avec ou sans service informatique, qui veulent des réflexes partagés.',
    get: ['Un atelier interactif construit à partir de vos outils et de vos usages.', 'Repérer et signaler un phishing, avec des exemples fictifs proches de votre quotidien.', 'Mots de passe, gestionnaire, double authentification et passkeys.', 'IA au travail : ce qu’on peut confier à un assistant, et ce qu’on garde pour soi.'],
    fmt: 'Un atelier en petit groupe, en visio, suivi d’un mémo d’une page à garder sous la main.'},
   {id: 'web', ic: 'outil-entetes', to: 'outil-entetes', t: 'Durcissement web : en-têtes de sécurité',
    d: 'Demander au navigateur de protéger vos visiteurs, réglage par réglage.',
    pb: 'Votre site fonctionne, mais vous ne savez pas si les protections côté navigateur sont en place, ni lesquelles activer sans rien casser.',
    res: 'Des en-têtes de sécurité en place, déployés progressivement et vérifiés, avec une configuration que vous savez maintenir.',
    who: 'Responsables d’un site vitrine ou d’une application web.',
    get: ['Une relecture de vos en-têtes de sécurité : CSP, HSTS, cookies, cadres, référent.', 'Une configuration proposée, prête à copier, à déployer progressivement.', 'Des priorités expliquées, en commençant par ce qui protège le plus.', 'Une vérification une fois les réglages en place.'],
    fmt: 'À distance, à partir des en-têtes que vous me transmettez. Aucun test intrusif.'},
   {id: 'mail', ic: 'outil-email', to: 'outil-email', t: 'Protection de la messagerie : SPF, DKIM et DMARC',
    d: 'Empêcher qu’un fraudeur envoie des emails avec votre adresse.',
    pb: 'Un fraudeur peut peut-être envoyer des emails en utilisant votre domaine, et vous ne savez pas quels réglages changer sans bloquer vos propres envois.',
    res: 'Un domaine que les fraudeurs ne peuvent plus utiliser tel quel, sans perte de vos propres emails.',
    who: 'Structures qui envoient factures, devis ou demandes de paiement par email.',
    get: ['Le recensement de vos services d’envoi : messagerie, outil d’emailing, logiciel de facturation.', 'Des enregistrements SPF, DKIM et DMARC corrigés, prêts à publier.', 'Un passage de DMARC à p=reject par étapes, en lisant les rapports à chacune.', 'Une vérification finale et une fiche pour garder les bons réglages.'],
    fmt: 'À distance, à partir de vos enregistrements DNS publics et de vos rapports DMARC, avec chaque modification expliquée pas à pas.'},
   {id: 'incident', ic: 'outil-plan', to: 'outil-plan', t: 'Plan de réponse à incident',
    d: 'Savoir qui fait quoi dans la première heure d’une cyberattaque.',
    pb: 'Le jour d’une attaque, personne ne sait qui appeler, quoi débrancher, ni qui prévenir dans les délais.',
    res: 'Un plan d’une page que votre équipe connaît et a déjà testé.',
    who: 'Petites structures sans équipe de sécurité, qui dépendent de leur messagerie, de leurs fichiers ou d’un prestataire informatique.',
    get: ['Votre plan express relu et adapté à vos outils, vos contrats et vos prestataires.', 'Un annuaire de crise et une chaîne d’alerte claire.', 'Les points faibles à corriger en premier : sauvegardes, double authentification, contrats.', 'Un exercice sur table pour tester le plan avec votre équipe.'],
    fmt: 'Un atelier en visio à partir du plan généré par l’outil, puis un exercice court.'}
  ],
  stepsK: 'Méthode', stepsT: 'Comment ça <em>se passe</em>',
  stepsL: 'Quatre étapes, toujours les mêmes, pour savoir à chaque moment où on en est.',
  steps: [
   ['Premier échange', 'Un échange court pour comprendre votre contexte et ce qui vous bloque. Vous repartez au moins avec une première piste.'],
   ['Cadrage', 'Objectifs, périmètre, calendrier et liste des informations utiles, limitée au strict nécessaire. Une proposition écrite, claire, avant de commencer.'],
   ['Réalisation', 'Ateliers, analyse et préparation des livrables, avec des points d’étape courts. Pas de surprise en fin de parcours.'],
   ['Restitution', 'Des livrables en langage clair, présentés et commentés, avec un plan d’action que votre équipe peut suivre seule.']
  ],
  engK: 'Engagements', engT: 'Ce sur quoi je <em>m’engage</em>',
  eng: [
   ['confidentialite', 'Confidentialité dès la conception', 'Je ne demande que les informations utiles, jamais vos mots de passe ni d’accès administrateur. Ce site n’a ni cookie ni traceur, et ses outils fonctionnent dans votre navigateur.'],
   ['outil-mdp', 'Confidentialité des échanges', 'Ce que vous partagez sert uniquement à votre demande : ni revendu, ni réutilisé, et supprimé sur simple demande. Besoin d’un engagement écrit ? Dites-le dès le premier échange.'],
   ['pro-plain', 'Des livrables en langage clair', 'Des documents lisibles par une personne non spécialiste, dans des formats ouverts que vous gardez et que vous pouvez modifier.'],
   ['pro-neutral', 'Indépendance', 'Aucun produit ni abonnement à vendre : les recommandations partent de votre besoin, pas d’un catalogue d’éditeur.']
  ],
  faqK: 'Questions fréquentes', faqT: 'Avant de <em>se lancer</em>',
  faq: [
   ['À qui s’adressent ces services ?', 'Aux TPE, PME, ETI, associations, indépendants et équipes informatiques qui n’ont pas de spécialiste de la sécurité à temps plein, ou qui veulent un regard extérieur sur un point précis. Et, pour la formation, à toute personne qui veut apprendre la cyber : étudiants, personnes en reconversion, professionnels de l’informatique.'],
   ['Faut-il un niveau minimum pour une session ?', 'Non. La première séance part de ce que vous savez déjà et de ce que vous voulez atteindre. Débutant complet ou professionnel de l’informatique, le contenu s’adapte.'],
   ['Les sessions préparent-elles à une certification ?', 'Elles aident à réviser les notions et à vous entraîner, mais ne délivrent aucune certification et ne sont liées à aucun organisme. L’examen se passe auprès de l’organisme concerné.'],
   ['Faut-il des connaissances techniques ?', 'Non. Les échanges et les livrables sont pensés pour être compris par une personne non spécialiste. Quand un terme technique est utile, il est expliqué.'],
   ['Quelles informations faut-il me transmettre ?', 'Le strict nécessaire, défini ensemble pendant le cadrage. Je ne demande jamais de mot de passe ni d’accès administrateur. Les exports peuvent être anonymisés avant l’envoi.'],
   ['Est-ce un audit ou une certification ?', 'Non. Ces services vous aident à faire le point et à décider quoi faire ; ils ne délivrent pas de certification. Ils peuvent en revanche vous aider à préparer un audit ou une démarche ISO 27001.'],
   ['Les outils gratuits du site ne suffisent-ils pas ?', 'Ils sont un bon point de départ, et c’est pour ça qu’ils existent. Un accompagnement ajoute votre contexte : vos priorités, vos contraintes, et un second regard sur ce que les outils ne peuvent pas voir.'],
   ['Comment se passent les échanges ?', 'Principalement en visio et par email. D’autres modalités peuvent se discuter lors du premier échange.'],
   ['Sommes-nous concernés par NIS 2 ?', 'Ce site ne donne pas d’avis juridique sur votre situation. Pour savoir si votre organisation entre dans le champ de la directive NIS 2, adressez-vous à l’autorité nationale compétente (l’ANSSI en France) ou à un juriste. L’auto-diagnostic et les services présentés ici aident en revanche à préparer les mesures de sécurité attendues, comme l’analyse des risques ou la gestion des incidents.'],
   ['Et si nous voulons continuer seuls ?', 'C’est le but : les livrables sont faits pour que votre équipe les suive elle-même, dans des formats ouverts que vous gardez. Et les outils du site restent gratuits, avec ou sans accompagnement.']
  ],
  ctaK: 'Contact', ctaT: 'Un besoin, une <em>question</em> ?',
  ctaP: 'Décrivez votre contexte en quelques lignes : je vous réponds avec une première piste et la façon la plus simple de travailler ensemble.',
  ctaBtn: 'Décrire mon besoin', ctaAbout: 'En savoir plus sur moi',
  ctaPFree: 'Les coordonnées arrivent bientôt. En attendant, l’auto-diagnostic NIST CSF 2.0 vous donne un premier état des lieux, gratuit, sans rien envoyer.',
  ctaFree: 'Commencer par l’auto-diagnostic',
  // contact sans coordonnées, et affichage protégé de l’email
  freeK: 'En attendant', freeT: 'Commencez par les outils gratuits',
  freeP: 'Les coordonnées arrivent bientôt. En attendant, ces outils vous aident à faire le point vous-même : ils fonctionnent dans votre navigateur et n’envoient rien. Gardez le rapport de l’auto-diagnostic, il sera utile pour un premier échange.',
  freeSvc: 'Voir les services', freeGo: 'Ouvrir l’outil',
  mailShow: 'Afficher l’adresse email', mailCopy: 'Copier l’adresse', mailCopied: 'Adresse copiée dans le presse-papiers.',
  mailCopyFail: 'La copie automatique n’a pas fonctionné : sélectionnez l’adresse et copiez-la avec Ctrl+C (ou Cmd+C).',
  mailHint: 'L’adresse s’affiche au clic, pour limiter sa collecte automatique par des robots.',
  liOpen: 'Voir le profil LinkedIn', ghOpen: 'Voir le profil GitHub',
  // accueil
  bandK: 'Services', bandT: 'Apprendre, vous faire aider, sécuriser votre activité',
  bandP: 'Des sessions pour apprendre la cyber à votre niveau, un accompagnement sur vos questions précises, et des services sur devis à partir des outils gratuits du site.',
  bandBtn: 'Découvrir les services',
  // demande de devis
  qT: 'Demande de devis',
  qL: 'Préparez votre demande ici : votre logiciel de messagerie s’ouvre avec un email prérempli, que vous relisez puis envoyez vous-même.',
  qNeed: 'Type de besoin', qPick: 'Choisir…', qOther: 'Autre, ou je ne sais pas encore',
  qSize: 'Taille de votre organisation',
  qSizes: ['Non précisée', '1 personne', '2 à 10 personnes', '11 à 50 personnes', '51 à 250 personnes', 'Plus de 250 personnes'],
  qMsg: 'Votre message', qMsgPh: 'Votre contexte, ce que vous voulez obtenir, votre délai…',
  qCount: n => `${n} / ${MSG_MAX} caractères (${MSG_MIN} au minimum)`,
  qSend: 'Préparer l’email',
  qPriv: 'Rien n’est envoyé ni enregistré par ce site : le formulaire construit un lien « mailto: » dans votre navigateur et ouvre votre messagerie. Ni cookie, ni stockage, ni requête réseau.',
  qErrNeed: 'Choisissez un type de besoin.', qErrShort: `Votre message est trop court : ${MSG_MIN} caractères au minimum.`, qErrLong: `Votre message est trop long : ${MSG_MAX} caractères au maximum.`,
  qOk: 'Votre messagerie devrait s’ouvrir avec l’email prérempli. Si rien ne se passe, utilisez ce lien ou écrivez directement à',
  qOpen: 'Ouvrir l’email prérempli',
  qSubj: 'Demande de devis', qBodyNeed: 'Type de besoin', qBodySize: 'Taille de l’organisation', qBodyFrom: 'Envoyé depuis la page Contact du site',
  // pages légales
  legalK: 'Informations légales', updated: 'Dernière mise à jour :',
  note: 'Ces pages décrivent le fonctionnement réel du site à la date indiquée. Elles sont données à titre d’information : le propriétaire du site les vérifie et les complète au besoin.',
  pubNone: 'Éditeur : le propriétaire du site (coordonnées sur la page <a href="#contact">Contact</a> lorsqu’elles sont renseignées).',
  pubName: 'Éditeur et responsable de la publication :', pubCity: 'Ville :', pubMail: 'Email :',
  mT: 'Mentions légales', mL: 'Qui publie ce site, qui l’héberge, et ce qu’il faut savoir pour l’utiliser.',
  mSec: [
   ['Éditeur', '@pub'],
   ['Hébergement', '<p>Ce site est un site statique (fichiers HTML, CSS et JavaScript, sans serveur applicatif) hébergé par <strong>GitHub Pages</strong>, un service de GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. GitHub stocke les fichiers du site et les transmet aux visiteurs. Selon sa propre politique de confidentialité, GitHub peut enregistrer l’adresse IP des visiteurs à des fins de sécurité ; l’éditeur n’a pas accès à ces journaux.</p><p>Le classement public des jeux, facultatif, est stocké dans une base de données <strong>Supabase</strong> (Supabase, Inc.), qui peut aussi héberger certaines images d’articles.</p>'],
   ['Propriété intellectuelle', '<p>Les textes, illustrations, outils et jeux de ce site sont des créations originales. Sauf mention contraire, leur reproduction demande l’accord de l’éditeur. Les polices Inter, Instrument Serif et JetBrains Mono sont hébergées sur le site et distribuées sous licence SIL Open Font License 1.1. Les référentiels et marques cités (NIST, OWASP, PCI DSS, ISO, etc.) appartiennent à leurs titulaires.</p>'],
   ['Contenus et responsabilité', '<p>Les contenus ont une visée pédagogique. Les exemples cités (entreprises, adresses, failles « DEMO-… ») sont fictifs. Les outils donnent des indications générales : ils ne remplacent ni un audit ni un avis adapté à votre situation. Les liens vers d’autres sites sont proposés pour aller plus loin ; ces sites ont leurs propres conditions et leurs propres règles de confidentialité.</p>'],
   ['Données personnelles', '<p>Le site ne dépose aucun cookie et n’utilise aucun traceur. Le détail figure dans la <a href="#confidentialite">politique de confidentialité</a>.</p>']
  ],
  pT: 'Politique de confidentialité', pL: 'En bref : pas de cookie, pas de traceur, pas de mesure d’audience. Vos réglages et vos résultats restent dans votre navigateur.',
  pSum: [['Aucun cookie', 'Le site n’en dépose aucun, ni pour lui ni pour un tiers.'], ['Aucun traceur', 'Pas de mesure d’audience, de publicité ni de bouton de réseau social.'], ['Tout reste chez vous', 'Les outils tournent dans votre navigateur ; vos réglages et vos résultats aussi.'], ['Classement facultatif', 'Seulement si vous publiez un score : un pseudo, un score, un jeu, une date.']],
  pSumLbl: 'En résumé',
  pSec: [
   ['Responsable', '@pub'],
   ['Ce que le site ne fait pas', '<ul><li>Aucun cookie, aucun outil de mesure d’audience, aucune publicité.</li><li>Aucun script, police ou image chargé depuis un service tiers : tout est servi par le site lui-même, et une politique de sécurité du contenu (CSP) bloque le reste.</li><li>Aucun compte à créer, aucune inscription.</li><li>Ce que vous tapez dans les outils (mot de passe testé, en-têtes collés, etc.) est traité dans votre navigateur et n’est jamais envoyé.</li></ul>'],
   ['Ce qui reste dans votre navigateur', '<p>Le site utilise le stockage local de votre navigateur (localStorage) uniquement pour vos préférences et vos propres résultats. Ces données ne quittent pas votre appareil et ne sont pas lisibles par l’éditeur. Elles restent jusqu’à ce que vous les effaciez, avec le bouton ci-dessous ou dans les réglages de votre navigateur.</p>@keys'],
   ['Classement public des jeux (facultatif)', '<p>À la fin des jeux Serpent de données, Casse-code et Mémoire, vous pouvez publier votre score. Seulement si vous le choisissez, le site envoie à la base Supabase : le <strong>pseudo</strong> que vous saisissez (1 à 20 caractères, affiché publiquement), le <strong>score</strong> et le <strong>jeu</strong> ; la base ajoute la <strong>date</strong>. Rien d’autre : ni email, ni compte. Choisissez un pseudo qui ne permet pas de vous identifier.</p><p>Conservation : la configuration de la base prévoit un nettoyage automatique chaque nuit ; les scores de plus de 90 jours sont supprimés, et seuls les 100 meilleurs scores de chaque jeu sont gardés. Base légale : votre choix de publier.</p>'],
   ['Connexions techniques', '<p>Pour afficher le site, votre navigateur se connecte à GitHub Pages ; pour lire le classement et certaines images, il peut aussi se connecter à la base Supabase du site. Comme tout serveur, ces services reçoivent l’adresse IP de la connexion et des informations techniques (navigateur, page demandée). GitHub indique conserver l’adresse IP des visiteurs de GitHub Pages pour des raisons de sécurité. Le site lui-même n’exploite pas ces données. Pour en savoir plus : <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer">déclaration de confidentialité de GitHub</a>, <a href="https://supabase.com/privacy" rel="noopener noreferrer">politique de confidentialité de Supabase</a>.</p>'],
   ['Boutons de retour et de suggestion', '<p>Les boutons « Cette page vous a-t-elle aidé ? » et « Proposer ce sujet » ouvrent une page de GitHub préremplie. Le site n’envoie rien lui-même : c’est vous qui décidez, sur GitHub, de publier ou non. Ce que vous y publiez est public et soumis aux conditions d’utilisation et à la déclaration de confidentialité de GitHub.</p>'],
   ['Contact par email', '<p>Lorsqu’une adresse est indiquée sur la page Contact et que vous écrivez, votre message et votre adresse servent uniquement à vous répondre : ils ne sont ni revendus ni utilisés pour de la prospection. Le formulaire de demande de devis n’envoie rien lui-même : il prépare un email dans votre messagerie, que vous envoyez si vous le souhaitez.</p>'],
   ['Vos droits', '@rights'],
   ['Modifications', '@upd']
  ],
  rights: '<p>Vous pouvez demander l’accès à des données vous concernant, leur rectification ou leur suppression, et vous opposer à leur traitement. Vous pouvez aussi saisir l’autorité de protection des données de votre pays (en France, la CNIL).</p>',
  rightsMail: '<p><strong>Classement :</strong> un score publié ne peut pas être supprimé depuis le site. Écrivez à l’adresse ci-dessous en indiquant le jeu, le pseudo et la date approximative : l’entrée sera supprimée.</p>',
  rightsNoMail: '<p><strong>Classement :</strong> un score publié ne peut pas être supprimé depuis le site. La demande se fait par email, à l’adresse de la page <a href="#contact">Contact</a> lorsqu’elle est renseignée ; dans tous les cas, les scores sont effacés automatiquement après 90 jours.</p>',
  rightsLocal: '<p><strong>Stockage local :</strong> vous l’effacez vous-même, à tout moment, avec le bouton ci-dessus.</p>',
  upd: d => `<p>Cette politique peut évoluer avec le site. Dernière mise à jour : ${d}.</p>`,
  kCols: ['Clé', 'À quoi elle sert', 'Dans ce navigateur'], kYes: 'présente', kNo: 'absente',
  keys: {
   'cyber-theme': 'Thème choisi (Nuit, Jour, Terminal ou Auto).',
   'cyber-lang': 'Langue choisie (français ou anglais).',
   'cyber-risques-v1': 'Votre registre des risques (outil « Registre et matrice des risques »).',
   'cyber-risques-modifie': 'Indique que vous avez modifié le registre d’exemple.',
   'cyber-vulns-injectees': 'Les failles fictives injectées dans le bac à sable des vulnérabilités.',
   'cyber-diag': 'Vos réponses à l’auto-diagnostic NIST CSF 2.0, et le nom d’organisation si vous l’avez saisi.',
   'cyber-morpion': 'Vos victoires, nuls et défaites au morpion.',
   'cyber-serpent': 'Votre record au Serpent de données.',
   'cyber-cassecode': 'Votre record au Casse-code.',
   'cyber-memoire': 'Votre record à Mémoire sécurité.',
   'cyber-config-record': 'Votre record à « Trouvez l’erreur de configuration ».',
   'cyber-ia-record': 'Votre record à « Assistant IA : sûr ou piégé ? ».'
  },
  kOther: 'Autre réglage du site.',
  kClear: 'Effacer les données de ce site dans ce navigateur', kConfirm: 'Confirmer l’effacement', kCancel: 'Annuler',
  kAsk: 'Thème, langue, registre des risques, réponses au diagnostic et records seront effacés de ce navigateur.',
  kDone: n => n ? `C’est fait : ${n} élément${n > 1 ? 's' : ''} effacé${n > 1 ? 's' : ''}.` : 'Il n’y avait rien à effacer.',
  kNone: 'Ce navigateur ne garde actuellement aucune donnée de ce site.',
  kCount: n => `Ce navigateur garde actuellement ${n} élément${n > 1 ? 's' : ''} de ce site.`,
  pageT: {services: 'Services pour les professionnels', mentions: 'Mentions légales', privacy: 'Confidentialité'}
 },
 en: {
  K: 'Services for professionals', crumb: 'Services',
  T: 'Security, without the complexity',
  lead: 'An independent, practical offer for small and mid-size businesses, non-profits, IT teams and anyone who wants to learn cybersecurity, in France and abroad: get trained, get help on a specific question, or go further after a free tool. One person handles your request, from the first conversation to the final debrief.',
  by: 'By',
  chips: ['No product to sell', 'Practical first', 'Your data kept to a minimum', 'In plain language'],
  chipsLbl: 'Principles',
  fam: {K: 'Three ways to work together', T: 'Pick what <em>suits you</em>',
   L: 'Learn the field, get help on a specific question, or go further after one of the free tools. Every request starts with a short email, and the quote comes before any work.',
   items: [
    {id: 'learn', ic: 'fam-edu', t: 'Training and sessions', d: 'Learn cybersecurity at your level: the basics, upskilling, preparing for a role or an exam, team workshops.', s: 'Basics, upskilling, teams', go: 'See the formats'},
    {id: 'help', ic: 'conseils', t: 'Help on a specific topic', d: 'A question, a blocker, a decision to make: an outside view and a clear answer, on your own case.', s: 'An outside view on your case', go: 'See the topics'},
    {id: 'offers', ic: 'services', t: 'Free tools and services on quote', d: 'Try one of the site’s free tools first, then get support to see it through.', s: 'Seven offers built on the free tools', go: 'See the seven offers'}
   ]},
  learn: {K: 'Training and sessions', T: 'Learn cybersecurity, <em>at your level</em>',
   L: 'Video sessions to understand the field, improve, or prepare for a next step, with your questions and your examples. The site’s articles, tools and games serve as material.',
   whoT: 'Who it is for',
   who: [
    ['decouvrir', 'Getting started', 'Curious, a student or changing careers: the basics, the vocabulary and a map of the jobs, so you know where to start.'],
    ['outil-labo', 'Upskilling', 'You already work in IT (development, systems, support) and want to build security into your daily work.'],
    ['outil-diagnostic', 'Preparing a next step', 'An interview, a new role or an exam: review the key ideas, practise on real cases and fill the gaps.'],
    ['entreprise', 'Training a team', 'An introduction or an awareness session for your colleagues, built around your tools and habits.']
   ],
   fmtT: 'Three formats',
   fmts: [
    ['1 h', 'One-to-one session', 'One hour by video on the topic of your choice, to unblock a question or take stock.'],
    ['Tailored', 'Multi-session programme', 'A programme built with you around your goal, with exercises between sessions and a review each time.'],
    ['Group', 'Small group or team', 'One session for several people: an introduction, awareness, or a deeper look at one theme.']
   ],
   getT: 'What you get',
   get: ['Clear explanations, at your pace, with your examples.', 'Hands-on practice with the site’s tools and games.', 'A one-page recap after each session.', 'Ways to keep going on your own: resources and next steps.'],
   note: 'These sessions are independent: they award no certification and are not affiliated with any certification body. The format and the fee are agreed by email before the first session.',
   btn: 'Request a session'},
  help: {K: 'Support', T: 'An outside view on <em>your topic</em>',
   L: 'You have a specific question and no time to become a specialist: we work through it together, on your case, and you leave with a written answer.',
   exT: 'Typical topics',
   ex: [
    ['outil-diagnostic', 'Answering a security questionnaire from a client or an insurer'],
    ['outil-mdp', 'Choosing a password manager, a backup or a two-factor solution'],
    ['jeu-config', 'Reviewing a configuration, a policy or a procedure before rolling it out'],
    ['outil-vulns', 'Understanding an alert, a scan report or a suspicious email'],
    ['jeu-ia', 'Setting rules for AI assistants in your team'],
    ['outil-risques', 'Preparing for an audit, an ISO 27001 project or a meeting with a provider']
   ],
   howT: 'How it works',
   how: [['You describe the topic', 'A few lines by email are enough, with no sensitive data.'], ['A working session', 'By video, on your case, with your documents if needed.'], ['A written answer', 'A short summary: what to do, in what order, and why.']],
   btn: 'Describe my topic'},
  needs: [['formation', 'Training and sessions'], ['accomp', 'Help on a specific topic']],
  go: {K: 'Training and support', svc: 'See the services',
   priv: 'The button opens your email app with a pre-filled message. The site sends and stores nothing.',
   art: ['Want to master this topic?', 'A one-hour video session to go over this topic at your level, with your questions. Or support on your own case, on quote.', 'Request a session'],
   tool: ['Need help applying this to your case?', 'The tool stays free. To go further, I can help you on your own case or walk you through the approach in a session, on quote.', 'Discuss my case'],
   game: ['Want to understand what is behind it?', 'A one-hour video session to dig into the ideas behind the game, alone or with your team, at your level. On quote.', 'Request a session'],
   fun: ['Want to learn cybersecurity?', 'Video sessions to get started or improve, at your level, alone or with your team. On quote.', 'Request a session'],
   subjS: 'Session request', subjA: 'Support request', bTopic: 'Topic',
   bLevel: 'My level (beginner, student, changing careers, already in IT…)', bWant: 'What I want to understand or be able to do',
   bFmt: 'Preferred format (one-to-one session, several sessions, group or team)', bCase: 'My context (no sensitive data)', bFrom: 'Sent from the page'},
  nav: {lead: 'Learn cybersecurity, get help, or go further after a free tool. Quotes by email, nothing is stored.', quote: 'Request a quote'},
  up: {
   k: 'Go further', lead: 'The tool stays free and complete. If you would rather have support, two services are available on quote, depending on your context.',
   btn: 'Request a quote', svc: 'See the details on the Services page', contact: 'Get in touch',
   noRes: 'Run the tool first to be able to attach a summary.',
   priv: 'The button opens your email app with a pre-filled email, which you review and send if you wish. The site sends and stores nothing.',
   subj: 'Quote request', bSvc: 'Service', bSum: 'Summary of my result', bNeed: 'My need (to complete)', bFrom: 'Sent from the tool',
   email: {t: 'Get your email domain secured', tool: 'SPF, DKIM and DMARC checker', need: 'mail',
    inc: 'Add the grade and verdicts of my check to the email (without my records or my domain)',
    s: [['I fix it for you', 'I list your sending services, fix SPF, DKIM and DMARC, then move DMARC to p=reject step by step, without blocking your own emails.'],
        ['Detailed report and tailored action plan', 'A commented reading of your records and DMARC reports, the fixes ranked by priority, and a realistic schedule for your team.']]},
   plan: {t: 'A plan that is tailored, reviewed and tested', tool: 'Express incident response plan', need: 'incident',
    inc: 'Add a summary of my plan to the email: size, sector and number of weak points (no names or numbers)',
    s: [['I tailor and review it with you', 'Your plan reviewed with you and fitted to your tools, contracts and providers, with a complete crisis contact list.'],
        ['Detailed report and tailored action plan', 'Your weak points analysed, the first measures to take (backups, two-factor authentication, contracts) and a tabletop exercise to test the plan.']]}
  },
  offersK: 'Free tools and services on quote', offersT: 'Simple offers to help you <em>move forward</em>',
  offersL: 'Each offer builds on a free tool on this site: try it on your own first, then get support if you want to go further.',
  pb: 'The problem', who: 'Who it’s for', get: 'What you get', res: 'The outcome', fmt: 'Typical format', tryTool: 'Try it free:', talk: 'Talk about this need', talkFree: 'Start with the free tool', eduGames: 'the educational games',
  offers: [
   {id: 'diag', ic: 'outil-diagnostic', to: 'outil-diagnostic', t: 'NIST CSF 2.0 maturity assessment',
    d: 'Know where you stand, function by function, and where to start.',
    pb: 'You can’t say, with evidence, where your security stands or where to start.',
    res: 'A prioritised roadmap that leadership can sign off and the team can follow on its own.',
    who: 'Managers and IT leads who want an accurate picture of their security without launching a heavy audit.',
    get: ['A review across the six CSF 2.0 functions, from “Govern” to “Recover”.', 'A level for each function, with what supports it.', 'Three to five priorities, ranked by how much they reduce risk.', 'A short roadmap your team can realistically follow.'],
    fmt: 'A few short video calls, then a walkthrough of the results.'},
   {id: 'vulns', ic: 'outil-vulns', to: 'outil-vulns', t: 'Vulnerability prioritisation',
    d: 'Turn endless scan reports into a clear list of actions.',
    pb: 'Scan reports pile up: hundreds of findings, and no clear rule for deciding what to fix first.',
    res: 'A sorted remediation queue, target timelines and written rules the team applies from one scan to the next.',
    who: 'Teams receiving hundreds of scan findings and unsure where to start.',
    get: ['A triage method suited to your context: exploitation, exposure, criticality, not just the CVSS score.', 'Your current backlog sorted, with target timelines.', 'Written rules: who fixes what, by when, and how a risk is accepted.', 'A few simple metrics to track progress.'],
    fmt: 'A working session on your scan exports (anonymised if you prefer), then a short method note.'},
   {id: 'risques', ic: 'outil-risques', to: 'outil-risques', t: 'Risk analysis and register',
    d: 'Write down what can go wrong, and decide what to tackle first.',
    pb: 'You are asked to show your risks (a client, an insurer, ISO 27001), or simply want a clear view, but nothing is written down yet.',
    res: 'An up-to-date register and treatment plan, with an owner for each action, that you can present and keep alive.',
    who: 'Organisations that need to formalise their risks: a client or insurer request, ISO 27001 preparation, or simply wanting a clear view.',
    get: ['A readable risk register: asset, scenario, likelihood, impact, owner.', 'A matrix showing where to focus effort.', 'A treatment plan (reduce, transfer, avoid, accept) with an owner for each action.', 'A reusable template for updates, in an open format.'],
    fmt: 'Short workshops with the people who know your activities, then a register delivered as a spreadsheet.'},
   {id: 'sensib', ic: 'fam-edu', to: 'jeux-pedagogiques', t: 'Team awareness',
    d: 'Phishing, passwords, AI: the right reflexes, without jargon or blame.',
    pb: 'When it comes to phishing, passwords or AI assistants, everyone does it their own way: there are no shared habits yet.',
    res: 'A team that knows how to spot and report a suspicious message, with a one-page memo to keep the right reflexes.',
    who: 'Small teams, with or without an IT department, who want shared habits.',
    get: ['An interactive workshop built around your tools and the way you work.', 'Spotting and reporting phishing, with fictional examples close to your daily life.', 'Passwords, password managers, two-factor authentication and passkeys.', 'AI at work: what you can hand to an assistant, and what you keep to yourself.'],
    fmt: 'A small-group video workshop, followed by a one-page memo to keep at hand.'},
   {id: 'web', ic: 'outil-entetes', to: 'outil-entetes', t: 'Web hardening: security headers',
    d: 'Ask the browser to protect your visitors, one setting at a time.',
    pb: 'Your site works, but you don’t know whether browser-side protections are in place, or which ones to turn on without breaking anything.',
    res: 'Security headers in place, rolled out gradually and checked, with a configuration you know how to maintain.',
    who: 'People in charge of a company website or a web application.',
    get: ['A review of your security headers: CSP, HSTS, cookies, framing, referrer.', 'A proposed configuration, ready to copy and roll out gradually.', 'Priorities explained, starting with what protects most.', 'A check once the settings are live.'],
    fmt: 'Remote, based on the headers you send me. No intrusive testing.'},
   {id: 'mail', ic: 'outil-email', to: 'outil-email', t: 'Email protection: SPF, DKIM and DMARC',
    d: 'Stop fraudsters from sending emails with your address.',
    pb: 'A fraudster may be able to send emails using your domain, and you don’t know which settings to change without blocking your own emails.',
    res: 'A domain that fraudsters can no longer use as it is, with none of your own emails lost.',
    who: 'Organisations that send invoices, quotes or payment requests by email.',
    get: ['A list of your sending services: email, mailing tool, invoicing software.', 'Fixed SPF, DKIM and DMARC records, ready to publish.', 'A step-by-step move of DMARC to p=reject, reading the reports at each step.', 'A final check and a sheet to keep the right settings.'],
    fmt: 'Remote, from your public DNS records and DMARC reports, with each change explained step by step.'},
   {id: 'incident', ic: 'outil-plan', to: 'outil-plan', t: 'Incident response plan',
    d: 'Know who does what in the first hour of a cyberattack.',
    pb: 'On the day of an attack, nobody knows whom to call, what to unplug, or whom to notify in time.',
    res: 'A one-page plan your team knows and has already tested.',
    who: 'Small organisations without a security team that depend on their email, their files or an IT provider.',
    get: ['Your express plan reviewed and fitted to your tools, contracts and providers.', 'A crisis contact list and a clear alert chain.', 'The weak points to fix first: backups, two-factor authentication, contracts.', 'A tabletop exercise to test the plan with your team.'],
    fmt: 'A video workshop based on the plan the tool generated, then a short exercise.'}
  ],
  stepsK: 'Method', stepsT: 'How it <em>works</em>',
  stepsL: 'Four steps, always the same, so you always know where things stand.',
  steps: [
   ['First conversation', 'A short call to understand your context and what is blocking you. You leave with at least a first lead.'],
   ['Scoping', 'Goals, scope, timeline and the information needed, kept to the strict minimum. A clear written proposal before anything starts.'],
   ['Delivery', 'Workshops, analysis and deliverables, with short check-ins along the way. No surprises at the end.'],
   ['Debrief', 'Plain-language deliverables, presented and explained, with an action plan your team can follow on its own.']
  ],
  engK: 'Commitments', engT: 'What I <em>commit to</em>',
  eng: [
   ['confidentialite', 'Privacy by design', 'I only ask for the information that is useful, never your passwords or admin access. This site has no cookies or trackers, and its tools run in your browser.'],
   ['outil-mdp', 'Confidential exchanges', 'What you share is used only for your request: never sold, never reused, and deleted on request. Need a written commitment? Say so in the first conversation.'],
   ['pro-plain', 'Plain-language deliverables', 'Documents a non-specialist can read, in open formats that you keep and can edit.'],
   ['pro-neutral', 'Independence', 'No product or subscription to sell: recommendations start from your needs, not from a vendor’s catalogue.']
  ],
  faqK: 'FAQ', faqT: 'Before you <em>get started</em>',
  faq: [
   ['Who are these services for?', 'Small and medium-sized businesses, mid-size companies, non-profits, freelancers and IT teams without a full-time security specialist, or who want an outside view on a specific issue. And, for training, anyone who wants to learn cybersecurity: students, people changing careers, IT professionals.'],
   ['Do I need a minimum level for a session?', 'No. The first session starts from what you already know and what you want to reach. Complete beginner or IT professional, the content adapts.'],
   ['Do the sessions prepare for a certification?', 'They help you review the ideas and practise, but they award no certification and are not affiliated with any certification body. The exam is taken with the body concerned.'],
   ['Do I need technical knowledge?', 'No. Conversations and deliverables are designed to be understood by non-specialists. When a technical term is useful, it is explained.'],
   ['What information will you need?', 'The strict minimum, agreed together during scoping. I never ask for passwords or admin access. Exports can be anonymised before you send them.'],
   ['Is this an audit or a certification?', 'No. These services help you take stock and decide what to do; they do not issue any certification. They can, however, help you prepare for an audit or an ISO 27001 project.'],
   ['Aren’t the site’s free tools enough?', 'They are a good starting point, which is why they exist. Support adds your context: your priorities, your constraints, and a second look at what the tools cannot see.'],
   ['How do we work together?', 'Mostly by video call and email. Other arrangements can be discussed during the first conversation.'],
   ['Are we in scope of NIS 2?', 'This site does not give legal advice on your situation. To find out whether your organisation falls within the scope of the NIS 2 directive, check with your national competent authority (ANSSI in France) or a lawyer. The self-assessment and the services described here can, however, help you prepare the expected security measures, such as risk analysis and incident handling.'],
   ['What if we want to carry on on our own?', 'That is the point: deliverables are designed for your team to follow on its own, in open formats that you keep. And the site’s tools stay free, with or without support.']
  ],
  ctaK: 'Contact', ctaT: 'A need, a <em>question</em>?',
  ctaP: 'Describe your context in a few lines: I’ll reply with a first lead and the simplest way to work together.',
  ctaBtn: 'Describe my need', ctaAbout: 'More about me',
  ctaPFree: 'Contact details are coming soon. Meanwhile, the NIST CSF 2.0 self-assessment gives you a first picture, free and without sending anything.',
  ctaFree: 'Start with the self-assessment',
  freeK: 'In the meantime', freeT: 'Start with the free tools',
  freeP: 'Contact details are coming soon. Meanwhile, these tools help you take stock on your own: they run in your browser and send nothing. Keep the self-assessment report: it will be useful for a first conversation.',
  freeSvc: 'See the services', freeGo: 'Open the tool',
  mailShow: 'Show email address', mailCopy: 'Copy address', mailCopied: 'Address copied to the clipboard.',
  mailCopyFail: 'Automatic copying did not work: select the address and copy it with Ctrl+C (or Cmd+C).',
  mailHint: 'The address appears when you click, to make automated harvesting by bots harder.',
  liOpen: 'View LinkedIn profile', ghOpen: 'View GitHub profile',
  bandK: 'Services', bandT: 'Learn, get help, secure your organisation',
  bandP: 'Sessions to learn cybersecurity at your level, support on your specific questions, and services on quote built on the site’s free tools.',
  bandBtn: 'Explore the services',
  qT: 'Request a quote',
  qL: 'Prepare your request here: your email app opens with a pre-filled email that you review and send yourself.',
  qNeed: 'Type of need', qPick: 'Choose…', qOther: 'Something else, or not sure yet',
  qSize: 'Size of your organisation',
  qSizes: ['Not specified', '1 person', '2 to 10 people', '11 to 50 people', '51 to 250 people', 'More than 250 people'],
  qMsg: 'Your message', qMsgPh: 'Your context, what you want to achieve, your timeline…',
  qCount: n => `${n} / ${MSG_MAX} characters (at least ${MSG_MIN})`,
  qSend: 'Prepare the email',
  qPriv: 'Nothing is sent or stored by this site: the form builds a “mailto:” link in your browser and opens your email app. No cookies, no storage, no network request.',
  qErrNeed: 'Choose a type of need.', qErrShort: `Your message is too short: at least ${MSG_MIN} characters.`, qErrLong: `Your message is too long: at most ${MSG_MAX} characters.`,
  qOk: 'Your email app should open with the pre-filled email. If nothing happens, use this link or write directly to',
  qOpen: 'Open the pre-filled email',
  qSubj: 'Quote request', qBodyNeed: 'Type of need', qBodySize: 'Organisation size', qBodyFrom: 'Sent from the Contact page of',
  legalK: 'Legal information', updated: 'Last updated:',
  note: 'These pages describe how the site actually works on the date shown. They are provided for information: the site owner checks and completes them as needed.',
  pubNone: 'Publisher: the site owner (contact details on the <a href="#contact">Contact</a> page when provided).',
  pubName: 'Publisher and editor in charge:', pubCity: 'City:', pubMail: 'Email:',
  mT: 'Legal notice', mL: 'Who publishes this site, who hosts it, and what to know when using it.',
  mSec: [
   ['Publisher', '@pub'],
   ['Hosting', '<p>This is a static site (HTML, CSS and JavaScript files, no application server) hosted by <strong>GitHub Pages</strong>, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States. GitHub stores the site’s files and serves them to visitors. According to its own privacy policy, GitHub may log visitors’ IP addresses for security purposes; the publisher has no access to these logs.</p><p>The optional public game leaderboard is stored in a <strong>Supabase</strong> database (Supabase, Inc.), which may also host some article images.</p>'],
   ['Intellectual property', '<p>The texts, illustrations, tools and games on this site are original works. Unless stated otherwise, reproducing them requires the publisher’s permission. The Inter, Instrument Serif and JetBrains Mono fonts are hosted on the site and distributed under the SIL Open Font License 1.1. The frameworks and trademarks mentioned (NIST, OWASP, PCI DSS, ISO, etc.) belong to their owners.</p>'],
   ['Content and liability', '<p>The content is educational. The examples given (companies, addresses, “DEMO-…” flaws) are fictional. The tools give general guidance: they replace neither an audit nor advice tailored to your situation. Links to other sites are offered for further reading; those sites have their own terms and privacy rules.</p>'],
   ['Personal data', '<p>The site sets no cookies and uses no trackers. Details are in the <a href="#confidentialite">privacy policy</a>.</p>']
  ],
  pT: 'Privacy policy', pL: 'In short: no cookies, no trackers, no analytics. Your settings and results stay in your browser.',
  pSum: [['No cookies', 'The site sets none, neither for itself nor for anyone else.'], ['No trackers', 'No analytics, no advertising, no social media buttons.'], ['Everything stays with you', 'The tools run in your browser, and so do your settings and results.'], ['Optional leaderboard', 'Only if you publish a score: a nickname, a score, a game, a date.']],
  pSumLbl: 'In short',
  pSec: [
   ['Controller', '@pub'],
   ['What the site does not do', '<ul><li>No cookies, no analytics, no advertising.</li><li>No script, font or image loaded from a third-party service: everything is served by the site itself, and a Content Security Policy (CSP) blocks the rest.</li><li>No account to create, no sign-up.</li><li>What you type into the tools (a password being tested, pasted headers, etc.) is processed in your browser and never sent.</li></ul>'],
   ['What stays in your browser', '<p>The site uses your browser’s local storage (localStorage) only for your preferences and your own results. This data never leaves your device and cannot be read by the publisher. It stays until you clear it, with the button below or in your browser settings.</p>@keys'],
   ['Public game leaderboard (optional)', '<p>At the end of the Data snake, Code breaker and Security memory games, you can publish your score. Only if you choose to, the site sends to the Supabase database: the <strong>nickname</strong> you type (1 to 20 characters, shown publicly), the <strong>score</strong> and the <strong>game</strong>; the database adds the <strong>date</strong>. Nothing else: no email, no account. Choose a nickname that does not identify you.</p><p>Retention: the database is set up for an automatic clean-up every night; scores older than 90 days are deleted, and only the top 100 scores per game are kept. Legal basis: your choice to publish.</p>'],
   ['Technical connections', '<p>To display the site, your browser connects to GitHub Pages; to read the leaderboard and some images, it may also connect to the site’s Supabase database. Like any server, these services receive the connection’s IP address and technical details (browser, page requested). GitHub states that it keeps the IP addresses of GitHub Pages visitors for security reasons. The site itself makes no use of this data. To learn more: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer">GitHub’s privacy statement</a>, <a href="https://supabase.com/privacy" rel="noopener noreferrer">Supabase’s privacy policy</a>.</p>'],
   ['Feedback and suggestion buttons', '<p>The “Was this page helpful?” and “Suggest this topic” buttons open a pre-filled GitHub page. The site itself sends nothing: you decide, on GitHub, whether to publish anything. What you publish there is public and subject to GitHub’s terms of service and privacy statement.</p>'],
   ['Contact by email', '<p>When an address is shown on the Contact page and you write, your message and address are used only to reply to you: they are never sold or used for marketing. The quote request form sends nothing itself: it prepares an email in your email app, which you send if you wish.</p>'],
   ['Your rights', '@rights'],
   ['Changes', '@upd']
  ],
  rights: '<p>You can ask to access, correct or delete data about you, and object to its processing. You can also contact the data protection authority in your country (in France, the CNIL).</p>',
  rightsMail: '<p><strong>Leaderboard:</strong> a published score cannot be deleted from the site. Write to the address below with the game, the nickname and the approximate date: the entry will be removed.</p>',
  rightsNoMail: '<p><strong>Leaderboard:</strong> a published score cannot be deleted from the site. Requests are made by email, to the address on the <a href="#contact">Contact</a> page when one is provided; in any case, scores are deleted automatically after 90 days.</p>',
  rightsLocal: '<p><strong>Local storage:</strong> you clear it yourself, at any time, with the button above.</p>',
  upd: d => `<p>This policy may change along with the site. Last updated: ${d}.</p>`,
  kCols: ['Key', 'What it is for', 'In this browser'], kYes: 'present', kNo: 'absent',
  keys: {
   'cyber-theme': 'Chosen theme (Night, Day, Terminal or Auto).',
   'cyber-lang': 'Chosen language (French or English).',
   'cyber-risques-v1': 'Your risk register (“Risk register and matrix” tool).',
   'cyber-risques-modifie': 'Records that you edited the example register.',
   'cyber-vulns-injectees': 'The fictional flaws injected into the vulnerability sandbox.',
   'cyber-diag': 'Your answers to the NIST CSF 2.0 self-assessment, and the organisation name if you typed one.',
   'cyber-morpion': 'Your tic-tac-toe wins, draws and losses.',
   'cyber-serpent': 'Your Data snake record.',
   'cyber-cassecode': 'Your Code breaker record.',
   'cyber-memoire': 'Your Security memory record.',
   'cyber-config-record': 'Your “Spot the misconfiguration” record.',
   'cyber-ia-record': 'Your “AI assistant: safe or trapped?” record.'
  },
  kOther: 'Another site setting.',
  kClear: 'Clear this site’s data from this browser', kConfirm: 'Confirm clearing', kCancel: 'Cancel',
  kAsk: 'Theme, language, risk register, self-assessment answers and records will be cleared from this browser.',
  kDone: n => n ? `Done: ${n} item${n > 1 ? 's' : ''} cleared.` : 'There was nothing to clear.',
  kNone: 'This browser currently keeps no data from this site.',
  kCount: n => `This browser currently keeps ${n} item${n > 1 ? 's' : ''} from this site.`,
  pageT: {services: 'Services for professionals', mentions: 'Legal notice', privacy: 'Privacy'}
 }
};
/* ---------- prix de départ, profil, délai de réponse, exemple de livrable (16 déc.) ---------- */
const NB = ' ';
Object.assign(TX.fr, {
  delay: 'Réponse sous 24 à 48\u00a0h ouvrées',
  from: 'À partir de',
  eur: n => `${n}${NB}$${NB}HT`,
  hrs: h => `environ ${String(h).replace('.', ',')}${NB}h de travail`,
  priceNote: 'Prix indicatifs, le prix final est confirmé sur le devis. Les prix sont hors taxes, en dollars américains, et pensés pour les particuliers, TPE et PME, débutants ou de niveau intermédiaire : un tarif de base de 10 à 12\u00a0$ de l’heure, multiplié par le temps estimé pour chaque service. Le devis est gratuit et précède tout travail. Aucun paiement en ligne.',
  learnP: [[10, 'la séance d’une heure'], [50, 'les cinq séances d’une heure'], [30, 'la séance de deux heures, jusqu’à dix personnes, préparation comprise']],
  helpP: [15, 'la session de travail d’une heure, avec sa réponse écrite'],
  offerP: {diag: 50, vulns: 60, risques: 70, sensib: 30, web: 20, mail: 30, incident: 40},
  upP: {email: [30, 20], plan: [30, 40]},
  me: {K: 'Qui vous accompagne', T: 'Le métier derrière <em>ces services</em>',
   role: 'Ingénieur en cybersécurité, spécialiste de la gestion des vulnérabilités',
   sub: 'Lead d’un centre d’opérations vulnérabilités (VOC)',
   voc: 'Un VOC (Vulnerability Operations Center) est l’équipe qui organise la détection des failles, décide lesquelles corriger en premier et suit leur correction avec les équipes concernées.',
   p: 'C’est cette méthode que je vous transmets, adaptée à votre taille et à votre niveau : partir de ce qui est réellement exploité et exposé, décider vite, et garder une trace claire de ce qui reste à faire.',
   pts: [
    ['outil-vulns', 'Des priorités fondées sur le risque réel', 'Ce qui est exploité et exposé à Internet passe avant le score affiché par un scanner.'],
    ['pro-plain', 'Des explications sans jargon', 'Chaque recommandation dit quoi faire, dans quel ordre et pourquoi, pour une personne non spécialiste.'],
    ['pro-fast', 'Réponse sous 24 à 48\u00a0h ouvrées', 'Chaque email reçoit un premier retour : une piste, une proposition de rendez-vous ou la bonne ressource.']
   ],
   note: 'Ces services sont personnels et ne représentent aucune organisation.'},
  ex: {K: 'Exemple de livrable', T: 'À quoi ressemble <em>un rapport</em>',
   L: 'Un extrait du livrable « Priorisation des vulnérabilités », pour voir concrètement ce que vous recevez. Tout est inventé : l’entreprise, les systèmes et les chiffres.',
   stamp: 'Exemple fictif',
   docT: 'Priorisation des vulnérabilités : synthèse',
   ctx: 'Entreprise fictive de 30 personnes (négoce), un scan externe et un scan interne.',
   kpis: [['412', 'alertes reçues des scanners'], ['9', 'actions retenues'], ['3', 'à traiter sous 7 jours']],
   tblCap: 'Extrait : 5 actions sur 9, de la plus urgente à la moins urgente',
   cols: ['Priorité', 'Constat', 'Pourquoi maintenant', 'Action recommandée', 'Délai'],
   rows: [
    ['P1', 'Passerelle VPN exposée sur Internet, dans une version vulnérable', 'La faille est exploitée activement : elle figure au catalogue KEV de la CISA', 'Appliquer le correctif de l’éditeur, puis relire les journaux de connexion des 30 derniers jours', '48 h'],
    ['P1', 'Quatre comptes de messagerie sans double authentification, dont celui de la comptabilité', 'Cible classique de la fraude au virement', 'Activer la double authentification sur tous les comptes', '7 jours'],
    ['P1', 'Sauvegardes du serveur de fichiers modifiables depuis les postes de travail', 'Un rançongiciel chiffrerait aussi les sauvegardes', 'Garder une copie hors ligne ou non modifiable, puis tester une restauration', '7 jours'],
    ['P2', 'Serveur de fichiers dont le système n’est plus maintenu par l’éditeur', 'Plus aucun correctif de sécurité ne sera publié', 'Planifier la migration ; en attendant, limiter son accès aux seuls postes qui en ont besoin', '30 jours'],
    ['P3', '318 alertes de faible gravité sur des services internes', 'Services non exposés à Internet, failles non exploitées à ce jour', 'Les traiter avec les mises à jour habituelles et les revoir chaque trimestre', '90 jours']
   ],
   whyT: 'Pourquoi le score seul ne suffit pas',
   why: 'Une faille notée 9,8 sur un serveur interne isolé peut attendre davantage qu’une faille notée 7,5 qui est exploitée activement sur un équipement exposé à Internet. Le rapport classe donc selon l’exploitation, l’exposition et l’importance du système, et pas seulement selon le score CVSS.',
   kT: 'Suivi proposé',
   kL: ['Part des actions P1 terminées dans le délai', 'Nombre de systèmes qui ne reçoivent plus de correctifs', 'Délai moyen entre la détection et la correction'],
   foot: 'Exemple fictif : l’entreprise, les systèmes et les chiffres sont inventés pour illustrer le format. Les vrais rapports restent confidentiels et ne sont jamais publiés.',
   btn: 'Recevoir ce type de rapport', see: 'Voir un exemple de rapport'},
  faqPlus: [
   ['Combien coûtent les services ?', 'Chaque service affiche un prix hors taxes « à partir de », pensé pour les particuliers, TPE et PME : le calcul part d’un tarif de base de 10 à 12\u00a0$\u00a0HT de l’heure, multiplié par le temps estimé. Par exemple 10\u00a0$\u00a0HT pour une session d’une heure, ou 15\u00a0$\u00a0HT pour une session de travail sur votre sujet avec sa réponse écrite. Le tarif final dépend de votre contexte et il est confirmé par un devis gratuit, avant tout travail. Il n’y a aucun paiement en ligne.'],
   ['Sous quel délai répondez-vous ?', 'Sous 24 à 48\u00a0h ouvrées après réception de votre email, avec une première piste ou une proposition de rendez-vous.']
  ]
});
Object.assign(TX.en, {
  delay: 'Reply within one to two business days',
  from: 'From',
  eur: n => `$${n} excl. tax`,
  hrs: h => `about ${h} hour${h === 1 ? '' : 's'} of work`,
  priceNote: 'Indicative prices; the final price is confirmed on the quote. Prices exclude tax, are in US dollars, and are designed for individuals and small businesses, beginners or intermediate: a base rate of $10 to $12 an hour, multiplied by the estimated time for each service. The quote is free and comes before any work. No online payment.',
  learnP: [[10, 'per one-hour session'], [50, 'for five one-hour sessions'], [30, 'per two-hour session, up to ten people, preparation included']],
  helpP: [15, 'for a one-hour working session and its written answer'],
  offerP: {diag: 50, vulns: 60, risques: 70, sensib: 30, web: 20, mail: 30, incident: 40},
  upP: {email: [30, 20], plan: [30, 40]},
  me: {K: 'Who you work with', T: 'The job behind <em>these services</em>',
   role: 'Cybersecurity engineer, specialised in vulnerability management',
   sub: 'Lead of a vulnerability operations centre (VOC)',
   voc: 'A VOC (Vulnerability Operations Center) is the team that organises how vulnerabilities are found, decides which ones to fix first and follows up on the fixes with the teams involved.',
   p: 'That is the method I pass on to you, fitted to your size and level: start from what is actually exploited and exposed, decide quickly, and keep a clear record of what is left to do.',
   pts: [
    ['outil-vulns', 'Priorities based on real risk', 'What is exploited and exposed to the internet comes before the score a scanner shows.'],
    ['pro-plain', 'Explanations without jargon', 'Every recommendation says what to do, in what order and why, for a non-specialist.'],
    ['pro-fast', 'Reply within one to two business days', 'Every email gets a first answer: a lead, a meeting proposal or the right resource.']
   ],
   note: 'These services are personal and do not represent any organisation.'},
  ex: {K: 'Sample deliverable', T: 'What <em>a report</em> looks like',
   L: 'An excerpt from the “Vulnerability prioritisation” deliverable, so you can see exactly what you receive. Everything is made up: the company, the systems and the figures.',
   stamp: 'Fictional example',
   docT: 'Vulnerability prioritisation: summary',
   ctx: 'Fictional 30-person company (wholesale trade), one external and one internal scan.',
   kpis: [['412', 'alerts from the scanners'], ['9', 'actions selected'], ['3', 'to handle within 7 days']],
   tblCap: 'Excerpt: 5 actions out of 9, from most to least urgent',
   cols: ['Priority', 'Finding', 'Why now', 'Recommended action', 'Deadline'],
   rows: [
    ['P1', 'VPN gateway exposed to the internet, running a vulnerable version', 'The flaw is actively exploited: it is listed in the CISA KEV catalogue', 'Apply the vendor patch, then review the last 30 days of connection logs', '48 h'],
    ['P1', 'Four email accounts without two-factor authentication, including the accounting team’s', 'A classic target for payment fraud', 'Turn on two-factor authentication for every account', '7 days'],
    ['P1', 'File server backups can be modified from the workstations', 'Ransomware would encrypt the backups too', 'Keep an offline or immutable copy, then test a restore', '7 days'],
    ['P2', 'File server running an operating system the vendor no longer supports', 'No more security patches will be released', 'Plan the migration; meanwhile, limit access to the workstations that need it', '30 days'],
    ['P3', '318 low-severity alerts on internal services', 'Services not internet-facing, flaws not exploited so far', 'Handle them with the usual updates and review them every quarter', '90 days']
   ],
   whyT: 'Why the score alone is not enough',
   why: 'A flaw rated 9.8 on an isolated internal server can wait longer than a flaw rated 7.5 that is actively exploited on internet-facing equipment. The report therefore ranks by exploitation, exposure and how important the system is, not just by the CVSS score.',
   kT: 'Suggested tracking',
   kL: ['Share of P1 actions completed on time', 'Number of systems that no longer get patches', 'Average time from detection to fix'],
   foot: 'Fictional example: the company, the systems and the figures are made up to show the format. Real reports stay confidential and are never published.',
   btn: 'Get this kind of report', see: 'See a sample report'},
  faqPlus: [
   ['How much do the services cost?', 'Each service shows a “from” price excluding tax, designed for individuals and small businesses: it starts from a base rate of $10 to $12 an hour, multiplied by the estimated time. For example $10 excl. tax for a one-hour session, or $15 excl. tax for a working session on your topic with its written answer. The final price depends on your context and is confirmed by a free quote before any work starts. There is no online payment.'],
   ['How quickly do you reply?', 'Within one to two business days after receiving your email, with a first lead or a meeting proposal.']
  ]
});
TX.fr.faq.splice(1, 0, ...TX.fr.faqPlus); TX.en.faq.splice(1, 0, ...TX.en.faqPlus);

ICONS['pro-fast'] = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
{ const F = TX.fr, E = TX.en, e = n => n + NB + '$' + NB + 'HT';
  F.fam.L = 'Apprendre le domaine, vous faire aider sur une question précise, ou aller plus loin après un outil gratuit. Chaque demande commence par un email court ; chaque service affiche un prix de départ, confirmé par un devis gratuit avant tout travail.';
  E.fam.L = 'Learn the field, get help on a specific question, or go further after one of the free tools. Every request starts with a short email; each service shows a starting price, confirmed by a free quote before any work starts.';
  F.learn.note = F.learn.note.replace('Le format et le tarif sont convenus par email avant la première séance.', 'Le format et le tarif final sont confirmés par email avant la première séance.');
  E.learn.note = E.learn.note.replace('The format and the fee are agreed by email before the first session.', 'The format and the final fee are confirmed by email before the first session.');
  F.go.art[1] = `Une session d’une heure en visio pour reprendre ce sujet à votre niveau, avec vos questions, à partir de ${e(10)}. Ou un accompagnement sur votre propre cas, à partir de ${e(15)}.`;
  F.go.tool[1] = `L’outil reste gratuit. Pour aller plus loin, je peux vous accompagner sur votre cas (à partir de ${e(15)}) ou vous expliquer la démarche en session (à partir de ${e(10)}).`;
  F.go.game[1] = `Une session d’une heure en visio pour approfondir les notions du jeu, seul ou en équipe, à votre niveau. À partir de ${e(10)}.`;
  F.go.fun[1] = `Des sessions en visio pour débuter ou progresser, à votre niveau, seul ou en équipe. À partir de ${e(10)} la séance.`;
  E.go.art[1] = 'A one-hour video session to go over this topic at your level, with your questions, from $10 excl. tax. Or support on your own case, from $15 excl. tax.';
  E.go.tool[1] = 'The tool stays free. To go further, I can help you on your own case (from $15 excl. tax) or walk you through the approach in a session (from $10 excl. tax).';
  E.go.game[1] = 'A one-hour video session to dig into the ideas behind the game, alone or with your team, at your level. From $10 excl. tax.';
  E.go.fun[1] = 'Video sessions to get started or improve, at your level, alone or with your team. From $10 excl. tax per session.';
  F.go.priv += ' ' + F.delay + '.'; E.go.priv += ' ' + E.delay + '.';
  F.up.lead = 'L’outil reste gratuit et complet. Si vous préférez être accompagné, deux services sont proposés, chacun avec un prix de départ et un devis gratuit selon votre contexte.';
  E.up.lead = 'The tool stays free and complete. If you would rather have support, two services are available, each with a starting price and a free quote for your context.';
  F.bandP = `Des sessions pour apprendre la cyber à votre niveau dès ${e(10)}, un accompagnement sur vos questions précises, et des services sur devis à partir des outils gratuits du site.`;
  E.bandP = 'Sessions to learn cybersecurity at your level from $10 excl. tax, support on your specific questions, and services on quote built on the site’s free tools.';
  F.nav.lead = `Apprendre la cyber, vous faire aider ou aller plus loin après un outil gratuit. Sessions dès ${e(10)}, ${F.delay.toLowerCase()}.`;
  E.nav.lead = 'Learn cybersecurity, get help, or go further after a free tool. Sessions from $10 excl. tax, reply within one to two business days.';
  F.ctaP += ' Ni mot de passe ni accès administrateur. ' + F.delay + '.'; E.ctaP += ' No passwords, no admin access. ' + E.delay + '.';
  F.qL += ' ' + F.delay + '.'; E.qL += ' ' + E.delay + '.';
}
const CACHE = {};
const tx = k => { const l = L(); CACHE[l] = CACHE[l] || (l === 'fr' ? deep(TX.fr) : TX.en); return CACHE[l][k]; };

/* libellé du type « Page » dans la recherche */
UI.fr.typ.page = 'Page'; UI.en.typ.page = 'Page';

/* ---------- pièces communes ---------- */
const toolName = id => { const x = (CY.t('tools') || []).find(r => r[0] === id); return x ? x[1] : tx('eduGames'); };
const secH = (k, tt, l, id) => `<div class="sec-h"><div><span class="kicker">${k}</span><h2 id="${id}">${tt}</h2>${l ? `<p class="lead">${l}</p>` : ''}</div></div>`;
const crumbFix = (html, name) => html.replace(/(<span aria-current="page">)[^<]*(<\/span>)/, `$1${esc(name)}$2`);
const tarif = () => S('tarif');
const priceTag = (n, unit) => n ? `<p class="pr-tag"><span>${tx('from')}</span>${NB}<b>${tx('eur')(n)}</b>${unit ? ` <small>${esc(unit)}</small>` : ''}</p>` : '';
const priceNote = () => `<p class="note pr-note">${svgi('mentions-legales')}<span>${esc(tx('priceNote'))}</span></p>`;

/* ---------- #services ---------- */
let pendingNeed = '', pendingSec = '';
const SEC = {learn: 'sv-learn', help: 'sv-help', offers: 'sv-offers', ex: 'sv-ex', me: 'sv-me'};
const needBtn = (need, label, cls) => email()
  ? `<a class="btn ${cls}" href="#contact" data-need="${need}">${label} <span class="arrow" aria-hidden="true">→</span></a>`
  : `<a class="btn ${cls}" href="#contact">${label} <span class="arrow" aria-hidden="true">→</span></a>`;
function famNav(){
  const F = tx('fam');
  return `<section class="pro-sec pro-fam-s" aria-labelledby="pro-fm">${secH(F.K, F.T, F.L, 'pro-fm')}
   <ul class="pro-fam">${F.items.map((f, k) => `<li><a class="pf-card" href="#services" data-to="${SEC[f.id]}">${icon(f.ic)}<span class="pf-n" aria-hidden="true">${String.fromCharCode(65 + k)}</span><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p><span class="pf-go">${esc(f.go)} <span class="arrow" aria-hidden="true">↓</span></span></a></li>`).join('')}</ul></section>`;
}
function learnSec(){
  const X = tx('learn');
  return `<section class="pro-sec pro-learn" id="${SEC.learn}" aria-labelledby="pro-lr" tabindex="-1">${secH(X.K, X.T, X.L, 'pro-lr')}
   <h3 class="pl-sub">${X.whoT}</h3>
   <ul class="pl-who">${X.who.map(([ic, h, d]) => `<li>${icon(ic)}<h4>${esc(h)}</h4><p>${esc(d)}</p></li>`).join('')}</ul>
   <h3 class="pl-sub">${X.fmtT}</h3>
   <ol class="pl-fmt">${X.fmts.map(([tag, h, d], k) => `<li><span class="pl-tag mono">${esc(tag)}</span><h4>${esc(h)}</h4><p>${esc(d)}</p>${priceTag(...tx('learnP')[k])}</li>`).join('')}</ol>${priceNote()}
   <div class="pl-foot"><div><h3 class="pl-sub">${X.getT}</h3><ul class="po-get">${X.get.map(g => `<li>${svgi('pro-check')}<span>${esc(g)}</span></li>`).join('')}</ul></div>
   <div class="pl-act">${needBtn('formation', X.btn, 'glow')}<p class="note">${svgi('mentions-legales')}<span>${esc(X.note)}</span></p></div></div></section>`;
}
function helpSec(){
  const X = tx('help');
  return `<section class="pro-sec pro-help" id="${SEC.help}" aria-labelledby="pro-hp" tabindex="-1">${secH(X.K, X.T, X.L, 'pro-hp')}
   <div class="ph-g"><div><h3 class="pl-sub">${X.exT}</h3><ul class="ph-ex">${X.ex.map(([ic, d]) => `<li>${svgi(ic)}<span>${esc(d)}</span></li>`).join('')}</ul></div>
   <div><h3 class="pl-sub">${X.howT}</h3><ol class="ph-how">${X.how.map(([h, d], k) => `<li><span class="ps-dot" aria-hidden="true">${k + 1}</span><div><h4>${esc(h)}</h4><p>${esc(d)}</p></div></li>`).join('')}</ol>
   ${priceTag(...tx('helpP'))}<div class="btns">${needBtn('accomp', X.btn, 'glow')}</div></div></div></section>`;
}
function exSec(){
  const X = tx('ex');
  return `<section class="pro-sec pro-ex" id="${SEC.ex}" aria-labelledby="pro-ex" tabindex="-1">${secH(X.K, X.T, X.L, 'pro-ex')}
   <article class="ex-doc" aria-labelledby="ex-dt"><span class="ex-stamp">${esc(X.stamp)}</span>
    <header class="ex-h">${icon('outil-vulns')}<div><h3 id="ex-dt">${esc(X.docT)}</h3><p class="muted">${esc(X.ctx)}</p></div></header>
    <ul class="ex-kpi">${X.kpis.map(([n, l]) => `<li><b class="mono">${n}</b><span>${esc(l)}</span></li>`).join('')}</ul>
    <div class="ex-tw" role="region" aria-labelledby="ex-cap" tabindex="0"><table class="ex-t" role="table"><caption id="ex-cap">${esc(X.tblCap)}</caption>
     <thead role="rowgroup"><tr role="row">${X.cols.map(c => `<th scope="col" role="columnheader">${esc(c)}</th>`).join('')}</tr></thead>
     <tbody role="rowgroup">${X.rows.map(([p, ...r]) => `<tr role="row"><th scope="row" role="rowheader"><span class="ex-p ex-${p.toLowerCase()}">${p}</span></th>${r.map((c, i) => `<td role="cell" data-l="${esc(X.cols[i + 1])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="ex-g"><div class="ex-why"><h4>${esc(X.whyT)}</h4><p>${esc(X.why)}</p></div>
     <div><h4>${esc(X.kT)}</h4><ul class="po-get">${X.kL.map(g => `<li>${svgi('pro-check')}<span>${esc(g)}</span></li>`).join('')}</ul></div></div>
    <p class="note ex-foot">${svgi('mentions-legales')}<span>${esc(X.foot)}</span></p>
   </article>
   <div class="btns ex-b">${needBtn('vulns', X.btn, 'glow')}</div></section>`;
}
function meSec(){
  const X = tx('me');
  return `<section class="pro-sec pro-me" id="${SEC.me}" aria-labelledby="pro-me" tabindex="-1">${secH(X.K, X.T, '', 'pro-me')}
   <div class="me-g"><div class="me-card">${icon('outil-vulns')}<p class="me-role">${esc(X.role)}</p><p class="me-sub">${esc(X.sub)}</p><p class="me-voc">${esc(X.voc)}</p><p>${esc(X.p)}</p><p class="note">${esc(X.note)}</p></div>
   <ul class="me-pts">${X.pts.map(([ic, h, d]) => `<li>${svgi(ic)}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ul></div></section>`;
}
function services(){
  const nom = SITE_().nom, price = tarif(), mail = email(), reach = hasContact(), aboutOk = !!(nom || S('bio'));
  const top = crumbFix(head(tx('K'), tx('T'), tx('lead') + (nom ? ` <span class="pro-by">${tx('by')} ${esc(nom)}.</span>` : ''), 'services'), tx('crumb'));
  const offers = tx('offers').map((o, k) => `<article class="pro-offer" aria-labelledby="po-${o.id}">
    <header class="po-h">${icon(o.ic)}<span class="po-n" aria-hidden="true">0${k + 1}</span><h3 id="po-${o.id}">${esc(o.t)}</h3><p class="po-d">${esc(o.d)}</p>${priceTag(tx('offerP')[o.id], tx('hrs')(tx('offerP')[o.id] / 10))}</header>
    <dl class="po-b"><div class="po-pb"><dt>${tx('pb')}</dt><dd>${esc(o.pb)}</dd></div>
    <div><dt>${tx('who')}</dt><dd>${esc(o.who)}</dd></div>
    <div><dt>${tx('get')}</dt><dd><ul class="po-get">${o.get.map(g => `<li>${svgi('pro-check')}<span>${esc(g)}</span></li>`).join('')}</ul></dd></div>
    <div class="po-res"><dt>${tx('res')}</dt><dd>${esc(o.res)}</dd></div>
    <div><dt>${tx('fmt')}</dt><dd>${esc(o.fmt)}</dd></div></dl>${o.id === 'vulns' ? `<p class="po-ex"><a href="#services" data-to="${SEC.ex}">${svgi('outil-vulns')}<span>${tx('ex').see}</span> <span class="arrow" aria-hidden="true">↓</span></a></p>` : ''}
    <footer class="po-f"><a class="po-tool" href="#${o.to}"><small>${tx('tryTool')}</small> <span>${svgi(o.to === 'jeux-pedagogiques' ? 'fam-edu' : o.to)}${esc(toolName(o.to))}&nbsp;<span class="arrow" aria-hidden="true">→</span></span></a>${mail
      ? `<a class="btn alt po-talk" href="#contact" data-need="${o.id}" aria-describedby="po-${o.id}">${tx('talk')}</a>`
      : `<a class="btn alt po-talk" href="#${o.to}" aria-describedby="po-${o.id}">${tx('talkFree')}</a>`}</footer>
  </article>`).join('');
  return top + `<div class="wrap pro">
  <ul class="pro-chips fade-up d3" aria-label="${tx('chipsLbl')}">${[...tx('chips'), tx('delay')].map((c, k) => `<li${k === 4 ? ' class="pc-fast"' : ''}>${svgi(['pro-neutral', 'pro-local', 'confidentialite', 'pro-plain', 'pro-fast'][k])}${c}</li>`).join('')}</ul>
  ${ppBand()}${famNav()}${learnSec()}${helpSec()}
  <section class="pro-sec" id="${SEC.offers}" aria-labelledby="pro-of" tabindex="-1">${secH(tx('offersK'), tx('offersT'), tx('offersL'), 'pro-of')}<div class="pro-offers">${offers}</div>${priceNote()}</section>
  ${exSec()}${meSec()}
  <section class="pro-sec" aria-labelledby="pro-st">${secH(tx('stepsK'), tx('stepsT'), tx('stepsL'), 'pro-st')}
   <ol class="pro-steps rv">${tx('steps').map(([h, p], k) => `<li style="--i:${k}"><span class="ps-dot" aria-hidden="true">${k + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>
  <section class="pro-sec" aria-labelledby="pro-en">${secH(tx('engK'), tx('engT'), '', 'pro-en')}
   <ul class="pro-eng">${tx('eng').map(([ic, h, p]) => `<li>${icon(ic)}<h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></section>
  <section class="pro-sec" aria-labelledby="pro-fq">${secH(tx('faqK'), tx('faqT'), '', 'pro-fq')}
   <div class="pro-faq">${tx('faq').map(([q, a]) => `<details><summary><span>${q}</span></summary><div class="pf-a"><p>${a}</p></div></details>`).join('')}</div></section>
  <div class="cta pro-cta rv"><span class="kicker">${tx('ctaK')}</span><h2>${tx('ctaT')}</h2><p>${reach ? tx('ctaP') : tx('ctaPFree')}</p>${price ? `<p class="pro-price"><strong>${CY.t('price')}</strong> ${esc(price)}</p>` : ''}<div class="btns">${reach
    ? `<a class="btn glow" href="#contact">${tx('ctaBtn')} <span class="arrow">→</span></a>`
    : `<a class="btn glow" href="#outil-diagnostic">${tx('ctaFree')} <span class="arrow">→</span></a>`}${aboutOk ? `<a class="btn alt" href="#a-propos">${tx('ctaAbout')}</a>` : ''}</div></div>
  </div>`;
}
const goSec = (id, smooth) => {
  const el = document.getElementById(id); if (!el) return;
  el.scrollIntoView({behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto', block: 'start'});
  el.focus({preventScroll: true});
};
function initServices(){
  const m = $('#main');
  m.querySelectorAll('[data-need]').forEach(a => a.addEventListener('click', () => { pendingNeed = a.dataset.need; }));
  /* les ancres # sont réservées au routeur : on fait défiler jusqu’à la famille sans changer l’adresse */
  m.querySelectorAll('.pro-fam [data-to], .po-ex [data-to]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goSec(a.dataset.to, true); }));
  if (pendingSec){ const id = SEC[pendingSec]; pendingSec = ''; if (id) setTimeout(() => goSec(id, false), 0); }
  m.querySelectorAll('.pro-cta .btn.glow').forEach(a => a.addEventListener('click', () => { pendingNeed = ''; }));
}
/* présélection du besoin depuis une autre page (ex. : résultats de l’auto-diagnostic → Contact) */
const NEEDS = () => [...tx('needs').map(([id, t]) => ({id, t})), ...tx('offers')];
CY.proNeed = id => { pendingNeed = NEEDS().some(o => o.id === id) ? id : ''; };
/* lien vers une famille de la page Services (menu, accueil, encadrés) : data-svc="learn|help|offers" */
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-svc]'); if (a && SEC[a.dataset.svc]){ pendingSec = a.dataset.svc; if (location.hash === '#services'){ e.preventDefault(); const id = SEC[pendingSec]; pendingSec = ''; goSec(id, true); } } });

/* ---------- encadré « services sur devis » sous un outil gratuit (vérificateur email, plan d’incident)
   L’outil reste complet. Le bouton prépare un email (mailto:) ; le résumé du résultat n’y est ajouté
   que si le visiteur coche la case. Rien n’est envoyé ni enregistré par le site. ---------- */
function upMail(to, kind, k, sum){
  const U = tx('up'), O = U[kind], fr = L() === 'fr', c = fr ? ' : ' : ': ', svc = O.s[k][0];
  const subj = `${U.subj}${c}${svc} (${O.tool})`;
  const body = [`${U.bSvc}${c}${svc}`, '', ...(sum ? [`${U.bSum}${c}`, sum, ''] : []), `${U.bNeed}${c}`, '', '', '--', `${U.bFrom} ${fr ? '« ' + O.tool + ' »' : '“' + O.tool + '”'}, ${S('nomSite')}`].join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
}
CY.proUpMail = upMail;
CY.proOffer = kind => {
  const U = tx('up'), O = U[kind]; if (!O) return '';
  const m = email(), id = 'up-' + kind;
  return `<section class="po-up" id="${id}" data-kind="${kind}" aria-labelledby="${id}-h">
   ${CY.ppBox(true)}<div class="po-up-h"><span class="kicker">${U.k}</span><h2 id="${id}-h">${O.t}</h2><p>${U.lead}</p></div>
   <ul class="po-up-l">${O.s.map(([t, d], k) => `<li class="po-up-c"><h3>${svgi(k ? 'outil-diagnostic' : 'pro-check')}<span>${t}</span></h3><p>${d}</p>${priceTag((tx('upP')[kind] || [])[k], (tx('upP')[kind] || [])[k] ? tx('hrs')(tx('upP')[kind][k] / 10) : '')}${m
     ? `<a class="btn ${k ? 'alt' : 'glow'} po-up-go" href="#contact" data-k="${k}" aria-describedby="${id}-priv">${U.btn} <span class="arrow" aria-hidden="true">→</span></a>`
     : `<a class="btn ${k ? 'alt' : 'glow'}" href="#contact" data-need="${O.need}">${U.contact} <span class="arrow" aria-hidden="true">→</span></a>`}</li>`).join('')}</ul>
   ${m ? `<label class="po-up-inc"><input type="checkbox" id="${id}-inc" disabled aria-describedby="${id}-nores"><span>${O.inc}</span></label><p class="note po-up-nores" id="${id}-nores">${U.noRes}</p>` : ''}
   <p class="note po-up-priv" id="${id}-priv">${svgi('confidentialite')}<span>${U.priv}</span></p>
   <p class="po-up-svc"><a href="#services" data-need="${O.need}">${U.svc} <span class="arrow" aria-hidden="true">→</span></a></p>
  </section>`;
};
/* get() renvoie le résumé du résultat (texte court) ou '' tant qu’il n’y en a pas */
CY.proOfferBind = (root, get) => {
  const box = root && root.querySelector('.po-up'); if (!box) return;
  const kind = box.dataset.kind, inc = box.querySelector('input[type=checkbox]'), nores = box.querySelector('.po-up-nores');
  const pt = box.querySelector('.pp-tool');
  const sync = () => { const has = !!get(); if (pt) pt.hidden = !has; if (!inc) return; inc.disabled = !has; if (!has) inc.checked = false; if (nores) nores.hidden = has; };
  box._sync = sync; sync();
  box.querySelectorAll('[data-need]').forEach(a => a.addEventListener('click', () => { pendingNeed = a.dataset.need; }));
  box.querySelectorAll('.po-up-go').forEach(a => a.addEventListener('click', ev => {
    const to = email(); if (!to) return;
    ev.preventDefault();
    location.href = upMail(to, kind, +a.dataset.k, inc && inc.checked ? String(get() || '').slice(0, 600) : '');
  }));
};
CY.proOfferSync = root => { const box = (root || document).querySelector('.po-up'); if (box && box._sync) box._sync(); };

/* ---------- accueil : bandeau compact (appelé par home() dans app.js) ---------- */
CY.proBand = () => `<section class="band pro-band-s" aria-labelledby="pro-band-h"><div class="wrap"><div class="pro-band rv">
  ${icon('services')}<div class="pb-t"><span class="kicker">${tx('bandK')}</span><h2 id="pro-band-h">${tx('bandT')}</h2><p>${tx('bandP')}</p>
  <ul class="pb-list pb-fam">${tx('fam').items.map(f => `<li><a href="#services" data-svc="${f.id}">${svgi(f.ic)}<span><b>${esc(f.t)}</b><small>${esc(f.s)}</small></span></a></li>`).join('')}</ul></div>
  <div class="pb-acts"><a class="btn glow pb-go" href="#services">${tx('bandBtn')} <span class="arrow">→</span></a>${ppBtn('alt')}</div></div></div></section>`;

/* ---------- email affiché au clic ----------
   L’adresse n’est jamais écrite dans le HTML de la page : le bouton l’assemble au clic
   (partie locale + domaine, lus dans SITE.email), puis affiche un lien mailto: et un bouton « Copier ».
   Limite : l’adresse reste lisible dans data.js ; cela freine seulement les robots qui lisent les pages. */
let mailN = 0;
const mailWidget = () => { if (!email()) return ''; const n = ++mailN; return `<div class="pro-mail" data-mail><button type="button" class="alt pm-show" aria-expanded="false" aria-controls="pm-o-${n}" aria-describedby="pm-h-${n}">${svgi('email')}<span>${tx('mailShow')}</span></button><div class="pm-out" id="pm-o-${n}" hidden></div><p class="pm-h" id="pm-h-${n}">${tx('mailHint')}</p><p class="pm-st" role="status" aria-live="polite"></p></div>`; };
function bindMail(root){
  (root || document).querySelectorAll('[data-mail]').forEach(box => {
    const show = box.querySelector('.pm-show'), out = box.querySelector('.pm-out'), st = box.querySelector('.pm-st');
    if (!show || show.dataset.bound) return;
    show.dataset.bound = '1';
    show.addEventListener('click', () => {
      const m = email(); if (!m) return;
      const at = m.lastIndexOf('@'), parts = [m.slice(0, at), m.slice(at + 1)], addr = parts.join('@');
      out.textContent = '';
      const a = document.createElement('a'); a.className = 'pm-addr'; a.href = 'mailto:' + addr; a.textContent = addr;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'alt pm-copy'; c.textContent = tx('mailCopy');
      c.addEventListener('click', () => {
        const ok = () => { st.textContent = tx('mailCopied'); };
        const fail = () => { st.textContent = tx('mailCopyFail'); const r = document.createRange(); r.selectNodeContents(a); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(ok, fail); else fail();
      });
      out.append(a, c);
      out.hidden = false;
      show.setAttribute('aria-expanded', 'true');
      show.hidden = true;
      const h = box.querySelector('.pm-h'); if (h) h.hidden = true;
      a.focus();
    });
  });
}

/* ---------- #contact : coordonnées, demande de devis (si SITE.email est renseigné),
   ou, sans aucune coordonnée, un point de départ utile vers les outils gratuits ---------- */
const FREE_TOOLS = ['outil-diagnostic', 'outil-plan', 'outil-email', 'outil-entetes', 'outil-risques'];
function freeStart(){
  const rows = CY.t('tools') || [];
  const cards = FREE_TOOLS.map(id => rows.find(r => r[0] === id)).filter(Boolean);
  return `<section class="pro-free" aria-labelledby="pf-h"><span class="kicker">${tx('freeK')}</span><h2 id="pf-h">${tx('freeT')}</h2><p class="lead">${tx('freeP')}</p>
   <ul class="pf-tools">${cards.map(([id, n, d]) => `<li><a href="#${id}">${icon(id)}<b>${esc(n)}</b><small>${esc(d)}</small><span class="pf-go">${tx('freeGo')} <span class="arrow" aria-hidden="true">→</span></span></a></li>`).join('')}</ul>
   <div class="btns"><a class="btn alt" href="#services">${tx('freeSvc')} <span class="arrow" aria-hidden="true">→</span></a></div></section>`;
}
function contactView(){
  const t = CY.t, li = linkedin(), gh = github(), bare = u => u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  const items = [
    email() ? ['email', 'Email', mailWidget()] : null,
    li ? ['linkedin', 'LinkedIn', `<a href="${esc(li)}" rel="noopener noreferrer" aria-label="${esc(tx('liOpen'))}">${esc(bare(li))}</a>`] : null,
    gh ? ['github', 'GitHub', `<a href="${esc(gh)}" rel="noopener noreferrer" aria-label="${esc(tx('ghOpen'))}">${esc(bare(gh))}</a>`] : null
  ].filter(Boolean);
  return head(t('coK'), t('coT'), items.length ? t('coL') : '', 'contact') +
  `<div class="wrap pro-contact">${items.length ? `<p class="pc-delay">${svgi('pro-fast')}<span>${pp('safe')} ${tx('delay')}.</span></p><div class="three">${items.map(([ic, h, b]) => `<div class="panelbox">${icon(ic)}<h3>${h}</h3><div class="pc-v">${b}</div></div>`).join('')}</div>` : freeStart()}
  <div class="box"><h3>${svgi('conseils')} ${t('coTips')}</h3><ol>${t('coTipsL').map(x => `<li>${x}</li>`).join('')}</ol></div></div>`;
}
function quoteForm(){
  const m = email(); if (!m) return '';
  const opts = NEEDS().map(o => `<option value="${o.id}">${esc(o.t)}</option>`).join('') + `<option value="autre">${tx('qOther')}</option>`;
  return `<section class="wrap pro-quote-w" aria-labelledby="q-h"><form class="pro-quote" id="q-form" novalidate>
   <div class="pq-head">${icon('email')}<div><h2 id="q-h">${tx('qT')}</h2><p class="muted">${tx('qL')}</p></div></div>
   <div class="form">
    <label>${tx('qNeed')}<select id="q-need" required aria-describedby="q-err"><option value="">${tx('qPick')}</option>${opts}</select></label>
    <label>${tx('qSize')}<select id="q-size">${tx('qSizes').map((s, k) => `<option value="${k}">${s}</option>`).join('')}</select></label>
    <label class="full">${tx('qMsg')}<textarea id="q-msg" rows="6" maxlength="${MSG_MAX}" required placeholder="${esc(tx('qMsgPh'))}" aria-describedby="q-count q-err"></textarea></label>
   </div>
   <p class="note pq-count" id="q-count">${tx('qCount')(0)}</p>
   <p class="pq-err" id="q-err" role="alert"></p>
   <div class="btns"><button type="submit" class="glowb" id="q-go">${tx('qSend')} <span class="arrow" aria-hidden="true">→</span></button></div>
   <p class="pq-priv">${svgi('confidentialite')}<span>${tx('qPriv')}</span></p>
   <div class="pq-ok" id="q-ok" hidden></div>
  </form></section>`;
}
/* Construit le lien mailto: : sujet et corps encodés (RFC 6068, retours à la ligne en %0D%0A). */
function mailto(to, need, size, msg){
  const subj = `${tx('qSubj')} : ${need}`.replace(/ :/, L() === 'fr' ? ' :' : ':');
  const body = [`${tx('qBodyNeed')}${L() === 'fr' ? ' : ' : ': '}${need}`, `${tx('qBodySize')}${L() === 'fr' ? ' : ' : ': '}${size}`, '', msg.replace(/\r?\n/g, '\r\n'), '', '--', `${tx('qBodyFrom')} ${S('nomSite')}`].join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
}
CY.proMailto = mailto;
function initQuote(){
  const f = $('#q-form'); if (!f) return;
  const need = $('#q-need'), size = $('#q-size'), msg = $('#q-msg'), err = $('#q-err'), cnt = $('#q-count'), ok = $('#q-ok');
  if (pendingNeed && need.querySelector(`option[value="${pendingNeed}"]`)) need.value = pendingNeed;
  pendingNeed = '';
  const count = () => { cnt.textContent = tx('qCount')(msg.value.trim().length); };
  msg.addEventListener('input', () => { count(); if (msg.getAttribute('aria-invalid')) check(false); });
  need.addEventListener('change', () => { if (need.getAttribute('aria-invalid')) check(false); });
  function check(focus){
    const n = msg.value.trim().length, e = [];
    need.toggleAttribute('aria-invalid', !need.value); if (!need.value) e.push([need, tx('qErrNeed')]);
    const bad = n < MSG_MIN ? tx('qErrShort') : n > MSG_MAX ? tx('qErrLong') : '';
    msg.toggleAttribute('aria-invalid', !!bad); if (bad) e.push([msg, bad]);
    [need, msg].forEach(x => { if (x.hasAttribute('aria-invalid')) x.setAttribute('aria-invalid', 'true'); });
    err.textContent = e.map(x => x[1]).join(' ');
    if (e.length && focus) e[0][0].focus();
    return !e.length;
  }
  f.addEventListener('submit', ev => {
    ev.preventDefault();
    if (!check(true)){ ok.hidden = true; return; }
    const to = email(); if (!to) return;
    const o = NEEDS().find(x => x.id === need.value), nd = o ? o.t : tx('qOther');
    const url = mailto(to, nd, tx('qSizes')[+size.value] || tx('qSizes')[0], msg.value.trim().slice(0, MSG_MAX));
    ok.innerHTML = `<p>${tx('qOk')} <a href="mailto:${esc(to)}">${esc(to)}</a>.</p><a class="btn alt" id="q-link" href="${esc(url)}">${svgi('email')} ${tx('qOpen')}</a>`;
    ok.hidden = false;
    location.href = url;
  });
  count();
}
CY.route('contact', () => contactView() + quoteForm(), () => { bindMail($('#main')); initQuote(); });

/* ---------- pages légales ---------- */
function publisher(){
  const s = SITE_(), m = email(), city = S('ville');
  if (!s.nom) return `<p>${tx('pubNone')}</p>`;
  return `<p><strong>${tx('pubName')}</strong> ${esc(s.nom)}</p>${city ? `<p>${tx('pubCity')} ${esc(city)}</p>` : ''}${m ? `<div class="lg-mail"><p>${tx('pubMail')}</p>${mailWidget()}</div>` : ''}`;
}
const PREFIX = 'cyber-';
const siteKeys = () => { const out = []; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out.push(k); } } catch(e){} return out; };
function keysTable(){
  const K = tx('keys'), have = siteKeys(), extra = have.filter(k => !K[k]).sort(), cols = tx('kCols');
  const row = (k, d) => `<tr><td><code>${esc(k)}</code></td><td>${esc(d)}</td><td><span class="pk-st ${have.includes(k) ? 'on' : ''}">${have.includes(k) ? tx('kYes') : tx('kNo')}</span></td></tr>`;
  return `<div class="pk" id="pk"><div class="scroll-x"><table class="pk-t stack"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${Object.entries(K).map(([k, d]) => row(k, d)).join('')}${extra.map(k => row(k, tx('kOther'))).join('')}</tbody></table></div>
   <p class="pk-n" id="pk-n" role="status">${have.length ? tx('kCount')(have.length) : tx('kNone')}</p>
   <div class="btns pk-b" id="pk-b"><button type="button" class="alt" id="pk-clear"${have.length ? '' : ' disabled'}>${tx('kClear')}</button></div></div>`;
}
function legalPage(kind){
  const priv = kind === 'privacy', secs = tx(priv ? 'pSec' : 'mSec'), m = email();
  const fill = h => h === '@pub' ? publisher() : h === '@keys' ? keysTable() : h === '@upd' ? tx('upd')(UPDATED[L()]) : h === '@rights' ? tx('rights') + (m ? tx('rightsMail') + mailWidget() : tx('rightsNoMail')) + tx('rightsLocal') : h.replace('@keys', keysTable());
  const top = head(tx('legalK'), tx(priv ? 'pT' : 'mT'), tx(priv ? 'pL' : 'mL'), priv ? 'confidentialite' : 'mentions-legales');
  const toc = secs.map(([h], i) => `<li><a href="#${priv ? 'confidentialite' : 'mentions-legales'}" data-to="lg-${i}">${h}</a></li>`).join('');
  return top + `<div class="wrap legal">
   <p class="lg-upd mono fade-up d3">${tx('updated')} <time datetime="2026-12-15">${UPDATED[L()]}</time></p>
   ${priv ? `<ul class="lg-sum" aria-label="${tx('pSumLbl')}">${tx('pSum').map(([h, p], k) => `<li>${icon(['confidentialite', 'pro-notrack', 'pro-local', 'jeux'][k])}<h2 class="lg-sum-h">${h}</h2><p>${p}</p></li>`).join('')}</ul>` : ''}
   <div class="lg-g"><nav class="lg-toc" aria-label="${tx(priv ? 'pT' : 'mT')}"><ol>${toc}</ol></nav>
   <div class="lg-body">${secs.map(([h, b], i) => `<section class="lg-s" aria-labelledby="lg-${i}"><h2 id="lg-${i}" tabindex="-1"><span class="lg-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${h}</h2>${fill(b)}</section>`).join('')}
   <p class="note lg-note">${svgi('mentions-legales')}<span>${tx('note')}</span></p></div></div>
   </div>`;
}
function initLegal(){
  const m = $('#main');
  bindMail(m);
  /* sommaire : les ancres # sont réservées au routeur, on fait défiler jusqu’à la section sans changer l’adresse */
  m.querySelectorAll('.lg-toc a[data-to]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const h = document.getElementById(a.dataset.to); if (!h) return;
    h.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    h.focus({preventScroll: true});
  }));
  const btn = $('#pk-clear'); if (!btn) return;
  let armed = false;
  const box = $('#pk-b'), note = $('#pk-n');
  btn.addEventListener('click', () => {
    if (!armed){
      armed = true;
      box.innerHTML = `<p class="pk-ask" id="pk-ask">${tx('kAsk')}</p><button type="button" class="danger" id="pk-yes" aria-describedby="pk-ask">${tx('kConfirm')}</button><button type="button" class="alt" id="pk-no">${tx('kCancel')}</button>`;
      $('#pk-yes').focus();
      $('#pk-no').addEventListener('click', () => { CY.render(true); setTimeout(() => { const b = $('#pk-clear'); if (b) b.focus(); }, 0); });
      $('#pk-yes').addEventListener('click', () => {
        const keys = siteKeys();
        keys.forEach(k => { try { localStorage.removeItem(k); } catch(e){} });
        const n = keys.length;
        CY.render(true);
        setTimeout(() => { const p = $('#pk-n'); if (p){ p.textContent = tx('kDone')(n); p.focus(); } }, 0);
      });
    }
  });
  if (note) note.tabIndex = -1;
}
CY.route('services', services, initServices);
CY.route('mentions-legales', () => legalPage('mentions'), initLegal);
CY.route('confidentialite', () => legalPage('privacy'), initLegal);

/* ---------- menu principal : « Services » avec ses trois familles (appelé par chrome() dans app.js) ---------- */
CY.proNav = () => { const N = tx('nav');
  return `<div class="nav-item nav-pro"><a href="#services">${CY.t('navPro')}</a><div class="mega"><div class="mega-in"><div class="mega-lead"><span class="kicker">${svgi('services')}${CY.t('navPro')}</span><p>${N.lead}</p><a class="link-arrow" href="#premier-point" tabindex="-1">${pp('book')} <span class="arrow">→</span></a><a class="link-arrow" href="#contact" tabindex="-1">${N.quote} <span class="arrow">→</span></a></div>
   <ul>${tx('fam').items.map(f => `<li><a href="#services" data-svc="${f.id}">${svgi(f.ic)}<span><b>${esc(f.t)}</b><small>${esc(f.s)}</small></span></a></li>`).join('')}</ul></div></div></div>`; };

/* ---------- menu mobile : bloc « Services » placé en tête (appelé par chrome() dans app.js) ---------- */
CY.proSheet = () => `<div class="sheet-g sheet-svc"><a class="sheet-h sheet-pro" href="#services">${CY.t('navPro')} <span class="arrow">→</span></a><p class="ss-lead">${tx('nav').lead}</p><a class="ss-pp" href="#premier-point">${svgi('pro-fast')}<span>${pp('book')}</span> <span class="arrow">→</span></a>
   <ul>${tx('fam').items.map(f => `<li><a href="#services" data-svc="${f.id}">${svgi(f.ic)}<span><b>${esc(f.t)}</b><small>${esc(f.s)}</small></span></a></li>`).join('')}</ul></div>`;

/* ---------- encadré « Formation et accompagnement » sous chaque article, outil et jeu
   Le bouton prépare un email (mailto:) au clic, avec le titre de la page ; rien n’est envoyé ni enregistré.
   Absent sous le vérificateur email et le plan d’incident, qui ont déjà leur encadré « services sur devis ». ---------- */
const GO_SKIP = ['outil-email', 'outil-plan'];
const goKind = h => h.startsWith('article-') ? 'art' : h.startsWith('outil-') ? 'tool' : (CY.t('fun') || []).some(r => r[0] === h) ? 'fun' : 'game';
CY.svcGo = h => {
  if (!/^(article-|outil-|jeu-)/.test(h) || GO_SKIP.includes(h)) return '';
  const G = tx('go'), k = goKind(h), [tt, p, b1] = G[k], m = email();
  return `<section class="wrap svc-go" data-kind="${k}" aria-labelledby="sg-h"><div class="sg-in">
   ${icon(k === 'tool' ? 'conseils' : 'fam-edu')}<div class="sg-t"><span class="kicker">${G.K}</span><h2 id="sg-h">${tt}</h2><p>${p}</p>${m ? `<p class="note sg-priv">${svgi('confidentialite')}<span>${G.priv}</span></p>` : ''}</div>
   <div class="btns sg-b"><a class="btn glow sg-go" href="#contact" data-need="${k === 'tool' ? 'accomp' : 'formation'}">${b1} <span class="arrow" aria-hidden="true">→</span></a><a class="btn alt" href="#services" data-svc="${k === 'tool' ? 'help' : 'learn'}">${G.svc}</a></div>
  </div></section>`;
};
function goMail(to, k, title){
  const G = tx('go'), fr = L() === 'fr', c = fr ? ' : ' : ': ', tool = k === 'tool';
  const subj = `${tool ? G.subjA : G.subjS}${c}${title}`;
  const q = s => fr ? '« ' + s + ' »' : '“' + s + '”';
  const body = [`${G.bTopic}${c}${title}`, '', `${tool ? G.bCase : G.bLevel}${c}`, '', '', `${G.bWant}${c}`, '', '', `${G.bFmt}${c}`, '', '', '--', `${G.bFrom} ${q(title)}, ${S('nomSite')}`].join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
}
CY.proGoMail = goMail;
CY.hooks.push(() => {
  const box = document.querySelector('#main .svc-go'); if (!box) return;
  const go = box.querySelector('.sg-go');
  go.addEventListener('click', ev => {
    pendingNeed = go.dataset.need;
    const to = email(); if (!to) return;
    ev.preventDefault();
    const h1 = document.querySelector('#main h1'), title = (h1 ? h1.textContent : document.title).replace(/\s+/g, ' ').trim().slice(0, 140);
    location.href = goMail(to, box.dataset.kind, title);
  });
});


/* ---------- #premier-point : offre d'appel « Premier point cyber » (45 min, à partir de 8 $ HT)
   Le bouton prépare un email (mailto:) au clic ; rien n'est envoyé ni enregistré par le site. ---------- */
const PPX = {
 fr: {K: 'Offre de lancement', T: 'Premier point cyber', crumb: 'Premier point cyber',
  lead: '45\u00a0minutes pour savoir où vous en êtes et par quoi commencer.',
  sub: 'Une séance en visio, à votre niveau et sans jargon. Vous repartez avec un document court et des priorités claires.',
  price: 8, unit: 'la séance de 45\u00a0minutes en visio',
  launch: 'Offre de lancement, réservée aux dix premières demandes. Au-delà, le prix est confirmé sur devis, sur la base des prix de la page Services.',
  pNote: 'Prix indicatifs, le prix final est confirmé sur le devis. Prix hors taxes, en dollars américains. Aucun paiement en ligne.',
  safe: 'Ni mot de passe ni accès administrateur.',
  colsK: 'Deux formules', colsT: 'Choisissez votre formule', lookT: 'Ce qu’on regarde ensemble', delivT: 'Ce que vous recevez',
  cols: [
   {id: 'part', ic: 'pro-local', t: 'Pour un particulier', who: 'Vous voulez protéger vos comptes, vos appareils et vos proches, sans devenir spécialiste.',
    look: ['Vos comptes importants : messagerie, banque, réseaux sociaux', 'Mots de passe, double authentification et sauvegardes', 'Les arnaques qui vous visent le plus', 'Les appareils de la maison'],
    deliv: 'Un plan sur quatre semaines, tenu sur une page : une action simple par semaine.', btn: 'Réserver pour moi', v: 'particulier'},
   {id: 'tpe', ic: 'services', t: 'Pour une TPE ou une PME', who: 'Vous dirigez ou gérez une petite structure et vous voulez savoir par où commencer.',
    look: ['La messagerie et la fraude au virement', 'Les sauvegardes et la reprise après un incident', 'Les accès, les comptes partagés et les départs', 'Ce que vos clients ou votre assureur vous demandent'],
    deliv: 'Une note d’une à deux pages avec vos trois priorités, classées selon le risque.', btn: 'Réserver pour ma structure', v: 'TPE ou PME'}
  ],
  howK: 'Déroulé', howT: 'Avant, pendant, après',
  how: [['Avant', 'Vous m’écrivez quelques lignes : votre objectif, votre échéance et vos créneaux préférés. Aucune donnée sensible.'],
   ['Pendant', '45\u00a0minutes en visio : on fait le tour de votre situation avec vos mots, puis on classe ce qui compte vraiment.'],
   ['Après', 'Vous recevez votre document par email, avec les prochaines étapes. Vous choisissez librement la suite.']],
  notT: 'Ce qui n’est pas inclus',
  not: ['Pas d’audit technique ni de test sur vos systèmes', 'Pas d’accès à vos ordinateurs, à vos comptes ou à vos serveurs', 'Pas de correction pendant la séance : elle peut faire l’objet d’une offre sur devis', 'Aucune certification ni garantie de conformité'],
  faqK: 'Questions', faqT: 'Questions fréquentes',
  faq: [['Que se passe-t-il après les 45\u00a0minutes ?', 'Vous recevez votre document par email. Vous pouvez appliquer les priorités par vous-même, revenir pour une session d’une heure, ou demander un devis pour l’une des offres. Rien ne vous engage.'],
   ['Faut-il préparer quelque chose ?', 'Seulement quelques lignes par email : votre objectif, votre échéance et vos créneaux. Ne joignez ni mot de passe, ni capture d’écran avec des données personnelles.'],
   ['Comment se passe le paiement ?', 'Il n’y a aucun paiement en ligne. Le prix final est confirmé sur le devis, envoyé par email avant la séance.']],
  book: 'Réserver un Premier point cyber', back: 'Voir tous les services',
  subj: 'Premier point cyber', bV: 'Formule', bGoal: 'Mon objectif', bDue: 'Mon échéance', bSlots: 'Créneaux préférés (soir, week-end, autre)', bFrom: 'Envoyé depuis la page « Premier point cyber »,',
  priv: 'Le bouton ouvre votre messagerie avec un email prérempli. Rien n’est envoyé ni enregistré par le site.',
  bandK: 'Nouveau', bandT: 'Premier point cyber', bandP: '45\u00a0minutes en visio pour savoir où vous en êtes et par quoi commencer, avec un document court à la clé.',
  toolH: 'Besoin d’aide pour lire ce résultat ?', toolP: 'Relisons-le ensemble en 45\u00a0minutes.', toolGo: 'Voir le Premier point cyber'},
 en: {K: 'Launch offer', T: 'First cyber check-up', crumb: 'First cyber check-up',
  lead: '45 minutes to see where you stand and where to start.',
  sub: 'A video session at your level, without jargon. You leave with a short document and clear priorities.',
  price: 8, unit: 'per 45-minute video session',
  launch: 'Launch offer for the first ten requests. After that, the price is confirmed on a quote, based on the prices on the Services page.',
  pNote: 'Indicative prices; the final price is confirmed on the quote. Prices exclude tax and are in US dollars. No online payment.',
  safe: 'No passwords, no admin access.',
  colsK: 'Two options', colsT: 'Pick your option', lookT: 'What we look at together', delivT: 'What you receive',
  cols: [
   {id: 'part', ic: 'pro-local', t: 'For individuals', who: 'You want to protect your accounts, your devices and your family without becoming an expert.',
    look: ['Your key accounts: email, banking, social media', 'Passwords, two-factor authentication and backups', 'The scams most likely to target you', 'The devices at home'],
    deliv: 'A four-week plan on one page: one simple action per week.', btn: 'Book for myself', v: 'individual'},
   {id: 'tpe', ic: 'services', t: 'For small businesses', who: 'You run or manage a small organisation and want to know where to start.',
    look: ['Email and payment fraud', 'Backups and recovery after an incident', 'Access, shared accounts and leavers', 'What your clients or your insurer ask of you'],
    deliv: 'A one- to two-page note with your three priorities, ranked by risk.', btn: 'Book for my business', v: 'small business'}
  ],
  howK: 'How it works', howT: 'Before, during, after',
  how: [['Before', 'Write me a few lines: your goal, your deadline and your preferred time slots. No sensitive data.'],
   ['During', '45 minutes by video: we go over your situation in your own words, then sort out what really matters.'],
   ['After', 'You receive your document by email, with the next steps. What comes next is up to you.']],
  notT: 'What is not included',
  not: ['No technical audit or testing of your systems', 'No access to your computers, accounts or servers', 'No fixes during the session: they can be covered by an offer on quote', 'No certification or compliance guarantee'],
  faqK: 'Questions', faqT: 'Frequently asked questions',
  faq: [['What happens after the 45 minutes?', 'You receive your document by email. You can apply the priorities on your own, come back for a one-hour session, or ask for a quote on one of the offers. Nothing commits you.'],
   ['Do I need to prepare anything?', 'Just a few lines by email: your goal, your deadline and your time slots. Do not attach passwords or screenshots with personal data.'],
   ['How does payment work?', 'There is no online payment. The final price is confirmed on the quote, sent by email before the session.']],
  book: 'Book a First cyber check-up', back: 'See all services',
  subj: 'First cyber check-up', bV: 'Option', bGoal: 'My goal', bDue: 'My deadline', bSlots: 'Preferred time slots (evening, weekend, other)', bFrom: 'Sent from the “First cyber check-up” page,',
  priv: 'The button opens your email app with a prefilled message. Nothing is sent or stored by the site.',
  bandK: 'New', bandT: 'First cyber check-up', bandP: '45 minutes by video to see where you stand and where to start, with a short document to take away.',
  toolH: 'Need help reading this result?', toolP: 'Let’s go through it together in 45 minutes.', toolGo: 'See the First cyber check-up'}
};
let PPC = {};
const pp = k => { const l = L(); PPC[l] = PPC[l] || (l === 'fr' ? deep(PPX.fr) : PPX.en); return PPC[l][k]; };
const ppFrom = () => `${tx('from')}${NB}${tx('eur')(pp('price'))}`;
function ppMail(to, v){
  const fr = L() === 'fr', c = fr ? ' : ' : ': ';
  const body = [`${pp('bV')}${c}${v}`, '', `${pp('bGoal')}${c}`, '', '', `${pp('bDue')}${c}`, '', `${pp('bSlots')}${c}`, '', '', '--', `${pp('bFrom')} ${S('nomSite')}`].join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(pp('subj') + c + v)}&body=${encodeURIComponent(body)}`;
}
const ppBtn = (cls, label) => `<a class="btn ${cls} pp-book" href="#premier-point">${label || pp('book')} <span class="arrow" aria-hidden="true">→</span></a>`;
const ppSafe = () => `<p class="pp-safe">${svgi('confidentialite')}<span>${pp('safe')} ${tx('delay')}.</span></p>`;
function premierPoint(){
  const m = email();
  const top = crumbFix(head(pp('K'), pp('T'), pp('lead'), 'services'), pp('crumb'));
  const cols = pp('cols').map(c => `<article class="pp-col" aria-labelledby="pp-${c.id}">
    <header>${icon(c.ic)}<h3 id="pp-${c.id}">${esc(c.t)}</h3><p>${esc(c.who)}</p></header>
    <h4>${pp('lookT')}</h4><ul class="po-get">${c.look.map(g => `<li>${svgi('pro-check')}<span>${esc(g)}</span></li>`).join('')}</ul>
    <h4>${pp('delivT')}</h4><p class="pp-deliv">${svgi('outil-diagnostic')}<span>${esc(c.deliv)}</span></p>
    ${priceTag(pp('price'), pp('unit'))}
    <div class="btns">${m ? `<a class="btn glow pp-go" href="#contact" data-v="${esc(c.v)}">${esc(c.btn)} <span class="arrow" aria-hidden="true">→</span></a>` : `<a class="btn glow" href="#contact">${esc(c.btn)} <span class="arrow" aria-hidden="true">→</span></a>`}</div>
   </article>`).join('');
  return top + `<div class="wrap pro pp">
  <div class="pp-hero fade-up d3"><p class="pp-sub">${esc(pp('sub'))}</p>
   <div class="pp-price">${priceTag(pp('price'), pp('unit'))}<p class="pp-launch">${svgi('pro-fast')}<span>${esc(pp('launch'))}</span></p></div>
   ${ppSafe()}</div>
  <section class="pro-sec" aria-labelledby="pp-c">${secH(pp('colsK'), pp('colsT'), '', 'pp-c')}<div class="pp-cols">${cols}</div>
   <p class="note pr-note">${svgi('mentions-legales')}<span>${esc(pp('pNote'))}</span></p>${m ? `<p class="note pp-priv">${svgi('confidentialite')}<span>${esc(pp('priv'))}</span></p>` : ''}</section>
  <section class="pro-sec" aria-labelledby="pp-h">${secH(pp('howK'), pp('howT'), '', 'pp-h')}
   <ol class="pro-steps rv">${pp('how').map(([h, p], k) => `<li style="--i:${k}"><span class="ps-dot" aria-hidden="true">${k + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></section>
  <section class="pro-sec pp-not" aria-labelledby="pp-n"><h2 id="pp-n" class="pl-sub">${pp('notT')}</h2><ul>${pp('not').map(x => `<li>${svgi('pro-neutral')}<span>${esc(x)}</span></li>`).join('')}</ul></section>
  <section class="pro-sec" aria-labelledby="pp-f">${secH(pp('faqK'), pp('faqT'), '', 'pp-f')}
   <div class="pro-faq">${pp('faq').map(([q, a]) => `<details><summary><span>${q}</span></summary><div class="pf-a"><p>${a}</p></div></details>`).join('')}</div></section>
  <div class="btns pp-end"><a class="btn alt" href="#services">${pp('back')} <span class="arrow" aria-hidden="true">→</span></a></div>
  </div>`;
}
function initPremierPoint(){
  $('#main').querySelectorAll('.pp-go').forEach(a => a.addEventListener('click', ev => {
    const to = email(); if (!to) return;
    ev.preventDefault();
    location.href = ppMail(to, a.dataset.v);
  }));
}
CY.route('premier-point', premierPoint, initPremierPoint);
/* encadré court sous un résultat d'outil (diagnostic, email, plan) */
CY.ppBox = hide => `<aside class="pp-tool" aria-label="${esc(pp('T'))}"${hide ? ' hidden' : ''}><div>${icon('pro-fast')}<div><p class="pp-tool-h">${pp('toolH')}</p><p>${pp('toolP')} <b>${esc(ppFrom())}</b></p></div></div>${ppBtn('alt', pp('toolGo'))}</aside>`;
/* bandeau en haut de la page Services */
const ppBand = () => `<aside class="pp-band" aria-labelledby="pp-band-h"><div class="pb-t"><span class="kicker">${pp('bandK')}</span><h2 id="pp-band-h">${pp('bandT')}</h2><p>${pp('bandP')} <b>${esc(ppFrom())}</b></p></div>${ppBtn('glow')}</aside>`;
CY.ppLabel = () => pp('book');
CY.ppTitle = () => pp('T');

/* ---------- recherche : les pages, avec leur texte ---------- */
CY.PAGES = () => {
  const P = tx('pageT'), strip = h => String(h).replace(/@\w+/g, ' ');
  return [
    ['services', P.services, tx('lead'), [tx('fam').L, ...tx('fam').items.map(f => f.t + ' ' + f.d), tx('learn').L, ...tx('learn').who.map(x => x[1] + ' ' + x[2]), ...tx('learn').fmts.map(x => x[1] + ' ' + x[2]), tx('learn').note, tx('help').L, ...tx('help').ex.map(x => x[1]), tx('offersL'), tx('priceNote'), tx('delay'), tx('ex').L, tx('ex').docT, ...tx('ex').rows.flat(), tx('ex').why, tx('me').role, tx('me').sub, tx('me').voc, tx('me').p, ...tx('offers').map(o => [o.t, o.d, o.pb, o.who, ...o.get, o.res, o.fmt].join(' ')), ...tx('steps').flat(), ...tx('eng').map(x => x[1] + ' ' + x[2]), ...tx('faq').flat(), tx('qT'), tx('qL')].join(' ')],
    ['mentions-legales', P.mentions, tx('mL'), tx('mSec').map(([h, b]) => h + ' ' + strip(b)).join(' ')],
    ['premier-point', pp('T'), pp('lead'), [pp('sub'), pp('launch'), ...pp('cols').map(c => [c.t, c.who, ...c.look, c.deliv].join(' ')), ...pp('how').flat(), ...pp('not'), ...pp('faq').flat()].join(' ')],
    ['confidentialite', P.privacy, tx('pL'), [...tx('pSum').flat(), ...tx('pSec').map(([h, b]) => h + ' ' + strip(b))].join(' ')]
  ];
};
})();
