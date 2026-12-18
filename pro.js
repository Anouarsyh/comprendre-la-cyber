/* =========================================================
   Contact, mentions légales et confidentialité.
   - #contact : coordonnées (email affiché au clic, LinkedIn, GitHub) ;
   - #mentions-legales et #confidentialite : décrivent le fonctionnement réel du site.
   Rien n’est envoyé ni enregistré par ce module : pas de requête réseau, pas de stockage
   (sauf l’effacement, à la demande, des réglages gardés dans ce navigateur).
   Les champs personnels (nom, ville, email) sont masqués tant qu’ils sont vides.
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
const UPDATED = {fr: '18 décembre 2026', en: '18 December 2026'};

/* ---------- icônes (24 × 24, trait seul, même épaisseur et mêmes bouts arrondis que les autres) ---------- */
Object.assign(ICONS, {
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
  mailShow: 'Afficher l’adresse email', mailCopy: 'Copier l’adresse', mailCopied: 'Adresse copiée dans le presse-papiers.',
  mailCopyFail: 'La copie automatique n’a pas fonctionné : sélectionnez l’adresse et copiez-la avec Ctrl+C (ou Cmd+C).',
  mailHint: 'L’adresse s’affiche au clic, pour limiter sa collecte automatique par des robots.',
  liOpen: 'Voir le profil LinkedIn', ghOpen: 'Voir le profil GitHub',
  legalK: 'Informations légales', updated: 'Dernière mise à jour :',
  note: 'Ces pages décrivent le fonctionnement réel du site à la date indiquée. Elles sont données à titre d’information : le propriétaire du site les vérifie et les complète au besoin.',
  pubNone: 'Éditeur : le propriétaire du site (coordonnées sur la page <a href="#contact">Contact</a> lorsqu’elles sont renseignées).',
  pubName: 'Éditeur et responsable de la publication :', pubCity: 'Ville :', pubMail: 'Email :',
  mT: 'Mentions légales', mL: 'Qui publie ce site, qui l’héberge, et ce qu’il faut savoir pour l’utiliser.',
  mSec: [
   ['Éditeur', '@pub'],
   ['Hébergement', '<p>Ce site est un site statique (fichiers HTML, CSS et JavaScript, sans serveur applicatif) hébergé par <strong>GitHub Pages</strong>, un service de GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis. GitHub stocke les fichiers du site et les transmet aux visiteurs. Selon sa propre politique de confidentialité, GitHub peut enregistrer l’adresse IP des visiteurs à des fins de sécurité ; l’éditeur n’a pas accès à ces journaux.</p><p>Le classement public des jeux, facultatif, est stocké dans une base de données <strong>Supabase</strong> (Supabase, Inc.).</p>'],
   ['Propriété intellectuelle', '<p>Les textes, illustrations, outils et jeux de ce site sont des créations originales. Sauf mention contraire, leur reproduction demande l’accord de l’éditeur. Les polices Inter, Instrument Serif et JetBrains Mono sont hébergées sur le site et distribuées sous licence SIL Open Font License 1.1. Les référentiels et marques cités (NIST, OWASP, PCI DSS, ISO, etc.) appartiennent à leurs titulaires.</p>'],
   ['Contenus et responsabilité', '<p>Les contenus ont une visée pédagogique. Les exemples cités (entreprises, adresses, failles « DEMO-… ») sont fictifs. Les outils donnent des indications générales : ils ne remplacent ni un audit ni un avis adapté à votre situation. Les liens vers d’autres sites sont proposés pour aller plus loin ; ces sites ont leurs propres conditions et leurs propres règles de confidentialité.</p>'],
   ['Données personnelles', '<p>Le site ne dépose aucun cookie et n’utilise aucun traceur. Le détail figure dans la <a href="#confidentialite">politique de confidentialité</a>.</p>']
  ],
  pT: 'Politique de confidentialité', pL: 'En bref : pas de cookie, pas de traceur, pas de mesure d’audience. Vos réglages et vos résultats restent dans votre navigateur.',
  pSum: [['Aucun cookie', 'Le site n’en dépose aucun, ni pour lui ni pour un tiers.'], ['Aucun traceur', 'Pas de mesure d’audience, de publicité ni de bouton de réseau social.'], ['Tout reste chez vous', 'Les outils tournent dans votre navigateur ; vos réglages et vos résultats aussi.'], ['Classement facultatif', 'Rien ne part vers la base tant que vous n’affichez pas le classement ou ne publiez pas de score.']],
  pSumLbl: 'En résumé',
  pSec: [
   ['Responsable', '@pub'],
   ['Ce que le site ne fait pas', '<ul><li>Aucun cookie, aucun outil de mesure d’audience, aucune publicité.</li><li>Aucun script, police ou image chargé depuis un service tiers : tout est servi par le site lui-même, et une politique de sécurité du contenu (CSP) bloque le reste.</li><li>Aucun compte à créer, aucune inscription.</li><li>Ce que vous tapez dans les outils (mot de passe testé, en-têtes collés, etc.) est traité dans votre navigateur et n’est jamais envoyé.</li></ul>'],
   ['Ce qui reste dans votre navigateur', '<p>Le site utilise le stockage local de votre navigateur (localStorage) uniquement pour vos préférences et vos propres résultats. Ces données ne quittent pas votre appareil et ne sont pas lisibles par l’éditeur. Elles restent jusqu’à ce que vous les effaciez, avec le bouton ci-dessous ou dans les réglages de votre navigateur.</p><p>Pour la lecture hors ligne, votre navigateur peut aussi garder une copie des pages et des fichiers du site que vous avez déjà ouverts. Cette copie reste sur votre appareil et rien n’est envoyé. Vous pouvez l’effacer dans les réglages de votre navigateur (données des sites).</p>@keys'],
   ['Classement public des jeux (facultatif)', '<p>À la fin des jeux Serpent de données, Casse-code et Mémoire, vous pouvez publier votre score. Seulement si vous le choisissez, le site envoie à la base Supabase : le <strong>pseudo</strong> que vous saisissez (1 à 20 caractères, affiché publiquement), le <strong>score</strong> et le <strong>jeu</strong> ; la base ajoute la <strong>date</strong>. Rien d’autre : ni email, ni compte. Choisissez un pseudo qui ne permet pas de vous identifier.</p><p>Conservation : aucun effacement automatique des scores n’est en place pour le moment. Un score publié reste donc affiché sans limite de durée, jusqu’à ce que vous demandiez son retrait (voir « Vos droits » ci-dessous). Base légale : votre choix de publier.</p>'],
   ['Connexions techniques', '<p>Pour afficher le site, votre navigateur se connecte à GitHub Pages. Il ne se connecte à la base Supabase du site que si vous affichez le classement public d’un jeu (bouton « Afficher le classement ») ou publiez un score : l’ouverture d’une page n’y envoie rien. Comme tout serveur, ces services reçoivent l’adresse IP de la connexion et des informations techniques (navigateur, page demandée). GitHub indique conserver l’adresse IP des visiteurs de GitHub Pages pour des raisons de sécurité. Le site lui-même n’exploite pas ces données. Pour en savoir plus : <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer">déclaration de confidentialité de GitHub</a>, <a href="https://supabase.com/privacy" rel="noopener noreferrer">politique de confidentialité de Supabase</a>.</p>'],
   ['Boutons de retour et de suggestion', '<p>Les boutons « Cette page vous a-t-elle aidé ? » et « Proposer ce sujet » ouvrent une page de GitHub préremplie. Le site n’envoie rien lui-même : c’est vous qui décidez, sur GitHub, de publier ou non. Ce que vous y publiez est public et soumis aux conditions d’utilisation et à la déclaration de confidentialité de GitHub.</p>'],
   ['Contact par email', '<p>Lorsqu’une adresse est indiquée sur la page Contact et que vous écrivez, votre message et votre adresse servent uniquement à vous répondre : ils ne sont ni revendus ni utilisés pour de la prospection.</p>'],
   ['Vos droits', '@rights'],
   ['Modifications', '@upd']
  ],
  rights: '<p>Vous pouvez demander l’accès à des données vous concernant, leur rectification ou leur suppression, et vous opposer à leur traitement. Vous pouvez aussi saisir l’autorité de protection des données de votre pays (en France, la CNIL).</p>',
  rightsMail: '<p><strong>Classement :</strong> un score publié ne peut pas être supprimé depuis le site. Écrivez à l’adresse ci-dessous en indiquant le jeu, le pseudo et la date approximative : l’entrée sera supprimée.</p>',
  rightsNoMail: '<p><strong>Classement :</strong> un score publié ne peut pas être supprimé depuis le site. La demande se fait par email, à l’adresse de la page <a href="#contact">Contact</a> lorsqu’elle est renseignée, en indiquant le jeu, le pseudo et la date approximative.</p>',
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
   'cyber-ia-record': 'Votre record à « Assistant IA : sûr ou piégé ? ».',
   'cyber-verifier-record': 'Votre record à « Vérifier avant d’agir », pour chaque niveau (Vie perso, Travail).',
   'cyber-motsmeles': 'Votre meilleur temps aux « Mots mêlés cyber », pour chaque taille de grille.',
   'cyber-pixels': 'Votre meilleur temps à « Pixels cachés », pour chaque grille résolue.',
   'cyber-cablage-4': 'Votre record de coups au « Câblage réseau », grille 4 × 4.',
   'cyber-cablage-5': 'Votre record de coups au « Câblage réseau », grille 5 × 5.',
   'cyber-cablage-6': 'Votre record de coups au « Câblage réseau », grille 6 × 6.',
   'cyber-cesar': 'Votre meilleur score à la « Roue de César ».',
   'cyber-bits': 'Votre record en mode Chrono à « Bits à bits ».',
   'cyber-quiz': 'Votre meilleur score au quiz de chaque article.',
   'cyber-parcours': 'Les étapes du parcours « Débuter en cyber » que vous avez cochées.',
   'cyber-plan': 'Vos réponses à l’outil « Plan de réponse à incident express ».',
   'cyber-triage-record': 'Votre record à « Trier les failles » : points, menaces bloquées et menaces de la semaine.',
   'cyber-parefeu': 'Votre record à « Pare-feu express », pour chaque mode (Chrono, Zen).',
   'cyber-3d': 'Vos réglages de l’outil « Défenses en 3D » : maquette choisie, couches et mesures activées, vue simple ou 3D.'
  },
  kOther: 'Autre réglage du site.',
  kClear: 'Effacer les données de ce site dans ce navigateur', kConfirm: 'Confirmer l’effacement', kCancel: 'Annuler',
  kAsk: 'Thème, langue, registre des risques, réponses au diagnostic et records seront effacés de ce navigateur.',
  kDone: n => n ? `C’est fait : ${n} élément${n > 1 ? 's' : ''} effacé${n > 1 ? 's' : ''}.` : 'Il n’y avait rien à effacer.',
  kNone: 'Ce navigateur ne garde actuellement aucune donnée de ce site.',
  kCount: n => `Ce navigateur garde actuellement ${n} élément${n > 1 ? 's' : ''} de ce site.`,
  pageT: {mentions: 'Mentions légales', privacy: 'Confidentialité'}
 },
 en: {
  mailShow: 'Show email address', mailCopy: 'Copy address', mailCopied: 'Address copied to the clipboard.',
  mailCopyFail: 'Automatic copying did not work: select the address and copy it with Ctrl+C (or Cmd+C).',
  mailHint: 'The address appears when you click, to make automated harvesting by bots harder.',
  liOpen: 'View LinkedIn profile', ghOpen: 'View GitHub profile',
  legalK: 'Legal information', updated: 'Last updated:',
  note: 'These pages describe how the site actually works on the date shown. They are provided for information: the site owner checks and completes them as needed.',
  pubNone: 'Publisher: the site owner (contact details on the <a href="#contact">Contact</a> page when provided).',
  pubName: 'Publisher and editor in charge:', pubCity: 'City:', pubMail: 'Email:',
  mT: 'Legal notice', mL: 'Who publishes this site, who hosts it, and what to know when using it.',
  mSec: [
   ['Publisher', '@pub'],
   ['Hosting', '<p>This is a static site (HTML, CSS and JavaScript files, no application server) hosted by <strong>GitHub Pages</strong>, a service of GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, United States. GitHub stores the site’s files and serves them to visitors. According to its own privacy policy, GitHub may log visitors’ IP addresses for security purposes; the publisher has no access to these logs.</p><p>The optional public game leaderboard is stored in a <strong>Supabase</strong> database (Supabase, Inc.).</p>'],
   ['Intellectual property', '<p>The texts, illustrations, tools and games on this site are original works. Unless stated otherwise, reproducing them requires the publisher’s permission. The Inter, Instrument Serif and JetBrains Mono fonts are hosted on the site and distributed under the SIL Open Font License 1.1. The frameworks and trademarks mentioned (NIST, OWASP, PCI DSS, ISO, etc.) belong to their owners.</p>'],
   ['Content and liability', '<p>The content is educational. The examples given (companies, addresses, “DEMO-…” flaws) are fictional. The tools give general guidance: they replace neither an audit nor advice tailored to your situation. Links to other sites are offered for further reading; those sites have their own terms and privacy rules.</p>'],
   ['Personal data', '<p>The site sets no cookies and uses no trackers. Details are in the <a href="#confidentialite">privacy policy</a>.</p>']
  ],
  pT: 'Privacy policy', pL: 'In short: no cookies, no trackers, no analytics. Your settings and results stay in your browser.',
  pSum: [['No cookies', 'The site sets none, neither for itself nor for anyone else.'], ['No trackers', 'No analytics, no advertising, no social media buttons.'], ['Everything stays with you', 'The tools run in your browser, and so do your settings and results.'], ['Optional leaderboard', 'Nothing goes to the database until you show the leaderboard or publish a score.']],
  pSumLbl: 'In short',
  pSec: [
   ['Controller', '@pub'],
   ['What the site does not do', '<ul><li>No cookies, no analytics, no advertising.</li><li>No script, font or image loaded from a third-party service: everything is served by the site itself, and a Content Security Policy (CSP) blocks the rest.</li><li>No account to create, no sign-up.</li><li>What you type into the tools (a password being tested, pasted headers, etc.) is processed in your browser and never sent.</li></ul>'],
   ['What stays in your browser', '<p>The site uses your browser’s local storage (localStorage) only for your preferences and your own results. This data never leaves your device and cannot be read by the publisher. It stays until you clear it, with the button below or in your browser settings.</p><p>For offline reading, your browser may also keep a copy of the site’s pages and files that you have already opened. This copy stays on your device and nothing is sent. You can clear it in your browser settings (site data).</p>@keys'],
   ['Public game leaderboard (optional)', '<p>At the end of the Data snake, Code breaker and Security memory games, you can publish your score. Only if you choose to, the site sends to the Supabase database: the <strong>nickname</strong> you type (1 to 20 characters, shown publicly), the <strong>score</strong> and the <strong>game</strong>; the database adds the <strong>date</strong>. Nothing else: no email, no account. Choose a nickname that does not identify you.</p><p>Retention: no automatic deletion of scores is in place at the moment. A published score therefore stays on display with no time limit, until you ask for it to be removed (see “Your rights” below). Legal basis: your choice to publish.</p>'],
   ['Technical connections', '<p>To display the site, your browser connects to GitHub Pages. It only connects to the site’s Supabase database if you show a game’s public leaderboard (the “Show the leaderboard” button) or publish a score: opening a page sends nothing there. Like any server, these services receive the connection’s IP address and technical details (browser, page requested). GitHub states that it keeps the IP addresses of GitHub Pages visitors for security reasons. The site itself makes no use of this data. To learn more: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer">GitHub’s privacy statement</a>, <a href="https://supabase.com/privacy" rel="noopener noreferrer">Supabase’s privacy policy</a>.</p>'],
   ['Feedback and suggestion buttons', '<p>The “Was this page helpful?” and “Suggest this topic” buttons open a pre-filled GitHub page. The site itself sends nothing: you decide, on GitHub, whether to publish anything. What you publish there is public and subject to GitHub’s terms of service and privacy statement.</p>'],
   ['Contact by email', '<p>When an address is shown on the Contact page and you write, your message and address are used only to reply to you: they are never sold or used for marketing.</p>'],
   ['Your rights', '@rights'],
   ['Changes', '@upd']
  ],
  rights: '<p>You can ask to access, correct or delete data about you, and object to its processing. You can also contact the data protection authority in your country (in France, the CNIL).</p>',
  rightsMail: '<p><strong>Leaderboard:</strong> a published score cannot be deleted from the site. Write to the address below with the game, the nickname and the approximate date: the entry will be removed.</p>',
  rightsNoMail: '<p><strong>Leaderboard:</strong> a published score cannot be deleted from the site. Requests are made by email, to the address on the <a href="#contact">Contact</a> page when one is provided, with the game, the nickname and the approximate date.</p>',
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
   'cyber-ia-record': 'Your “AI assistant: safe or trapped?” record.',
   'cyber-verifier-record': 'Your “Check before you act” record, for each level (Personal life, Work).',
   'cyber-motsmeles': 'Your best “Cyber word search” time, for each grid size.',
   'cyber-pixels': 'Your best “Hidden pixels” time, for each grid you solved.',
   'cyber-cablage-4': 'Your fewest moves at “Patch the network”, 4 × 4 grid.',
   'cyber-cablage-5': 'Your fewest moves at “Patch the network”, 5 × 5 grid.',
   'cyber-cablage-6': 'Your fewest moves at “Patch the network”, 6 × 6 grid.',
   'cyber-cesar': 'Your best “Caesar wheel” score.',
   'cyber-bits': 'Your Chrono mode record at “Bit by bit”.',
   'cyber-quiz': 'Your best score on each article’s quiz.',
   'cyber-parcours': 'The steps of the “Getting started in cyber” path that you ticked.',
   'cyber-plan': 'Your answers in the “Express incident response plan” tool.',
   'cyber-triage-record': 'Your “Patch triage” record: points, threats blocked and threats of the week.',
   'cyber-parefeu': 'Your “Firewall rush” record, for each mode (Timed, Zen).',
   'cyber-3d': 'Your settings for the “Cyber defences in 3D” tool: chosen model, layers and measures turned on, simple or 3D view.'
  },
  kOther: 'Another site setting.',
  kClear: 'Clear this site’s data from this browser', kConfirm: 'Confirm clearing', kCancel: 'Cancel',
  kAsk: 'Theme, language, risk register, self-assessment answers and records will be cleared from this browser.',
  kDone: n => n ? `Done: ${n} item${n > 1 ? 's' : ''} cleared.` : 'There was nothing to clear.',
  kNone: 'This browser currently keeps no data from this site.',
  kCount: n => `This browser currently keeps ${n} item${n > 1 ? 's' : ''} from this site.`,
  pageT: {mentions: 'Legal notice', privacy: 'Privacy'}
 }
};
const CACHE = {};
const tx = k => { const l = L(); CACHE[l] = CACHE[l] || (l === 'fr' ? deep(TX.fr) : TX.en); return CACHE[l][k]; };

/* libellé du type « Page » dans la recherche */
UI.fr.typ.page = 'Page'; UI.en.typ.page = 'Page';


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

/* ---------- #contact : coordonnées (email affiché au clic, LinkedIn, GitHub) ---------- */
function contactView(){
  const t = CY.t, li = linkedin(), gh = github(), bare = u => u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  const items = [
    email() ? ['email', 'Email', mailWidget()] : null,
    li ? ['linkedin', 'LinkedIn', `<a href="${esc(li)}" rel="noopener noreferrer" aria-label="${esc(tx('liOpen'))}">${esc(bare(li))}</a>`] : null,
    gh ? ['github', 'GitHub', `<a href="${esc(gh)}" rel="noopener noreferrer" aria-label="${esc(tx('ghOpen'))}">${esc(bare(gh))}</a>`] : null
  ].filter(Boolean);
  return head(t('coK'), t('coT'), items.length ? t('coL') : '', 'contact') +
  `<div class="wrap pro-contact">${items.length ? `<div class="three">${items.map(([ic, h, b]) => `<div class="panelbox">${icon(ic)}<h3>${h}</h3><div class="pc-v">${b}</div></div>`).join('')}</div>` : `<p class="muted">${t('coSoon')}</p>`}
  <div class="box"><h3>${svgi('conseils')} ${t('coTips')}</h3><ol>${t('coTipsL').map(x => `<li>${x}</li>`).join('')}</ol></div></div>`;
}
CY.route('contact', contactView, () => bindMail($('#main')));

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
   <p class="lg-upd mono fade-up d3">${tx('updated')} <time datetime="2026-12-18">${UPDATED[L()]}</time></p>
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
CY.route('mentions-legales', () => legalPage('mentions'), initLegal);
CY.route('confidentialite', () => legalPage('privacy'), initLegal);

/* ---------- recherche : les pages, avec leur texte ---------- */
CY.addPages(() => {
  const P = tx('pageT'), strip = h => String(h).replace(/@\w+/g, ' ');
  return [
    ['mentions-legales', P.mentions, tx('mL'), tx('mSec').map(([h, b]) => h + ' ' + strip(b)).join(' ')],
    ['confidentialite', P.privacy, tx('pL'), [...tx('pSum').flat(), ...tx('pSec').map(([h, b]) => h + ' ' + strip(b))].join(' ')]
  ];
});
/* présent = module exécuté (lazy.js : data-ready) */
CY.PRO = {bindMail};
})();
