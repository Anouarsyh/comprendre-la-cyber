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
/* lot F3 : CYCLE, BACKLOG, PHISH et CHAIN (français) sont dans data-pratique.js, chargé avec leurs pages seulement */
const PRA = k => (window.CY_DATAFR || {})[k];
const DATA = { fr: {ARTICLES, get CYCLE(){ return PRA('CYCLE'); }, get BACKLOG(){ return PRA('BACKLOG'); }, get PHISH(){ return PRA('PHISH'); }, get CHAIN(){ return PRA('CHAIN'); }}, get en(){ return typeof EN !== 'undefined' ? EN : DATA.fr; } };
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
  gEdu:'Pédagogiques', gFun:'Détente', famLbl:{edu:'Jeu pédagogique', fun:'Jeu de détente'}, inFam:{edu:'Tous les jeux pédagogiques', fun:'Tous les jeux de détente'}
});
Object.assign(UI.en, {
  gEdu:'Educational', gFun:'Just for fun', famLbl:{edu:'Educational game', fun:'Just for fun'}, inFam:{edu:'All educational games', fun:'All just-for-fun games'}
});

/* ---------- v2 strings: navigation, breadcrumbs, related content ---------- */
Object.assign(UI.fr, {
  skip:'Aller au contenu', navLbl:'Rubriques', tabLbl:'Navigation principale', crumbLbl:'Fil d’Ariane', crumbHome:'Accueil',
  related:'Pour aller plus loin', relK:'Contenus liés', typ:{article:'Article', tool:'Outil', game:'Jeu'},
  prevItem:'Précédent', nextItem:'Suivant', inRubric:{outils:'Les outils', jeux:'Les jeux'},
  nfL:'L’adresse a peut-être changé, ou une lettre s’est glissée dans le lien. Voici les rubriques du site.',
  fSite:'Le site', fAbout:'À propos', fContact:'Contact', navGl:'Glossaire', navMemo:'Fiches mémo'
});
Object.assign(UI.en, {
  skip:'Skip to content', navLbl:'Sections', tabLbl:'Main navigation', crumbLbl:'Breadcrumb', crumbHome:'Home',
  related:'Go further', relK:'Related content', typ:{article:'Article', tool:'Tool', game:'Game'},
  prevItem:'Previous', nextItem:'Next', inRubric:{outils:'The tools', jeux:'The games'},
  nfL:'The address may have changed, or the link has a typo. Here are the site’s sections.',
  fSite:'The site', fAbout:'About', fContact:'Contact', navGl:'Glossary', navMemo:'Cheat sheets'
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
  /* lot F3 : fiche mémo (titre et phrase dans v2/fiches.js, chargé avec les rubriques), pour les liens croisés */
  if (id.startsWith('fiche-')){ const f = window.CY && CY.FICHE ? CY.FICHE(id) : null; return f && f.t ? {id, href:'#' + id, type:'fiche', t:f.t, d:f.d, ic:'fiches', rub:'fiches'} : null; }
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
ICONS['outil-entetes'] = '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18"/><path d="M7 13h5M7 16.5h3"/><path d="m14 15 1.8 1.8L19 13.5"/>';
PICS.add('outil-entetes');
/* Outil « Auto-diagnostic NIST CSF 2.0 » (code et textes dans diagnostic.js, styles dans diagnostic.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-diagnostic','Auto-diagnostic NIST CSF 2.0','Vingt questions sur les six fonctions du NIST CSF 2.0 : un score, un radar et vos trois priorités. Rien n’est envoyé.']);
UI.en.tools.push(['outil-diagnostic','NIST CSF 2.0 self-assessment','Twenty questions across the six NIST CSF 2.0 functions: a score, a radar chart and your top three priorities. Nothing is sent.']);
ICONS['outil-diagnostic'] = '<path d="M12 2.5 20.5 7.3v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M12 7.5l4 2.6-1 5.2-4.6 1.6-2.2-4.6z"/>';
PICS.add('outil-diagnostic');
/* Articles « injection de prompt », « passkeys » et « sauvegarde contre les rançongiciels » : liens dans les deux sens et icônes */
/* Article « Qui garde les gardiens ? » : contenus liés et icône */
ICONS['qui-garde-les-gardiens'] = '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>';
/* Article « Répondre au questionnaire sécurité d'un client ou d'un assureur » : contenus liés, et icônes des articles qui n'en avaient pas */
Object.assign(ICONS, {
 'questionnaire-securite-client-assureur':'<path d="M8 4H6.5A2.5 2.5 0 0 0 4 6.5v12A2.5 2.5 0 0 0 6.5 21H12"/><path d="M16 4h1.5A2.5 2.5 0 0 1 20 6.5V10"/><rect x="8" y="2.5" width="8" height="3.5" rx="1"/><path d="M8 11h6M8 15h3"/><path d="M18 13l3.5 1.4v2.4c0 2-1.4 3.4-3.5 4.2-2.1-.8-3.5-2.2-3.5-4.2v-2.4z"/>',
 'fraude-president-deepfake':'<circle cx="10" cy="8" r="4"/><path d="M3 21c.8-4 3.6-6 7-6 1 0 1.9.2 2.7.5"/><path d="m18 13 4 7h-8z"/><path d="M18 15.8v1.6M18 18.9v.01"/>',
 'compte-pirate-premiere-heure':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2"/><path d="M9.5 2.5h5M12 2.5V6"/>'
});
/* Articles grand public du 18 décembre 2026 (faux conseiller bancaire, mises à jour, Wi-Fi public) : contenus liés et icônes (illustrations propres : images/<slug>.svg) */
Object.assign(ICONS, {
 'faux-conseiller-bancaire':'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M12 7v5M12 14.5v.01"/>',
 'mettre-a-jour-ses-appareils':'<path d="M20 12a8 8 0 0 1-14.3 4.9"/><path d="M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2"/><path d="M12 8.5v6M9.5 12l2.5 2.5 2.5-2.5"/>',
 'wifi-public-vpn':'<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.3a9.5 9.5 0 0 1 13 0"/><path d="M8.6 15.6a5 5 0 0 1 6.8 0"/><path d="M12 19h.01"/>'
});
/* Outil « Vérificateur SPF, DKIM et DMARC » (code et textes dans tool-email.js, styles dans tool-email.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-email','Vérificateur SPF, DKIM et DMARC','Collez les enregistrements DNS de votre domaine : une note de A à F et les corrections pour empêcher l’usurpation de vos emails. Rien n’est envoyé.']);
UI.en.tools.push(['outil-email','SPF, DKIM and DMARC checker','Paste your domain’s DNS records: a grade from A to F and the fixes that stop your emails being spoofed. Nothing is sent.']);
ICONS['outil-email'] = '<rect x="3" y="5" width="15" height="11" rx="2"/><path d="m3.5 6 7 5.5 7-5.5"/><path d="M17 12.5l4 1.5v3c0 2.3-1.7 3.8-4 4.5-2.3-.7-4-2.2-4-4.5v-3z"/><path d="m15.3 17.1 1.2 1.2 2.2-2.4"/>';
PICS.add('outil-email');
/* Outil « Radiographie d'un email suspect » (code et textes dans tool-radiographie.js, styles dans tool-radiographie.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-radiographie','Radiographie d’un email suspect','Collez les en-têtes d’un email reçu : expéditeur affiché contre expéditeur réel, avis SPF, DKIM et DMARC, trajet des serveurs et domaines sosies. Rien n’est envoyé.']);
UI.en.tools.push(['outil-radiographie','Suspicious email X-ray','Paste the headers of an email you received: displayed sender versus real sender, SPF, DKIM and DMARC results, server route and lookalike domains. Nothing is sent.']);
/* mots du quotidien pour la recherche (search.js lit UI[lang].rxL) */
UI.fr.rxL = 'email bizarre, mail suspect, arnaque, faux expéditeur, usurpation, hameçonnage, phishing, en-têtes, Return-Path, Received, Authentication-Results, Reply-To, punycode, domaine sosie';
UI.en.rxL = 'strange email, suspicious mail, scam, fake sender, spoofing, phishing, headers, Return-Path, Received, Authentication-Results, Reply-To, punycode, lookalike domain';
ICONS['outil-radiographie'] = '<rect x="3" y="5" width="13" height="10" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/><circle cx="16.5" cy="16.5" r="4"/><path d="m19.4 19.4 2.1 2.1"/><path d="M15 16.5h3M16.5 15v3"/>';
PICS.add('outil-radiographie');
/* Outil « Plan de réponse à incident express » (code et textes dans tool-plan.js, styles dans tool-plan.css) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-plan','Plan de réponse à incident express','Treize questions pour préparer la première heure d’une cyberattaque : un plan d’une page à imprimer, qui appeler et qui prévenir. Rien n’est envoyé.']);
UI.en.tools.push(['outil-plan','Express incident response plan','Thirteen questions to prepare the first hour of a cyberattack: a one-page plan to print, who to call and who to notify. Nothing is sent.']);
ICONS['outil-plan'] = '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1"/><path d="m8.5 10 1.5 1.5 3-3"/><path d="M14.5 10.5H16M8.5 15.5H16"/>';
PICS.add('outil-plan');
/* Outil « Défenses en 3D » (code et textes dans outil-3d.js, styles dans outil-3d.css, dessin 3D dans scene3d.js chargé à la demande) : listes, groupe, liens, icône et image */
UI.fr.tools.push(['outil-3d','Défenses en 3D','Faites tourner deux maquettes en 3D : six couches de défense autour de vos données, puis un réseau segmenté face à un rançongiciel. Retirez une protection pour voir ce qui passe.']);
UI.en.tools.push(['outil-3d','Cyber defences in 3D','Turn two 3D models: six layers of defence around your data, then a segmented network facing ransomware. Remove a protection to see what gets through.']);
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
/* === Accueil (lot F4) : promesse, UNE action principale (Débuter ou Reprendre), Aide, trois portes, « Par où commencer ? »
   (calculé dans la page, rien d'envoyé ni d'enregistré). Rien n'apparaît au défilement. ARCHITECTURE.md, « Pages d'entrée ». === */
Object.assign(UI.fr, {
  oD:'Découvrir',
  hLead:'Des gestes simples pour protéger vos comptes, repérer les arnaques et savoir quoi faire si ça arrive, sans jargon.',
  hGo:'Commencer le parcours', hGoOn:(n, m) => `Reprendre le parcours · étape ${n} sur ${m}`, hHelp:'Ça m’arrive maintenant',
  hTrust:'Sans compte ni traceur : tout se passe dans votre navigateur.',
  dT:'Lire, essayer, jouer', dL:'Trois portes, chacune avec de quoi commencer en douceur.',
  doors:[['Lire', 'Des articles courts et sourcés, sans jargon.', 'Tous les articles'], ['Outils', 'Des outils qui tournent dans votre navigateur : rien n’est envoyé.', 'Tous les outils'], ['Jeux', 'Des jeux pour prendre les bons réflexes, à votre rythme.', 'Tous les jeux']],
  qT:'Par où commencer ?', qL:'Trois questions, une proposition. Vos réponses restent dans cette page : rien n’est envoyé ni enregistré.',
  qs:[['Qu’est-ce qui vous amène ?', ['Il m’arrive quelque chose maintenant', 'Je veux prendre de bons réflexes', 'Je travaille dans l’informatique ou la sécurité']], ['Combien de temps avez-vous ?', ['Quelques minutes', 'Une heure environ']], ['Vous préférez…', ['Lire', 'Essayer un outil', 'Jouer']]],
  qWait:'Répondez aux questions : la proposition s’affiche ici.', qMore:'Encore une question, et la proposition s’affiche.', qK:'Notre proposition', qReset:'Effacer mes réponses',
  qWhy:{aide:'Les situations urgentes, avec les gestes à faire dans l’ordre.', path:'Huit étapes courtes, dans l’ordre, environ une heure.', easy:'Un premier contenu de niveau Débutant, à faire en quelques minutes.', pro:'Pour le métier : un contenu de niveau Intermédiaire ou Avancé.'},
  qPath:'Le parcours Débuter', qAide:'L’aide : ça m’arrive maintenant'
});
Object.assign(UI.en, {
  oD:'Discover',
  hLead:'Simple steps to protect your accounts, spot scams and know what to do if something happens, without jargon.',
  hGo:'Start the path', hGoOn:(n, m) => `Pick up the path · step ${n} of ${m}`, hHelp:'It’s happening to me now',
  hTrust:'No account, no tracker: everything happens in your browser.',
  dT:'Read, try, play', dL:'Three ways in, each with an easy place to start.',
  doors:[['Read', 'Short, sourced articles, without jargon.', 'All articles'], ['Tools', 'Tools that run in your browser: nothing is sent.', 'All tools'], ['Games', 'Games to build the right habits, at your own pace.', 'All games']],
  qT:'Where should I start?', qL:'Three questions, one suggestion. Your answers stay on this page: nothing is sent or saved.',
  qs:[['What brings you here?', ['Something is happening to me right now', 'I want to pick up good habits', 'I work in IT or security']], ['How much time do you have?', ['A few minutes', 'About an hour']], ['You would rather…', ['Read', 'Try a tool', 'Play']]],
  qWait:'Answer the questions: the suggestion appears here.', qMore:'One more question and the suggestion appears.', qK:'Our suggestion', qReset:'Clear my answers',
  qWhy:{aide:'The urgent situations, with the steps to take in order.', path:'Eight short steps, in order, about an hour.', easy:'A first Beginner-level piece, done in a few minutes.', pro:'For professionals: an Intermediate or Advanced piece.'},
  qPath:'The Start here path', qAide:'Help: it’s happening to me now'
});
const ORIENT = [['decouvrir', 'oD'], ['comprendre', 'oC'], ['pratiquer', 'oP']];
/* same : le mot est déjà le titre ; lot 0 : les portes de l’accueil dans ce cas n’ont plus d’étiquette (plus de carré vide) */
/* k < 0 : page neutre (à l'encre, mot « Le site ») : À propos, Contact, pages légales */
const otag = (k, txt, same) => `<span class="otag"${k < 0 ? '' : ` data-o="${ORIENT[k][0]}"`}${same ? ' aria-hidden="true"' : ''}><i></i><b${same ? ' class="sr"' : ''}>${k < 0 ? t('fSite') : t(ORIENT[k][1])}</b>${txt ? ' · ' + txt : ''}</span>`;
/* étapes de parcours.js, pour « Reprendre » (accord vérifié par qa/f4-check.mjs) */
const PC_IDS = ['phishing', 'mdp', 'mfa', 'sauvegarde', 'piratage', 'fraude', 'ia', 'mots'];
const pcDone = () => { const v = store.get('cyber-parcours', null); return v && Array.isArray(v.done) ? PC_IDS.filter(x => v.done.includes(x)) : []; };
/* portes : [catalogue, espace, contenus de niveau Débutant (fiches F3)] */
const DOORS = [['articles', 'principal', ['article-reperer-phishing', 'article-compte-pirate-premiere-heure', 'article-mots-de-passe-longs']],
  ['outils', 'pratique', ['outil-mdp', 'outil-3d']], ['jeux', 'pratique', ['jeu-phishing', 'jeu-verifier']]];
/* réponses [raison, temps, préférence] → [lien, titre, raison], null s'il manque une réponse */
const QPICK = {easy:['article-reperer-phishing', 'outil-mdp', 'jeu-phishing'], pro:['article-cycle-vulnerabilites', 'outil-vulns', 'jeu-triage']};
function qProp(a){
  if (a[0] === 0) return ['#aide', t('qAide'), 'aide'];
  if (a[0] === 1 && a[1] === 1) return ['#debuter', t('qPath'), 'path'];
  if (a[0] == null || (a[0] === 1 && a[1] == null) || a[2] == null) return null;
  const k = a[0] === 2 ? 'pro' : 'easy', x = item(QPICK[k][a[2]]);
  return x && [x.href, x.t, k];
}
function home(){
  const A = D().ARTICLES, done = pcDone(), cur = PC_IDS.find(x => !done.includes(x)), n = [A.length, TOOLS().length, GAMES().length + FUN().length];
  const go = done.length && cur ? [`#debuter/pc-${cur}`, t('hGoOn')(PC_IDS.indexOf(cur) + 1, PC_IDS.length)] : ['#debuter', t('hGo')];
  const meta = x => x.type === 'article' ? `${t('typ').article} · ${minutes(A.find(a => 'article-' + a.slug === x.id).corps)} ${t('min')}` : t('typ')[x.type];
  const Q = t('qs');
  return `<div class="v2 c-home" data-space="principal">
  <section class="c-h-hero" aria-labelledby="h-t"><div class="c-h-txt"><h1 class="c-h-h1" id="h-t">${t('heroA')} ${t('heroB')}</h1><p class="c-h-lead">${t('hLead')}</p>
  <p class="c-h-act"><a class="c-cta" href="${go[0]}">${esc(go[1])} <span aria-hidden="true">→</span></a><a class="c-h-help" href="#aide">${svgi('aide')}<span>${t('hHelp')}</span></a></p><p class="c-h-trust">${t('hTrust')}</p></div>
  <p class="c-h-pic"><img src="images/accueil.svg" alt="" width="240" height="200" loading="lazy" decoding="async"></p></section>
  <section class="c-h-sec" aria-labelledby="h-d"><h2 class="c-h-h2" id="h-d">${t('dT')}</h2><p class="c-h-sl">${t('dL')}</p>
  <ul class="c-h-doors">${DOORS.map(([r, sp, ids], k) => { const [nm, d, all] = t('doors')[k]; return `<li class="c-door" data-space="${sp}"><h3 class="c-door-t">${svgi(r)}${nm}</h3><p class="c-door-d">${d}</p><ul class="c-door-l">${ids.map(item).filter(Boolean).map(x => `<li><a href="${x.href}"><span class="c-door-m">${esc(meta(x))}</span>${esc(x.t)}</a></li>`).join('')}</ul><a class="c-door-all" href="#${r}">${all} <span class="c-door-n">${n[k]}</span> <span aria-hidden="true">→</span></a></li>`; }).join('')}</ul></section>
  <section class="c-h-sec c-h-q" aria-labelledby="h-q"><h2 class="c-h-h2" id="h-q">${t('qT')}</h2><p class="c-h-sl">${t('qL')}</p>
  <div class="c-q">${Q.map(([lg, O], i) => `<fieldset class="c-q-f"><legend>${i + 1}. ${lg}</legend><div class="c-q-o">${O.map((o, j) => `<label class="c-q-c"><input type="radio" name="hq${i}" value="${j}"><span>${o}</span></label>`).join('')}</div></fieldset>`).join('')}
  <div class="c-q-r" role="status" aria-live="polite"><p class="c-q-w">${t('qWait')}</p></div><button type="button" class="c-cta2 c-q-x" hidden>${t('qReset')}</button></div></section></div>`;
}
function homeInit(){
  const q = main.querySelector('.c-q'); if (!q) return;
  const box = q.querySelector('.c-q-r'), x = q.querySelector('.c-q-x');
  const upd = () => {
    const a = [0, 1, 2].map(i => { const r = q.querySelector(`input[name="hq${i}"]:checked`); return r ? +r.value : null; }), p = qProp(a);
    x.hidden = a.every(v => v == null);
    box.innerHTML = p ? `<p class="c-q-k">${t('qK')}</p><p class="c-q-t"><a class="c-cta2" href="${p[0]}">${esc(p[1])} <span aria-hidden="true">→</span></a></p><p class="c-q-y">${t('qWhy')[p[2]]}</p>` : `<p class="c-q-w">${t(a.some(v => v != null) ? 'qMore' : 'qWait')}</p>`;
  };
  q.addEventListener('change', upd);
  x.addEventListener('click', () => { q.querySelectorAll('input:checked').forEach(r => { r.checked = false; }); upd(); const f = q.querySelector('input'); if (f) f.focus(); });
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

/* === Catalogues Lire, Outils et Jeux : v2/catalogue.js (lot F3), générés depuis les fiches de v2/fiches.js === */
/* en-tête de page (lots R6, R7) : fil d'Ariane, surtitre avec le mot d'orientation, h1, chapô ; x : fin de l'en-tête (actions…) */
const phead = (k, kick, tt, lead, x = '') => `<div class="wrap page-h ph">${crumbs(tt)}<p class="kick">${otag(k, kick)}</p><h1>${tt}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${x}</div>`;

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
/* Le jeu « Phishing ou pas ? » (niveaux débutant et pro) est dans game-phish.js, chargé à la demande ; ses emails de base dans data-pratique.js (PHISH, lot F3). */

/* ---------- game: attack chain ---------- */
/* Le jeu « Arrêtez la chaîne d’attaque » et son plan (schéma SVG, vue 3D sur demande) sont dans game-chaine.js, chargé à la demande ; ses étapes dans data-pratique.js (CHAIN, lot F3). */

/* ---------- about (lot R7 : page neutre, sans nom ni bio ; contact : pro.js) ---------- */
const about = () => phead(-1, '', t('abK'), t('abNote')) +
  `<div class="wrap pg-b"><h2>${t('abDom')}</h2><ul class="ab-l">${t('abDomL').map(x => `<li>${x}</li>`).join('')}</ul><p><a class="btn-2" href="#contact">${t('contactMe')} <span class="arrow">→</span></a></p></div>`;
const notFound = () => head(t('nfK'), t('nfT'), t('nfL'), 'introuvable') + `<div class="wrap" style="padding-bottom:64px"><div class="btns"><a class="btn glow" href="#accueil">${t('home')} <span class="arrow">→</span></a></div><ul class="nf-links">${RUBRICS().map(([k, n, d]) => `<li><a href="#${k}"><b>${n}</b><small>${d}</small></a></li>`).join('')}<li><a href="#contact"><b>${t('nav')[4]}</b><small>${t('coT')}</small></a></li></ul></div>`;

/* ---------- links between parts: related content and previous / next ---------- */
function related(h){
  const x = item(h); if (!x) return '';
  const R = RUBRICS(), F = x.fam && FAMS().find(r => r[0] === x.fam), list = F ? F[3] : R.find(r => r[0] === x.rub)[3];
  /* lot F3 : liens croisés calculés par thème depuis les fiches (v2/fiches.js, CY.REL), fin de la table REL tenue à la main :
     3 contenus du même thème, de formats différents si possible, jamais hors thème (une case vide plutôt qu'un lien sans rapport) */
  const rel = (window.CY && CY.REL ? CY.REL(h) : []).map(item).filter(Boolean), TH = t('TH') || {};
  /* lot F2 : « Contenu suivant » suit le thème du contenu dans sa rubrique (ordre du catalogue), sinon toute la rubrique */
  const th = thOf(h), same = th ? list.filter(id => thOf(id) === th) : [], seq = same.length > 1 ? same : list, j = seq.indexOf(h), m = seq.length;
  const pv = item(seq[(j + m - 1) % m]), nx = item(seq[(j + 1) % m]);
  return `<section class="wrap related" aria-labelledby="rel-h"><div class="sec-h"><div><span class="kicker">${t('relK')}${th && TH[th] && rel.length ? ' · ' + esc(TH[th]) : ''}</span><h2 id="rel-h">${t('related')}</h2></div><a class="more" href="#${F ? F[2] : x.rub}">${F ? t('inFam')[F[0]] : x.rub === 'articles' ? t('allArt') : t('inRubric')[x.rub]} <span class="arrow">→</span></a></div>
  ${rel.length ? `<div class="cards">${rel.map(r => `<a class="card rel-card" href="${r.href}">${icon(r.ic)}<span class="rel-t">${esc(CY.FMT ? CY.FMT(r.id) : t('typ')[r.type])}</span><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><span class="go">${/^(article|fiche)$/.test(r.type) ? t('read') : t('open')}</span></a>`).join('')}</div>` : ''}
  <nav class="pager" aria-label="${t('prevItem')} / ${t('nextItem')}"><a class="pv" href="${pv.href}" rel="prev"><small>← ${t('prevItem')}</small><b>${esc(pv.t)}</b></a><a class="nx" href="${nx.href}" rel="next"><small>${t('nextC')}${th && seq === same && TH[th] ? ' · ' + esc(TH[th]) : ''} →</small><b>${esc(nx.t)}</b></a></nav></section>`;
}

/* ---------- router ---------- */
const ROUTES = {
  'accueil': [home, homeInit],
  /* articles, outils, jeux, jeux-pedagogiques, jeux-detente : v2/catalogue.js, chargé à la demande (lot F3) */
  /* outil-risques, outil-vulns, outil-mdp : scripts chargés à la demande (outil-risques.js au lot F3 ; outil-vulns.js, outil-mdp.js au lot R8) ; clés réservées pour garder l’ordre des outils */
  'outil-risques': null,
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
  stagger(); reveal(); readProgress();
  /* lot F2 : ce qui n'agrémente que cette page (animation de l'accueil, data-after) arrive après l'affichage, sans le retarder ;
     ses crochets tournent alors pour la page déjà affichée */
  if (window.CYLazy && CYLazy.after){ const had = new Set(hooks); CYLazy.after(h).then(n => { if (n && here_() === h) hooks.filter(f => !had.has(f)).forEach(f => { try { f(h); } catch(e){ console.error('[hook ' + h + ']', e); } }); }); }
}
/* Section headers and card grids appear in sequence as they scroll into view. */
function stagger(){
  main.querySelectorAll('.sec-h, .related .cards, .pager').forEach(el => el.classList.add('rv'));
  main.querySelectorAll('.cards').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('rv'); c.style.setProperty('--i', i % 6); }));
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
  $, esc, store, t, D, S, fmt, head, rubOf, THS, SHELL: {RUBS, RHREF, RIC}, phead, otag, calm, pwFold, icon, svgi, ICONS, UI, ROUTES, render, item, dur, CRACK, COMMON, COVERS, issueUrl, hooks, readMin: minutes, TOOLS, GAMES, FUN, crumbs, cover, pubLine,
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
