{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const main = $('#main');

/* ---------- language ---------- */
/* ?lang=fr|en (links from the static pages) wins once and is remembered. */
const qLang = (() => { try { return new URLSearchParams(location.search).get('lang'); } catch(e){ return null; } })();
if (qLang === 'fr' || qLang === 'en'){ store.set('cyber-lang', qLang); try { history.replaceState(history.state, '', location.pathname + location.hash); } catch(e){} }
let LANG = store.get('cyber-lang', null) || ((navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr');
if (LANG !== 'fr' && LANG !== 'en') LANG = 'fr';
const DATA = { fr: {ARTICLES, CYCLE, BACKLOG, PHISH, CHAIN}, get en(){ return typeof EN !== 'undefined' ? EN : DATA.fr; } };
/* data-en.js is loaded on demand (lazy.js): start now if the site opens in English. */
const needEn = () => LANG === 'en' && typeof EN === 'undefined' && window.CYLazy;
if (needEn()) CYLazy.en().catch(() => {});
const D = () => DATA[LANG];
const S = k => (LANG === 'en' && SITE[k + '_en']) || SITE[k] || '';

/* Textes de l’interface FR/EN : dans ui-text.js (chargé juste avant ce fichier), complétés plus bas. */
const UI = UI_TEXT;
const t = k => UI[LANG][k];
/* ---------- phase 6 strings: themes, games, articles, vuln sandbox, standards ---------- */
Object.assign(UI.fr, {
  themes:[['dark','Nuit','Sombre, violet et cyan'],['light','Jour','Clair et lumineux'],['terminal','Terminal','Vert phosphore, façon console']], themeLbl:'Thème',
  gEdu:'Pédagogiques', gEduL:'Pour s’entraîner aux bons réflexes de sécurité, avec une explication à chaque réponse.', gFun:'Divertissement', gFunL:'Pour souffler entre deux articles : réflexion, réflexes et mémoire.',
  fun:[['jeu-morpion','Morpion contre la machine','Trois niveaux, du débutant à l’imbattable. Réussirez-vous au moins le match nul ?'],['jeu-serpent','Serpent de données','Ramassez les paquets de données, évitez les pare-feu et votre propre queue.'],['jeu-code','Casse-code','Trouvez le code secret à 4 chiffres en 8 essais, guidé par les indices.'],['jeu-memoire','Mémoire sécurité','Retrouvez les paires de symboles de sécurité en un minimum de coups.']],
  funBadge:'Détente', eduBadge:'Pédagogique', pause:'Pause détente', pauseP:'Morpion, serpent, casse-code, mémoire, câblage, roue de César et bits, pour souffler entre deux lectures.', pauseGo:'Voir les jeux',
  essentials:'L’essentiel en 3 points', sources:'Sources et pour aller plus loin', cover:'Illustration de l’article',
  injT:'Bac à sable : injecter une vulnérabilité', injL:'Créez une faille fictive et regardez-la traverser les six étapes du cycle, de sa découverte à sa clôture. Tout reste dans votre navigateur.',
  injPreset:'Exemple de départ', injPresets:[['', 'Faille vierge'], ['sql','Injection SQL sur un portail client'], ['log','Composant de journalisation vulnérable'], ['tls','Ancienne version de TLS sur une imprimante']],
  injName:'Nom de la faille', injId:'Identifiant (fictif)', injAsset:'Actif touché', injDesc:'Description', injBtn:'Injecter dans le cycle', injReset:'Vider les failles injectées',
  injAdded:'Faille ajoutée à la file de traitement ci-dessous.', injBadge:'injectée', injDue:'à corriger avant le', injEmpty:'Remplissez au moins le nom de la faille.',
  injWalk:(v, r, due) => [
    `L’actif « ${v.asset} » est déjà dans l’inventaire, avec un responsable. Sans cela, la faille n’aurait été rattachée à personne.`,
    `La faille ${v.id} est remontée par le scan hebdomadaire ou un bulletin d’éditeur : CVSS ${v.cvss}, ${v.explL.toLowerCase()}.`,
    `Score de contexte ${v.score} : priorité P${r.p}. L’exposition (${v.expoL.toLowerCase()}) et la criticité de l’actif (${v.critL.toLowerCase()}) comptent autant que le CVSS.`,
    `Un ticket est ouvert pour le responsable de l’actif. Correctif ${r.d}, soit avant le ${due}. Si c’est impossible, une mesure de contournement ou une acceptation formelle du risque est documentée.`,
    `Une fois le correctif posé, on rescanne l’actif. La faille n’est clôturée que si le nouveau scan ne la retrouve plus.`,
    `Le délai réel est comparé au délai cible dans le tableau de bord mensuel. Un retard est expliqué et remonté à la direction.`
  ],
  stdT:'Ce que disent les normes', stdL:'Les exigences de longueur et de contenu viennent de référentiels publics. Voici où se situe le mot de passe saisi.',
  stdCols:['Référentiel','Exigence','Votre mot de passe'],
  stdRows:[
    ['NIST SP 800-63B (rév. 4)','Au moins 15 caractères si le mot de passe est le seul facteur','len15'],
    ['NIST SP 800-63B (rév. 4)','Au moins 8 caractères s’il est combiné à une double authentification','len8'],
    ['NIST SP 800-63B (rév. 4)','Absent des listes de mots de passe courants ou déjà divulgués','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, mai 2025)','Au moins 8 caractères (15 fortement recommandés)','len8'],
    ['PCI DSS v4.0.1 (exigence 8.3.6, juin 2024)','Au moins 12 caractères, avec des lettres et des chiffres','pci']
  ],
  stdOk:'conforme', stdKo:'non conforme',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (États-Unis) : ne plus imposer de mélange de types de caractères, ne plus forcer un changement périodique sans raison, accepter au moins 64 caractères et vérifier chaque nouveau mot de passe contre une liste de mots de passe compromis.',
    '<strong>OWASP ASVS 5.0</strong> (mai 2025) : le standard de vérification des applications web, utilisé pour auditer un formulaire de connexion. Il reprend la logique du NIST : la longueur avant la complexité, aucune règle de composition imposée, au moins 64 caractères acceptés, pas de changement périodique forcé, et un contrôle contre les mots de passe divulgués.',
    '<strong>PCI DSS v4.0.1</strong> (révision limitée de juin 2024, qui remplace la v4.0 retirée fin 2024) : obligatoire pour qui traite des cartes bancaires. Quand le mot de passe est le seul facteur d’authentification, il faut le changer au moins tous les 90 jours, ou analyser en continu la sécurité du compte pour décider des accès (exigence 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (mesure 5.17) et <strong>ANSSI</strong> (France) : pas de longueur imposée dans la norme ISO, mais une politique de gestion des secrets ; l’ANSSI raisonne en entropie et recommande la double authentification.'
  ],
  labT:'Ouvrir le labo de cassage', labLink:'Tester la résistance de ce mot de passe au labo'
});
Object.assign(UI.en, {
  themes:[['dark','Night','Dark, violet and cyan'],['light','Day','Light and bright'],['terminal','Terminal','Phosphor green, console style']], themeLbl:'Theme',
  gEdu:'Educational', gEduL:'Practise good security habits, with an explanation for every answer.', gFun:'Just for fun', gFunL:'Take a break between two articles: logic, reflexes and memory.',
  fun:[['jeu-morpion','Tic-tac-toe against the machine','Three levels, from beginner to unbeatable. Can you at least get a draw?'],['jeu-serpent','Data snake','Collect the data packets, avoid the firewalls and your own tail.'],['jeu-code','Code breaker','Find the secret 4-digit code in 8 tries, guided by the clues.'],['jeu-memoire','Security memory','Find the pairs of security symbols in as few moves as possible.']],
  funBadge:'Fun', eduBadge:'Educational', pause:'Take a break', pauseP:'Tic-tac-toe, snake, code breaker, memory, cabling, Caesar wheel and bits, for a breather between two reads.', pauseGo:'See the games',
  essentials:'The essentials in 3 points', sources:'Sources and further reading', cover:'Article illustration',
  injT:'Sandbox: inject a vulnerability', injL:'Create a fictional flaw and watch it go through the six steps of the lifecycle, from discovery to closure. Everything stays in your browser.',
  injPreset:'Starting example', injPresets:[['', 'Blank flaw'], ['sql','SQL injection on a customer portal'], ['log','Vulnerable logging component'], ['tls','Old TLS version on a printer']],
  injName:'Flaw name', injId:'Identifier (fictional)', injAsset:'Affected asset', injDesc:'Description', injBtn:'Inject into the lifecycle', injReset:'Clear injected flaws',
  injAdded:'Flaw added to the remediation queue below.', injBadge:'injected', injDue:'fix before', injEmpty:'Fill in at least the flaw name.',
  injWalk:(v, r, due) => [
    `The asset “${v.asset}” is already in the inventory, with an owner. Without that, nobody would be responsible for the flaw.`,
    `Flaw ${v.id} is reported by the weekly scan or a vendor advisory: CVSS ${v.cvss}, ${v.explL.toLowerCase()}.`,
    `Context score ${v.score}: priority P${r.p}. Exposure (${v.expoL.toLowerCase()}) and asset criticality (${v.critL.toLowerCase()}) matter as much as CVSS.`,
    `A ticket is opened for the asset owner. Fix ${r.d}, so before ${due}. If that is impossible, a workaround or a formal risk acceptance is documented.`,
    `Once the fix is in, the asset is rescanned. The flaw is only closed when the new scan no longer finds it.`,
    `The actual delay is compared with the target in the monthly dashboard. Any delay is explained and escalated to management.`
  ],
  stdT:'What the standards say', stdL:'Length and content requirements come from public frameworks. Here is where the password you typed stands.',
  stdCols:['Framework','Requirement','Your password'],
  stdRows:[
    ['NIST SP 800-63B (rev. 4)','At least 15 characters when the password is the only factor','len15'],
    ['NIST SP 800-63B (rev. 4)','At least 8 characters when combined with two-factor authentication','len8'],
    ['NIST SP 800-63B (rev. 4)','Not on lists of common or already leaked passwords','nolist'],
    ['OWASP ASVS 5.0.0 (V6.2.1, May 2025)','At least 8 characters (15 strongly recommended)','len8'],
    ['PCI DSS v4.0.1 (requirement 8.3.6, June 2024)','At least 12 characters, with letters and digits','pci']
  ],
  stdOk:'meets it', stdKo:'falls short',
  stdNotes:[
    '<strong>NIST SP 800-63B</strong> (United States): stop imposing character-type mixes, stop forcing periodic changes without a reason, accept at least 64 characters and check every new password against a list of compromised passwords.',
    '<strong>OWASP ASVS 5.0</strong> (May 2025): the web application verification standard, used to audit a login form. It follows NIST’s logic: length before complexity, no composition rules, at least 64 characters accepted, no forced periodic change, and a check against leaked passwords.',
    '<strong>PCI DSS v4.0.1</strong> (limited revision of June 2024, replacing v4.0, retired at the end of 2024): mandatory for anyone handling payment cards. When the password is the only authentication factor, it must be changed at least every 90 days, or the account’s security posture must be analysed continuously to decide on access (requirement 8.3.9).',
    '<strong>ISO/IEC 27002:2022</strong> (control 5.17) and <strong>ANSSI</strong> (France): the ISO standard sets no length, but asks for a policy on managing secrets; ANSSI reasons in entropy and recommends two-factor authentication.'
  ],
  labT:'Open the cracking lab', labLink:'Test this password in the cracking lab'
});
/* === Thèmes et icônes : chaînes === */
Object.assign(UI.fr, { thAuto:['Auto (système)', now => `Suit le réglage de l’appareil (${now} en ce moment)`] });
Object.assign(UI.en, { thAuto:['Auto (system)', now => `Follows your device setting (${now} right now)`] });
UI.fr.tools.push(['outil-labo','Labo de cassage de mots de passe','Voyez comment un attaquant devine un mot de passe : liste, dictionnaire, règles puis force brute. En local.']);
UI.en.tools.push(['outil-labo','Password cracking lab','See how an attacker guesses a password: list, dictionary, rules, then brute force. Runs locally.']);
/* Two families of games: educational (learn a security reflex) and just for fun. Every menu, badge and pager uses them. */
UI.fr.games.push(['jeu-config','Trouvez l’erreur de configuration','Huit configurations fictives, une ligne dangereuse dans chacune : repérez-la et découvrez le bon réglage.']);
UI.en.games.push(['jeu-config','Spot the misconfiguration','Eight fictional configurations, one dangerous line in each: find it and learn the safe setting.']);
Object.assign(UI.fr, {
  gEdu:'Pédagogiques', gFun:'Détente', famLbl:{edu:'Jeu pédagogique', fun:'Jeu de détente'}, inFam:{edu:'Tous les jeux pédagogiques', fun:'Tous les jeux de détente'},
  badgeT:'Repérez la ligne de configuration qui laisse la porte ouverte'
});
Object.assign(UI.en, {
  gEdu:'Educational', gFun:'Just for fun', funBadge:'Just for fun', famLbl:{edu:'Educational game', fun:'Just for fun'}, inFam:{edu:'All educational games', fun:'All just-for-fun games'},
  badgeT:'Spot the config line that leaves the door open'
});

/* ---------- v2 strings: navigation, breadcrumbs, related content, paths ---------- */
Object.assign(UI.fr, {
  skip:'Aller au contenu', navLbl:'Menu principal', footLbl:'Plan du site', crumbLbl:'Fil d’Ariane', crumbHome:'Accueil', menu:'Menu', menuClose:'Fermer le menu',
  stA:'articles sourcés', st0:'traceur',
  megaA:'Comprendre la sécurité, de la technique à la culture.', megaT:'Des outils pour pratiquer, entièrement dans votre navigateur.', megaG:'S’entraîner aux bons réflexes, ou simplement souffler.',
  seeAll:'Tout voir', related:'Pour aller plus loin', relK:'Contenus liés', typ:{article:'Article', tool:'Outil', game:'Jeu'},
  prevItem:'Précédent', nextItem:'Suivant', inRubric:{outils:'Les outils', jeux:'Les jeux'},
  pathK:'Parcours', pathT:'Par où <em>commencer</em> ?', pathL:'Trois points de départ selon votre situation, chacun en trois étapes à suivre dans l’ordre.',
  paths:[
    ['Je débute', 'Les bons réflexes du quotidien, sans aucun prérequis.', ['article-reperer-phishing','jeu-phishing','outil-mdp']],
    ['Je protège une entreprise', 'Voir comment une attaque se déroule, et où l’arrêter.', ['article-cycle-vulnerabilites','jeu-attaque','outil-vulns']],
    ['Je pilote la sécurité', 'Gouvernance, risques et conformité, sans oublier leurs angles morts.', ['article-grc-en-5-minutes','outil-risques','article-risque-incertitude']]
  ],
  toolGroups:[['Piloter les risques','Identifier, évaluer et traiter ce qui peut mal tourner.',['outil-risques','outil-vulns']],['Protéger les accès','Ce qui rend un mot de passe solide, et comment il tombe.',['outil-mdp','outil-labo']]],
  nfL:'L’adresse a peut-être changé, ou une lettre s’est glissée dans le lien. Voici les rubriques du site.',
  featured:'À la une', artCount:n => `${n} articles`, fSite:'Le site', fAbout:'À propos', fContact:'Contact', navGl:'Glossaire', navPc:'Débuter', navMemo:'Fiches mémo',
  pcSub:'Le parcours guidé, sans jargon', shOpen:n => `Afficher un aperçu : ${n}`, shClose:n => `Masquer l’aperçu : ${n}`, shAll:n => `Tout voir (${n})`
});
Object.assign(UI.en, {
  skip:'Skip to content', navLbl:'Main menu', footLbl:'Site map', crumbLbl:'Breadcrumb', crumbHome:'Home', menu:'Menu', menuClose:'Close the menu',
  stA:'sourced articles', st0:'trackers',
  megaA:'Understanding security, from technology to culture.', megaT:'Tools to practise with, entirely in your browser.', megaG:'Train the right reflexes, or simply take a break.',
  seeAll:'See all', related:'Go further', relK:'Related content', typ:{article:'Article', tool:'Tool', game:'Game'},
  prevItem:'Previous', nextItem:'Next', inRubric:{outils:'The tools', jeux:'The games'},
  pathK:'Paths', pathT:'Not sure where to <em>start</em>?', pathL:'Three starting points depending on where you are, each one three steps to take in order.',
  paths:[
    ['I’m new to this', 'Everyday habits that matter, no background needed.', ['article-reperer-phishing','jeu-phishing','outil-mdp']],
    ['I protect a business', 'See how an attack unfolds, and where to stop it.', ['article-cycle-vulnerabilites','jeu-attaque','outil-vulns']],
    ['I lead on security', 'Governance, risk and compliance, and where they fall short.', ['article-grc-en-5-minutes','outil-risques','article-risque-incertitude']]
  ],
  toolGroups:[['Managing risk','Identify, assess and treat what can go wrong.',['outil-risques','outil-vulns']],['Protecting access','What makes a password strong, and how it falls.',['outil-mdp','outil-labo']]],
  nfL:'The address may have changed, or the link has a typo. Here are the site’s sections.',
  featured:'Featured', artCount:n => `${n} articles`, fSite:'The site', fAbout:'About', fContact:'Contact', navGl:'Glossary', navPc:'Start here', navMemo:'Cheat sheets',
  pcSub:'The guided path, jargon-free', shOpen:n => `Show a preview: ${n}`, shClose:n => `Hide the preview: ${n}`, shAll:n => `See all (${n})`
});
/* Services pour les professionnels, mentions légales et confidentialité (pages et textes dans pro.js) : libellés du menu et du pied de page */
Object.assign(UI.fr, {fLegal:'Mentions légales', fPrivacy:'Confidentialité', fLegalLbl:'Informations légales'});
Object.assign(UI.en, {fLegal:'Legal notice', fPrivacy:'Privacy', fLegalLbl:'Legal information'});
/* Safety net (a view that fails to draw), publication dates, "new" badge and the visitor feedback links (GitHub issue, nothing sent by the site). */
Object.assign(UI.fr, {
  errK:'Erreur', errT:'Cette page n’a pas pu s’afficher', errL:'Un problème est survenu pendant l’affichage. Rechargez la page ; si le souci persiste, revenez à l’accueil.', errReload:'Recharger la page',
  pubOn:'Publié le', newArt:'Nouveau',
  fbQ:'Cette page vous a-t-elle aidé ?', fbYes:'Oui', fbNo:'Non, il manque quelque chose', fbNote:'Ouvre un formulaire public sur GitHub (compte requis). Le site n’envoie rien.',
  fbPage:'Page', fbLang:'Langue',
  fbBodyYes:'Ce qui vous a aidé (facultatif) :', fbBodyNo:'Ce qui manque ou n’est pas clair :',
  fbPrivate:'Ce message sera public : n’y mettez aucune donnée personnelle (nom, email, mot de passe, informations sur votre entreprise).',
  topicBody:'Ce que vous aimeriez comprendre sur ce sujet (facultatif) :'
});
Object.assign(UI.en, {
  errK:'Error', errT:'This page could not be displayed', errL:'Something went wrong while displaying it. Reload the page; if the problem persists, go back to the home page.', errReload:'Reload the page',
  pubOn:'Published', newArt:'New',
  fbQ:'Was this page helpful?', fbYes:'Yes', fbNo:'No, something is missing', fbNote:'Opens a public form on GitHub (account needed). This site sends nothing.',
  fbPage:'Page', fbLang:'Language',
  fbBodyYes:'What helped you (optional):', fbBodyNo:'What is missing or unclear:',
  fbPrivate:'This message will be public: do not include any personal data (name, email, password, details about your organisation).',
  topicBody:'What you would like to understand about this topic (optional):'
});
/* Publication date of an article (optional field pub: 'YYYY-MM-DD'); new for 30 days. */
const pubDate = a => { const m = a && /^(\d{4})-(\d{2})-(\d{2})$/.exec(a.pub || ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(d) ? null : d; };
const isNew = a => { const d = pubDate(a); if (!d) return false; const age = (Date.now() - d.getTime()) / 864e5; return age >= 0 && age < 30; };
const newTag = a => isNew(a) ? `<span class="new-tag">${t('newArt')}</span>` : '';
const pubLine = a => { const d = pubDate(a); return d ? `<span class="art-pub"><time datetime="${esc(a.pub)}">${t('pubOn')} ${esc(new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'short', year:'numeric'}).format(d))}</time></span>` : ''; };
/* Feedback without a tracker: a plain link to a pre-filled GitHub issue; the visitor sees and sends it there, or not.
   Issue titles stay in French in both languages (« [Retour] … : utile / à améliorer », « [Sujet] … ») so they sort together on GitHub. */
const ISSUES = 'https://github.com/Anouarsyh/comprendre-la-cyber/issues/new';
const issueUrl = (title, body) => ISSUES + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
const pageUrl = h => location.origin + location.pathname + '#' + h;
function feedback(h){
  const x = item(h); if (!x) return '';
  const body = q => `${t('fbPage')}${t('sep')}${pageUrl(h)}\n${t('fbLang')}${t('sep')}${LANG.toUpperCase()}\n\n${q}\n\n\n---\n${t('fbPrivate')}`;
  const ln = (cls, lbl, tag, q) => `<a class="vf-btn ${cls}" href="${esc(issueUrl(`[Retour] ${x.t} : ${tag}`, body(q)))}" rel="noopener">${lbl}</a>`;
  return `<aside class="wrap vf" aria-labelledby="vf-q"><div class="vf-in"><p class="vf-q" id="vf-q">${t('fbQ')}</p><div class="vf-links">${ln('vf-yes', t('fbYes'), 'utile', t('fbBodyYes'))}${ln('vf-no', t('fbNo'), 'à améliorer', t('fbBodyNo'))}</div><p class="vf-note">${t('fbNote')}</p></div></aside>`;
}
/* Shown instead of a view that throws while drawing, so the visitor is never left on a blank or half-built page. */
function failView(){
  return `<section class="wrap page-h oops" role="alert"><span class="kicker">${t('errK')}</span><h1>${t('errT')}</h1><p class="lead">${t('errL')}</p><div class="btns"><button type="button" class="btn glow" data-reload>${t('errReload')}</button><a class="btn alt" href="#accueil">${t('home')}</a></div></section>`;
}
/* Links between parts of the site: each article points to the tools and games that put it into practice. */
const REL = {
  'fraude-president-deepfake':['jeu-phishing','jeu-attaque','outil-diagnostic'],
  'compte-pirate-premiere-heure':['outil-mdp','outil-labo','jeu-phishing'],
  'cycle-vulnerabilites':['outil-vulns','jeu-attaque','outil-risques'],
  'grc-en-5-minutes':['outil-risques','jeu-config','outil-vulns','jeu-attaque'],
  'reperer-phishing':['jeu-phishing','jeu-attaque','outil-mdp'],
  'histoire-chiffrement':['outil-mdp','outil-labo','jeu-code'],
  'risque-incertitude':['outil-risques','outil-vulns','jeu-config'],
  'mots-de-passe-longs':['outil-mdp','outil-labo','jeu-code']
};

const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-GB' : 'fr-FR', {maximumFractionDigits:1});
const minutes = h => Math.max(1, Math.round(h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length / 220));
const auteur = () => SITE.nom ? esc(SITE.nom) : t('author');
const TOOLS = () => t('tools').map(([id, tt, d]) => ({id, t:tt, d}));
const GAMES = () => t('games').map(([id, tt, d]) => ({id, t:tt, d}));
const FUN = () => t('fun').map(([id, tt, d]) => ({id, t:tt, d}));
/* game families: [key, name, hub anchor route, game ids] */
const FAMS = () => [['edu', t('gEdu'), 'jeux-pedagogiques', GAMES().map(x => x.id)], ['fun', t('gFun'), 'jeux-detente', FUN().map(x => x.id)]];
const famOf = id => (FAMS().find(F => F[3].includes(id)) || [''])[0];
const famTag = f => f ? `<span class="fam-badge fam-${f}">${svgi('fam-' + f)}${t('famLbl')[f]}</span>` : '';
const COVERS = {};
const cover = slug => COVERS[slug] || 'images/' + slug + '.svg';
const EX = slug => (typeof EXTRAS !== 'undefined' && EXTRAS[LANG] && EXTRAS[LANG][slug]) || null;

/* ---------- static chrome (header, menus, footer) ---------- */
/* Every page, tool, game and article as one list item, so menus, paths and related blocks share one source. */
function item(id){
  if (id.startsWith('article-')){
    const a = D().ARTICLES.find(x => x.slug === id.slice(8)); if (!a) return null;
    return {id, href:'#' + id, type:'article', t:a.titre, d:a.chapo, sub:a.cat, ic:a.slug, rub:'articles'};
  }
  const x = [...TOOLS(), ...GAMES(), ...FUN()].find(y => y.id === id); if (!x) return null;
  const tool = id.startsWith('outil');
  return {id, href:'#' + id, type: tool ? 'tool' : 'game', fam: famOf(id), t:x.t, d:x.d, sub: t('typ')[tool ? 'tool' : 'game'], ic:id, rub: tool ? 'outils' : 'jeux'};
}
const RUBRICS = () => [
  ['articles', t('nav')[0], t('megaA'), D().ARTICLES.map(a => 'article-' + a.slug)],
  ['outils', t('nav')[1], t('megaT'), TOOLS().map(x => x.id)],
  ['jeux', t('nav')[2], t('megaG'), [...GAMES(), ...FUN()].map(x => x.id), FAMS()]
];
function chrome(){
  document.documentElement.lang = LANG;
  const name = S('nomSite'), R = RUBRICS(), nav = t('nav');
  document.title = name;
  $('#site-name').textContent = name;
  $('#foot-name').textContent = SITE.nom ? name + ' · ' + SITE.nom : name;
  $('#skip').textContent = t('skip');
  const li = id => { const x = item(id); return x ? `<li><a href="${x.href}">${svgi(x.ic)}<span><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></span></a></li>` : ''; };
  /* a rubric with families (games) shows one labelled sub-group per family, educational first */
  const fams = (r, ul, pre, hd = 'div') => r[4] ? `<div class="fams">${r[4].map(([f, n, to, ids]) => `<div class="fam-g fam-${f}" role="group" aria-labelledby="${pre}-${f}"><${hd} class="fam-h"><a id="${pre}-${f}" href="#${to}">${svgi('fam-' + f)}${esc(n)}</a></${hd}>${ul(ids)}</div>`).join('')}</div>` : ul(r[3]);
  const nv = $('#mainnav');
  nv.setAttribute('aria-label', t('navLbl'));
  nv.innerHTML = `<div class="nav-item nav-pro"><a href="#debuter">${t('navPc')}</a></div>` + R.map(([k, n, d, ids]) => `<div class="nav-item"><a href="#${k}">${n}</a><div class="mega"><div class="mega-in"><div class="mega-lead"><span class="kicker">${svgi(k)}${n}</span><p>${d}</p><a class="link-arrow" href="#${k}" tabindex="-1">${t('seeAll')} <span class="arrow">→</span></a></div>${fams(R.find(r => r[0] === k), L => `<ul>${L.map(li).join('')}</ul>`, 'mg')}</div></div></div>`).join('') +
    `<div class="nav-item"><a href="#glossaire">${t('navGl')}</a></div><div class="nav-item"><a href="#a-propos">${nav[3]}</a></div><div class="nav-item"><a href="#contact">${nav[4]}</a></div>`;
  nv.querySelectorAll('.mega a').forEach(a => a.tabIndex = -1);
  /* Menu mobile : les rubriques d’abord (« Débuter » en tête et mis en avant), puis, sur demande, un aperçu
     de 4 contenus par rubrique avec « Tout voir ». Les listes complètes restent dans la page de chaque rubrique,
     dans le menu ordinateur et dans le pied de page. */
  const SH_N = 4;
  const shRub = ([k, n, d, ids]) => `<li class="sheet-r"><div class="sheet-row"><a class="sheet-h" href="#${k}">${n}</a><button type="button" class="sheet-tg" aria-expanded="false" aria-controls="sh-${k}" aria-label="${esc(t('shOpen')(n))}" data-open="${esc(t('shOpen')(n))}" data-close="${esc(t('shClose')(n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div><ul class="sheet-sub" id="sh-${k}" hidden>${ids.slice(0, SH_N).map(id => { const x = item(id); return x ? `<li><a href="${x.href}">${svgi(x.ic)}<span>${esc(x.t)}</span></a></li>` : ''; }).join('')}<li class="sheet-all"><a href="#${k}">${t('shAll')(ids.length)} <span class="arrow">→</span></a></li></ul></li>`;
  $('#sheet').innerHTML = `<nav class="wrap sheet-in" aria-label="${t('navLbl')}"><a class="sheet-start" href="#debuter">${svgi('debuter')}<span><b class="sheet-h">${t('navPc')}</b><small>${t('pcSub')}</small></span><span class="arrow" aria-hidden="true">→</span></a><ul class="sheet-list">${R.map(shRub).join('')}<li><a class="sheet-h" href="#glossaire">${t('navGl')}</a></li><li><a class="sheet-h" href="#fiches">${t('navMemo')}</a></li><li><a class="sheet-h" href="#a-propos">${nav[3]}</a></li><li><a class="sheet-h" href="#contact">${nav[4]}</a></li></ul></nav>`;
  $('#foot-cols').innerHTML = `<nav aria-label="${t('footLbl')}" class="foot-cols">${R.map(([k, n, d, ids]) => `<div class="foot-col"><h2>${n}</h2>${fams(R.find(r => r[0] === k), L => `<ul>${L.map(id => { const x = item(id); return x ? `<li><a href="${x.href}">${esc(x.t)}</a></li>` : ''; }).join('')}</ul>`, 'fg', 'h3')}</div>`).join('')}<div class="foot-col"><h2>${t('fSite')}</h2><ul><li><a href="#accueil">${t('crumbHome')}</a></li><li><a href="#debuter">${t('navPc')}</a></li><li><a href="#glossaire">${t('navGl')}</a></li><li><a href="#fiches">${t('navMemo')}</a></li><li><a href="#a-propos">${t('fAbout')}</a></li><li><a href="#contact">${t('fContact')}</a></li>${/^https:\/\/(www\.)?linkedin\.com\//.test(SITE.linkedin || '') ? `<li><a href="${esc(SITE.linkedin)}" rel="noopener noreferrer">LinkedIn</a></li>` : ''}</ul></div></nav>`;
  $('#foot-note').textContent = t('footNote');
  $('#foot-base').textContent = t('footBase');
  $('#to-top').textContent = t('top');
  const lg = $('#foot-legal'); if (lg){ lg.setAttribute('aria-label', t('fLegalLbl')); lg.innerHTML = `<a href="#mentions-legales">${t('fLegal')}</a><a href="#confidentialite">${t('fPrivacy')}</a>`; }
  $('#theme').setAttribute('aria-label', t('theme'));
  $('#th-menu').setAttribute('aria-label', t('themeLbl'));
  setMenu($('#menu-btn').getAttribute('aria-expanded') === 'true');
  if (typeof drawThemes === 'function') drawThemes();
  $('#lang').setAttribute('aria-label', t('langLbl'));
  document.querySelectorAll('#lang button').forEach(b => { const on = b.dataset.l === LANG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}
/* mobile menu sheet */
function setMenu(open){
  const b = $('#menu-btn'), sh = $('#sheet');
  b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? t('menuClose') : t('menu'));
  sh.hidden = !open; document.body.classList.toggle('sheet-open', open);
}
$('#menu-btn').addEventListener('click', () => { const open = $('#menu-btn').getAttribute('aria-expanded') !== 'true'; setMenu(open); if (open){ const f = $('#sheet a'); if (f) f.focus(); } });
$('#sheet').addEventListener('click', e => {
  const tg = e.target.closest('.sheet-tg');
  if (tg){
    const open = tg.getAttribute('aria-expanded') !== 'true', ul = document.getElementById(tg.getAttribute('aria-controls'));
    tg.setAttribute('aria-expanded', open); tg.setAttribute('aria-label', open ? tg.dataset.close : tg.dataset.open);
    if (ul) ul.hidden = !open;
    return;
  }
  if (e.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden){ setMenu(false); $('#menu-btn').focus(); } });
/* skip link and back-to-top: these targets are not routes, so they are handled here instead of by the hash router */
$('#skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.focus(); m.scrollIntoView(); });
$('#to-top').addEventListener('click', e => { e.preventDefault(); scrollTo({top:0, behavior: calm() ? 'auto' : 'smooth'}); $('#main').focus({preventScroll:true}); });
addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 8), {passive:true});
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#year').textContent = new Date().getFullYear();
$('#lang').addEventListener('click', e => {
  const b = e.target.closest('button[data-l]'); if (!b || b.dataset.l === LANG) return;
  const l = b.dataset.l, go = () => { LANG = l; store.set('cyber-lang', LANG); catF = 'all'; chrome(); render(true); };
  if (l === 'en' && typeof EN === 'undefined' && window.CYLazy){
    if (b.getAttribute('aria-busy')) return;
    b.setAttribute('aria-busy', 'true');
    CYLazy.en().then(go, e => console.warn(e.message)).then(() => b.removeAttribute('aria-busy'));
  } else go();
});

/* ---------- shared pieces ---------- */
const ICONS = {
 'outil-risques':'<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="5" rx="1"/><rect x="12" y="8" width="3" height="9" rx="1"/><rect x="17" y="5" width="3" height="12" rx="1"/>',
 'outil-vulns':'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><circle cx="12" cy="12" r="3"/>',
 'outil-mdp':'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.5"/>',
 'jeu-phishing':'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/><path d="M17 15.5h.01"/>',
 'jeu-attaque':'<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="M8.5 12h7M12 8.5v7"/>',
 'outil-labo':'<path d="M9 3h6M10 3v6L4.5 18.5A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
 'jeu-morpion':'<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
 'jeu-serpent':'<path d="M4 18c0-3 2-4 4-4s4 1 4-2-2-3-2-5a3 3 0 0 1 6 0"/><circle cx="17.5" cy="7" r=".6"/><rect x="16" y="15" width="4" height="4" rx="1"/>',
 'jeu-code':'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 12h.01M11 12h.01M15 12h.01"/><path d="M18 10v4"/>',
 'jeu-memoire':'<rect x="3" y="4" width="8" height="10" rx="1.5"/><rect x="13" y="10" width="8" height="10" rx="1.5"/><path d="M7 8v2M17 14v2"/>',
 'jeu-config':'<path d="M13 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l4 4v3"/><path d="M8 8h5M8 12h3M8 16h2"/><circle cx="16.5" cy="15.5" r="3.5"/><path d="m19 18 2.5 2.5"/>',
 'fam-edu':'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c2.5 2.2 9.5 2.2 12 0v-5"/><path d="M22 9v5"/>',
 'fam-fun':'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.9 2 5.1 2 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
 'articles':'<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>',
 'outils':'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
 'jeux':'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3M15.5 12h.01M18 13.5h.01"/>',
 'a-propos':'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/>',
 'contact':'<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8"/>',
 'cycle-vulnerabilites':'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
 'grc-en-5-minutes':'<path d="M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',
 'reperer-phishing':'<path d="M14 3v9a3 3 0 1 1-6 0v-1"/><path d="m6 12 2-2 2 2"/>',
 'histoire-chiffrement':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21"/>',
 'risque-incertitude':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M12 12h.01"/>',
 'mots-de-passe-longs':'<path d="M3 12h3l2-3 3 6 2-4 2 2h6"/>',
 'comprendre':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 'debloquer':'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
 'avancer':'<path d="M4 12h14M13 6l6 6-6 6"/>',
 'email':'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
 'linkedin':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
 'github':'<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.6 2.7 5.6 3 5.6 3a4.4 4.4 0 0 0-.1 3.2A4.7 4.7 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
 'inject':'<path d="m18 2 4 4M7.5 20.5 3 22l1.5-4.5L16 6l2 2zM14 8l2 2"/>',
 'norme':'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4"/>',
 'star':'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
const icon = id => ICONS[id] ? `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg></span>` : '';
const svgi = id => ICONS[id] ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg>` : '';
/* === Thèmes et icônes : icônes complémentaires (24 × 24, trait seul, même épaisseur et mêmes bouts arrondis que les autres) === */
Object.assign(ICONS, {
 'essayer':'<path d="m5 4 6.5 16 2.3-6.7L20.5 11z"/><path d="m14 14 5.5 5.5"/>',
 'decouvrir':'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 'entreprise':'<path d="M4 21V6l7-3v18M11 9h8v12M3 21h18"/><path d="M7 8v.01M7 12v.01M7 16v.01M15 13v.01M15 17v.01"/>',
 'pilotage':'<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="m12 17 4.5-5.5"/><path d="M6.5 11.5 5 10.5M12 8.5V7M17.5 11.5l1.5-1"/>',
 'grp-risques':'<path d="M10.3 4.2 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
 /* Le dessin d'origine (un petit crochet) était presque invisible à côté des autres : même idée, à la même échelle */
 'reperer-phishing':'<circle cx="15" cy="4" r="1.5"/><path d="M15 5.5v8a4.5 4.5 0 0 1-9 0V12"/><path d="m3.8 14 2.2-2.2 2.2 2.2"/>',
 'grp-acces':'<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3M16 7l3 3M13.5 9.5l2 2"/>',
 'grp-edu':'<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6.5 11v4.5c3 2.5 8 2.5 11 0V11M21.5 9v5"/>',
 'grp-fun':'<path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.8 1 .8 2-.2 3.5M12 3.5c-.8 1 .8 2-.2 3.5"/>',
 'introuvable':'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/><path d="M9.2 9.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M11 14.6v.01"/>',
 'domaines':'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
 'formats':'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h3M7.5 17h6"/>',
 'conseils':'<path d="M9 4h6M9.5 4V3h5v1M7 4H5.5v17h13V4H17"/><path d="m8.5 11 1.5 1.5 2.5-2.5M8.5 16.5l1.5 1.5 2.5-2.5M14.5 11.5h2M14.5 17h2"/>'
});
const card = a => `<a class="card art-card" href="#article-${a.slug}"><span class="cover"><img src="${esc(cover(a.slug))}" alt="" loading="lazy" decoding="async"></span><span class="kicker">${svgi(a.slug)}${esc(a.cat)}${newTag(a)}</span><h3>${esc(a.titre)}</h3><p>${esc(a.chapo)}</p><span class="go">${t('read')} · ${minutes(a.corps)} ${t('min')}</span></a>`;
const PICS = new Set(['outil-risques','outil-vulns','outil-mdp','outil-labo','jeu-phishing','jeu-attaque','jeu-morpion','jeu-serpent','jeu-code','jeu-memoire','jeu-config']);
/* Outil « Analyseur d’en-têtes de sécurité » (code et textes dans sectest.js) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-entetes','Analyseur d’en-têtes de sécurité','Collez les en-têtes HTTP de votre site : une note de A+ à F et un conseil pour chaque protection. Rien n’est envoyé.']);
UI.en.tools.push(['outil-entetes','Security headers checker','Paste your site’s HTTP headers: a grade from A+ to F and advice for each protection. Nothing is sent.']);
UI.fr.toolGroups.push(['Sécuriser un site web','Les réglages qui demandent au navigateur de protéger vos visiteurs.',['outil-entetes']]);
UI.en.toolGroups.push(['Securing a website','The settings that ask the browser to protect your visitors.',['outil-entetes']]);
REL['cycle-vulnerabilites'].splice(1, 0, 'outil-entetes');
ICONS['outil-entetes'] = '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18"/><path d="M7 13h5M7 16.5h3"/><path d="m14 15 1.8 1.8L19 13.5"/>';
PICS.add('outil-entetes');
/* Outil « Auto-diagnostic NIST CSF 2.0 » (code et textes dans diagnostic.js, styles dans diagnostic.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-diagnostic','Auto-diagnostic NIST CSF 2.0','Vingt questions sur les six fonctions du NIST CSF 2.0 : un score, un radar et vos trois priorités. Rien n’est envoyé.']);
UI.en.tools.push(['outil-diagnostic','NIST CSF 2.0 self-assessment','Twenty questions across the six NIST CSF 2.0 functions: a score, a radar chart and your top three priorities. Nothing is sent.']);
[[UI.fr, 'Piloter la sécurité', 'Faire le point sur ses pratiques et décider par où commencer.'], [UI.en, 'Managing security', 'Take stock of your practices and decide where to start.']].forEach(([U, n, d]) => {
  const g = U.toolGroups.find(x => x[0] === n) || (U.toolGroups.push([n, d, [], 'pilotage']), U.toolGroups[U.toolGroups.length - 1]);
  g[2].push('outil-diagnostic');
});
REL['grc-en-5-minutes'].splice(1, 0, 'outil-diagnostic');
ICONS['outil-diagnostic'] = '<path d="M12 2.5 20.5 7.3v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M12 7.5l4 2.6-1 5.2-4.6 1.6-2.2-4.6z"/>';
PICS.add('outil-diagnostic');
/* Articles « injection de prompt », « passkeys » et « sauvegarde contre les rançongiciels » : liens dans les deux sens et icônes */
Object.assign(REL, {
  'prompt-injection-ia':['jeu-ia','jeu-config','article-reperer-phishing','jeu-attaque'],
  'passkeys-mfa':['jeu-phishing','article-mots-de-passe-longs','outil-mdp'],
  'sauvegarde-rancongiciel':['outil-risques','jeu-attaque','article-risque-incertitude']
});
REL['reperer-phishing'].splice(1, 0, 'article-passkeys-mfa', 'article-prompt-injection-ia');
REL['mots-de-passe-longs'].splice(1, 0, 'article-passkeys-mfa');
REL['risque-incertitude'].splice(1, 0, 'article-sauvegarde-rancongiciel');
REL['grc-en-5-minutes'].splice(2, 0, 'article-sauvegarde-rancongiciel');
/* Article « Qui garde les gardiens ? » : contenus liés et icône */
REL['qui-garde-les-gardiens'] = ['outil-diagnostic', 'jeu-config', 'article-fraude-president-deepfake'];
REL['risque-incertitude'].push('article-qui-garde-les-gardiens');
ICONS['qui-garde-les-gardiens'] = '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>';
/* Article « Répondre au questionnaire sécurité d'un client ou d'un assureur » : contenus liés, et icônes des articles qui n'en avaient pas */
REL['questionnaire-securite-client-assureur'] = ['outil-diagnostic', 'outil-risques', 'article-grc-en-5-minutes', 'article-sauvegarde-rancongiciel'];
REL['grc-en-5-minutes'].push('article-questionnaire-securite-client-assureur');
Object.assign(ICONS, {
 'questionnaire-securite-client-assureur':'<path d="M8 4H6.5A2.5 2.5 0 0 0 4 6.5v12A2.5 2.5 0 0 0 6.5 21H12"/><path d="M16 4h1.5A2.5 2.5 0 0 1 20 6.5V10"/><rect x="8" y="2.5" width="8" height="3.5" rx="1"/><path d="M8 11h6M8 15h3"/><path d="M18 13l3.5 1.4v2.4c0 2-1.4 3.4-3.5 4.2-2.1-.8-3.5-2.2-3.5-4.2v-2.4z"/>',
 'fraude-president-deepfake':'<circle cx="10" cy="8" r="4"/><path d="M3 21c.8-4 3.6-6 7-6 1 0 1.9.2 2.7.5"/><path d="m18 13 4 7h-8z"/><path d="M18 15.8v1.6M18 18.9v.01"/>',
 'compte-pirate-premiere-heure':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2"/><path d="M9.5 2.5h5M12 2.5V6"/>'
});
/* Articles grand public du 18 décembre 2026 (faux conseiller bancaire, mises à jour, Wi-Fi public) : contenus liés et icônes (illustrations propres : images/<slug>.svg) */
Object.assign(REL, {
  'faux-conseiller-bancaire':['jeu-phishing', 'article-fraude-president-deepfake', 'article-compte-pirate-premiere-heure', 'article-passkeys-mfa'],
  'mettre-a-jour-ses-appareils':['outil-vulns', 'article-cycle-vulnerabilites', 'article-sauvegarde-rancongiciel'],
  'wifi-public-vpn':['outil-entetes', 'article-passkeys-mfa', 'article-histoire-chiffrement']
});
REL['fraude-president-deepfake'].push('article-faux-conseiller-bancaire');
REL['cycle-vulnerabilites'].push('article-mettre-a-jour-ses-appareils');
Object.assign(ICONS, {
 'faux-conseiller-bancaire':'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M12 7v5M12 14.5v.01"/>',
 'mettre-a-jour-ses-appareils':'<path d="M20 12a8 8 0 0 1-14.3 4.9"/><path d="M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2"/><path d="M12 8.5v6M9.5 12l2.5 2.5 2.5-2.5"/>',
 'wifi-public-vpn':'<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.3a9.5 9.5 0 0 1 13 0"/><path d="M8.6 15.6a5 5 0 0 1 6.8 0"/><path d="M12 19h.01"/>'
});
/* Outil « Vérificateur SPF, DKIM et DMARC » (code et textes dans tool-email.js, styles dans tool-email.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-email','Vérificateur SPF, DKIM et DMARC','Collez les enregistrements DNS de votre domaine : une note de A à F et les corrections pour empêcher l’usurpation de vos emails. Rien n’est envoyé.']);
UI.en.tools.push(['outil-email','SPF, DKIM and DMARC checker','Paste your domain’s DNS records: a grade from A to F and the fixes that stop your emails being spoofed. Nothing is sent.']);
UI.fr.toolGroups.push(['Protéger sa messagerie','Reconnaître un email usurpé, et publier les enregistrements qui empêchent un fraudeur d’écrire à votre nom.',['outil-email']]);
UI.en.toolGroups.push(['Protecting your email','Spot a spoofed email, and publish the records that stop a fraudster from writing in your name.',['outil-email']]);
REL['fraude-president-deepfake'].splice(1, 0, 'outil-email');
REL['reperer-phishing'].push('outil-email');
ICONS['outil-email'] = '<rect x="3" y="5" width="15" height="11" rx="2"/><path d="m3.5 6 7 5.5 7-5.5"/><path d="M17 12.5l4 1.5v3c0 2.3-1.7 3.8-4 4.5-2.3-.7-4-2.2-4-4.5v-3z"/><path d="m15.3 17.1 1.2 1.2 2.2-2.4"/>';
PICS.add('outil-email');
/* Outil « Radiographie d'un email suspect » (code et textes dans tool-radiographie.js, styles dans tool-radiographie.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-radiographie','Radiographie d’un email suspect','Collez les en-têtes d’un email reçu : expéditeur affiché contre expéditeur réel, avis SPF, DKIM et DMARC, trajet des serveurs et domaines sosies. Rien n’est envoyé.']);
UI.en.tools.push(['outil-radiographie','Suspicious email X-ray','Paste the headers of an email you received: displayed sender versus real sender, SPF, DKIM and DMARC results, server route and lookalike domains. Nothing is sent.']);
[UI.fr, UI.en].forEach(U => { const g = U.toolGroups.find(x => x[2].includes('outil-email')); if (g) g[2].unshift('outil-radiographie'); });
/* mots du quotidien pour la recherche (search.js lit UI[lang].rxL) */
UI.fr.rxL = 'email bizarre, mail suspect, arnaque, faux expéditeur, usurpation, hameçonnage, phishing, en-têtes, Return-Path, Received, Authentication-Results, Reply-To, punycode, domaine sosie';
UI.en.rxL = 'strange email, suspicious mail, scam, fake sender, spoofing, phishing, headers, Return-Path, Received, Authentication-Results, Reply-To, punycode, lookalike domain';
REL['reperer-phishing'].splice(1, 0, 'outil-radiographie');
REL['faux-conseiller-bancaire'].splice(1, 0, 'outil-radiographie');
REL['fraude-president-deepfake'].push('outil-radiographie');
ICONS['outil-radiographie'] = '<rect x="3" y="5" width="13" height="10" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/><circle cx="16.5" cy="16.5" r="4"/><path d="m19.4 19.4 2.1 2.1"/><path d="M15 16.5h3M16.5 15v3"/>';
PICS.add('outil-radiographie');
/* Outil « Plan de réponse à incident express » (code et textes dans tool-plan.js, styles dans tool-plan.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-plan','Plan de réponse à incident express','Treize questions pour préparer la première heure d’une cyberattaque : un plan d’une page à imprimer, qui appeler et qui prévenir. Rien n’est envoyé.']);
UI.en.tools.push(['outil-plan','Express incident response plan','Thirteen questions to prepare the first hour of a cyberattack: a one-page plan to print, who to call and who to notify. Nothing is sent.']);
[[UI.fr, 'Piloter la sécurité', 'Faire le point sur ses pratiques et décider par où commencer.'], [UI.en, 'Managing security', 'Take stock of your practices and decide where to start.']].forEach(([U, n, d]) => {
  const g = U.toolGroups.find(x => x[0] === n) || (U.toolGroups.push([n, d, [], 'pilotage']), U.toolGroups[U.toolGroups.length - 1]);
  g[2].push('outil-plan');
});
REL['compte-pirate-premiere-heure'].splice(0, 0, 'outil-plan');
REL['sauvegarde-rancongiciel'].splice(1, 0, 'outil-plan');
ICONS['outil-plan'] = '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1"/><path d="m8.5 10 1.5 1.5 3-3"/><path d="M14.5 10.5H16M8.5 15.5H16"/>';
PICS.add('outil-plan');
/* Outil « Défenses en 3D » (code et textes dans outil-3d.js, styles dans outil-3d.css, dessin 3D dans scene3d.js chargé à la demande) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-3d','Défenses en 3D','Faites tourner deux maquettes en 3D : six couches de défense autour de vos données, puis un réseau segmenté face à un rançongiciel. Retirez une protection pour voir ce qui passe.']);
UI.en.tools.push(['outil-3d','Cyber defences in 3D','Turn two 3D models: six layers of defence around your data, then a segmented network facing ransomware. Remove a protection to see what gets through.']);
UI.fr.toolGroups.push(['Voir les défenses','Comprendre d’un coup d’œil comment les protections se complètent.',['outil-3d'],'outil-3d']);
UI.en.toolGroups.push(['Seeing the defences','Understand at a glance how protections work together.',['outil-3d'],'outil-3d']);
REL['sauvegarde-rancongiciel'].push('outil-3d');
REL['passkeys-mfa'].push('outil-3d');
ICONS['outil-3d'] = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M4 7.4 12 12l8-4.6M12 12v9.2"/><circle cx="12" cy="12" r="2.2"/>';
PICS.add('outil-3d');
Object.assign(ICONS, {
 'prompt-injection-ia':'<path d="M4 4.5h16v11.5h-8.5L6.5 20v-4H4z"/><path d="m12 6.8 1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/>',
 'passkeys-mfa':'<path d="M5 9.5a8 8 0 0 1 14 0"/><path d="M7.4 19.5a11 11 0 0 1-1-4.6 5.6 5.6 0 0 1 11.2 0v.6"/><path d="M10.2 21a13 13 0 0 1-1-5.9 2.8 2.8 0 0 1 5.6 0c0 1.7.2 3.3.8 4.9"/><path d="M12 15v.6c0 1.9.3 3.6 1 5.2"/>',
 'sauvegarde-rancongiciel':'<ellipse cx="10" cy="5.5" rx="6.5" ry="2.5"/><path d="M3.5 5.5v12c0 1.4 2.9 2.5 6.5 2.5M16.5 5.5v4M3.5 11.5c0 1.4 2.9 2.5 6.5 2.5"/><path d="M21 17a3.8 3.8 0 1 1-1.1-2.7"/><path d="M20.3 12.3v2.2h-2.2"/>'
});
/* Jeu pédagogique « Assistant IA : sûr ou piégé ? » (code et textes dans game-ia.js, styles dans game-ia.css) : listes, liens, icône et image */
UI.fr.games.push(['jeu-ia','Assistant IA : sûr ou piégé ?','Un assistant IA lit des emails et des pages, puis propose d’agir. Autorisez, bloquez ou demandez à l’humain : huit scénarios expliqués.']);
UI.en.games.push(['jeu-ia','AI assistant: safe or trapped?','An AI assistant reads emails and pages, then proposes to act. Allow, block or ask the human: eight scenarios, each explained.']);
REL['reperer-phishing'].push('jeu-ia');
ICONS['jeu-ia'] = '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2.5V5M15 2.5V5M9 19v2.5M15 19v2.5M2.5 9H5M2.5 15H5M19 9h2.5M19 15h2.5"/><path d="m12 8.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>';
PICS.add('jeu-ia');
/* Jeux de détente « Câblage réseau », « Roue de César » et « Bits à bits » (code et textes dans game-cablage.js, game-cesar.js, game-bits.js) : listes, icônes et images */
UI.fr.fun.push(['jeu-cablage','Câblage réseau','Tournez les câbles pour relier chaque appareil au routeur. Une grille toujours soluble, de 4 × 4 à 6 × 6.'],
 ['jeu-cesar','Roue de César','Tournez la roue de chiffrement jusqu’à ce que le conseil de sécurité devienne lisible. Moins de tours, plus de points.'],
 ['jeu-bits','Bits à bits','Basculez huit interrupteurs pour écrire un nombre en binaire. En mode Zen, sans chrono, ou en 60 secondes chrono.']);
UI.en.fun.push(['jeu-cablage','Patch the network','Turn the cables to connect every device to the router. A grid that can always be solved, from 4 × 4 to 6 × 6.'],
 ['jeu-cesar','Caesar wheel','Turn the cipher wheel until the security tip reads clearly. Fewer turns, more points.'],
 ['jeu-bits','Bit by bit','Flip eight switches to write a number in binary. Relax in Zen mode or race a 60-second clock.']);
ICONS['jeu-cablage'] = '<rect x="9" y="3" width="6" height="5" rx="1.2"/><rect x="3" y="16" width="6" height="5" rx="1.2"/><rect x="15" y="16" width="6" height="5" rx="1.2"/><path d="M12 8v4M6 16v-4h12v4"/>';
ICONS['jeu-cesar'] = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m10.5 1.5 1.5 1.5 1.5-1.5"/>';
ICONS['jeu-bits'] = '<rect x="2.5" y="4.5" width="19" height="6.5" rx="3.25"/><circle cx="18.25" cy="7.75" r="1.5"/><rect x="2.5" y="13" width="19" height="6.5" rx="3.25"/><circle cx="5.75" cy="16.25" r="1.5"/>';
['jeu-cablage', 'jeu-cesar', 'jeu-bits'].forEach(id => PICS.add(id));
const pic = id => PICS.has(id) ? `<span class="cover"><img src="images/${id}.svg" alt="" loading="lazy" decoding="async"></span>` : '';
const toolCard = (x, cls = '') => `<a class="card ${cls}${PICS.has(x.id) ? ' pic-card' : ''}" href="#${x.id}">${pic(x.id)}${icon(x.id)}${/\btagged\b/.test(cls) ? famTag(famOf(x.id)) : ''}<h3>${esc(x.t)}</h3><p>${esc(x.d)}</p><span class="go">${t('open')}</span></a>`;
const plain = h => String(h).replace(/<[^>]+>/g, '');
/* Adresse d’une page : #route, ou #route/section pour un lien direct vers une section (#article-slug/s-priorisation).
   here_() donne la route seule, anchor_() la section (ou ''). */
const here_ = () => (location.hash.slice(1) || 'accueil').split('/')[0] || 'accueil';
const anchor_ = () => { const a = location.hash.slice(1).split('/')[1] || ''; try { return decodeURIComponent(a); } catch(e){ return a; } };
/* Défile jusqu’à la section demandée et y place le focus (clavier, lecteurs d’écran) */
function toAnchor(id, instant){
  const el = id && document.getElementById(id);
  if (!el || !main.contains(el)) return false;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.scrollIntoView({behavior: instant || calm() ? 'auto' : 'smooth', block: 'start'});
  el.focus({preventScroll: true});
  return true;
}
function crumbs(here){
  const h = here_(), parts = [['#accueil', t('crumbHome')]];
  const rub = h.startsWith('article-') ? 0 : h.startsWith('outil-') ? 1 : h.startsWith('jeu-') ? 2 : -1;
  if (rub >= 0) parts.push(['#' + ['articles','outils','jeux'][rub], t('nav')[rub]]);
  const F = rub === 2 && FAMS().find(x => x[3].includes(h));
  if (F) parts.push(['#' + F[2], F[1]]);
  if (h === 'accueil') return '';
  return `<nav class="crumbs fade-up" aria-label="${t('crumbLbl')}"><ol>${parts.map(([u, n]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}<li><span aria-current="page">${esc(plain(here))}</span></li></ol></nav>`;
}
const head = (k, tt, l, ic) => {
  const f = ic ? famOf(ic) : '';
  const txt = `${ic && ICONS[ic] ? `<span class="ico big fade-up"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[ic]}</svg></span>` : ''}${f ? `<span class="kicker fam-badge fam-${f} fade-up">${svgi('fam-' + f)}${t('famLbl')[f]}</span>` : `<span class="kicker fade-up">${k}</span>`}<h1 class="fade-up d1">${tt}</h1>${l ? `<p class="lead fade-up d2">${l}</p>` : ''}`;
  return PICS.has(ic) ? `<div class="wrap page-h has-pic">${crumbs(tt)}<div>${txt}</div><figure class="ph-pic fade-up d2"><img src="images/${ic}.svg" alt="" decoding="async"></figure></div>` : `<div class="wrap page-h">${crumbs(tt)}${txt}</div>`;
};

function ring(active, still){
  const C = D().CYCLE, n = C.length, cx = 200, cy = 200, r1 = 112, r2 = 184, gap = 2;
  const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  let segs = '', lbls = '';
  C.forEach((s, i) => {
    const a0 = -90 + i * 360 / n + gap, a1 = -90 + (i + 1) * 360 / n - gap;
    const [x0,y0] = pt(r2,a0), [x1,y1] = pt(r2,a1), [x2,y2] = pt(r1,a1), [x3,y3] = pt(r1,a0);
    segs += `<path class="seg${i === active ? ' on' : ''}" data-i="${i}"${still ? '' : ` tabindex="0" role="button" aria-pressed="${i === active}" aria-label="${i + 1}. ${esc(s.nom)}"`} d="M${x0} ${y0}A${r2} ${r2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r1} ${r1} 0 0 0 ${x3} ${y3}Z"><title>${esc(s.nom)}</title></path>`;
    const [lx,ly] = pt((r1 + r2) / 2, (a0 + a1) / 2);
    lbls += `<text class="lbl${i === active ? ' on' : ''}" x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle"><tspan x="${lx}" dy="-0.5em" font-size="11" font-family="JetBrains Mono, monospace" opacity=".7">0${i + 1}</tspan><tspan x="${lx}" dy="1.2em">${esc(s.nom)}</tspan></text>`;
  });
  return `<svg class="ring" viewBox="0 0 400 400" role="${still ? 'img' : 'group'}" aria-label="${t('ringAria')}"><defs><linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--a2)"/></linearGradient></defs><g class="spin"><circle class="orbit" cx="200" cy="200" r="196"/><circle cx="200" cy="4" r="3.5" style="fill:var(--a2)"/></g><circle class="orbit" cx="200" cy="200" r="100"/><g>${segs}</g>${lbls}<text class="mid" x="200" y="194" text-anchor="middle">${t('ringM1')}</text><text class="mid" x="200" y="220" text-anchor="middle">${t('ringM2')}</text><text class="mid2" x="200" y="246" text-anchor="middle">${t('ringM3')}</text></svg>`;
}

/* ---------- pages ---------- */
/* === Accueil : textes propres à la page d’accueil (scène animée, piliers, jeux) === */
Object.assign(UI.fr, {
  trust:['Aucun traceur, aucun cookie', 'Des outils qui tournent dans votre navigateur', 'En français et en anglais'],
  sceneAlt:'Illustration animée : un réseau mondial de machines échange des signaux. Quand l’une d’elles est repérée comme menace, une couche de défense l’isole avant qu’elle n’atteigne le reste du réseau.',
  sceneTag:'réseau de démonstration', sceneCount:'Menaces contenues :', sceneLeg:['Signal', 'Menace repérée', 'Isolée'], sceneLink:'Voir le cycle des vulnérabilités',
  pilH:'Ce que vous trouverez ici',
  pil:[
    ['Lire', 'Des articles courts et sourcés pour saisir l’essentiel, sans prérequis.', 'Parcourir les articles'],
    ['Essayer', 'Des outils pour manipuler les notions : risques, failles, mots de passe, en-têtes.', 'Ouvrir la boîte à outils'],
    ['Jouer', 'Des jeux pour s’entraîner aux bons réflexes, et d’autres pour souffler.', 'Choisir un jeu']
  ],
  hgK:'Jeux', hgT:'Apprendre en <em>jouant</em>', hgL:'Quelques minutes suffisent pour s’entraîner à repérer un piège, arrêter une attaque ou corriger un réglage risqué.', hgAll:'Tous les jeux'
});
Object.assign(UI.en, {
  trust:['No trackers, no cookies', 'Tools that run in your browser', 'In English and French'],
  sceneAlt:'Animated illustration: a worldwide network of machines exchanges signals. When one of them is flagged as a threat, a defence layer isolates it before it can reach the rest of the network.',
  sceneTag:'demo network', sceneCount:'Threats contained:', sceneLeg:['Signal', 'Threat flagged', 'Contained'], sceneLink:'See the vulnerability lifecycle',
  pilH:'What you’ll find here',
  pil:[
    ['Read', 'Short, sourced articles that get to the heart of a topic, no background needed.', 'Browse the articles'],
    ['Try', 'Tools to get hands-on with risk, vulnerabilities, passwords and security headers.', 'Open the toolbox'],
    ['Play', 'Games that train sharp security reflexes, and a few just to unwind.', 'Pick a game']
  ],
  hgK:'Games', hgT:'Learn by <em>playing</em>', hgL:'A few minutes is all it takes to practise spotting a scam, stopping an attack or fixing a risky setting.', hgAll:'All games'
});
/* Home page. The animated scene in the hero is drawn by hero.js (it mounts on #hero-scene after each render). */
function home(){
  const A = D().ARTICLES, T = TOOLS(), G = GAMES(), F = FUN();
  const tl = id => T.find(x => x.id === id), main3 = ['outil-vulns','outil-risques','outil-mdp'];
  const mini = [5,4,3,2,1].map(im => [1,2,3,4,5].map(p => `<i class="${lvl(p * im)[1]}"></i>`).join('')).join('');
  const nums = [A.length, T.length, G.length + F.length], lbl = [t('stA'), t('stT'), t('stG')], hrefs = ['#articles','#outils','#jeux'];
  const leg = t('sceneLeg'), v = tl('outil-vulns'), r = tl('outil-risques'), m = tl('outil-mdp');
  return `<section class="hero home-hero"><div class="wrap hero-g"><div class="hero-txt">
  <a class="badge fade-up" href="#jeu-config"><b>${t('badge')}</b>${t('badgeT')} <span class="arrow">→</span></a>
  <h1 class="hero-h"><span class="ln">${t('heroA')}</span> <span class="ln ln2"><em class="grad">${t('heroB')}</em></span></h1>
  <p class="lead fade-up d3">${t('heroLead')}</p>
  <div class="btns fade-up d3"><a class="btn glow" href="#articles">${t('readArt')} <span class="arrow">→</span></a><a class="btn alt" href="#outils">${t('tryTools')}</a></div>
  <ul class="trust fade-up d4">${t('trust').map(x => `<li>${x}</li>`).join('')}</ul>
  </div><div class="hero-scene fade-up d2" id="hero-scene"><canvas aria-hidden="true"></canvas><p class="sr">${t('sceneAlt')}</p>
   <div class="hs-hud" aria-hidden="true"><span class="hs-live"><i></i>${t('sceneTag')}</span><span class="hs-count">${t('sceneCount')} <b data-hero-count>0</b></span></div>
   <div class="hs-foot"><ul class="hs-leg"><li><i class="k1"></i>${leg[0]}</li><li><i class="k2"></i>${leg[1]}</li><li><i class="k3"></i>${leg[2]}</li></ul><a class="hs-link" href="#outil-vulns">${t('sceneLink')} <span class="arrow">→</span></a></div>
  </div></div></section>
  <section class="pillars-band" aria-labelledby="pil-h"><div class="wrap"><h2 class="sr" id="pil-h">${t('pilH')}</h2><div class="pillars">${t('pil').map(([vb, d, l], k) => `<a class="pillar" href="${hrefs[k]}"><span class="pl-top">${icon(['articles','outils','jeux'][k])}<span class="pl-n"><b data-count="${nums[k]}">${nums[k]}</b><small>${lbl[k]}</small></span></span><h3>${vb}</h3><p>${d}</p><span class="pl-go">${l} <span class="arrow">→</span></span></a>`).join('')}</div></div></section>
  <section class="band"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('pathK')}</span><h2>${t('pathT')}</h2><p class="lead">${t('pathL')}</p></div></div><div class="paths">${t('paths').map(([n, d, ids], k) => `<div class="path">${icon(['decouvrir','entreprise','pilotage'][k])}<span class="path-n" aria-hidden="true">0${k + 1}</span><h3>${n}</h3><p>${d}</p><ol>${ids.map(item).filter(Boolean).map(x => `<li><a href="${x.href}"><span class="path-t">${x.fam ? t('famLbl')[x.fam] : t('typ')[x.type]}</span><span>${svgi(x.ic)}${esc(x.t)}</span></a></li>`).join('')}</ol></div>`).join('')}</div></div></section>
  <section class="band panel"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('blog')}</span><h2>${t('latest')}</h2></div><a class="more" href="#articles">${t('allArt')} <span class="arrow">→</span></a></div><div class="latest">${A.slice(0,3).map(card).join('')}</div></div></section>
  <section class="band"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('lab')}</span><h2>${t('toolsSim')}</h2><p class="lead">${t('labLead')}</p></div><a class="more" href="#outils">${t('inRubric').outils} <span class="arrow">→</span></a></div>
  <div class="bento">
   ${v ? `<a class="card big" href="#outil-vulns">${icon('outil-vulns')}<h3>${esc(v.t)}</h3><p>${esc(v.d)}</p>
    <div class="term" style="margin-top:18px"><div class="term-h"><i></i><i></i><i></i><span>${t('term')[11]}</span></div><div class="term-b" id="term"></div></div><span class="go">${t('openSim')}</span></a>` : ''}
   ${r ? `<a class="card" href="#outil-risques">${icon('outil-risques')}<h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><div class="mini-heat" aria-hidden="true">${mini}</div><span class="go">${t('open')}</span></a>` : ''}
   ${m ? `<a class="card" href="#outil-mdp">${icon('outil-mdp')}<h3>${esc(m.t)}</h3><p>${esc(m.d)}</p><span class="go">${t('open')}</span></a>` : ''}
   ${T.filter(x => !main3.includes(x.id)).map(x => toolCard(x, 'w3')).join('')}
  </div></div></section>
  <section class="band panel"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('hgK')}</span><h2>${t('hgT')}</h2><p class="lead">${t('hgL')}</p></div><a class="more" href="#jeux">${t('hgAll')} <span class="arrow">→</span></a></div>
  <div class="arcade">${G.map(g => toolCard(g, 'edu tagged')).join('')}</div>
  <div class="fun-band rv">${icon('jeux')}<div class="fb-t">${famTag('fun')}<h3><a href="#jeux-detente">${t('pause')}</a></h3><p>${t('pauseP')}</p></div><ul class="fb-list">${F.map(f => `<li><a href="#${f.id}">${svgi(f.id)}<span>${esc(f.t)}</span></a></li>`).join('')}</ul></div>
  </div></section>
  <section class="band"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('culture')}</span><h2>${t('beyond')}</h2><p class="lead">${t('beyondLead')}</p></div></div><ol class="essays">${A.slice(3).filter(a => !['Cybersécurité','Cybersecurity','GRC'].includes(a.cat)).map((a, i) => `<li><a class="essay" href="#article-${a.slug}"><span class="es-n">${String(i + 1).padStart(2, '0')}</span><span class="es-pic"><img src="${esc(cover(a.slug))}" alt="" loading="lazy" decoding="async"></span><span class="es-b"><span class="kicker">${svgi(a.slug)}${esc(a.cat)}${newTag(a)}</span><h3>${esc(a.titre)}</h3><p>${esc(a.chapo)}</p></span><span class="es-go">${t('read')} · ${minutes(a.corps)} ${t('min')} <span class="arrow">→</span></span></a></li>`).join('')}</ol></div></section>
  <section class="band"><div class="wrap"><div class="cta rv"><span class="kicker">${t('coach')}</span><h2>${t('stuck')}</h2><p>${t('stuckP')}</p><div class="btns"><a class="btn glow" href="#contact">${t('contactMe')} <span class="arrow">→</span></a></div></div></div></section>`;
}

/* ---------- home terminal (fictional demo scan) ---------- */
function termLines(){
  const w = t('term');
  return [
   [`<span class="pr">$</span> <span class="hi">${w[0]}</span>`, 500],
   [`  ${w[1]}`, 700],
   [`<span class="pr">$</span> <span class="hi">${w[2]}</span>`, 500],
   [`  <span class="ko">${w[3]}</span>  ${w[4]}`, 650],
   [`  <span class="wa">${w[5]}</span>  ${w[6]}`, 650],
   [`  <span class="ok">${w[7]}</span>  ${w[8]}`, 650],
   [`<span class="pr">$</span> <span class="hi">${w[9]}</span>`, 500],
   [`  <span class="ok">✓</span> ${w[10]}`, 2600]
  ];
}
let termTimer = null;
function runTerm(){
  clearTimeout(termTimer);
  const el = $('#term'); if (!el) return;
  const L = termLines();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches){ el.innerHTML = L.map(l => l[0]).join('\n'); return; }
  let k = 0, out = [];
  const step = () => {
    if (!document.body.contains(el)) return;
    if (k >= L.length){ k = 0; out = []; }
    out.push(L[k][0]);
    el.innerHTML = out.join('\n') + ' <span class="cur"></span>';
    termTimer = setTimeout(step, L[k++][1]);
  };
  step();
}

let catF = 'all';
function articles(){
  const A = D().ARTICLES;
  const cats = ['all', ...new Set(A.map(a => a.cat))];
  const list = A.filter(a => catF === 'all' || a.cat === catF);
  const f = catF === 'all' ? list[0] : null, rest = f ? list.slice(1) : list;
  const feat = f ? `<a class="card art-card feat" href="#article-${f.slug}"><span class="cover"><img src="${esc(cover(f.slug))}" alt="" decoding="async"></span><span class="feat-b"><span class="kicker">${t('featured')} · ${esc(f.cat)}${newTag(f)}</span><h3>${esc(f.titre)}</h3><p>${esc(f.chapo)}</p><span class="go">${t('read')} · ${minutes(f.corps)} ${t('min')}</span></span></a>` : '';
  return head(t('artK'), t('artT'), t('artL'), 'articles') +
  `<div class="wrap hub"><div class="list-h"><div class="chips" id="cats" role="group" aria-label="${t('artT')}">${cats.map(c => `<button type="button" class="${c === catF ? 'on' : ''}" aria-pressed="${c === catF}" data-c="${esc(c)}">${c === 'all' ? t('all') : esc(c)}</button>`).join('')}</div><p class="note">${t('artCount')(list.length)}</p></div>${feat}<div class="cards">${rest.map(card).join('')}</div></div>`;
}
function initArticles(){
  $('#cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; catF = b.dataset.c; render(true); const nb = $(`#cats [data-c="${CSS.escape(catF)}"]`); if (nb) nb.focus(); });
}

function article(slug){
  const A = D().ARTICLES, i = A.findIndex(a => a.slug === slug);
  if (i < 0) return notFound();
  const a = A[i], x = EX(slug);
  return `<article class="art">${crumbs(a.titre)}
  <h1 class="fade-up d1">${esc(a.titre)}</h1><p class="chapo fade-up d2">${esc(a.chapo)}</p>
  <div class="meta"><span>${t('by')} ${auteur()}</span><span>·</span><span>${minutes(a.corps)} ${t('minRead')}</span>${pubDate(a) ? `<span>·</span>${pubLine(a)}` : ''}<span>·</span><span>${svgi(slug)} ${esc(a.cat)}</span></div>
  <figure class="art-cover fade-up d2"><img src="${esc(cover(slug))}" alt="${t('cover')}${t('sep')}${esc(a.titre)}" width="1200" height="630" decoding="async"></figure>
  ${x && x.pts ? `<div class="box essentials"><span class="kicker">${svgi('star')}${t('essentials')}</span><ol>${x.pts.map(p => `<li>${p}</li>`).join('')}</ol></div>` : ''}
  ${a.corps}
  ${a.outil ? `<div class="box"><span class="kicker">${svgi('essayer')}${t('tryIt')}</span><h3>${t('practice')}</h3><a class="btn glow" href="${a.outil[0]}">${esc(a.outil[1])}</a></div>` : ''}
  ${x && x.src ? `<div class="box sources"><span class="kicker">${svgi('norme')}${t('sources')}</span><ul>${x.src.map(p => `<li>${p}</li>`).join('')}</ul></div>` : ''}
  </article>`;
}

const hubGroup = (k, n, d, cards, ic, f) => `<section class="hub-g${f ? ' fam-' + f : ''}"${f ? ` id="g-${f}"` : ''} aria-labelledby="hg${k}"><div class="hub-h">${ic ? icon(ic) : ''}<span class="hub-n">0${k + 1}</span><h2 id="hg${k}">${f ? `<span class="fam-mark">${svgi('fam-' + f)}</span>` : ''}${esc(n)}</h2><p class="muted">${esc(d)}</p></div><div class="cards two">${cards}</div></section>`;
function outils(){
  const T = TOOLS();
  return head(t('toolsK'), t('toolsT'), t('toolsL'), 'outils') + `<div class="wrap hub">${t('toolGroups').map(([n, d, ids, ic], k) => hubGroup(k, n, d, ids.map(id => T.find(x => x.id === id)).filter(Boolean).map(x => toolCard(x)).join(''), ic || ['grp-risques','grp-acces'][k])).join('')}</div>`;
}
function jeux(){
  return head(t('gamesK'), t('gamesT'), t('gamesL'), 'jeux') + `<div class="wrap hub">${hubGroup(0, t('gEdu'), t('gEduL'), GAMES().map(x => toolCard(x, 'edu')).join(''), undefined, 'edu')}${hubGroup(1, t('gFun'), t('gFunL'), FUN().map(x => toolCard(x, 'fun')).join(''), undefined, 'fun')}</div>`;
}
/* #jeux-pedagogiques and #jeux-detente show the games hub opened at that family (the hash router has no in-page anchors) */
const toFam = f => () => setTimeout(() => {
  const g = document.getElementById('g-' + f), h2 = g && g.querySelector('h2'); if (!g) return;
  g.classList.add('in'); g.scrollIntoView({block:'start'}); h2.tabIndex = -1; h2.focus({preventScroll:true});
}, 0);

/* ---------- tool: risk register ---------- */
/* Saved risks keep their own text; only the sample set is translated. */
const RK = 'cyber-risques-v1';
const RISK_EX = {
 fr: [
  {id:1, nom:'Rançongiciel sur le serveur de fichiers', actif:'Serveur de fichiers', p:3, i:5, t:'Réduire', own:'Responsable IT', act:'Sauvegardes hors ligne testées chaque mois', rp:2, ri:3, revIn:90},
  {id:2, nom:'Fuite de données clients par email', actif:'Messagerie', p:3, i:4, t:'Réduire', own:'Délégué à la protection des données', act:'Chiffrement des envois sensibles', rp:2, ri:4, revIn:180},
  {id:3, nom:'Panne prolongée du fournisseur cloud', actif:'Application de facturation', p:2, i:4, t:'Partager', own:'Direction', act:'Clause de disponibilité et plan de continuité', rp:2, ri:3, revIn:365, acc:'Direction'},
  {id:4, nom:'Mot de passe faible sur le VPN', actif:'Accès VPN', p:4, i:4, t:'Réduire', own:'Responsable IT', act:'Activer la double authentification', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Vol d’un ordinateur portable', actif:'Postes nomades', p:3, i:2, t:'Réduire', own:'Responsable IT', act:'Chiffrement des disques', rp:3, ri:1, revIn:180},
  {id:6, nom:'Défiguration du site vitrine', actif:'Site web', p:2, i:2, t:'Accepter', own:'Communication', act:'Revue annuelle', rp:2, ri:2, revIn:365, acc:'Direction'}
 ],
 en: [
  {id:1, nom:'Ransomware on the file server', actif:'File server', p:3, i:5, t:'Réduire', own:'IT manager', act:'Offline backups tested every month', rp:2, ri:3, revIn:90},
  {id:2, nom:'Customer data leak by email', actif:'Email', p:3, i:4, t:'Réduire', own:'Data protection officer', act:'Encrypt sensitive emails', rp:2, ri:4, revIn:180},
  {id:3, nom:'Prolonged cloud provider outage', actif:'Billing application', p:2, i:4, t:'Partager', own:'Management', act:'Availability clause and continuity plan', rp:2, ri:3, revIn:365, acc:'Management'},
  {id:4, nom:'Weak password on the VPN', actif:'VPN access', p:4, i:4, t:'Réduire', own:'IT manager', act:'Turn on two-factor authentication', rp:2, ri:4, revIn:-10},
  {id:5, nom:'Theft of a laptop', actif:'Mobile workstations', p:3, i:2, t:'Réduire', own:'IT manager', act:'Disk encryption', rp:3, ri:1, revIn:180},
  {id:6, nom:'Defacement of the company website', actif:'Website', p:2, i:2, t:'Accepter', own:'Communications', act:'Annual review', rp:2, ri:2, revIn:365, acc:'Management'}
 ]
};
const lvl = s => { const L = t('levels'); return s >= 17 ? [L[0],'c4'] : s >= 10 ? [L[1],'c3'] : s >= 5 ? [L[2],'c2'] : [L[3],'c1']; };
const treatName = v => t('treat')[v] || v;
let risks = [], editId = null, lastDel = null, rq = '';
/* Vocabulaire ISO/IEC 27005:2022 (§ 3.2.7, options de traitement) : modifier (réduire), conserver (accepter), éviter, partager.
   Les clés enregistrées restent les anciennes (« Réduire », « Éviter », « Accepter ») ; « Transférer » (ancien terme) devient « Partager ».
   Risque résiduel (§ 3.1.17) : le risque qui reste après traitement, noté ici rp × ri. Date de revue : rev (AAAA-MM-JJ). Accepté par : acc. */
const TREATS = ['Réduire', 'Partager', 'Éviter', 'Accepter'];
const isoDay = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
/* Conversion des registres déjà enregistrés (clé cyber-risques-v1, format du lot 1 et d’avant) : on garde les champs connus,
   on corrige les valeurs hors bornes, on ajoute les nouveaux champs seulement s’ils sont valides. Une entrée illisible est écartée. */
function riskMigrate(list){
  if (!Array.isArray(list)) return null;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : typeof v === 'number' ? String(v) : '';
  const lv = v => { const n = Math.round(+v); return n >= 1 && n <= 5 ? n : null; };
  const out = [], seen = new Set();
  for (const r of list){
    if (!r || typeof r !== 'object') continue;
    const nom = str(r.nom, 200).trim(); if (!nom) continue;
    let id = Math.round(+r.id); if (!(id > 0) || seen.has(id)) id = Math.max(0, ...seen) + 1;
    seen.add(id);
    const t0 = str(r.t, 20), t = t0 === 'Transférer' ? 'Partager' : TREATS.includes(t0) ? t0 : 'Réduire';
    const x = {id, nom, actif: str(r.actif, 200), p: lv(r.p) || 3, i: lv(r.i) || 3, t, own: str(r.own, 200), act: str(r.act, 400)};
    const rp = lv(r.rp), ri = lv(r.ri);
    if (rp && ri){ x.rp = rp; x.ri = ri; }
    if (typeof r.rev === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.rev) && !isNaN(Date.parse(r.rev))) x.rev = r.rev;
    const acc = str(r.acc, 200).trim(); if (acc) x.acc = acc;
    out.push(x);
  }
  return out;
}
const freshRisks = () => riskMigrate(RISK_EX[LANG].map(r => ({...r, rev: r.revIn === undefined ? undefined : isoDay(Date.now() + r.revIn * 864e5)})));
/* revue à faire : date passée (ou aujourd’hui) */
const revDue = r => !!r.rev && r.rev <= isoDay(Date.now());
const fmtDay = d => new Date(d + 'T12:00:00').toLocaleDateString(LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'short', year:'numeric'});
const RKE = 'cyber-risques-modifie';
const edited = v => store.set(RKE, v);

function viewRisks(){
  const opt = sel => [1,2,3,4,5].map(v => `<option value="${v}"${v === sel ? ' selected' : ''}>${v}</option>`).join('');
  const optRes = () => `<option value="">${t('rResNone')}</option>` + opt(0);
  return head(t('rK'), t('rT'), t('rL'), 'outil-risques') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool">
  <form class="panelbox form" id="rf"><h3 class="full" id="rf-t">${t('rNew')}</h3>
   <label class="full">${t('rName')}<input id="r-nom" required placeholder="${t('rPh')}"></label>
   <label>${t('rAsset')}<input id="r-actif"></label>
   <label>${t('rOwner')}<input id="r-own"></label>
   <label>${t('rP')}<select id="r-p">${opt(3)}</select></label>
   <label>${t('rI')}<select id="r-i">${opt(3)}</select></label>
   <label>${t('rTreat')}<select id="r-t">${TREATS.map(v => `<option value="${v}">${treatName(v)}</option>`).join('')}</select></label>
   <label class="full">${t('rAct')}<input id="r-act"></label>
   <fieldset class="full r-res"><legend>${t('rRes')}</legend><p class="note">${t('rResH')}</p>
    <label>${t('rP')}<select id="r-rp">${optRes()}</select></label>
    <label>${t('rI')}<select id="r-ri">${optRes()}</select></label>
    <label>${t('rRev')}<input id="r-rev" type="date"></label>
    <label>${t('rAcc')}<input id="r-acc" placeholder="${t('rAccPh')}"></label>
   </fieldset>
   <div class="full btns"><button type="submit" id="r-save">${t('rAdd')}</button><button type="button" class="alt" id="r-cancel" hidden>${t('rCancel')}</button></div>
  </form>
  <div class="panelbox"><h3>${t('rMatrix')}</h3><div class="heat" id="heat"></div><p class="note" style="margin-top:8px">${t('rScore')}</p></div>
  </div>
  <h2 style="margin-top:36px">${t('rReg')}</h2>
  <div class="toolbar"><input id="r-q" type="search" placeholder="${t('rSearch')}" aria-label="${t('rSearchA')}"><button type="button" class="alt" id="r-undo" hidden>${t('rUndo')}</button><button type="button" class="alt" id="r-csv">${t('rCsv')}</button><button type="button" class="ghost" id="r-reset">${t('rReset')}</button></div>
  <p class="note">${t('rNote')}</p>
  <div id="r-table"></div><textarea id="r-out" rows="6" hidden readonly aria-label="${t('rCsvA')}"></textarea></div>`;
}
const resCell = r => { if (!r.rp) return `<span class="muted">${t('rResNone')}</span>`; const [l, c] = lvl(r.rp * r.ri); return `<span class="pill ${c}">${r.rp * r.ri} · ${l}</span>`; };
function drawRisks(){
  const cells = [];
  for (let im = 5; im >= 1; im--){
    cells.push(`<div class="ax">${im}</div>`);
    for (let p = 1; p <= 5; p++){
      const here = risks.filter(r => r.p === p && r.i === im);
      cells.push(`<div class="cell ${lvl(p * im)[1]}" title="${t('rCellT')(p, im)}">${here.map(r => `<span class="tag">R${r.id}</span>`).join('')}</div>`);
    }
  }
  cells.push('<div class="ax"></div>', ...[1,2,3,4,5].map(p => `<div class="ax">${p}</div>`));
  $('#heat').innerHTML = cells.join('') + `<div class="ax" style="grid-column:2/-1">${t('rProbAxis')}</div>`;
  const q = rq.toLowerCase(), cols = t('rCols');
  const rows = risks.filter(r => !q || (r.nom + r.actif + r.own + r.act).toLowerCase().includes(q)).sort((a, b) => b.p * b.i - a.p * a.i);
  $('#r-table').innerHTML = rows.length ? `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => { const [l,c] = lvl(r.p * r.i); return `<tr class="click" data-id="${r.id}"><td>R${r.id}</td><td>${esc(r.nom)}</td><td>${esc(r.actif)}</td><td><span class="pill ${c}">${r.p * r.i} · ${l}</span></td><td>${resCell(r)}</td><td>${esc(treatName(r.t))}${r.acc ? `<br><span class="note">${t('rAccBy')(esc(r.acc))}</span>` : ''}</td><td>${esc(r.own)}</td><td>${esc(r.act)}</td><td>${r.rev ? `<span class="${revDue(r) ? 'r-due' : ''}">${fmtDay(r.rev)}${revDue(r) ? ` · ${t('rDue')}` : ''}</span>` : '<span class="muted">—</span>'}</td><td><span class="r-acts"><button type="button" class="alt" data-edit="${r.id}" aria-label="${t('rEdit')} R${r.id}">${t('rEdit')}</button><button type="button" class="ghost" data-del="${r.id}" aria-label="${t('rDel')} R${r.id}">${t('rDel')}</button></span></td></tr>`; }).join('')}</tbody></table>` : `<p class="muted">${t('rNone')}</p>`;
  $('#r-undo').hidden = !lastDel;
  store.set(RK, risks);
}
function resetForm(){
  editId = null; $('#rf').reset(); $('#r-p').value = 3; $('#r-i').value = 3; $('#r-rp').value = ''; $('#r-ri').value = '';
  $('#rf-t').textContent = t('rNew'); $('#r-save').textContent = t('rAdd'); $('#r-cancel').hidden = true;
}
function initRisks(){
  risks = (store.get(RKE, false) && riskMigrate(store.get(RK, null))) || freshRisks();
  $('#rf').addEventListener('submit', e => {
    e.preventDefault();
    const v = {nom:$('#r-nom').value.trim(), actif:$('#r-actif').value.trim(), own:$('#r-own').value.trim(), p:+$('#r-p').value, i:+$('#r-i').value, t:$('#r-t').value, act:$('#r-act').value.trim(),
      rp:+$('#r-rp').value || undefined, ri:+$('#r-ri').value || undefined, rev:$('#r-rev').value || undefined, acc:$('#r-acc').value.trim() || undefined};
    if (!v.nom) return;
    if (!v.rp || !v.ri) v.rp = v.ri = undefined;
    if (editId){ const r = risks.find(x => x.id === editId); ['rp', 'ri', 'rev', 'acc'].forEach(k => delete r[k]); Object.assign(r, riskMigrate([{...v, id: editId}])[0]); }
    else risks.push(riskMigrate([{...v, id: risks.reduce((m, r) => Math.max(m, r.id), 0) + 1}])[0]);
    edited(true); resetForm(); drawRisks();
  });
  $('#r-cancel').addEventListener('click', resetForm);
  $('#r-table').addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d){ const id = +d.dataset.del; const k = risks.findIndex(r => r.id === id); lastDel = {r: risks[k], k}; risks.splice(k, 1); edited(true); if (editId === id) resetForm(); drawRisks(); return; }
    /* « Modifier » (bouton, donc clavier et lecteur d'écran) ou clic sur la ligne (souris) */
    const ed = e.target.closest('[data-edit]'), tr = ed || e.target.closest('tr[data-id]'); if (!tr) return;
    const r = risks.find(x => x.id === +(ed ? ed.dataset.edit : tr.dataset.id)); if (!r) return; editId = r.id;
    $('#r-nom').value = r.nom; $('#r-actif').value = r.actif; $('#r-own').value = r.own; $('#r-p').value = r.p; $('#r-i').value = r.i; $('#r-t').value = r.t; $('#r-act').value = r.act;
    $('#r-rp').value = r.rp || ''; $('#r-ri').value = r.ri || ''; $('#r-rev').value = r.rev || ''; $('#r-acc').value = r.acc || '';
    $('#rf-t').textContent = t('rEdit') + ' R' + r.id; $('#r-save').textContent = t('rSave'); $('#r-cancel').hidden = false;
    $('#rf').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
    if (ed) $('#r-nom').focus({preventScroll:true});
  });
  $('#r-undo').addEventListener('click', () => { if (lastDel){ risks.splice(lastDel.k, 0, lastDel.r); lastDel = null; edited(true); drawRisks(); } });
  $('#r-q').addEventListener('input', e => { rq = e.target.value; drawRisks(); });
  $('#r-reset').addEventListener('click', () => { risks = freshRisks(); lastDel = null; edited(false); resetForm(); drawRisks(); });
  $('#r-csv').addEventListener('click', () => {
    const q = s => '"' + String(s).replace(/"/g, '""') + '"';
    const csv = [t('rCsvHead'), ...risks.map(r => ['R' + r.id, r.nom, r.actif, r.p, r.i, r.p * r.i, lvl(r.p * r.i)[0], treatName(r.t), r.own, r.act, r.rp ? r.rp * r.ri : '', r.rp ? lvl(r.rp * r.ri)[0] : '', r.acc || '', r.rev || ''].map(q).join(';'))].join('\n');
    const out = $('#r-out'), b = $('#r-csv');
    const show = () => { out.hidden = false; out.value = csv; out.select(); b.textContent = t('rCopyBelow'); };
    if (navigator.clipboard) navigator.clipboard.writeText(csv).then(() => { b.textContent = t('rCopied'); setTimeout(() => b.textContent = t('rCsv'), 1800); }, show); else show();
  });
  drawRisks();
}

/* ---------- tool: vulnerability lifecycle ---------- */
const EXPO = {internet:1, interne:0.75, isole:0.5};
const CRIT = {critique:1.2, important:1, standard:0.8};
const EXPL = {aucun:0, public:1.5, actif:3};
/* Priorité 0 (« urgence ») : faille exploitée activement (par exemple listée au catalogue KEV de la CISA) ET exposée sur Internet.
   C’est l’esprit de la décision « Act » de l’arbre SSVC de la CISA (2022) : corriger au plus vite, avec une mesure de contournement immédiate.
   Le délai de 24 à 72 h est un exemple de politique, à adapter. */
function prio(v){
  const s = v.cvss * EXPO[v.expo] * CRIT[v.crit] + EXPL[v.expl];
  const p = v.expl === 'actif' && v.expo === 'internet' ? 0 : s >= 10 ? 1 : s >= 7 ? 2 : s >= 4 ? 3 : 4;
  return {s, p, d: t('delays')[p], c:['c4 urgent', 'c4', 'c3', 'c2', 'c1'][p]};
}
const prioName = p => p === 0 ? t('vUrgent') : t('vPrio') + ' ' + p;
let stage = 2;
function viewVulns(){
  const sel = (id, key, v) => `<select id="${id}">${Object.entries(t(key)).map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  return head(t('vK'), t('vT'), t('vL'), 'outil-vulns') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool"><div id="ring-box">${ring(stage)}</div><div class="panelbox" id="stage" aria-live="polite"></div></div>
  <h2 style="margin-top:40px">${t('vCalc')}</h2>
  <div class="tool"><div class="panelbox form" id="pf">
   <label class="full">${t('cvVec')}<input id="v-vec" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="400" placeholder="CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N" aria-describedby="v-vec-h"></label>
   <p class="full note" id="v-vec-h">${t('cvHelp')}</p>
   <div class="full btns cv-ex" role="group" aria-label="${t('cvExL')}">${t('cvEx').map(([k, x]) => `<button type="button" class="ghost" data-cv="${k}">${x}</button>`).join('')}</div>
   <div class="full cv-out" id="v-vec-out" aria-live="polite"></div>
   <label>${t('vCvss')}<input id="v-cvss" type="number" min="0" max="10" step="0.1" value="8.1"></label>
   <label>${t('vExpl')}${sel('v-expl', 'EXPL', 'public')}</label>
   <label>${t('vExpo')}${sel('v-expo', 'EXPO', 'internet')}</label>
   <label>${t('vCrit')}${sel('v-crit', 'CRIT', 'important')}</label>
  </div><div><div class="result" id="v-res" aria-live="polite"></div><p class="note" style="margin-top:10px">${t('vPolicy')}</p></div></div>
  <h2 style="margin-top:40px">${svgi('inject')} ${t('injT')}</h2><p>${t('injL')}</p>
  <div class="tool"><div class="panelbox form" id="inj">
   <label class="full">${t('injPreset')}<select id="i-pre">${t('injPresets').map(([k, x]) => `<option value="${k}">${x}</option>`).join('')}</select></label>
   <label class="full">${t('injName')}<input id="i-name" maxlength="90"></label>
   <label>${t('injId')}<input id="i-id" maxlength="24"></label>
   <label>${t('injAsset')}<input id="i-asset" maxlength="60"></label>
   <label>${t('vCvss')}<input id="i-cvss" type="number" min="0" max="10" step="0.1" value="7.5"></label>
   <label>${t('vExpl')}${sel('i-expl', 'EXPL', 'public')}</label>
   <label>${t('vExpo')}${sel('i-expo', 'EXPO', 'internet')}</label>
   <label>${t('vCrit')}${sel('i-crit', 'CRIT', 'important')}</label>
   <label class="full">${t('injDesc')}<textarea id="i-desc" rows="3" maxlength="400"></textarea></label>
   <div class="btns full"><button type="button" class="glowb" id="i-go">${t('injBtn')}</button><button type="button" class="alt" id="i-clear">${t('injReset')}</button></div>
  </div><div class="panelbox walk" id="i-walk" aria-live="polite"></div></div>
  <h2 style="margin-top:40px">${t('vQueue')}</h2><p>${t('vQueueP')}</p><div id="backlog"></div>${viewBeyond()}</div>`;
}
function drawStage(){
  const C = D().CYCLE, s = C[stage];
  $('#stage').innerHTML = `<span class="kicker">${t('vStep')(stage + 1, C.length)}</span><h3>${esc(s.nom)}</h3><p>${esc(s.quoi)}</p><p><strong>${t('vGet')}</strong> ${esc(s.sortie)}</p><p><strong>${t('vKpi')}</strong> ${esc(s.kpi)}</p><div class="btns"><button type="button" class="alt" id="st-prev">${t('vPrev')}</button><button type="button" id="st-next">${t('vNext')}</button></div>`;
  $('#ring-box').innerHTML = ring(stage);
}
function drawPrio(){
  const v = {cvss: Math.min(10, Math.max(0, +$('#v-cvss').value || 0)), expl:$('#v-expl').value, expo:$('#v-expo').value, crit:$('#v-crit').value};
  const r = prio(v);
  $('#v-res').innerHTML = `<span class="pill ${r.c}" style="font-size:18px;padding:6px 14px">${prioName(r.p)}</span><div><div class="big">${fmt(r.s)}</div><div class="note">${t('vScore')}</div></div><div>${t('vFix')} <strong>${r.d}</strong></div>`;
}
/* ---------- lecteur de vecteur CVSS 4.0 (moteur dans cvss4.js, chargé à la demande) ---------- */
const cvLib = () => typeof CVSS4 !== 'undefined' ? CVSS4 : null;
function loadCvss(){
  if (cvLib()) return Promise.resolve(cvLib());
  const tag = window.CYLazy && document.querySelector('script[type="text/x-lazy"][data-lib="cvss4"]');
  return tag ? CYLazy.load(tag).then(cvLib) : Promise.resolve(null);
}
const CV_EXPL = {A:'actif', P:'public', U:'aucun'};
function drawVec(){
  const out = $('#v-vec-out'), raw = $('#v-vec').value.trim(); if (!out) return;
  if (!raw){ out.innerHTML = ''; return; }
  const C = cvLib();
  if (!C){ out.innerHTML = `<p class="note">${t('cvLoading')}</p>`; loadCvss().then(c => { if (c) drawVec(); else out.innerHTML = `<p class="note">${t('cvNoLib')}</p>`; }); return; }
  const T = C.TXT[LANG], r = C.parse(raw);
  if (!r.ok){
    const msg = e => { const f = T.err[e.code]; return typeof f === 'function' ? f(e.metric || e.value || '', e.value || '') : f; };
    out.innerHTML = `<div class="cv-err" role="alert"><strong>${t('cvBad')}</strong><ul>${r.errors.slice(0, 6).map(e => `<li>${esc(msg(e))}</li>`).join('')}</ul></div>`;
    return;
  }
  const sc = C.score(r.metrics), sev = C.severity(sc), sevC = {none:'c1', low:'c1', medium:'c2', high:'c3', critical:'c4'}[sev];
  const rows = C.ORDER.filter(k => r.metrics[k] && (C.GROUP(k) === 'base' || r.metrics[k] !== 'X'));
  const groups = ['base', 'threat', 'env', 'supp'].map(g => [g, rows.filter(k => C.GROUP(k) === g)]).filter(([, l]) => l.length);
  out.innerHTML = `<div class="cv-sum"><span class="pill ${sevC}">${fmt(sc)} · ${T.sev[sev]}</span> <span class="mono note">${esc(T.nom[r.nomenclature])}</span></div>
  ${r.warnings.map(w => `<p class="note">${esc(T.err[w.code])}</p>`).join('')}
  ${groups.map(([g, l]) => `<h4 class="cv-g">${T.groups[g]}</h4><dl class="cv-dl">${l.map(k => { const d = C.describe(k, r.metrics[k], LANG); return `<div><dt><span class="mono">${k}:${esc(r.metrics[k])}</span> ${esc(d.name)}</dt><dd>${esc(d.value)}</dd></div>`; }).join('')}</dl>`).join('')}
  <p class="note">${t('cvNote')(r.nomenclature)}</p>`;
  $('#v-cvss').value = sc;
  if (r.metrics.E && CV_EXPL[r.metrics.E]) $('#v-expl').value = CV_EXPL[r.metrics.E];
  drawPrio();
}
const IK = 'cyber-vulns-injectees';
const PRESETS = {
 fr: {sql:{name:'Injection SQL dans le formulaire de connexion', asset:'Portail clients', cvss:9.8, expl:'public', expo:'internet', crit:'critique', desc:'Le champ « identifiant » est inséré tel quel dans la requête SQL : un attaquant peut lire ou modifier la base clients.'},
      log:{name:'Composant de journalisation vulnérable', asset:'Serveur d’applications interne', cvss:9.0, expl:'actif', expo:'interne', crit:'important', desc:'Une version ancienne de la bibliothèque de journalisation permet d’exécuter du code à distance via un message piégé.'},
      tls:{name:'Ancienne version de TLS activée', asset:'Imprimante du 2e étage', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard', desc:'L’interface d’administration accepte encore TLS 1.0, ce qui affaiblit le chiffrement des échanges.'}},
 en: {sql:{name:'SQL injection in the login form', asset:'Customer portal', cvss:9.8, expl:'public', expo:'internet', crit:'critique', desc:'The “username” field is inserted as is into the SQL query: an attacker can read or change the customer database.'},
      log:{name:'Vulnerable logging component', asset:'Internal application server', cvss:9.0, expl:'actif', expo:'interne', crit:'important', desc:'An old version of the logging library lets a crafted message run code remotely.'},
      tls:{name:'Old TLS version still enabled', asset:'Second-floor printer', cvss:5.3, expl:'aucun', expo:'interne', crit:'standard', desc:'The admin interface still accepts TLS 1.0, which weakens the encryption of the exchanges.'}}
};
const DUEDAYS = [3, 7, 30, 90, 180];
const dueDate = (p, from) => new Date((from || Date.now()) + DUEDAYS[p] * 864e5).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'long', year:'numeric'});
function applyPreset(k){
  const v = PRESETS[LANG][k];
  $('#i-name').value = v ? v.name : ''; $('#i-asset').value = v ? v.asset : ''; $('#i-desc').value = v ? v.desc : '';
  $('#i-id').value = 'DEMO-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  if (v){ $('#i-cvss').value = v.cvss; $('#i-expl').value = v.expl; $('#i-expo').value = v.expo; $('#i-crit').value = v.crit; }
}
function drawWalk(v){
  const el = $('#i-walk'); if (!el) return;
  if (!v){ el.innerHTML = `<span class="kicker">${t('injT')}</span><p class="muted">${t('injL')}</p>`; return; }
  const r = prio(v), C = D().CYCLE, due = dueDate(r.p, v.at);
  const vv = {...v, score: fmt(r.s), explL: t('EXPL')[v.expl], expoL: t('EXPO')[v.expo], critL: t('CRIT')[v.crit]};
  el.innerHTML = `<div class="walk-h"><span class="pill ${r.c}">P${r.p}</span><strong>${esc(v.name)}</strong><span class="mono note">${esc(v.id)}</span></div>${v.desc ? `<p class="note">${esc(v.desc)}</p>` : ''}
  <ol class="steps">${t('injWalk')({...vv, asset: esc(v.asset || '?'), id: esc(v.id)}, r, due).map((x, k) => `<li style="--d:${k * 120}ms"><b>0${k + 1} · ${esc(C[k].nom)}</b><span>${x}</span></li>`).join('')}</ol>
  <p class="note">${t('injAdded')}</p>`;
  $('#ring-box').innerHTML = ring(2);
}
function drawBacklog(){
  const B = [...D().BACKLOG, ...store.get(IK, [])], cols = t('vCols');
  const byCvss = [...B].sort((a, b) => b.cvss - a.cvss).map(x => x.id);
  const rows = B.map(x => ({...x, r: prio(x)})).sort((a, b) => a.r.p - b.r.p || b.r.s - a.r.s);
  $('#backlog').innerHTML = `<table class="stack"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((x, k) => `<tr><td>${k + 1}</td><td>${esc(x.nom)}${x.inj ? ` <span class="pill c0">${t('injBadge')}</span><br><span class="note">${t('injDue')} ${dueDate(x.r.p, x.at)}</span>` : ''}</td><td>${fmt(x.cvss)}</td><td>${t('EXPL')[x.expl]} · ${t('EXPO')[x.expo]} · ${t('vAsset')} ${t('CRIT')[x.crit].toLowerCase()}</td><td><span class="pill ${x.r.c}">P${x.r.p} · ${x.r.d}</span></td><td>${byCvss.indexOf(x.id) + 1}</td></tr>`).join('')}</tbody></table><p class="note">${t('vFict')}</p>`;
}
function initVulns(){
  $('#ring-box').addEventListener('click', e => { const p = e.target.closest('[data-i]'); if (p){ stage = +p.dataset.i; drawStage(); } });
  $('#ring-box').addEventListener('keydown', e => {
    const p = e.target.closest('[data-i]'); if (!p) return;
    const n = D().CYCLE.length, k = e.key;
    if (k === 'Enter' || k === ' ') stage = +p.dataset.i;
    else if (k === 'ArrowRight' || k === 'ArrowDown') stage = (+p.dataset.i + 1) % n;
    else if (k === 'ArrowLeft' || k === 'ArrowUp') stage = (+p.dataset.i + n - 1) % n;
    else return;
    e.preventDefault(); drawStage(); $(`#ring-box [data-i="${stage}"]`).focus();
  });
  $('#stage').addEventListener('click', e => {
    const n = D().CYCLE.length;
    if (e.target.id === 'st-next') stage = (stage + 1) % n;
    else if (e.target.id === 'st-prev') stage = (stage + n - 1) % n;
    else return;
    drawStage();
  });
  $('#pf').addEventListener('input', e => { if (e.target.id === 'v-vec') drawVec(); else drawPrio(); });
  $('#pf').addEventListener('click', e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    loadCvss().then(C => { const x = C && C.EXAMPLES.find(v => v.id === b.dataset.cv); if (x){ $('#v-vec').value = x.v; drawVec(); } else drawVec(); });
  });
  $('#i-pre').addEventListener('change', e => applyPreset(e.target.value));
  $('#i-go').addEventListener('click', () => {
    const name = $('#i-name').value.trim();
    if (!name){ $('#i-walk').innerHTML = `<p>${t('injEmpty')}</p>`; $('#i-name').focus(); return; }
    const v = {id: $('#i-id').value.trim() || 'DEMO', nom: name, name, asset: $('#i-asset').value.trim(), desc: $('#i-desc').value.trim(),
      cvss: Math.min(10, Math.max(0, +$('#i-cvss').value || 0)), expl: $('#i-expl').value, expo: $('#i-expo').value, crit: $('#i-crit').value, inj: true, at: Date.now()};
    const L = store.get(IK, []); L.push(v); store.set(IK, L.slice(-20));
    drawWalk(v); drawBacklog();
  });
  $('#i-clear').addEventListener('click', () => { store.set(IK, []); drawWalk(null); drawBacklog(); });
  applyPreset('sql'); $('#i-pre').value = 'sql';
  drawStage(); drawPrio(); drawBacklog(); drawWalk(null); initBeyond();
}

/* ---------- vulns: beyond the CVSS score. Fictional queue, nothing is fetched. ---------- */
const BC = [
  {id:'DEMO-2026-0001', cvss:9.8, epss:0.4, kev:false, expo:'interne', crit:'standard'},
  {id:'DEMO-2026-0002', cvss:8.1, epss:94.2, kev:true, expo:'internet', crit:'critique'},
  {id:'DEMO-2026-0003', cvss:7.2, epss:61.5, kev:true, expo:'internet', crit:'important'},
  {id:'DEMO-2026-0004', cvss:8.8, epss:12.3, kev:false, expo:'interne', crit:'important'},
  {id:'DEMO-2026-0005', cvss:6.1, epss:21, kev:false, expo:'internet', crit:'standard'},
  {id:'DEMO-2026-0006', cvss:7.8, epss:2.7, kev:true, expo:'interne', crit:'critique'}
];
/* Sample combined rule: proven exploitation first, then probability bands, exposure and asset criticality; CVSS only breaks ties. */
const bcScore = v => (v.kev ? 3 : 0) + (v.epss >= 50 ? 2 : v.epss >= 10 ? 1 : 0) + (v.expo === 'internet' ? 1 : 0) + (v.crit === 'critique' ? 1 : 0) + v.cvss / 10;
const BCSORT = {cvss:(a, b) => b.cvss - a.cvss, epss:(a, b) => b.epss - a.epss, kev:(a, b) => b.kev - a.kev || b.cvss - a.cvss, combo:(a, b) => bcScore(b) - bcScore(a)};
const BCKEYS = {cvss:['cvss'], epss:['epss'], kev:['kev', 'cvss'], combo:['kev', 'epss', 'expo', 'crit']};
let bcView = 'cvss';
function viewBeyond(){
  return `<section class="bc" aria-labelledby="bc-h"><h2 id="bc-h">${svgi('outil-vulns')} ${t('bcT')}</h2><p>${t('bcL')}</p>
  <div class="bc-tabs" role="tablist" aria-label="${t('bcTabs')}">${t('bcViews').map(([k, n]) => `<button type="button" role="tab" id="bc-tab-${k}" data-v="${k}" aria-controls="bc-panel" aria-selected="${k === bcView}" tabindex="${k === bcView ? 0 : -1}">${n}</button>`).join('')}</div>
  <div class="panelbox bc-panel" id="bc-panel" role="tabpanel" tabindex="0" aria-labelledby="bc-tab-${bcView}"><p class="bc-why" id="bc-why" aria-live="polite"></p><ol class="bc-list" id="bc-list">${BC.map(v => `<li class="bc-row" data-id="${v.id}"></li>`).join('')}</ol></div>
  <p class="note">${t('bcFict')}</p>
  <div class="box bc-explain"><span class="kicker">${t('bcExplT')}</span><dl class="bc-dl">${t('bcExpl').map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl></div></section>`;
}
function drawBeyond(animate){
  const list = $('#bc-list'); if (!list) return;
  const rows = [...list.children], before = new Map(rows.map(li => [li, li.getBoundingClientRect().top]));
  const order = [...BC].sort(BCSORT[bcView]), byCvss = [...BC].sort(BCSORT.cvss).map(v => v.id), on = BCKEYS[bcView];
  const tag = (k, x, cls = '') => `<span class="bc-tag${cls}${on.includes(k) ? ' on' : ''}">${x}</span>`;
  order.forEach((v, i) => {
    const li = list.querySelector(`[data-id="${v.id}"]`), [mv, mvL] = t('bcMove')(byCvss.indexOf(v.id) - i);
    li.innerHTML = `<span class="bc-rank" aria-hidden="true">${i + 1}</span><div class="bc-main"><span class="vp-sr">${t('bcRank')(i + 1)}. </span><span class="mono bc-id">${v.id}</span><b>${esc(t('bcNames')[v.id])}</b><div class="bc-tags">${tag('cvss', 'CVSS ' + fmt(v.cvss))}${tag('epss', t('bcProb')(fmt(v.epss)))}${v.kev ? tag('kev', t('bcKev'), ' kev') : ''}${tag('expo', t('EXPO')[v.expo])}${tag('crit', t('bcCrit')(t('CRIT')[v.crit]))}</div></div>` +
      (bcView === 'cvss' ? '' : `<span class="bc-move"><span aria-hidden="true">${mv}</span><span class="vp-sr">${mvL}</span></span>`);
    list.appendChild(li);
  });
  $('#bc-why').textContent = t('bcWhy')[bcView];
  $('#bc-panel').setAttribute('aria-labelledby', 'bc-tab-' + bcView);
  document.querySelectorAll('.bc-tabs [role=tab]').forEach(b => { const sel = b.dataset.v === bcView; b.setAttribute('aria-selected', sel); b.tabIndex = sel ? 0 : -1; });
  if (!animate || calm()) return;
  /* FLIP: start each row where it was, then let it glide to its new place */
  rows.forEach(li => { const d = before.get(li) - li.getBoundingClientRect().top; if (d){ li.style.transition = 'none'; li.style.transform = `translateY(${d}px)`; } });
  void list.offsetHeight;
  rows.forEach(li => { if (li.style.transform){ li.style.transition = ''; li.style.transform = ''; } });
}
function initBeyond(){
  const tl = $('.bc-tabs'); if (!tl) return;
  const pick = b => { if (b && b.dataset.v !== bcView){ bcView = b.dataset.v; drawBeyond(true); } };
  tl.addEventListener('click', e => pick(e.target.closest('[role=tab]')));
  tl.addEventListener('keydown', e => {
    const B = [...tl.querySelectorAll('[role=tab]')], i = B.indexOf(document.activeElement); if (i < 0) return;
    const j = {ArrowRight: (i + 1) % B.length, ArrowLeft: (i + B.length - 1) % B.length, Home: 0, End: B.length - 1}[e.key];
    if (j === undefined) return;
    e.preventDefault(); B[j].focus(); pick(B[j]);
  });
  drawBeyond(false);
}

/* ---------- tool: password ---------- */
const COMMON = ['123456','123456789','12345678','password','motdepasse','azerty','azertyuiop','qwerty','111111','000000','admin','bonjour','soleil','iloveyou','password1','abc123','1234567890','marrakech','casablanca','maroc','sunshine','welcome','letmein','monkey','dragon'];
const REFBITS = [8 * Math.log2(94), 12 * Math.log2(26), 4 * Math.log2(7776), 6 * Math.log2(7776), 16 * Math.log2(94)];
/* Vitesses de cassage hors ligne : une seule source pour le testeur de mot de passe et le labo (lab.js lit CY.CRACK).
   Mesures publiques pour une seule carte RTX 4090, forum hashcat, 29 décembre 2022 (https://hashcat.net/forum/post-56468.html) :
   MD5 149,8 GH/s ; SHA2-256 21,2 GH/s ; bcrypt 185,1 kH/s à 32 itérations (coût 5), soit environ 5 800/s au coût 10 (1 024 itérations).
   Arrondis volontaires, à lire comme des ordres de grandeur. Libellés : UI.*.crack (ui-text.js). */
/* PBKDF2-HMAC-SHA256 à 600 000 itérations (réglage recommandé par l’OWASP Password Storage Cheat Sheet) : pas de mesure publique
   dans la même série ; estimation déduite de la vitesse SHA-256 ci-dessus. Chaque itération coûte deux calculs SHA-256
   (HMAC, états intérieur et extérieur précalculés), soit 1,2 million de calculs par essai : 2e10 / 1,2e6 ≈ 17 000 essais par seconde. */
const CRACK = {date:'2022-12', md5:1.5e11, sha256:2e10, bcrypt10:5e3, pbkdf2:Math.round(2e10 / 1.2e6), pbkdf2Iter:600000};
function dur(bits, speed){
  const s = Math.pow(2, bits - 1) / (speed || CRACK.md5), w = t('dur');
  if (s < 1) return w.lt1;
  if (s > 31557600 * 1.38e10) return w.univ;
  const u = [31557600e9, 31557600e6, 31557600, 86400, 3600, 60, 1];
  const k = u.findIndex(d => s >= d);
  return fmt(Math.round(s / u[k] * 10) / 10) + ' ' + w.u[k];
}
/* Local pattern detection: nothing leaves the page. Each match stands for the characters it covers at a much smaller
   guessing cost, in bits; the cheapest cover of the whole password gives the estimate (a simplified form of what
   serious estimators do). The built-in lists are deliberately short. */
const PW_WORDS = ('motdepasse azerty soleil bonjour password iloveyou admin welcome football jetaime chouchou doudou loulou amour coucou bisous ' +
 'chocolat princesse princess bienvenue nicolas camille marseille paris france maroc casablanca marrakech liverpool chelsea arsenal barcelona ' +
 'dragon monkey master shadow sunshine letmein superman batman starwars pokemon naruto minecraft freedom whatever hello secret summer winter ' +
 'love angel baby flower cheval chien lapin tigre maison famille bonheur liberte sophie thomas michael jordan hunter charlie internet ' +
 'ordinateur utilisateur user root guest login test changeme default').split(' ');
const PW_SUB = {'@':'a', '4':'a', '0':'o', '1':'il', '3':'e', '5':'s', '$':'s', '7':'t'};
const PW_KEYS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p', '1aqw2zsx3edc4rfv5tgb6yhn7uj8ik9ol0pm'];
const PW_YEAR = /^(19[4-9]\d|20[0-3]\d)$/;
const pwFold = c => c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') || c;
function pwAnalyse(v){
  const ch = [...v].slice(0, 128), n = ch.length, lc = ch.map(c => pwFold(c)[0]), low = lc.join('');
  let pool = 0;
  if (/[a-z]/.test(v)) pool += 26;
  if (/[A-Z]/.test(v)) pool += 26;
  if (/[0-9]/.test(v)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(v)) pool += 33;
  const cb = pool ? Math.log2(pool) : 0, raw = [...v].length * cb;
  const lists = [...COMMON, ...(window.LAB_LIST || []), ...PW_WORDS];
  const common = new Set(lists), words = [...new Set(lists.filter(w => /^[a-z]{4,}$/.test(w)))], wb = Math.log2(words.length);
  const site = [...new Set(['cyber', 'securite', 'security', 'hacker', 'hacking', ...[SITE.nomSite, SITE.nomSite_en].join(' ').split(/\s+/).map(w => pwFold(w).replace(/[^a-z]/g, '')).filter(w => w.length >= 4)])];
  const M = [], up = k => ch[k] !== ch[k].toLowerCase();
  const add = (i, j, cost, kind, w, sev, subs) => M.push({i, j, cost, kind, w, sev, subs: subs || []});
  const caps = (i, j) => { let u = 0; for (let k = i; k < j; k++) if (up(k)) u++; return !u ? 0 : u === j - i || (u === 1 && up(i)) ? 1 : u; };
  /* a word, letter by letter, allowing the usual substitutions; returns the substitutions used, or null */
  const at = (w, i) => { if (i + w.length > n) return null; const subs = []; for (let k = 0; k < w.length; k++){ const c = lc[i + k]; if (c === w[k]) continue; if (PW_SUB[c] && PW_SUB[c].includes(w[k])) subs.push(ch[i + k] + '→' + w[k]); else return null; } return subs; };
  const cls = c => /[0-9]/.test(c) ? 1 : /[a-z]/.test(c) ? 2 : 0;
  for (let i = 0; i < n; i++){
    for (const w of words){ const sb = at(w, i); if (sb) add(i, i + w.length, wb + sb.length + caps(i, i + w.length), 'word', w, 'high', sb); }
    for (const w of site){ const sb = at(w, i); if (sb) add(i, i + w.length, 3 + sb.length + caps(i, i + w.length), 'site', w, 'high', sb); }
    for (let j = i + 4; j <= n; j++){ const x = low.slice(i, j); if (/[a-z]/.test(x) && PW_KEYS.some(r => r.includes(x) || [...r].reverse().join('').includes(x))) add(i, j, 5 + (j - i - 4) / 2, 'walk', ch.slice(i, j).join(''), 'high'); }
    let j = i + 1; while (j < n && lc[j] === lc[i]) j++;
    if (j - i >= 3) add(i, j, cb + Math.log2(j - i), 'repeat', ch.slice(i, j).join(''), 'med');
    for (let b = 2; b <= 8 && i + 2 * b <= n; b++){ const blk = low.slice(i, i + b); let k = 1; while (low.slice(i + k * b, i + (k + 1) * b) === blk) k++; if (k >= 2 && !/^(.)\1+$/.test(blk)) add(i, i + k * b, b * cb + Math.log2(k) + 1, 'repeat', ch.slice(i, i + k * b).join(''), 'med'); }
    if (i + 2 < n && cls(lc[i]) && cls(lc[i]) === cls(lc[i + 1])){
      const d = lc[i + 1].charCodeAt(0) - lc[i].charCodeAt(0);
      if (d === 1 || d === -1){ let e = i + 1; while (e + 1 < n && cls(lc[e + 1]) === cls(lc[i]) && lc[e + 1].charCodeAt(0) - lc[e].charCodeAt(0) === d) e++; if (e - i >= 2) add(i, e + 1, 4 + Math.log2(e - i + 1), 'seq', ch.slice(i, e + 1).join(''), 'med'); }
    }
    if (PW_YEAR.test(low.slice(i, i + 4))) add(i, i + 4, Math.log2(100), 'year', low.slice(i, i + 4), 'med');
  }
  /* dates: 12/05/1998, 12-05-98, 120598, 12051998, 19980512 */
  const okD = (d, m) => d >= 1 && d <= 31 && m >= 1 && m <= 12, okY = y => y.length === 2 || PW_YEAR.test(y);
  [[/(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4}|\d{2})(?!\d)/y, 0], [/(\d{2})(\d{2})(\d{4}|\d{2})/y, 0], [/(\d{4})(\d{2})(\d{2})/y, 1]].forEach(([re, ymd]) => {
    for (let i = 0; i < n; i++){
      re.lastIndex = i; const m = re.exec(low); if (!m) continue;
      const [a, b, c] = [m[1], m[2], m[3]];
      if (ymd ? okY(a) && (okD(+c, +b) || okD(+b, +c)) : okY(c) && (okD(+a, +b) || okD(+b, +a))) add(i, i + m[0].length, Math.log2(31 * 12 * 100), 'date', m[0], 'high');
    }
  });
  /* a word missing from the short list but shaped like one, disguised by substitutions (Tr0ub4dor) */
  const wl = k => /[a-z]/.test(lc[k]) || (PW_SUB[lc[k]] && !/[0-9]/.test(lc[k + 1] || '') && !/[0-9]/.test(lc[k - 1] || ''));
  for (let i = 0; i < n; i++){
    if (!wl(i) || (i > 0 && wl(i - 1))) continue;
    let j = i; while (j < n && wl(j)) j++;
    const subs = [], plain = lc.slice(i, j).map((c, k) => { if (/[a-z]/.test(c)) return c; subs.push(ch[i + k] + '→' + PW_SUB[c][0]); return PW_SUB[c][0]; }).join('');
    const vw = (plain.match(/[aeiouy]/g) || []).length / plain.length;
    if (subs.length && plain.length >= 5 && vw >= .25 && vw <= .65 && !/[^aeiouy]{4}/.test(plain)) add(i, j, 17 + subs.length + caps(i, j), 'leetWord', plain, 'med', subs);
  }
  /* cheapest cover of the password, then the matches it used */
  const best = [0], from = [null];
  for (let j = 1; j <= n; j++){
    best[j] = best[j - 1] + cb; from[j] = null;
    for (const m of M) if (m.j === j && best[m.i] + m.cost < best[j]){ best[j] = best[m.i] + m.cost; from[j] = m; }
  }
  const used = []; for (let j = n; j > 0;){ const m = from[j]; if (m){ used.unshift(m); j = m.i; } else j--; }
  const exact = common.has(v.toLowerCase());
  let bits = Math.min(raw, best[n]), listed = exact, disguised = '';
  const F = [], pf = t('pf'), push = (sev, x) => { if (!F.some(f => f.x === x)) F.push({sev, x}); }, subs = [];
  if (listed){ bits = Math.min(bits, 10); push('high', t('pCommon')); }
  else for (const w of common){ const sb = w.length === n ? at(w, 0) : null; if (sb && sb.length){ listed = true; disguised = w; subs.push(...sb); bits = Math.min(bits, 10 + sb.length + caps(0, n)); push('high', pf.commonSub(w)); break; } }
  const tok = v.trim().split(/[\s\-_.]+/), phrase = tok.length >= 4 && tok.every(w => /^\p{L}{3,}$/u.test(w));
  if (phrase) bits = Math.min(bits, tok.length * Math.log2(7776));
  used.forEach(m => { subs.push(...m.subs); if (!(phrase && m.kind === 'word') && m.w !== disguised && !(exact && m.kind === 'word' && m.j - m.i === n)) push(m.sev, pf[m.kind](esc(m.w))); });
  if (/^[A-Za-z]+[0-9]+[^A-Za-z0-9]$/.test(v)) push('med', t('pPattern'));
  else if (/^[A-Za-z]+[0-9]+$/.test(v)) push('med', pf.digits);
  if (subs.length) push('low', pf.subs(esc([...new Set(subs)].join(', '))));
  if (phrase) push('ok', pf.phrase(tok.length));
  const rank = {high:0, med:1, low:2, ok:3};
  return {bits, raw, pool, listed, finds: F.sort((a, b) => rank[a.sev] - rank[b.sev])};
}
function viewPwd(){
  return head(t('pK'), t('pT'), t('pL'), 'outil-mdp') +
  `<div class="wrap" style="padding-bottom:48px"><div class="tool"><div class="panelbox"><label>${t('pLabel')}<input id="pw" type="password" autocomplete="off" spellcheck="false" value="${LANG === 'en' ? 'sunshine2026!' : 'soleil2026!'}"></label><label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:400"><input type="checkbox" id="pw-show" style="width:22px;min-height:22px"> ${t('pShow')}</label><div class="result" id="pw-res" aria-live="polite"></div>
  <div class="pw-finds" id="pw-finds"></div><p class="pw-tip">${t('pfTip')}</p></div>
  <div class="panelbox"><h3>${t('pCmp')}</h3><div class="bars" id="pw-bars"></div><p class="note">${t('pHyp')}</p><p class="note">${t('crackSrc')}</p><a href="#article-mots-de-passe-longs">${t('pReadMore')}</a></div></div>
  <h2 style="margin-top:40px">${svgi('norme')} ${t('stdT')}</h2><p>${t('stdL')}</p>
  <div id="pw-std"></div>
  <div class="std-notes">${t('stdNotes').map(n => `<p>${n}</p>`).join('')}</div>
  <div class="btns"><a class="btn glow" href="#outil-labo">${t('labLink')} <span class="arrow">→</span></a></div></div>`;
}
function drawPwd(){
  const v = $('#pw').value, len = [...v].length;
  const {bits, raw, pool, listed, finds} = pwAnalyse(v);
  const c = bits < 40 ? 'c4' : bits < 60 ? 'c3' : bits < 80 ? 'c2' : 'c1';
  $('#pw-res').innerHTML = len ? `<div><div class="big">${Math.round(bits)} bits</div><div class="note">${t('pInfo')(len, pool)}${Math.round(raw) > Math.round(bits) ? ' · ' + t('pfRaw')(Math.round(raw)) : ''}</div></div><div class="pw-times"><p>${t('pTime')}</p><ul>${t('crack').map(([k, n]) => { const x = Math.pow(2, bits - 1) / CRACK[k]; return `<li><span>${n}</span><span class="pill ${x < 3600 ? 'c4' : x < 31557600 ? 'c3' : x < 31557600e3 ? 'c2' : 'c1'}">${dur(bits, CRACK[k])}</span></li>`; }).join('')}</ul></div>` : `<p style="margin:0">${t('pType')}</p>`;
  const sevC = {high:'c4', med:'c3', low:'c2', ok:'c1'};
  $('#pw-finds').innerHTML = len ? `<h3>${t('pfT')}</h3>${finds.length ? `<ul>${finds.map(f => `<li><span class="pill ${sevC[f.sev]}"><span class="vp-sr">${t('pfSevLbl')}${t('sep')}</span>${t('pfSev')[f.sev]}</span><span>${f.x}</span></li>`).join('')}</ul>` : `<p class="note">${t('pfNone')}</p>`}` : '';
  const all = [...t('refs').map((n, k) => [n, REFBITS[k]]), [t('pYou'), bits]];
  const ok = {len15: len >= 15, len8: len >= 8, nolist: len > 0 && !listed, pci: len >= 12 && /[a-z]/i.test(v) && /[0-9]/.test(v)};
  const cols = t('stdCols');
  if ($('#pw-std')) $('#pw-std').innerHTML = `<table class="stack std"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t('stdRows').map(([n, r, k]) => `<tr><td><strong>${n}</strong></td><td>${r}</td><td><span class="pill ${ok[k] ? 'c1' : 'c4'}">${ok[k] ? '✓ ' + t('stdOk') : '✗ ' + t('stdKo')}</span></td></tr>`).join('')}</tbody></table>`;
  $('#pw-bars').innerHTML = all.map(([n, b], k) => `<div class="bar${k === all.length - 1 ? ' you' : ''}"><span>${n}</span><div class="tr"><div class="fill" style="width:${Math.min(100, b / 128 * 100)}%"></div></div><span>${Math.round(b)} bits</span></div>`).join('');
}
function initPwd(){
  $('#pw').addEventListener('input', drawPwd);
  $('#pw-show').addEventListener('change', e => { $('#pw').type = e.target.checked ? 'text' : 'password'; });
  drawPwd();
}

/* ---------- game: phishing ---------- */
/* Le jeu « Phishing ou pas ? » (niveaux débutant et pro) est dans game-phish.js, chargé à la demande ; ses emails de base restent dans data.js (PHISH). */

/* ---------- game: attack chain ---------- */
let cIdx = 0, cPicks = [];
function viewChain(){
  return head(t('chK'), t('chT'), t('chL'), 'jeu-attaque') + `<div class="wrap" style="padding-bottom:48px" id="cg"></div>`;
}
function drawChain(){
  const C = D().CHAIN;
  /* réussite ou échec dit aussi en texte (pas seulement par la couleur) */
  const nodes = C.map((s, k) => `<div class="${k < cPicks.length ? (cPicks[k] ? 'ok' : 'ko') : k === cIdx ? 'now' : ''}">${k + 1}. ${esc(s.etape)}${k < cPicks.length ? ` <span aria-hidden="true">${cPicks[k] ? '✓' : '✗'}</span><span class="vp-sr">${cPicks[k] ? t('chOkSr') : t('chKoSr')}</span>` : ''}</div>`).join('');
  const g = $('#cg');
  if (cIdx >= C.length){
    /* l’armement se passe chez l’attaquant : la bonne réponse y est juste, mais elle n’arrête pas l’attaque */
    const n = cPicks.filter(Boolean).length, first = cPicks.findIndex((g, k) => g && C[k].stop !== false);
    g.innerHTML = `<div class="chain">${nodes}</div><div class="result"><div class="big">${n} / ${C.length}</div><div>${first < 0 ? t('chLost') : t('chWon')(first + 1, esc(C[first].etape))}</div></div><p class="note">${t('chSrc')}</p><div class="btns" style="margin-top:16px"><button type="button" id="c-again">${t('again')}</button></div>`;
    return;
  }
  const s = C[cIdx], answered = cPicks.length > cIdx;
  g.innerHTML = `<div class="chain">${nodes}</div><span class="kicker">${t('chStep')(cIdx + 1, esc(s.etape))}</span><p style="font-size:19px;max-width:60ch">${esc(s.sc)}</p>
  ${answered ? '' : `<div class="choices">${s.ch.map((c, k) => `<button type="button" data-k="${k}">${esc(c)}</button>`).join('')}</div>`}<div id="c-fb"></div>`;
  if (answered) chainFeedback(cPicks[cIdx]);
}
function chainFeedback(good){
  const C = D().CHAIN, s = C[cIdx];
  $('#c-fb').innerHTML = `<div class="fb${good ? '' : ' bad'}"><strong>${good ? t('chGood') : t('chBad')}</strong> ${t('chAns')} ${esc(s.ch[s.ok])}.<p style="margin:8px 0 12px">${esc(s.ex)}</p><button type="button" id="c-next">${cIdx + 1 < C.length ? t('chNext') : t('chEnd')}</button></div>`;
}
function initChain(){
  cIdx = 0; cPicks = [];
  $('#cg').addEventListener('click', ev => {
    if (ev.target.id === 'c-again'){ cIdx = 0; cPicks = []; drawChain(); return; }
    if (ev.target.id === 'c-next'){ cIdx++; drawChain(); return; }
    const b = ev.target.closest('[data-k]'); if (!b || cPicks.length > cIdx) return;
    const s = D().CHAIN[cIdx], good = +b.dataset.k === s.ok;
    cPicks.push(good); drawChain();
    $('#c-next').focus();
  });
  drawChain();
}

/* ---------- about & contact ---------- */
function about(){
  const F = t('abFacts');
  const facts = [[F[0], S('titre')], [F[1], S('ville')], [F[2], S('experience')]].filter(f => f[1]);
  const certs = SITE.certifications.length ? `<h3>${t('certs')}</h3><ul>${SITE.certifications.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '';
  const side = (SITE.photo ? `<div class="photo"><img src="${esc(SITE.photo)}" alt="${t('photoOf')} ${esc(SITE.nom)}"></div>` : '') + (facts.length ? `<p class="small" style="margin-top:14px">${facts.map(f => `<strong>${f[0]}${t('sep').trimEnd()}</strong> ${esc(f[1])}`).join('<br>')}</p>` : '') + certs;
  const bio = S('bio');
  return head(t('abK'), SITE.nom ? esc(SITE.nom) : t('abK'), S('titre') ? esc(S('titre')) : '', 'a-propos') +
  `<div class="wrap" style="padding-bottom:48px"><div class="${side ? 'about' : ''}">${side ? `<div>${side}</div>` : ''}
  <div>${bio ? `<p class="lead">${esc(bio)}</p>` : ''}
  <h2>${svgi('domaines')} ${t('abDom')}</h2>
  <ul>${t('abDomL').map(x => `<li>${x}</li>`).join('')}</ul>
  <div class="btns"><a class="btn glow" href="#contact">${t('contactMe')} <span class="arrow">→</span></a></div>
  <p class="note" style="margin-top:20px">${t('abNote')}</p></div></div></div>`;
}
function contact(){
  const items = [['Email', SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ''], ['LinkedIn', SITE.linkedin ? `<a href="${esc(SITE.linkedin)}" rel="noopener">${esc(SITE.linkedin)}</a>` : ''], ['GitHub', SITE.github ? `<a href="${esc(SITE.github)}" rel="noopener">${esc(SITE.github)}</a>` : '']].filter(x => x[1]);
  return head(t('coK'), t('coT'), t('coL'), 'contact') +
  `<div class="wrap" style="padding-bottom:56px">${items.length ? `<div class="three">${items.map(x => `<div class="panelbox">${icon(x[0].toLowerCase())}<h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>` : `<p class="muted">${t('coSoon')}</p>`}
  <div class="box"><h3>${svgi('conseils')} ${t('coTips')}</h3><ol>${t('coTipsL').map(x => `<li>${x}</li>`).join('')}</ol></div></div>`;
}
const notFound = () => head(t('nfK'), t('nfT'), t('nfL'), 'introuvable') + `<div class="wrap" style="padding-bottom:64px"><div class="btns"><a class="btn glow" href="#accueil">${t('home')} <span class="arrow">→</span></a></div><ul class="nf-links">${RUBRICS().map(([k, n, d]) => `<li><a href="#${k}"><b>${n}</b><small>${d}</small></a></li>`).join('')}<li><a href="#contact"><b>${t('nav')[4]}</b><small>${t('coT')}</small></a></li></ul></div>`;

/* ---------- links between parts: related content and previous / next ---------- */
function related(h){
  const x = item(h); if (!x) return '';
  const R = RUBRICS(), F = x.fam && FAMS().find(r => r[0] === x.fam), list = F ? F[3] : R.find(r => r[0] === x.rub)[3], i = list.indexOf(h), n = list.length;
  let rel;
  if (x.type === 'article') rel = REL[h.slice(8)] || [];
  else rel = [...Object.keys(REL).filter(s => REL[s].includes(h)).map(s => 'article-' + s), ...Object.values(REL).flat().filter(id => id !== h && Object.keys(REL).some(s => REL[s].includes(h) && REL[s].includes(id)))];
  rel = [...new Set(rel)].filter(id => id !== h);
  /* a game stays in its family: no game of the other family; free slots are filled from its own family below */
  if (F) rel = rel.filter(id => !id.startsWith('jeu-') || list.includes(id));
  rel = rel.slice(0, 3).map(item).filter(Boolean);
  if (rel.length < 3) rel.push(...list.filter(id => id !== h && !rel.some(r => r.id === id)).slice(0, 3 - rel.length).map(item));
  const pv = item(list[(i + n - 1) % n]), nx = item(list[(i + 1) % n]);
  return `<section class="wrap related" aria-labelledby="rel-h"><div class="sec-h"><div><span class="kicker">${t('relK')}</span><h2 id="rel-h">${t('related')}</h2></div><a class="more" href="#${F ? F[2] : x.rub}">${F ? t('inFam')[F[0]] : x.rub === 'articles' ? t('allArt') : t('inRubric')[x.rub]} <span class="arrow">→</span></a></div>
  <div class="cards">${rel.map(r => `<a class="card rel-card" href="${r.href}">${icon(r.ic)}<span class="rel-t">${r.fam ? t('famLbl')[r.fam] : t('typ')[r.type]}</span><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><span class="go">${r.type === 'article' ? t('read') : t('open')}</span></a>`).join('')}</div>
  <nav class="pager" aria-label="${t('prevItem')} / ${t('nextItem')}"><a class="pv" href="${pv.href}" rel="prev"><small>← ${t('prevItem')}</small><b>${esc(pv.t)}</b></a><a class="nx" href="${nx.href}" rel="next"><small>${t('nextItem')} →</small><b>${esc(nx.t)}</b></a></nav></section>`;
}

/* ---------- router ---------- */
const ROUTES = {
  'accueil': [home], 'articles': [articles, initArticles], 'outils': [outils], 'jeux': [jeux], 'jeux-pedagogiques': [jeux, toFam('edu')], 'jeux-detente': [jeux, toFam('fun')],
  'outil-risques': [viewRisks, initRisks], 'outil-vulns': [viewVulns, initVulns], 'outil-mdp': [viewPwd, initPwd],
  /* jeu-phishing : script chargé à la demande (game-phish.js) ; la clé est réservée ici pour garder l’ordre des jeux (sommaire, plan du site) */
  'jeu-phishing': null,
  'jeu-attaque': [viewChain, initChain],
  'a-propos': [about], 'contact': [contact]
};
let last = '', first = true;
function render(keepScroll){
  /* scripts loaded on demand (lazy.js) that this page needs (a tool, a game, the quiz and glossary of an article…):
     fetch them, then draw; the current page stays until then. A script that fails is not asked for again. */
  const h = here_(), wait = window.CYLazy ? CYLazy.pending(h) : [];
  if (wait.length){
    main.setAttribute('aria-busy', 'true');
    const done = () => { wait.forEach(t => { if (!CYLazy.ready(t)) t.failed = true; }); main.removeAttribute('aria-busy'); if (here_() === h) render(keepScroll); };
    Promise.all(wait.map(t => CYLazy.load(t).catch(e => console.warn(e.message)))).then(done);
    return;
  }
  const go = () => draw(keepScroll);
  if (!first && keepScroll !== true && document.startViewTransition && !calm()) document.startViewTransition(go);
  else go();
}
function draw(keepScroll){
  const h = here_();
  const r = h.startsWith('article-') ? [() => article(h.slice(8))] : ROUTES[h] || [notFound];
  const sub = /^(article-|outil-|jeu-)/.test(h) && (ROUTES[h] || h.startsWith('article-'));
  try {
    main.innerHTML = r[0]() + (sub ? feedback(h) + related(h) : '');
    if (r[1]) r[1]();
  } catch(e){
    console.error('[' + h + ']', e);
    main.innerHTML = failView();
    const rl = main.querySelector('[data-reload]'); if (rl) rl.addEventListener('click', () => location.reload());
  }
  document.querySelectorAll('.stack').forEach(tb => { const hs = [...tb.querySelectorAll('thead th')].map(th => th.textContent); tb.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || '')); });
  if (window.CY) CY.hooks.forEach(f => { try { f(h); } catch(e){ console.error('[hook ' + h + ']', e); } });
  const sec = h.startsWith('article') ? 'articles' : h.startsWith('outil') ? 'outils' : h.startsWith('jeu') ? 'jeux' : h;
  document.querySelectorAll('.mainnav .nav-item > a').forEach(a => { const on = a.getAttribute('href') === '#' + sec; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  setMenu(false);
  const h1 = main.querySelector('h1'), name = S('nomSite');
  document.title = h === 'accueil' || !h1 ? name : h1.textContent.replace(/\s+/g, ' ').trim() + ' · ' + name;
  /* lien direct vers une section : la page s’affiche puis défile jusqu’à elle */
  const an = keepScroll !== true && anchor_();
  if (!(an && toAnchor(an, true)) && h !== last && keepScroll !== true){
    window.scrollTo(0, 0);
    if (!first && h1){ h1.tabIndex = -1; h1.focus({preventScroll:true}); }
  }
  last = h; first = false;
  stagger(); reveal(); runTerm(); readProgress(); countUp();
}
/* Section headers and card grids appear in sequence as they scroll into view. */
function stagger(){
  main.querySelectorAll('.sec-h, .hub-g, .related .cards, .pager').forEach(el => el.classList.add('rv'));
  main.querySelectorAll('.cards, .bento, .paths').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i % 6); }));
}
function countUp(){
  if (calm()) return;
  main.querySelectorAll('.stats b[data-n]').forEach(b => {
    const n = +b.dataset.n; if (!n) return;
    /* départ pris sur la première image, progression bornée : jamais de valeur hors de 0..n */
    let t0 = null; const d = 1100;
    const step = now => { if (t0 === null) t0 = now; const p = Math.min(1, Math.max(0, (now - t0) / d)); b.textContent = Math.min(n, Math.max(0, Math.round(n * (1 - Math.pow(1 - p, 3))))); if (p < 1 && document.body.contains(b)) requestAnimationFrame(step); else b.textContent = n; };
    b.textContent = '0'; requestAnimationFrame(step);
  });
}
/* ---------- polish: reveal, spotlight, reading bar, theme ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0){ e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -8% 0px'}) : null;
/* L’apparition est un simple plus : sans IntersectionObserver ou sous « réduire les animations », tout est affiché d’emblée.
   Avant une impression, tout ce qui attend encore est affiché. */
function reveal(){
  const on = !!io && !calm();
  document.documentElement.classList.toggle('rv-on', on);
  document.querySelectorAll('.rv:not(.in)').forEach(el => on ? io.observe(el) : el.classList.add('in'));
}
addEventListener('beforeprint', () => document.querySelectorAll('.rv:not(.in)').forEach(el => el.classList.add('in')));
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.card'); if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, {passive:true});
function readProgress(){
  const bar = $('#readbar'), art = document.querySelector('.art');
  if (!art){ bar.style.width = '0'; return; }
  const max = art.offsetTop + art.offsetHeight - innerHeight;
  bar.style.width = Math.min(100, Math.max(0, (scrollY - art.offsetTop + 80) / Math.max(1, max - art.offsetTop + 80) * 100)) + '%';
}
addEventListener('scroll', readProgress, {passive:true});
const TH_COLOR = {dark:'#05070c', light:'#f7f7fa', terminal:'#020a05'};
/* Theme preference: dark, light, terminal, or auto (follows the device: light → light, anything else → dark).
   The preference is stored raw in cyber-theme (theme.js reads it before first paint); the resolved theme goes in data-theme. */
const lightQ = matchMedia('(prefers-color-scheme: light)');
const thOk = v => v === 'auto' || !!TH_COLOR[v];
let thPref = (() => { try { const v = localStorage.getItem('cyber-theme'); return thOk(v) ? v : document.documentElement.dataset.theme || 'dark'; } catch(e){ return document.documentElement.dataset.theme || 'dark'; } })();
const thResolve = p => p === 'auto' ? (lightQ.matches ? 'light' : 'dark') : p;
function applyTheme(){
  const th = thResolve(thPref);
  document.documentElement.dataset.theme = th;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = TH_COLOR[th];
  drawThemes();
}
function setTheme(th){
  if (!thOk(th)) th = 'dark';
  thPref = th;
  try { localStorage.setItem('cyber-theme', th); } catch(e){}
  applyTheme();
}
const thLive = () => thPref === 'auto' ? applyTheme() : drawThemes();
if (lightQ.addEventListener) lightQ.addEventListener('change', thLive); else if (lightQ.addListener) lightQ.addListener(thLive);
addEventListener('storage', e => { if (e.key === 'cyber-theme' && thOk(e.newValue)){ thPref = e.newValue; applyTheme(); } });
function drawThemes(){
  const box = $('#th-menu'); if (!box) return;
  const list = t('themes'), now = list.find(x => x[0] === thResolve('auto')), auto = t('thAuto');
  const open = box.contains(document.activeElement) ? document.activeElement.dataset.th : null;
  box.setAttribute('role', 'menu');
  box.innerHTML = [...list, ['auto', auto[0], auto[1](now ? now[1] : '')]].map(([k, n, d]) => `<button type="button" role="menuitemradio" aria-checked="${k === thPref}" data-th="${k}" class="${k === thPref ? 'on' : ''}"><i class="sw sw-${k}" aria-hidden="true"></i><span><b>${n}</b><small>${d}</small></span></button>`).join('');
  if (open){ const b = box.querySelector(`[data-th="${open}"]`); if (b) b.focus(); }
}
function thClose(back){ $('#th-menu').classList.remove('open'); $('#theme').setAttribute('aria-expanded', 'false'); if (back) $('#theme').focus(); }
$('#theme').addEventListener('click', e => { e.stopPropagation(); const o = $('#th-menu').classList.toggle('open'); $('#theme').setAttribute('aria-expanded', o); if (o) ($('#th-menu [aria-checked=true]') || $('#th-menu button')).focus(); });
$('#th-menu').addEventListener('keydown', e => {
  const B = [...$('#th-menu').querySelectorAll('button')], i = B.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight'){ e.preventDefault(); B[(i + 1) % B.length].focus(); }
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft'){ e.preventDefault(); B[(i + B.length - 1) % B.length].focus(); }
  else if (e.key === 'Home'){ e.preventDefault(); B[0].focus(); }
  else if (e.key === 'End'){ e.preventDefault(); B[B.length - 1].focus(); }
  else if (e.key === 'Escape'){ e.stopPropagation(); thClose(true); }
  else if (e.key === 'Tab') thClose(false);
});
$('#th-menu').addEventListener('click', e => { const b = e.target.closest('[data-th]'); if (!b) return; setTheme(b.dataset.th); thClose(true); });
document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('.th-wrap')){ $('#th-menu').classList.remove('open'); $('#theme').setAttribute('aria-expanded', 'false'); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#th-menu').classList.contains('open')) thClose(true); });
new MutationObserver(() => document.querySelectorAll('.stack tbody td:not([data-l])').forEach(c => { const tb = c.closest('table'); c.dataset.l = tb.rows[0].cells[c.cellIndex]?.textContent || ''; })).observe(main, {childList:true, subtree:true});
/* même page, autre section (#article-slug/s-…) : on défile sans redessiner la page */
window.addEventListener('hashchange', () => { if (here_() === last && anchor_() && toAnchor(anchor_())) return; render(); });
/* ---------- shared API for the extra modules (games.js, lab.js, db.js) ---------- */
/* Page hooks and search pages added by the modules run in the order of their <script> tags in index.html,
   even when a module arrives later on demand (lazy.js): an article is then built exactly as before. */
const ordOf = () => {
  const s = document.currentScript; if (!s) return Infinity;
  const src = s.getAttribute('src'), all = [...document.scripts], i = all.findIndex(x => src ? x.getAttribute('src') === src : x === s);
  return i < 0 ? Infinity : i;
};
const inOrder = (arr, x) => { x.ord = ordOf(); let i = arr.length; while (i > 0 && arr[i - 1].ord > x.ord) i--; arr.splice(i, 0, x); return arr.length; };
const hooks = [];
hooks.push = (...fs) => { fs.forEach(f => inOrder(hooks, f)); return hooks.length; };
const pageSets = [];
window.CY = {
  $, esc, store, t, D, S, fmt, head, icon, svgi, ICONS, UI, ROUTES, render, item, dur, CRACK, COMMON, COVERS, issueUrl, hooks, riskMigrate,
  /* search: each module adds its pages ([id, title, lead, text]) with addPages(fn) */
  PAGES: () => pageSets.flatMap(p => p.f()),
  addPages(f){ inOrder(pageSets, {f}); },
  get LANG(){ return LANG; },
  here: here_, anchor: anchor_,
  route(id, view, init){ ROUTES[id] = [view, init]; }
};
document.addEventListener('DOMContentLoaded', () => {
  /* routes whose script is loaded on demand: a placeholder view until it registers (CY.route replaces it) */
  if (window.CYLazy) CYLazy.routes().forEach(([id, tag]) => { if (!ROUTES[id]){ const v = () => { throw new Error('script non chargé : ' + tag.getAttribute('src')); }; v.lazy = tag; ROUTES[id] = [v]; } });
  if (needEn()) CYLazy.en().catch(() => { LANG = 'fr'; }).then(() => { chrome(); render(); });
  else { chrome(); render(); }
});
}
