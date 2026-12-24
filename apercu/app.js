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
/* ---------- phase 6 strings: themes, games, articles (bac à sable des vulnérabilités et normes des mots de passe : outil-vulns.js, outil-mdp.js) ---------- */
Object.assign(UI.fr, {
  themes:[['light','Clair','Fond clair, texte foncé'],['dark','Sombre','Sombre et sobre, accent orange'],['terminal','Terminal','Vert sur noir, façon console']], themeLbl:'Thème',
  gEdu:'Pédagogiques', gEduL:'Pour s’entraîner aux bons réflexes de sécurité, avec une explication à chaque réponse.', gFun:'Détente', gFunL:'Pour souffler entre deux articles : réflexion, réflexes et mémoire.',
  fun:[['jeu-morpion','Morpion contre la machine','Trois niveaux, du débutant à l’imbattable. Réussirez-vous au moins le match nul ?'],['jeu-serpent','Serpent de données','Ramassez les paquets de données, évitez les pare-feu et votre propre queue.'],['jeu-code','Casse-code','Trouvez le code secret à 4 chiffres en 8 essais, guidé par les indices.'],['jeu-memoire','Mémoire sécurité','Retrouvez les paires de symboles de sécurité en un minimum de coups.']],
  essentials:'L’essentiel en 3 points', sources:'Sources et pour aller plus loin', cover:'Illustration de l’article'});
Object.assign(UI.en, {
  themes:[['light','Light','Light background, dark text'],['dark','Dark','Dark and understated, orange accent'],['terminal','Terminal','Green on black, console style']], themeLbl:'Theme',
  gEdu:'Educational', gEduL:'Practise good security habits, with an explanation for every answer.', gFun:'Just for fun', gFunL:'Take a break between two articles: logic, reflexes and memory.',
  fun:[['jeu-morpion','Tic-tac-toe against the machine','Three levels, from beginner to unbeatable. Can you at least get a draw?'],['jeu-serpent','Data snake','Collect the data packets, avoid the firewalls and your own tail.'],['jeu-code','Code breaker','Find the secret 4-digit code in 8 tries, guided by the clues.'],['jeu-memoire','Security memory','Find the pairs of security symbols in as few moves as possible.']],
  essentials:'The essentials in 3 points', sources:'Sources and further reading', cover:'Article illustration'});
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
  gEdu:'Educational', gFun:'Just for fun', famLbl:{edu:'Educational game', fun:'Just for fun'}, inFam:{edu:'All educational games', fun:'All just-for-fun games'},
  badgeT:'Spot the config line that leaves the door open'
});

/* ---------- v2 strings: navigation, breadcrumbs, related content ---------- */
Object.assign(UI.fr, {
  skip:'Aller au contenu', navLbl:'Rubriques', tabLbl:'Navigation principale', moreLbl:'Autres pages', crumbLbl:'Fil d’Ariane', crumbHome:'Accueil',
  related:'Pour aller plus loin', relK:'Contenus liés', typ:{article:'Article', tool:'Outil', game:'Jeu'},
  prevItem:'Précédent', nextItem:'Suivant', inRubric:{outils:'Les outils', jeux:'Les jeux'},
  toolGroups:[['Piloter les risques','Identifier, évaluer et traiter ce qui peut mal tourner.',['outil-risques','outil-vulns']],['Protéger les accès','Ce qui rend un mot de passe solide, et comment il tombe.',['outil-mdp','outil-labo']]],
  nfL:'L’adresse a peut-être changé, ou une lettre s’est glissée dans le lien. Voici les rubriques du site.',
  artCount:n => n > 1 ? `${n} articles` : `${n} article`, fSite:'Le site', fAbout:'À propos', fContact:'Contact', navGl:'Glossaire', navPc:'Débuter', navMemo:'Fiches mémo', navMore:'Plus', fLearn:'Apprendre', fContent:'Contenus'
});
Object.assign(UI.en, {
  skip:'Skip to content', navLbl:'Sections', tabLbl:'Main navigation', moreLbl:'Other pages', crumbLbl:'Breadcrumb', crumbHome:'Home',
  related:'Go further', relK:'Related content', typ:{article:'Article', tool:'Tool', game:'Game'},
  prevItem:'Previous', nextItem:'Next', inRubric:{outils:'The tools', jeux:'The games'},
  toolGroups:[['Managing risk','Identify, assess and treat what can go wrong.',['outil-risques','outil-vulns']],['Protecting access','What makes a password strong, and how it falls.',['outil-mdp','outil-labo']]],
  nfL:'The address may have changed, or the link has a typo. Here are the site’s sections.',
  artCount:n => n === 1 ? '1 article' : `${n} articles`, fSite:'The site', fAbout:'About', fContact:'Contact', navGl:'Glossary', navPc:'Start here', navMemo:'Cheat sheets', navMore:'More', fLearn:'Learn', fContent:'Content'
});
/* Pages-carrefours (lot R6) : filtres, compteurs, liste vide */
Object.assign(UI.fr, {
  fCats:'Catégories', fFams:'Familles',
  toolCount:n => n > 1 ? `${n} outils` : `${n} outil`, gameCount:n => n > 1 ? `${n} jeux` : `${n} jeu`,
  fNone:'Aucun résultat.', fClear:'Effacer les filtres'
});
Object.assign(UI.en, {
  fCats:'Categories', fFams:'Families',
  toolCount:n => n === 1 ? '1 tool' : `${n} tools`, gameCount:n => n === 1 ? '1 game' : `${n} games`,
  fNone:'No results.', fClear:'Clear the filters'
});
/* Services pour les professionnels, mentions légales et confidentialité (pages et textes dans pro.js) : libellés du menu et du pied de page */
Object.assign(UI.fr, {fLegal:'Mentions légales', fPrivacy:'Confidentialité', fLegalLbl:'Informations légales'});
Object.assign(UI.en, {fLegal:'Legal notice', fPrivacy:'Privacy', fLegalLbl:'Legal information'});
/* Safety net (a view that fails to draw), publication dates and the visitor feedback links (GitHub issue, nothing sent by the site). */
Object.assign(UI.fr, {
  errK:'Erreur', errT:'Cette page n’a pas pu s’afficher', errL:'Un problème est survenu pendant l’affichage. Rechargez la page ; si le souci persiste, revenez à l’accueil.', errReload:'Recharger la page',
  pubOn:'Publié le',
  fbQ:'Cette page vous a-t-elle aidé ?', fbYes:'Oui', fbNo:'Non, il manque quelque chose', fbNote:'Ouvre un formulaire public sur GitHub (compte requis). Le site n’envoie rien.',
  fbPage:'Page', fbLang:'Langue',
  fbBodyYes:'Ce qui vous a aidé (facultatif) :', fbBodyNo:'Ce qui manque ou n’est pas clair :',
  fbPrivate:'Ce message sera public : n’y mettez aucune donnée personnelle (nom, email, mot de passe, informations sur votre entreprise).',
  topicBody:'Ce que vous aimeriez comprendre sur ce sujet (facultatif) :'
});
Object.assign(UI.en, {
  errK:'Error', errT:'This page could not be displayed', errL:'Something went wrong while displaying it. Reload the page; if the problem persists, go back to the home page.', errReload:'Reload the page',
  pubOn:'Published',
  fbQ:'Was this page helpful?', fbYes:'Yes', fbNo:'No, something is missing', fbNote:'Opens a public form on GitHub (account needed). This site sends nothing.',
  fbPage:'Page', fbLang:'Language',
  fbBodyYes:'What helped you (optional):', fbBodyNo:'What is missing or unclear:',
  fbPrivate:'This message will be public: do not include any personal data (name, email, password, details about your organisation).',
  topicBody:'What you would like to understand about this topic (optional):'
});
/* Publication date of an article (optional field pub: 'YYYY-MM-DD'); new for 30 days. */
const pubDate = a => { const m = a && /^(\d{4})-(\d{2})-(\d{2})$/.exec(a.pub || ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(d) ? null : d; };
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
const TOOLS = () => t('tools').map(([id, tt, d]) => ({id, t:tt, d}));
const GAMES = () => t('games').map(([id, tt, d]) => ({id, t:tt, d}));
const FUN = () => t('fun').map(([id, tt, d]) => ({id, t:tt, d}));
/* game families: [key, name, hub anchor route, game ids] */
const FAMS = () => [['edu', t('gEdu'), 'jeux-pedagogiques', GAMES().map(x => x.id)], ['fun', t('gFun'), 'jeux-detente', FUN().map(x => x.id)]];
const famOf = id => (FAMS().find(F => F[3].includes(id)) || [''])[0];
const COVERS = {};
const cover = slug => COVERS[slug] || 'images/' + slug + '.svg';
const EX = slug => (typeof EXTRAS !== 'undefined' && EXTRAS[LANG] && EXTRAS[LANG][slug]) || null;

/* ---------- static chrome (header, menus, footer) ---------- */
/* Every page, tool, game and article as one list item, so menus and related blocks share one source. */
function item(id){
  if (id.startsWith('article-')){
    const a = D().ARTICLES.find(x => x.slug === id.slice(8)); if (!a) return null;
    return {id, href:'#' + id, type:'article', t:a.titre, d:a.chapo, sub:a.cat, ic:a.slug, rub:'articles'};
  }
  const x = [...TOOLS(), ...GAMES(), ...FUN()].find(y => y.id === id); if (!x) return null;
  const tool = id.startsWith('outil');
  return {id, href:'#' + id, type: tool ? 'tool' : 'game', fam: famOf(id), t:x.t, d:x.d, sub: t('typ')[tool ? 'tool' : 'game'], ic:id, rub: tool ? 'outils' : 'jeux'};
}
/* rubriques et leurs contenus, dans l'ordre du site (pages « Précédent / Suivant ») */
const RUBRICS = () => [
  ['articles', t('nav')[0], '', D().ARTICLES.map(a => 'article-' + a.slug)],
  ['outils', t('nav')[1], '', TOOLS().map(x => x.id)],
  ['jeux', t('nav')[2], '', [...GAMES(), ...FUN()].map(x => x.id), FAMS()]
];
/* === Lot F2 : la coque v2 (barre du haut, barre latérale ou tiroir, barre du bas), sur toutes les pages ===
   Cinq rubriques : Débuter, Lire, Outils, Jeux, Aide. Styles : v2/coque.css (jetons v2/tokens.css). Chargés à la demande :
   la barre latérale et le tiroir (v2/nav.js, avec les rubriques ou au premier appui sur ☰), la palette de recherche (search.js). */
Object.assign(UI.fr, {nv:['Débuter','Lire','Outils','Jeux','Aide'], menuO:'Ouvrir le menu', srchV:'Rechercher…', srchL:'Rechercher sur le site', updOn:'Mis à jour le', nextC:'Contenu suivant', fRub:'Rubriques', fRes:'Ressources'});
Object.assign(UI.en, {nv:['Start here','Read','Tools','Games','Help'], menuO:'Open the menu', srchV:'Search…', srchL:'Search the site', updOn:'Updated', nextC:'Next up', fRub:'Sections', fRes:'Resources'});
/* rubrique d'une route : lire, outils, jeux, debuter, aide, ou '' (accueil, pages du site : pas de barre latérale) */
const rubOf = h => /^(articles?|fiches?|glossaire)/.test(h) ? 'lire' : /^outil/.test(h) ? 'outils' : /^jeu/.test(h) ? 'jeux' : h === 'debuter' || h === 'aide' ? h : '';
const RUBS = ['debuter', 'lire', 'outils', 'jeux', 'aide'], RHREF = r => r === 'lire' ? 'articles' : r;
const RIC = {debuter:'decouvrir', lire:'articles', outils:'outils', jeux:'jeux', aide:'aide'};
const THS = () => { const L = t('themes'); return [L[0], L[1], ['auto', t('thAuto')[0]], L[2]]; };
const thOf = id => window.CY && CY.themeOf ? CY.themeOf(id) : '';
const navNeed = () => window.CY && CY.NAV ? Promise.resolve() : window.CYLazy && CYLazy.need ? CYLazy.need('nav').catch(() => 0) : Promise.resolve();
function chrome(){
  document.documentElement.lang = LANG;
  const name = S('nomSite'), lk = ([k, n]) => `<li><a href="#${k}">${n}</a></li>`, N = t('nv');
  document.title = name;
  $('#site-name').textContent = name;
  $('#foot-name').textContent = SITE.nom ? name + ' · ' + SITE.nom : name;
  $('#skip').textContent = t('skip');
  const nv = $('#mainnav');
  nv.setAttribute('aria-label', t('navLbl'));
  nv.innerHTML = RUBS.map((k, i) => `<a href="#${RHREF(k)}">${N[i]}${k === 'aide' ? '<span class="c-adot" aria-hidden="true"></span>' : ''}</a>`).join('');
  document.body.classList.add('has-tb');
  $('#tabbar').setAttribute('aria-label', t('tabLbl'));
  $('#tabbar').innerHTML = RUBS.map((k, i) => `<a href="#${RHREF(k)}">${svgi(RIC[k])}<span>${N[i]}</span></a>`).join('');
  const mac = /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent || ''), sb = $('#srch-btn');
  sb.setAttribute('aria-label', t('srchL')); sb.setAttribute('aria-keyshortcuts', mac ? 'Meta+K /' : 'Control+K /');
  sb.innerHTML = `${svgi('srch')}<span class="c-srch-v">${t('srchV')}</span><kbd aria-hidden="true">${mac ? '⌘K' : 'Ctrl K'}</kbd>`;
  $('#menu-b').setAttribute('aria-label', t('menuO'));
  /* pied de page : rubriques, ressources, le site */
  const col = (id, h, L) => `<nav class="foot-col" aria-labelledby="fc-${id}"><h2 id="fc-${id}">${h}</h2><ul>${L.map(lk).join('')}</ul></nav>`;
  const li = /^https:\/\/(www\.)?linkedin\.com\//.test(SITE.linkedin || '') ? `<li><a href="${esc(SITE.linkedin)}" rel="noopener noreferrer">LinkedIn</a></li>` : '';
  $('#foot-cols').innerHTML = col('a', t('fRub'), RUBS.map((k, i) => [RHREF(k), N[i]])) +
    col('c', t('fRes'), [['fiches', t('navMemo')], ['glossaire', t('navGl')]]) +
    col('s', t('fSite'), [['a-propos', t('fAbout')], ['contact', t('fContact')]]).replace('</ul>', li + '</ul>');
  $('#foot-note').textContent = t('footNote');
  $('#foot-base').textContent = t('footBase');
  $('#to-top').textContent = t('top');
  const lg = $('#foot-legal'); if (lg){ lg.setAttribute('aria-label', t('fLegalLbl')); lg.innerHTML = `<a href="#mentions-legales">${t('fLegal')}</a><a href="#confidentialite">${t('fPrivacy')}</a>`; }
  $('#th-menu').setAttribute('aria-label', t('themeLbl'));
  if (window.CY && CY.NAV) CY.NAV.drawer(false);
  if (typeof drawThemes === 'function') drawThemes();
  $('#lang').setAttribute('aria-label', t('langLbl'));
  langOn();
}
const langOn = () => document.querySelectorAll('.lang button[data-l]').forEach(b => { const on = b.dataset.l === LANG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
/* ☰ : la barre latérale de la rubrique devient le tiroir (v2/nav.js, chargé au besoin) */
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#menu-b')) navNeed().then(() => { if (!CY.NAV) return; if (!$('#sb').firstChild) CY.NAV.draw(here_()); CY.NAV.drawer(true); }); });
const mobile = () => matchMedia('(max-width: 1023px)').matches;
/* mobile : la barre du haut se cache en descendant et revient en remontant (jamais sous « réduire les animations ») */
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY, top = $('#top'), hide = mobile() && !calm() && y > 120 && y > lastY && !document.documentElement.classList.contains('c-drawer');
  if (Math.abs(y - lastY) > 4 || y < 120){ top.classList.toggle('c-hide', hide); lastY = y; }
}, {passive:true});
document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('#top')) $('#top').classList.remove('c-hide'); });
/* recherche : bouton de la barre du haut, touche « / », Ctrl+K ou ⌘K (jamais pendant une saisie) ; palette chargée à la demande */
const palNeed = () => window.CYLazy && CYLazy.need ? CYLazy.need('palette').catch(() => 0) : Promise.resolve(0);
const palOpen = () => Promise.all([palNeed(), navNeed()]).then(() => { if (CY.PAL) CY.PAL.open(); });
['pointerover', 'pointerdown', 'focus'].forEach(ev => $('#srch-btn').addEventListener(ev, () => { palNeed(); }, {passive:true, once:true}));
$('#srch-btn').addEventListener('click', palOpen);
document.addEventListener('keydown', e => {
  const el = e.target, k = (e.key || '').toLowerCase();
  if ((CY.PAL && CY.PAL.isOpen()) || e.defaultPrevented || el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName || ''))) return;
  if ((k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) || (k === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey)){ e.preventDefault(); palOpen(); }
});
/* skip link and back-to-top: these targets are not routes, so they are handled here instead of by the hash router */
$('#skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.focus(); m.scrollIntoView(); });
$('#to-top').addEventListener('click', e => { e.preventDefault(); scrollTo({top:0, behavior: calm() ? 'auto' : 'smooth'}); $('#main').focus({preventScroll:true}); });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#year').textContent = new Date().getFullYear();
/* langue : boutons de la barre du haut et du tiroir (le focus revient au bouton de la langue choisie) */
document.addEventListener('click', e => {
  const b = e.target.closest('.lang button[data-l]'); if (!b || b.dataset.l === LANG) return;
  const inDr = !!b.closest('#sb');
  const l = b.dataset.l, go = () => { LANG = l; store.set('cyber-lang', LANG); catF = 'all'; chrome(); render(true); if (inDr && CY.NAV){ CY.NAV.drawer(true); const nb = $(`#sb .lang button[data-l="${l}"]`); if (nb) nb.focus(); } };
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
 'cycle-vulnerabilites':'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
 'grc-en-5-minutes':'<path d="M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z"/>',
 'reperer-phishing':'<path d="M14 3v9a3 3 0 1 1-6 0v-1"/><path d="m6 12 2-2 2 2"/>',
 'histoire-chiffrement':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21"/>',
 'risque-incertitude':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M12 12h.01"/>',
 'mots-de-passe-longs':'<path d="M3 12h3l2-3 3 6 2-4 2 2h6"/>',
 'comprendre':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 'email':'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
 'linkedin':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
 'github':'<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.3 4.4 4.4 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.6 2.7 5.6 3 5.6 3a4.4 4.4 0 0 0-.1 3.2A4.7 4.7 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
 'inject':'<path d="m18 2 4 4M7.5 20.5 3 22l1.5-4.5L16 6l2 2zM14 8l2 2"/>',
 'norme':'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4"/>',
 'star':'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
const icon = id => ICONS[id] ? `<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg></span>` : '';
const svgi = id => ICONS[id] ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg>` : '';
/* icônes de la coque (lot F2) : Aide, recherche, thèmes (celles de la barre latérale : v2/nav.js) */
Object.assign(ICONS, {
  aide:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m0-12.8-3.6 3.6m-5.6 5.6-3.6 3.6"/>',
  srch:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  dark:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', auto:'<circle cx="12" cy="12" r="9"/><path class="c-fill" d="M12 3a9 9 0 0 1 0 18z"/>',
  terminal:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m5 0h5"/>'
});
/* === Thèmes et icônes : icônes complémentaires (24 × 24, trait seul, même épaisseur et mêmes bouts arrondis que les autres) === */
Object.assign(ICONS, {
 'essayer':'<path d="m5 4 6.5 16 2.3-6.7L20.5 11z"/><path d="m14 14 5.5 5.5"/>',
 'decouvrir':'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 'entreprise':'<path d="M4 21V6l7-3v18M11 9h8v12M3 21h18"/><path d="M7 8v.01M7 12v.01M7 16v.01M15 13v.01M15 17v.01"/>',
 /* Le dessin d'origine (un petit crochet) était presque invisible à côté des autres : même idée, à la même échelle */
 'reperer-phishing':'<circle cx="15" cy="4" r="1.5"/><path d="M15 5.5v8a4.5 4.5 0 0 1-9 0V12"/><path d="m3.8 14 2.2-2.2 2.2 2.2"/>',
 'introuvable':'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/><path d="M9.2 9.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M11 14.6v.01"/>',
 'formats':'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h3M7.5 17h6"/>'
});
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
  const g = U.toolGroups.find(x => x[0] === n) || (U.toolGroups.push([n, d, []]), U.toolGroups[U.toolGroups.length - 1]);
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
  const g = U.toolGroups.find(x => x[0] === n) || (U.toolGroups.push([n, d, []]), U.toolGroups[U.toolGroups.length - 1]);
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
/* Lot jeux 1 : « Vérifier avant d’agir » (pédagogique, game-verif.js) et « Mots mêlés cyber » (détente, game-motsmeles.js), chargés à la demande */
UI.fr.games.push(['jeu-verifier','Vérifier avant d’agir','Un SMS « de la banque », un appel « de la direction », un nouveau RIB : exécuter, rappeler, double validation ou signaler ? Deux contextes, Vie perso et Travail.']);
UI.en.games.push(['jeu-verifier','Check before you act','A text “from the bank”, a call “from the boss”, new bank details: go ahead, call back, second approval or report? Two settings, Personal life and Work.']);
UI.fr.fun.push(['jeu-mots-meles','Mots mêlés cyber','Retrouvez les mots du glossaire cachés dans la grille. Chaque mot trouvé affiche sa définition.']);
UI.en.fun.push(['jeu-mots-meles','Cyber word search','Find the glossary words hidden in the grid. Each word you find shows its definition.']);
REL['fraude-president-deepfake'].unshift('jeu-verifier');
REL['faux-conseiller-bancaire'].unshift('jeu-verifier');
ICONS['jeu-verifier'] = '<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/><path d="m14 6 2 2 4-4"/>';
ICONS['jeu-mots-meles'] = '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h10M7 12h4M7 16h7"/><path d="m14 10.5 4 4"/>';
['jeu-verifier', 'jeu-mots-meles'].forEach(id => PICS.add(id));
/* Lot jeux 2 : « Pixels cachés » (détente, game-pixels.js), chargé à la demande */
UI.fr.fun.push(['jeu-pixels','Pixels cachés','Noircissez les cases indiquées par les nombres des lignes et des colonnes : une icône de sécurité apparaît.']);
UI.en.fun.push(['jeu-pixels','Hidden pixels','Fill in the squares shown by the row and column numbers: a security icon appears.']);
ICONS['jeu-pixels'] = '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18M5 11h2v2H5zM11 5h2v2h-2z"/><path d="m16.5 16.5 3 3m0-3-3 3"/>';
/* Lot jeux 3 : game-triage.js et game-parefeu.js, chargés à la demande */
UI.fr.games.push(['jeu-triage','Trier les failles','Une semaine de failles fictives (CVSS, EPSS, KEV) et trois correctifs par jour : lesquels d’abord ?']);
UI.en.games.push(['jeu-triage','Patch triage','A week of fictional flaws (CVSS, EPSS, KEV) and three patches a day: which ones first?']);
UI.fr.fun.push(['jeu-parefeu','Pare-feu express','Vous êtes le pare-feu : laissez passer ou bloquez les paquets selon la règle du moment.']);
UI.en.fun.push(['jeu-parefeu','Firewall rush','You are the firewall: let packets through or block them by the current rule.']);
REL['cycle-vulnerabilites'].splice(1, 0, 'jeu-triage');
REL['mettre-a-jour-ses-appareils'].splice(1, 0, 'jeu-triage');
ICONS['jeu-triage'] = '<path d="M3 5h18M3 11h18M3 17h9m4 1 2 2 3-4"/>';
ICONS['jeu-parefeu'] = '<rect x="14" y="3" width="7" height="18" rx="1"/><path d="M14 12h7M3 8h7M3 16h7"/>';
['jeu-triage', 'jeu-parefeu'].forEach(id => PICS.add(id));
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
function crumbs(here, upd){
  const h = here_(), parts = [['#accueil', t('crumbHome')]];
  const rub = h.startsWith('article-') ? 0 : h.startsWith('outil-') ? 1 : h.startsWith('jeu-') ? 2 : -1;
  if (rub >= 0) parts.push(['#' + ['articles','outils','jeux'][rub], t('nav')[rub]]);
  const F = rub === 2 && FAMS().find(x => x[3].includes(h));
  if (F) parts.push(['#' + F[2], F[1]]);
  if (h.startsWith('fiche-')) parts.push(['#fiches', t('navMemo')]);
  if (h === 'accueil') return '';
  /* « Mis à jour le » (lot F2) : seulement si le contenu porte une date de mise à jour (champ maj: 'AAAA-MM-JJ') */
  const u = upd && /^\d{4}-\d{2}-\d{2}$/.test(upd) ? `<p class="c-upd"><time datetime="${upd}">${t('updOn')} ${esc(new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'long', year:'numeric'}).format(new Date(upd + 'T12:00:00')))}</time></p>` : '';
  return `<nav class="crumbs fade-up" aria-label="${t('crumbLbl')}"><ol>${parts.map(([u, n]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}<li><span aria-current="page">${esc(plain(here))}</span></li></ol>${u}</nav>`;
}
const head = (k, tt, l, ic) => {
  const f = ic ? famOf(ic) : '';
  const txt = `${ic && ICONS[ic] ? `<span class="ico big fade-up"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[ic]}</svg></span>` : ''}${f ? `<span class="kicker fam-badge fam-${f} fade-up">${svgi('fam-' + f)}${t('famLbl')[f]}</span>` : `<span class="kicker fade-up">${k}</span>`}<h1 class="fade-up d1">${tt}</h1>${l ? `<p class="lead fade-up d2">${l}</p>` : ''}`;
  return PICS.has(ic) ? `<div class="wrap page-h has-pic">${crumbs(tt)}<div>${txt}</div><figure class="ph-pic fade-up d2"><img src="images/${ic}.svg" alt="" decoding="async"></figure></div>` : `<div class="wrap page-h">${crumbs(tt)}${txt}</div>`;
};

/* ---------- pages ---------- */
/* === Accueil (lot R5, design system Fusion, maquette 01) : structure « Atelier » validée gardée.
   Titre, bandeau « Débuter » (ajouté par parcours.js avant .doors, porte la SEULE action principale orange),
   trois portes par besoin (couleur d'orientation toujours doublée de son mot), trois articles à la une, sommaire court.
   Aucune italique : le mot clé du titre est en romain, couleur --primary. === */
Object.assign(UI.fr, {
  trust:['Aucun traceur, aucun cookie', 'Des outils qui tournent dans votre navigateur', 'En français et en anglais'],
  sceneAlt:'Illustration animée : un réseau mondial de machines échange des signaux. Quand l’une d’elles est repérée comme menace, une couche de défense l’isole avant qu’elle n’atteigne le reste du réseau.',
  sceneTag:'réseau de démonstration', sceneCount:'Menaces contenues :', sceneLeg:['Signal', 'Menace repérée', 'Isolée'], sceneLink:'Voir le cycle des vulnérabilités',
  scenePause:['Mettre l’animation en pause', 'Relancer l’animation'],
  drK:'Par besoin', drT:'Que voulez-vous faire ?', drL:'Trois portes d’entrée. Chacune mène à quelques contenus choisis, à lire ou à essayer dans l’ordre.',
  oD:'Découvrir',
  doors:[
    ['Me protéger', 'Les bons réflexes du quotidien, et quoi faire si c’est déjà arrivé.', ['article-reperer-phishing','article-passkeys-mfa','article-compte-pirate-premiere-heure'], '#fiches', 'Les fiches mémo'],
    ['Comprendre', 'Comment naissent les attaques, et comment on les arrête, sans jargon.', ['article-cycle-vulnerabilites','article-grc-en-5-minutes','article-histoire-chiffrement'], '#articles', 'Tous les articles'],
    ['M’entraîner', 'Des jeux et des outils pour tester vos réflexes, à votre rythme.', ['jeu-phishing','outil-mdp','jeu-attaque'], '#jeux', 'Tous les jeux']
  ],
  hubLbl:'Tout le site'
});
Object.assign(UI.en, {
  trust:['No trackers, no cookies', 'Tools that run in your browser', 'In English and French'],
  sceneAlt:'Animated illustration: a worldwide network of machines exchanges signals. When one of them is flagged as a threat, a defence layer isolates it before it can reach the rest of the network.',
  sceneTag:'demo network', sceneCount:'Threats contained:', sceneLeg:['Signal', 'Threat flagged', 'Contained'], sceneLink:'See the vulnerability lifecycle',
  scenePause:['Pause the animation', 'Play the animation'],
  drK:'By need', drT:'What would you like to do?', drL:'Three ways in. Each one leads to a few hand-picked pieces to read or try, in order.',
  oD:'Discover',
  doors:[
    ['Protect myself', 'Everyday habits that matter, and what to do if it has already happened.', ['article-reperer-phishing','article-passkeys-mfa','article-compte-pirate-premiere-heure'], '#fiches', 'The cheat sheets'],
    ['Understand', 'How attacks start and how they are stopped, in plain words.', ['article-cycle-vulnerabilites','article-grc-en-5-minutes','article-histoire-chiffrement'], '#articles', 'All articles'],
    ['Practise', 'Games and tools to test your reflexes, at your own pace.', ['jeu-phishing','outil-mdp','jeu-attaque'], '#jeux', 'All games']
  ],
  hubLbl:'The whole site'
});
/* Home page. The animated scene in the hero is drawn by hero.js (it mounts on #hero-scene after each render). */
const ORIENT = [['decouvrir', 'oD'], ['comprendre', 'oC'], ['pratiquer', 'oP']];
/* same : le mot est déjà le titre ; lot 0 : les portes de l’accueil dans ce cas n’ont plus d’étiquette (plus de carré vide) */
/* k < 0 : page neutre (à l'encre, mot « Le site ») : À propos, Contact, pages légales */
const otag = (k, txt, same) => `<span class="otag"${k < 0 ? '' : ` data-o="${ORIENT[k][0]}"`}${same ? ' aria-hidden="true"' : ''}><i></i><b${same ? ' class="sr"' : ''}>${k < 0 ? t('fSite') : t(ORIENT[k][1])}</b>${txt ? ' · ' + txt : ''}</span>`;
/* article à la une : le titre est le seul lien (étiré sur toute la carte), métadonnées en clair */
const une = (a, k) => `<article class="une-a${k ? '' : ' une-1'}">${k ? '' : `<span class="cover"><img src="${esc(cover(a.slug))}" alt="" width="1200" height="630" loading="lazy" decoding="async"></span>`}<p class="une-m">${esc(a.cat)}${pubDate(a) ? ' · ' + pubLine(a) : ''} · ${minutes(a.corps)} ${t('min')}</p><h3><a href="#article-${a.slug}">${esc(a.titre)}</a></h3><p>${esc(a.chapo)}</p></article>`;
function home(){
  const A = D().ARTICLES, nav = t('nav'), leg = t('sceneLeg');
  const hub = [['#articles', nav[0], A.length], ['#outils', nav[1], TOOLS().length], ['#jeux', nav[2], GAMES().length + FUN().length], ['#fiches', t('navMemo')], ['#glossaire', t('navGl')]];
  return `<section class="hero home-hero"><div class="wrap hero-g"><div class="hero-txt">
  <p class="hero-new"><a href="#jeu-config"><span class="pill">${t('badge')}</span><span>${t('badgeT')} <span class="arrow" aria-hidden="true">→</span></span></a></p>
  <h1 class="hero-h"><span class="ln">${t('heroA')}</span> <span class="ln hl">${t('heroB')}</span></h1>
  <p class="lead">${t('heroLead')}</p>
  <div class="btns"><a class="btn btn-2" href="#articles">${t('readArt')}</a><a class="btn btn-2" href="#outils">${t('tryTools')}</a></div>
  <ul class="trust">${t('trust').map(x => `<li>${x}</li>`).join('')}</ul>
  </div><div class="hero-scene" id="hero-scene"><canvas aria-hidden="true"></canvas><p class="sr">${t('sceneAlt')}</p>
   <div class="hs-hud" aria-hidden="true"><span class="hs-live"><i></i>${t('sceneTag')}</span><span class="hs-count">${t('sceneCount')} <b data-hero-count>0</b></span></div>
   <div class="hs-foot"><ul class="hs-leg"><li><i class="k1"></i>${leg[0]}</li><li><i class="k2"></i>${leg[1]}</li><li><i class="k3"></i>${leg[2]}</li></ul><button type="button" class="hs-pause" data-l="${t('scenePause').join('|')}">${t('scenePause')[0]}</button><a class="hs-link" href="#outil-vulns">${t('sceneLink')} <span class="arrow">→</span></a></div>
  </div></div></section>
  <section class="band"><div class="wrap"><div class="sec-h"><div><span class="kicker">${t('drK')}</span><h2>${t('drT')}</h2><p class="lead">${t('drL')}</p></div></div><div class="doors">${t('doors').map(([n, d, ids, to, all], k) => `<section class="door" data-o="${ORIENT[k][0]}" aria-labelledby="door-${k}"><div class="door-h">${icon(['outil-mdp','comprendre','jeux'][k])}<div><h3 id="door-${k}">${n}</h3>${n === t(ORIENT[k][1]) ? '' : otag(k, '')}</div></div><div class="door-b"><p>${d}</p><ul>${ids.map(item).filter(Boolean).map(x => `<li><a href="${x.href}"><small>${x.fam ? t('famLbl')[x.fam] : t('typ')[x.type]}</small>${esc(x.t)}</a></li>`).join('')}</ul><a class="door-all" href="${to}">${all} <span class="arrow">→</span></a></div></section>`).join('')}</div></div></section>
  <section class="band"><div class="wrap"><div class="sec-h" data-o="comprendre"><div><span class="kicker">${t('oC')}</span><h2>${t('latest')}</h2></div><a class="more" href="#articles">${t('allArt')} <span class="arrow">→</span></a></div><div class="une">${A.slice(0,3).map(une).join('')}</div>
  <nav class="hub" aria-label="${t('hubLbl')}"><ul>${hub.map(([h, n, c]) => `<li><a href="${h}">${n}${c ? ` <small data-count="${c}">${c}</small>` : ''}</a></li>`).join('')}</ul></nav></div></section>`;
}

function article(slug){
  const A = D().ARTICLES, i = A.findIndex(a => a.slug === slug);
  if (i < 0) return notFound();
  const a = A[i], x = EX(slug), li = l => l.map(p => `<li>${p}</li>`).join('');
  /* gabarit de lecture (lot R4, labo.css) : en-tête, illustration, « L'essentiel », texte, « À essayer », sources ; article.js ajoute sommaire et partage */
  return `<article class="art"><header class="ah">${crumbs(a.titre, a.maj)}
  <ul class="meta pills"><li><span class="otag" data-o="comprendre"><i></i><b>${t('oC')}</b> · ${t('typ').article}</span></li><li class="pill">${svgi(slug)} ${esc(a.cat)}</li><li class="pill art-rt">${minutes(a.corps)} ${t('minRead')}</li>${pubDate(a) ? `<li class="pill">${pubLine(a)}</li>` : ''}</ul>
  <h1>${esc(a.titre)}</h1><p class="chapo">${esc(a.chapo)}</p></header>
  <figure class="art-cover"><img src="${esc(cover(slug))}" alt="${t('cover')}${t('sep')}${esc(a.titre)}" width="1200" height="630" decoding="async"></figure>
  ${x && x.pts ? `<section class="co keep essentials" aria-labelledby="art-ess"><h2 class="co-t" id="art-ess">${t('essentials')}</h2><ol>${li(x.pts)}</ol></section>` : ''}
  ${a.corps}
  ${a.outil ? `<section class="co prat lab" aria-labelledby="art-try"><p class="lab-k">${svgi('essayer')}${t('oP')} · ${t('tryIt')}</p><h2 class="co-t" id="art-try">${t('practice')}</h2><a class="btn glow" href="${a.outil[0]}">${esc(a.outil[1])}</a></section>` : ''}
  ${x && x.src ? `<section class="srcs sources" aria-labelledby="art-src"><h2 class="co-t" id="art-src">${t('sources')}</h2><ul>${li(x.src)}</ul></section>` : ''}
  </article>`;
}

/* === Pages-carrefours (lot R6, maquettes 02, 04, 06) : un filtre ne redessine que la liste ; sans filtre, trois articles à la une */
const HF = {articles:{q:'', c:'all'}, outils:{q:'', c:'all'}, jeux:{q:''}};
const grps = () => t('toolGroups').map(([n, d, ids]) => [n, d, ids.filter(id => TOOLS().some(x => x.id === id))]);
const hsec = (k, h, d, b) => `<section class="hub-s" id="g-${k}" aria-labelledby="hs-${k}"><div class="hub-sh"><h2 id="hs-${k}">${h}</h2>${d ? `<p>${d}</p>` : ''}</div>${b}</section>`;
const cov = s => `<span class="cover"><img src="${s}" alt="" width="1200" height="630" loading="lazy" decoding="async"></span>`;
const hcard = (h, top, x, d, m = '') => `<article class="card hc${m ? '' : ' o" data-o="pratiquer'}">${top}<h3><a href="#${h}">${esc(x)}</a></h3><p>${esc(d)}</p>${m}</article>`;
function hubRes(p){
  const S = HF[p], q = s => pwFold(s).includes(pwFold(S.q.trim()));
  let c, h, L;
  if (p === 'articles'){
    L = D().ARTICLES.filter(a => (S.c === 'all' || a.cat === S.c) && q(a.titre + ' ' + a.chapo + ' ' + a.cat));
    const n = S.c + S.q === 'all' ? 3 : 0;
    c = t('artCount')(L.length);
    h = L.length && (n ? hsec('une', t('latest'), '', `<div class="une">${L.slice(0, 3).map(une).join('')}</div>`) : '')
      + hsec('all', S.c === 'all' ? t('allArt') : esc(S.c), '', `<div class="cards">${L.slice(n).map(a => hcard('article-' + a.slug, cov(cover(a.slug)) + otag(1, esc(a.cat)), a.titre, a.chapo, `<p class="hc-m">${pubLine(a)} · ${minutes(a.corps)} ${t('min')}</p>`)).join('')}</div>`);
  } else if (p === 'outils'){
    const g = grps().find(x => x[0] === S.c);
    L = grps().flatMap(([n, , ids]) => ids.map(id => [TOOLS().find(x => x.id === id), n])).filter(([x, n]) => (!g || n === g[0]) && q(x.t + ' ' + x.d + ' ' + n));
    c = t('toolCount')(L.length);
    h = L.length && hsec('to', g ? esc(g[0]) : t('inRubric').outils, g && esc(g[1]), `<div class="cards">${L.map(([x, n]) => hcard(x.id, `<div class="hc-t">${icon(x.id)}${otag(2, esc(n))}</div>`, x.t, x.d)).join('')}</div>`);
  } else {
    const E = GAMES().filter(x => q(x.t + ' ' + x.d)), F = FUN().filter(x => q(x.t + ' ' + x.d));
    c = t('gameCount')(E.length + F.length);
    h = (E.length ? hsec('edu', t('gEdu'), t('gEduL'), `<div class="cards">${E.map(x => hcard(x.id, (PICS.has(x.id) ? cov(`images/${x.id}.svg`) : '') + otag(2, t('famLbl').edu), x.t, x.d)).join('')}</div>`) : '')
      + (F.length ? hsec('fun', t('gFun'), t('gFunL'), `<ul class="fun-l">${F.map(x => `<li><a href="#${x.id}">${esc(x.t)}</a><span>${esc(x.d)}</span></li>`).join('')}</ul>`) : '');
  }
  return [c, h || `<div class="empty"><b>${t('fNone')}</b><button type="button" class="btn-2 btn-s" data-f="clear">${t('fClear')}</button></div>`];
}
/* en-tête de page (lots R6, R7) : fil d'Ariane, surtitre avec le mot d'orientation, h1, chapô ; x : fin de l'en-tête (actions…) */
const phead = (k, kick, tt, lead, x = '') => `<div class="wrap page-h ph">${crumbs(tt)}<p class="kick">${otag(k, kick)}</p><h1>${tt}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${x}</div>`;
const hubPage = (p, k, kick, tt, lead, pills) => { const [c, h] = hubRes(p); return `${phead(k, kick, tt, lead)}
  <div class="wrap hub-f"><label class="sbox">${t('rSearch')}<input type="search" value="${esc(HF[p].q)}"></label>${pills ? `<div class="chips cats" role="group" aria-label="${pills.shift()}">${pills.map(([v, n]) => `<button type="button" data-c="${esc(v)}" aria-pressed="${v === HF[p].c}">${esc(n[0])} <small>${n[1]}</small></button>`).join('')}</div>` : ''}<p class="res-n" role="status">${c}</p></div><div class="wrap hub-r">${h}</div>`; };
function articles(){
  const A = D().ARTICLES, cats = [...new Set(A.map(a => a.cat))];
  if (!cats.includes(HF.articles.c)) HF.articles.c = 'all';          /* langue changée : d'autres catégories */
  return hubPage('articles', 1, t('artK'), t('artT'), t('artL'), [t('fCats'), ['all', [t('all'), A.length]], ...cats.map(k => [k, [k, A.filter(a => a.cat === k).length]])]);
}
function outils(){
  if (!grps().some(g => g[0] === HF.outils.c)) HF.outils.c = 'all';
  return hubPage('outils', 2, t('toolsK'), t('toolsT'), t('toolsL'), [t('fFams'), ['all', [t('all'), TOOLS().length]], ...grps().map(([n, , i]) => [n, [n, i.length]])]);
}
const jeux = () => hubPage('jeux', 2, t('gamesK'), t('gamesT'), t('gamesL'));
const hubInit = p => () => {
  const bar = main.querySelector('.hub-f'), res = main.querySelector('.hub-r'), inp = bar.querySelector('input'), S = HF[p];
  const upd = () => { [bar.querySelector('.res-n').textContent, res.innerHTML] = hubRes(p); bar.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.c)); };
  inp.addEventListener('input', () => { S.q = inp.value; upd(); });
  bar.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b){ S.c = b.dataset.c; upd(); } });
  res.addEventListener('click', e => { if (e.target.closest('[data-f]')){ inp.value = S.q = ''; if (S.c) S.c = 'all'; upd(); inp.focus(); } });
};
/* #jeux-pedagogiques, #jeux-detente : les jeux, ouverts sur cette famille */
const jeuxFam = f => [() => (HF.jeux.q = '', jeux()), () => { hubInit('jeux')(); setTimeout(() => toAnchor('g-' + f, true)); }];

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

/* ---------- tool: password ---------- */
const COMMON = ['123456','123456789','12345678','password','motdepasse','azerty','azertyuiop','qwerty','111111','000000','admin','bonjour','soleil','iloveyou','password1','abc123','1234567890','marrakech','casablanca','maroc','sunshine','welcome','letmein','monkey','dragon'];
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
const pwFold = c => c.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') || c;
/* ---------- game: phishing ---------- */
/* Le jeu « Phishing ou pas ? » (niveaux débutant et pro) est dans game-phish.js, chargé à la demande ; ses emails de base restent dans data.js (PHISH). */

/* ---------- game: attack chain ---------- */
/* Le jeu « Arrêtez la chaîne d’attaque » et son plan (schéma SVG, vue 3D sur demande) sont dans game-chaine.js, chargé à la demande ; ses étapes restent dans data.js (CHAIN). */

/* ---------- about (lot R7 : page neutre, sans nom ni bio ; contact : pro.js) ---------- */
const about = () => phead(-1, '', t('abK'), t('abNote')) +
  `<div class="wrap pg-b"><h2>${t('abDom')}</h2><ul class="ab-l">${t('abDomL').map(x => `<li>${x}</li>`).join('')}</ul><p><a class="btn-2" href="#contact">${t('contactMe')} <span class="arrow">→</span></a></p></div>`;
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
  /* lot F2 : « Contenu suivant » suit le thème du contenu dans sa rubrique (ordre du catalogue), sinon toute la rubrique */
  const th = thOf(h), same = th ? list.filter(id => thOf(id) === th) : [], seq = same.length > 1 ? same : list, j = seq.indexOf(h), m = seq.length;
  const pv = item(seq[(j + m - 1) % m]), nx = item(seq[(j + 1) % m]);
  return `<section class="wrap related" aria-labelledby="rel-h"><div class="sec-h"><div><span class="kicker">${t('relK')}</span><h2 id="rel-h">${t('related')}</h2></div><a class="more" href="#${F ? F[2] : x.rub}">${F ? t('inFam')[F[0]] : x.rub === 'articles' ? t('allArt') : t('inRubric')[x.rub]} <span class="arrow">→</span></a></div>
  <div class="cards">${rel.map(r => `<a class="card rel-card" href="${r.href}">${icon(r.ic)}<span class="rel-t">${r.fam ? t('famLbl')[r.fam] : t('typ')[r.type]}</span><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><span class="go">${r.type === 'article' ? t('read') : t('open')}</span></a>`).join('')}</div>
  <nav class="pager" aria-label="${t('prevItem')} / ${t('nextItem')}"><a class="pv" href="${pv.href}" rel="prev"><small>← ${t('prevItem')}</small><b>${esc(pv.t)}</b></a><a class="nx" href="${nx.href}" rel="next"><small>${t('nextC')}${th && seq === same && t('TH') ? ' · ' + esc(t('TH')[th]) : ''} →</small><b>${esc(nx.t)}</b></a></nav></section>`;
}

/* ---------- router ---------- */
const ROUTES = {
  'accueil': [home], 'articles': [articles, hubInit('articles')], 'outils': [outils, hubInit('outils')], 'jeux': [jeux, hubInit('jeux')], 'jeux-pedagogiques': jeuxFam('edu'), 'jeux-detente': jeuxFam('fun'),
  'outil-risques': [viewRisks, initRisks],
  /* outil-vulns, outil-mdp : scripts chargés à la demande (outil-vulns.js, outil-mdp.js, lot R8) ; clés réservées pour garder l’ordre des outils */
  'outil-vulns': null, 'outil-mdp': null,
  /* jeu-phishing : script chargé à la demande (game-phish.js) ; la clé est réservée ici pour garder l’ordre des jeux (sommaire, plan du site) */
  'jeu-phishing': null,
  /* jeu-attaque : script chargé à la demande (game-chaine.js), même raison */
  'jeu-attaque': null,
  'a-propos': [about]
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
  /* Lot 0-bis : seules les routes propres de la table comptent (#constructor, #__proto__… : « Page introuvable ») */
  const own = Object.prototype.hasOwnProperty.call(ROUTES, h) ? ROUTES[h] : null;
  const r = h.startsWith('article-') ? [() => article(h.slice(8))] : own || [notFound];
  const sub = /^(article-|outil-|jeu-)/.test(h) && (own || h.startsWith('article-'));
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
  /* coque (lot F2) : rubrique active (barre du haut et du bas), barre latérale ou tiroir, accent sarcelle pour Outils et Jeux */
  const rb = rubOf(h);
  document.querySelectorAll('#mainnav a, #tabbar a').forEach(a => { const on = !!rb && a.getAttribute('href') === '#' + RHREF(rb); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  ['#top', '#sb', '#tabbar'].forEach(s => $(s).dataset.space = rb === 'outils' || rb === 'jeux' ? 'pratique' : 'principal');
  if (CY.NAV) CY.NAV.draw(h); else $('#shell').classList.add('c-nosb');
  const h1 = main.querySelector('h1'), name = S('nomSite');
  const ttl = h === 'accueil' || !h1 ? '' : h1.textContent.replace(/\s+/g, ' ').trim();
  document.title = ttl ? ttl + ' · ' + name : name;
  $('#top-ttl').textContent = ttl || name;
  /* lien direct vers une section : la page s’affiche puis défile jusqu’à elle */
  const an = keepScroll !== true && anchor_();
  if (!(an && toAnchor(an, true)) && h !== last && keepScroll !== true){
    window.scrollTo(0, 0);
    if (!first && h1){ h1.tabIndex = -1; h1.focus({preventScroll:true}); }
  }
  last = h; first = false;
  stagger(); reveal(); readProgress(); countUp();
  /* lot F2 : ce qui n'agrémente que cette page (animation de l'accueil, data-after) arrive après l'affichage, sans le retarder ;
     ses crochets tournent alors pour la page déjà affichée */
  if (window.CYLazy && CYLazy.after){ const had = new Set(hooks); CYLazy.after(h).then(n => { if (n && here_() === h) hooks.filter(f => !had.has(f)).forEach(f => { try { f(h); } catch(e){ console.error('[hook ' + h + ']', e); } }); }); }
}
/* Section headers and card grids appear in sequence as they scroll into view. */
function stagger(){
  main.querySelectorAll('.sec-h, .related .cards, .pager').forEach(el => el.classList.add('rv'));
  main.querySelectorAll('.cards, .doors, .une').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i % 6); }));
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
const TH_COLOR = {dark:'#121316', light:'#f6f4ef', terminal:'#03100a'}; /* = --background de tokens.css */
/* Theme preference: light (default), dark, terminal, or auto (follows the device: light → light, anything else → dark).
   The preference is stored raw in cyber-theme (theme.js reads it before first paint); the resolved theme goes in data-theme. */
const lightQ = matchMedia('(prefers-color-scheme: light)');
const thOk = v => v === 'auto' || !!TH_COLOR[v];
let thPref = (() => { try { const v = localStorage.getItem('cyber-theme'); return thOk(v) ? v : document.documentElement.dataset.theme || 'light'; } catch(e){ return document.documentElement.dataset.theme || 'light'; } })();
const thResolve = p => p === 'auto' ? (lightQ.matches ? 'light' : 'dark') : p;
function applyTheme(){
  const th = thResolve(thPref);
  document.documentElement.dataset.theme = th;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = TH_COLOR[th];
  drawThemes();
}
function setTheme(th){
  if (!thOk(th)) th = 'light';
  thPref = th;
  try { localStorage.setItem('cyber-theme', th); } catch(e){}
  applyTheme();
}
const thLive = () => thPref === 'auto' ? applyTheme() : drawThemes();
if (lightQ.addEventListener) lightQ.addEventListener('change', thLive); else if (lightQ.addListener) lightQ.addListener(thLive);
addEventListener('storage', e => { if (e.key === 'cyber-theme' && thOk(e.newValue)){ thPref = e.newValue; applyTheme(); } });
/* menu du thème (barre du haut) et boutons du tiroir : Clair, Sombre, Auto, Terminal */
function drawThemes(){
  const box = $('#th-menu'); if (!box) return;
  const L = THS(), D = Object.fromEntries(t('themes').map(x => [x[0], x[2]])), now = L.find(x => x[0] === thResolve('auto'));
  D.auto = t('thAuto')[1](now ? now[1] : '');
  const open = box.contains(document.activeElement) ? document.activeElement.dataset.th : null;
  box.setAttribute('role', 'menu');
  const tb = $('#theme');
  tb.setAttribute('aria-label', t('themeLbl') + t('sep') + (L.find(x => x[0] === thPref) || L[0])[1] + '. ' + t('theme'));
  tb.innerHTML = svgi(thPref);
  box.innerHTML = L.map(([k, n]) => `<button type="button" role="menuitemradio" aria-checked="${k === thPref}" data-th="${k}" class="${k === thPref ? 'on' : ''}">${svgi(k)}<span><b>${n}</b><small>${D[k]}</small></span></button>`).join('');
  document.querySelectorAll('.c-thseg [data-th]').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === thPref));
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
/* ---------- shared API for the extra modules (games.js, lab.js…) ---------- */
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
  $, esc, store, t, D, S, fmt, head, rubOf, THS, SHELL: {RUBS, RHREF, RIC}, phead, otag, calm, pwFold, icon, svgi, ICONS, UI, ROUTES, render, item, dur, CRACK, COMMON, COVERS, issueUrl, hooks, riskMigrate,
  /* search: each module adds its pages ([id, title, lead, text]) with addPages(fn) */
  PAGES: () => pageSets.flatMap(p => p.f()),
  addPages(f){ inOrder(pageSets, {f}); },
  get LANG(){ return LANG; },
  here: here_, anchor: anchor_,
  theme: setTheme, get THEME(){ return thPref; },
  route(id, view, init){ ROUTES[id] = [view, init]; }
};
document.addEventListener('DOMContentLoaded', () => {
  /* routes whose script is loaded on demand: a placeholder view until it registers (CY.route replaces it) */
  if (window.CYLazy) CYLazy.routes().forEach(([id, tag]) => { if (!ROUTES[id]){ const v = () => { throw new Error('script non chargé : ' + tag.getAttribute('src')); }; v.lazy = tag; ROUTES[id] = [v]; } });
  if (needEn()) CYLazy.en().catch(() => { LANG = 'fr'; }).then(() => { chrome(); render(); });
  else { chrome(); render(); }
});
}
