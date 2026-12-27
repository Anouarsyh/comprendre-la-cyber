/* app.js · cœur de l'application : textes de l'interface, coque V3 (barre du haut, panneaux d'univers, tiroir, barre du bas,
   pied de page), routeur par hash, transitions (v3/motion.js), réglage d'affichage, API CY partagée par les modules.
   Les commentaires détaillés ont été retirés au lot 3 de la V3 pour tenir le budget de poids de chaque page (V3-15) :
   explications dans ARCHITECTURE.md, docs/redesign/ et l'historique git. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const main = $('#main');

const qLang = (() => { try { return new URLSearchParams(location.search).get('lang'); } catch(e){ return null; } })();
if (qLang === 'fr' || qLang === 'en'){ store.set('cyber-lang', qLang); try { history.replaceState(history.state, '', location.pathname + location.hash); } catch(e){} }
let LANG = store.get('cyber-lang', null) || ((navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr');
if (LANG !== 'fr' && LANG !== 'en') LANG = 'fr';
const PRA = k => (window.CY_DATAFR || {})[k];
const DATA = { fr: {ARTICLES, get CYCLE(){ return PRA('CYCLE'); }, get BACKLOG(){ return PRA('BACKLOG'); }, get PHISH(){ return PRA('PHISH'); }, get CHAIN(){ return PRA('CHAIN'); }}, get en(){ return typeof EN !== 'undefined' ? EN : DATA.fr; } };
const needEn = () => LANG === 'en' && typeof EN === 'undefined' && window.CYLazy;
if (needEn()) CYLazy.en().catch(() => {});
const D = () => DATA[LANG];
const S = k => (LANG === 'en' && SITE[k + '_en']) || SITE[k] || '';

const UI = UI_TEXT;
const t = k => UI[LANG][k];
Object.assign(UI.fr, {
  themes:[['light','Clair','Fond ivoire, texte encre'],['dark','Sombre','Fond encre, texte ivoire']], themeLbl:'Affichage',
  gEdu:'Jeux de réflexion', gFun:'Divertissement',
  fun:[['jeu-morpion','Morpion contre la machine','Trois niveaux, du débutant à l’imbattable. Réussirez-vous au moins le match nul ?'],['jeu-serpent','Serpent de données','Ramassez les paquets de données, évitez les pare-feu et votre propre queue.'],['jeu-code','Casse-code','Trouvez le code secret à 4 chiffres en 8 essais, guidé par les indices.'],['jeu-memoire','Mémoire sécurité','Retrouvez les paires de symboles de sécurité en un minimum de coups.']]});
Object.assign(UI.fr, { thAuto:['Auto (système)', now => `Suit le réglage de l’appareil (${now} en ce moment)`] });
UI.fr.tools.push(['outil-labo','Labo de cassage de mots de passe','Voyez comment un attaquant devine un mot de passe : liste, dictionnaire, règles puis force brute. En local.']);
UI.en.tools.push(['outil-labo','Password cracking lab','See how an attacker guesses a password: list, dictionary, rules, then brute force. Runs locally.']);
UI.fr.games.push(['jeu-config','Trouvez l’erreur de configuration','Huit configurations fictives, une ligne dangereuse dans chacune : repérez-la et découvrez le bon réglage.']);
UI.en.games.push(['jeu-config','Spot the misconfiguration','Eight fictional configurations, one dangerous line in each: find it and learn the safe setting.']);

Object.assign(UI.fr, {
  skip:'Aller au contenu', navLbl:'Rubriques', tabLbl:'Navigation principale', crumbLbl:'Fil d’Ariane', crumbHome:'Accueil',
  relK:'Contenus liés', typ:{article:'Article', tool:'Outil', game:'Jeu'},
  prevItem:'Précédent', nextItem:'Suivant',
  nfL:'L’adresse a peut-être changé, ou une lettre s’est glissée dans le lien. Voici les rubriques du site.',
  fSite:'Le site', fAbout:'À propos', fContact:'Contact', navGl:'Glossaire', navMemo:'Fiches mémo'
});
Object.assign(UI.fr, {fLegal:'Mentions légales', fPrivacy:'Confidentialité', fLegalLbl:'Informations légales'});
Object.assign(UI.fr, {
  errK:'Erreur', errT:'Cette page n’a pas pu s’afficher', errL:'Un problème est survenu pendant l’affichage. Rechargez la page ; si le souci persiste, revenez à l’accueil.', errReload:'Recharger la page',
  fbQ:'Cette page vous a-t-elle aidé ?', fbYes:'Oui', fbNo:'Non, il manque quelque chose', fbNote:'Ouvre un formulaire public sur GitHub (compte requis). Le site n’envoie rien.',
  fbPage:'Page', fbLang:'Langue',
  fbBodyYes:'Ce qui vous a aidé (facultatif) :', fbBodyNo:'Ce qui manque ou n’est pas clair :',
  fbPrivate:'Ce message sera public : n’y mettez aucune donnée personnelle (nom, email, mot de passe, informations sur votre entreprise).',
  topicBody:'Ce que vous aimeriez comprendre sur ce sujet (facultatif) :'
});
const ISSUES = 'https://github.com/Anouarsyh/comprendre-la-cyber/issues/new';
const issueUrl = (title, body) => ISSUES + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
const pageUrl = h => location.origin + location.pathname + '#' + h;
function feedback(h){
  const x = item(h); if (!x) return '';
  const body = q => `${t('fbPage')}${t('sep')}${pageUrl(h)}\n${t('fbLang')}${t('sep')}${LANG.toUpperCase()}\n\n${q}\n\n\n---\n${t('fbPrivate')}`;
  const ln = (cls, lbl, tag, q) => `<a class="vf-btn ${cls}" href="${esc(issueUrl(`[Retour] ${x.t} : ${tag}`, body(q)))}" rel="noopener">${lbl}</a>`;
  return `<aside class="v3 vf" aria-labelledby="vf-q"><div class="cc-container vf-in"><p class="vf-q" id="vf-q">${t('fbQ')}</p><div class="vf-links">${ln('vf-yes', t('fbYes'), 'utile', t('fbBodyYes'))}${ln('vf-no', t('fbNo'), 'à améliorer', t('fbBodyNo'))}</div><p class="vf-note">${t('fbNote')}</p></div></aside>`;
}
function failView(){
  return `<section class="wrap page-h oops" role="alert"><span class="kicker">${t('errK')}</span><h1>${t('errT')}</h1><p class="lead">${t('errL')}</p><div class="btns"><button type="button" class="btn glow" data-reload>${t('errReload')}</button><a class="btn alt" href="#accueil">${t('home')}</a></div></section>`;
}

const fmt = n => n.toLocaleString(LANG === 'en' ? 'en-GB' : 'fr-FR', {maximumFractionDigits:1});
const minutes = h => Math.max(1, Math.round(h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length / 220));
const TOOLS = () => t('tools').map(([id, tt, d]) => ({id, t:tt, d}));
const GAMES = () => t('games').map(([id, tt, d]) => ({id, t:tt, d}));
const FUN = () => t('fun').map(([id, tt, d]) => ({id, t:tt, d}));
const FAMS = () => [['fun', t('gFun'), 'jeux-divertissement', FUN().map(x => x.id)], ['edu', t('gEdu'), 'jeux-reflexion', GAMES().map(x => x.id)]];
const famOf = id => (FAMS().find(F => F[3].includes(id)) || [''])[0];

function item(id){
  if (id.startsWith('article-')){
    const a = D().ARTICLES.find(x => x.slug === id.slice(8)); if (!a) return null;
    return {id, href:'#' + id, type:'article', t:a.titre, d:a.chapo, sub:a.cat, ic:a.slug, rub:'articles'};
  }
  if (id.startsWith('fiche-')){ const f = window.CY && CY.FICHE ? CY.FICHE(id) : null; return f && f.t ? {id, href:'#' + id, type:'fiche', t:f.t, d:f.d, ic:'fiches', rub:'fiches'} : null; }
  const x = [...TOOLS(), ...GAMES(), ...FUN()].find(y => y.id === id); if (!x) return null;
  const tool = id.startsWith('outil');
  return {id, href:'#' + id, type: tool ? 'tool' : 'game', fam: famOf(id), t:x.t, d:x.d, sub: t('typ')[tool ? 'tool' : 'game'], ic:id, rub: tool ? 'outils' : 'jeux'};
}
const RUBRICS = () => [
  ['articles', t('nav')[0], '', D().ARTICLES.map(a => 'article-' + a.slug)],
  ['outils', t('nav')[1], '', TOOLS().map(x => x.id)],
  ['jeux', t('nav')[2], '', [...GAMES(), ...FUN()].map(x => x.id), FAMS()]
];
Object.assign(UI.fr, {
  nv:['Accueil','Comprendre','Pratiquer','Jeux','Aide'], aysL:'Signature AYS', menuO:'Ouvrir le menu', menuC:'Fermer le menu', drLbl:'Menu', srchV:'Rechercher…', srchL:'Rechercher sur le site', skipS:'Aller à la recherche',
  updOn:'Mis à jour le', nextC:'Contenu suivant', fRes:'Ressources', fFeed:'Flux des articles', fAll:'Tout le contenu, sans JavaScript', uK:'Univers', uAll:'Tout voir', uVue:'Vue d’ensemble', uAide:'Aide : ça m’arrive maintenant',
  uC:['Comprendre', 'Lire, apprendre, retenir : des contenus courts et sourcés, sans jargon.', [['articles', 'Articles et dossiers', 'Des articles courts et sourcés, sans jargon.'], ['debuter', 'Parcours', 'Huit étapes pour débuter, dans l’ordre.'], ['fiches', 'Fiches', 'L’essentiel d’un sujet sur une page, à imprimer.'], ['glossaire', 'Glossaire', 'Les mots de la cyber, expliqués simplement.']]],
  uP:['Pratiquer', 'Essayer, s’entraîner, jouer : tout se passe dans votre navigateur, rien n’est envoyé.', [['outils', 'Outils', 'Des outils qui tournent dans le navigateur.'], ['jeux-divertissement', 'Divertissement', 'Réflexes, logique et mots : treize jeux pour souffler.'], ['jeux-reflexion', 'Jeux de réflexion', 'Enquêter, décider, simuler : neuf situations cyber.'], ['outils/o-labos', 'Labos', 'Manipuler pour voir : mots de passe, défenses en 3D.']]]
});
const UNIV = {comprendre: /^(comprendre|articles|fiches|glossaire|debuter)$|^(article|fiche)-./, pratiquer: /^(pratiquer|outils|jeux.*)$|^(outil|jeu)-./};
const univOf = h => UNIV.comprendre.test(h) ? 'comprendre' : UNIV.pratiquer.test(h) ? 'pratiquer' : 'transverse';
const UNIVS = ['comprendre', 'pratiquer'], uTx = k => t(k === 'comprendre' ? 'uC' : 'uP');
const THS = () => { const L = t('themes'); return [L[0], L[1], ['auto', t('thAuto')[0]]]; };
const thOf = id => window.CY && CY.themeOf ? CY.themeOf(id) : '';
const html = document.documentElement;
const CHEV = '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
function chrome(){
  html.lang = LANG;
  const name = S('nomSite'), N = t('nv'), A = ' <span aria-hidden="true">→</span>';
  document.title = name;
  $('#site-name').textContent = name;
  $('#foot-name').innerHTML = `${esc(name)} <svg class="cc-ays" viewBox="0 0 84 40" role="img" aria-label="${t('aysL')}"><path d="M4 34 15 6l11 28M8 24h14M32 6l10 14 10-14M42 20v14M71.5 10A7 7 0 1 0 65 20a7 7 0 1 1-6.5 10"/><circle cx="79" cy="32" r="3.2"/></svg>`;
  $('#skip').textContent = t('skip'); $('#skip-s').textContent = t('skipS');
  $('#mainnav').setAttribute('aria-label', t('tabLbl'));
  UNIVS.forEach((k, i) => {
    const [n, d, L] = uTx(k);
    $('#nu-' + k).innerHTML = `<span>${n}</span>${CHEV}`;
    $('#pn-' + k).innerHTML = `<div class="cc-container cc-container--large cc-panneau__in"><div class="cc-panneau__intro"><p class="cc-label cc-label--univers">${t('uK')}</p><p class="cc-panneau__titre">${n}</p><p>${d}</p><p><a class="cc-btn cc-btn--discret" href="#${k}">${t('uAll')}${A}</a></p></div>
<ul class="cc-panneau__liste">${L.map(([h, tt, l]) => `<li><a class="cc-panneau__item" href="#${h}"><strong>${tt}</strong><span>${l}</span></a></li>`).join('')}</ul></div>`;
  });
  $('#nu-aide').textContent = N[4];
  const mac = /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent || ''), sb = $('#srch-btn');
  sb.setAttribute('aria-label', t('srchL')); sb.setAttribute('aria-keyshortcuts', mac ? 'Meta+K /' : 'Control+K /');
  sb.innerHTML = `${svgi('srch')}<span class="cc-recherche__texte">${t('srchV')}</span><kbd aria-hidden="true">${mac ? '⌘K' : 'Ctrl K'}</kbd>`;
  $('#menu-b').setAttribute('aria-label', t('menuO'));
  const grp = (id, h, L) => `<nav class="cc-tiroir__groupe" aria-labelledby="dr-${id}"><p class="cc-label" id="dr-${id}">${h}</p>${L.map(([r, n]) => `<a href="#${r}">${n}</a>`).join('')}</nav>`;
  $('#tiroir').setAttribute('aria-label', t('drLbl'));
  $('#tiroir').innerHTML = `<div class="cc-tiroir__hd"><span class="cc-marque">${esc(name)}</span><button type="button" class="cc-btn cc-btn--icone" id="dr-x" aria-label="${t('menuC')}">${svgi('x')}</button></div>
<div class="cc-tiroir__corps">${UNIVS.map(k => { const [n, , L] = uTx(k); return grp(k, n, [[k, t('uVue')], ...L.map(([h, tt]) => [h, tt])]); }).join('')}${grp('site', t('fSite'), [['aide', t('uAide')], ['a-propos', t('fAbout')], ['contact', t('contactMe')]])}</div>
<div class="cc-tiroir__pied"><p class="cc-label" id="dr-th">${t('themeLbl')}</p><div class="cc-segment" role="group" aria-labelledby="dr-th" data-thseg>${THS().map(([k, n]) => `<button type="button" data-th="${k}" aria-pressed="${k === thPref}">${esc(n)}</button>`).join('')}</div></div>`;
  $('#tabbar').setAttribute('aria-label', t('tabLbl'));
  $('#tabbar').innerHTML = [['accueil', 'home'], ['comprendre', 'comprendre'], ['pratiquer', 'essayer'], ['jeux', 'jeux'], ['aide', 'aide']].map(([r, ic], i) => `<a class="cc-barre-bas__l" href="#${r}" data-bb="${r}">${svgi(ic)}<span>${N[i]}</span></a>`).join('');
  const col = (id, h, L) => `<nav aria-labelledby="fc-${id}"><h2 id="fc-${id}">${h}</h2><ul class="cc-pied__l">${L.map(([u, n]) => `<li><a href="${u}"${/^https:/.test(u) ? ' rel="noopener noreferrer"' : ''}>${n}</a></li>`).join('')}</ul></nav>`;
  const li = /^https:\/\/(www\.)?linkedin\.com\//.test(SITE.linkedin || '') ? [[esc(SITE.linkedin), 'LinkedIn']] : [];
  $('#foot-cols').innerHTML = UNIVS.map(k => { const [n, , L] = uTx(k); return col(k, n, L.map(([h, tt]) => ['#' + h, tt])); }).join('') +
    col('r', t('fRes'), [['#aide', t('uAide')], [LANG === 'en' ? 'feed-en.xml' : 'feed.xml', t('fFeed')], [LANG + '/', t('fAll')]]) +
    col('s', t('fSite'), [['#a-propos', t('fAbout')], ['#contact', t('contactMe')], ...li]);
  $('#foot-note').textContent = t('footNote');
  $('#foot-base').textContent = t('footBase');
  $('#to-top').textContent = t('top');
  const lg = $('#foot-legal'); if (lg){ lg.setAttribute('aria-label', t('fLegalLbl')); lg.innerHTML = `<a href="#mentions-legales">${t('fLegal')}</a><a href="#confidentialite">${t('fPrivacy')}</a>`; }
  $('#th-menu').setAttribute('aria-label', t('themeLbl'));
  if (typeof drawThemes === 'function') drawThemes();
  $('#lang').setAttribute('aria-label', t('langLbl'));
  langOn();
  if (last) shell(here_());
}
const langOn = () => document.querySelectorAll('.lang button[data-l]').forEach(b => { const on = b.dataset.l === LANG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
function shell(h){
  const u = html.dataset.univers, cur = (el, on, v) => on ? el.setAttribute('aria-current', v || 'page') : el.removeAttribute('aria-current');
  UNIVS.forEach(k => cur($('#nu-' + k), u === k, 'true'));
  cur($('#nu-aide'), h === 'aide');
  document.querySelectorAll('.cc-panneau__item, #tiroir a[href]').forEach(a => cur(a, a.getAttribute('href') === '#' + h));
  const g = /^jeu/.test(h) ? 'jeux' : u;
  document.querySelectorAll('#tabbar [data-bb]').forEach(a => { const r = a.dataset.bb; cur(a, r === h || r === g, r === h ? 'page' : 'true'); });
  panneau(null); tiroir(false);
}
let pnOpen = null;
function panneau(k, back){
  const was = pnOpen;
  UNIVS.forEach(x => { const on = x === k; $('#nu-' + x).setAttribute('aria-expanded', on); $('#pn-' + x).dataset.etat = on ? 'ouvert' : 'ferme'; });
  pnOpen = k || null;
  if (!k && back && was) $('#nu-' + was).focus();
}
$('#mainnav').addEventListener('click', e => {
  const b = e.target.closest('[data-u]');
  if (b) return panneau(pnOpen === b.dataset.u ? null : b.dataset.u);
  if (e.target.closest('.cc-panneau a')) panneau(null);
});
$('#mainnav').addEventListener('focusout', e => { const to = e.relatedTarget; if (pnOpen && to && !to.closest('#pn-' + pnOpen) && to.id !== 'nu-' + pnOpen) panneau(null); });
document.addEventListener('click', e => { if (pnOpen && !(e.target.closest && e.target.closest('#mainnav'))) panneau(null); });
let trOpen = false;
function tiroir(open, back){
  const was = trOpen; trOpen = !!open;
  $('#tiroir').dataset.etat = $('#scrim').dataset.etat = open ? 'ouvert' : 'ferme';
  $('#menu-b').setAttribute('aria-expanded', !!open);
  html.classList.toggle('cc-sans-defil', !!open);
  if (open){ const x = $('#dr-x'); if (x) x.focus(); }
  else if (was && back) $('#menu-b').focus();
}
document.addEventListener('click', e => {
  const el = e.target.closest ? e.target : null; if (!el) return;
  if (el.closest('#menu-b')) return tiroir(true);
  if (el.closest('#dr-x, #scrim')) return tiroir(false, true);
  if (el.closest('#tiroir a[href]')) return tiroir(false);
  const tb = el.closest('[data-thseg] [data-th]'); if (tb) setTheme(tb.dataset.th);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && pnOpen){ e.preventDefault(); return panneau(null, true); }
  if (!trOpen) return;
  if (e.key === 'Escape'){ e.preventDefault(); return tiroir(false, true); }
  if (e.key !== 'Tab') return;
  const F = [...$('#tiroir').querySelectorAll('a[href], button:not([disabled])')], i = F.indexOf(document.activeElement), n = F.length;
  if (n && (e.shiftKey ? i <= 0 : i === n - 1 || i < 0)){ e.preventDefault(); F[e.shiftKey ? n - 1 : 0].focus(); }
});
const wideQ = matchMedia('(min-width: 1024px)');
if (wideQ.addEventListener) wideQ.addEventListener('change', () => { if (wideQ.matches) tiroir(false); else panneau(null); });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* P4-12 : data-m joué à l'apparition */
let mio = null;
const bouge = () => { if (calm() || !window.IntersectionObserver) return;
  document.querySelectorAll('#main svg:not([data-vu]):not([data-arme])').forEach(v => { if (v.querySelector('[data-m]') && !v.closest('.cc-card-outil__apercu, .cc-o-phare__ap')){ mio = mio || new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting){ e.target.removeAttribute('data-arme'); e.target.setAttribute('data-vu', ''); mio.unobserve(e.target); } }), {rootMargin: '0px 0px -10% 0px'}); v.setAttribute('data-arme', ''); mio.observe(v); } }); };
const palNeed = () => window.CYLazy && CYLazy.need ? CYLazy.need('palette').catch(() => 0) : Promise.resolve(0);
const palOpen = () => palNeed().then(() => { panneau(null); tiroir(false); if (CY.PAL) CY.PAL.open(); });
['pointerover', 'pointerdown', 'focus'].forEach(ev => $('#srch-btn').addEventListener(ev, () => { palNeed(); }, {passive:true, once:true}));
$('#srch-btn').addEventListener('click', palOpen);
document.addEventListener('keydown', e => {
  const el = e.target, k = (e.key || '').toLowerCase();
  if ((CY.PAL && CY.PAL.isOpen()) || e.defaultPrevented || el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName || ''))) return;
  if ((k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) || (k === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey)){ e.preventDefault(); palOpen(); }
});
$('#skip').addEventListener('click', e => { e.preventDefault(); const m = $('#main'); m.focus(); m.scrollIntoView(); });
$('#skip-s').addEventListener('click', e => { e.preventDefault(); palOpen(); });
$('#to-top').addEventListener('click', e => { e.preventDefault(); scrollTo({top:0, behavior: calm() ? 'auto' : 'smooth'}); $('#main').focus({preventScroll:true}); });
$('#year').textContent = new Date().getFullYear();
document.addEventListener('click', e => {
  const b = e.target.closest('.lang button[data-l]'); if (!b || b.dataset.l === LANG) return;
  const show = () => { store.set('cyber-lang', LANG); chrome(); render(true); const nb = $(`#lang button[data-l="${l}"]`); if (nb) nb.focus(); };
  const l = b.dataset.l, go = () => { const was = LANG; LANG = l; const w = window.CYLazy ? CYLazy.pending(here_()) : []; if (!w.length) return show(); LANG = was; Promise.all(w.map(t => CYLazy.load(t).catch(() => {}))).then(() => { LANG = l; show(); }); };
  if (l === 'en' && typeof EN === 'undefined' && window.CYLazy){
    if (b.getAttribute('aria-busy')) return;
    b.setAttribute('aria-busy', 'true');
    CYLazy.en().then(go, e => console.warn(e.message)).then(() => b.removeAttribute('aria-busy'));
  } else go();
});

const ICONS = {
 'comptes':'<circle cx="8.5" cy="8" r="3.2"/><path d="M2.5 20a6 6 0 0 1 12 0M16 6h5M16 10h5M16 14h4"/>',
 'failles':'<path d="M8.5 8.5A3.5 3.5 0 0 1 12 5a3.5 3.5 0 0 1 3.5 3.5V16a3.5 3.5 0 0 1-7 0z"/><path d="M12 5V3M9 3 7 5m8-2 2 2M4 10h5m6 0h5M4 15h5m6 0h5M12 5v14"/>',
 'reseaux':'<rect x="9" y="2.5" width="6" height="6" rx="1.5"/><rect x="2.5" y="16" width="6" height="6" rx="1.5"/><rect x="15.5" y="16" width="6" height="6" rx="1.5"/><path d="M12 8.5V12M5.5 16v-4h13v4"/>',
 'ia':'<path d="M12 5.5a3.3 3.3 0 0 0-6 1.7 3.2 3.2 0 0 0-1 5.5 3.1 3.1 0 0 0 2.4 5.1 3.3 3.3 0 0 0 4.6 1.2 3.3 3.3 0 0 0 4.6-1.2 3.1 3.1 0 0 0 2.4-5.1 3.2 3.2 0 0 0-1-5.5 3.3 3.3 0 0 0-6-1.7z"/><path d="M12 5.5v13M8 9h4m0 4h4m-8 3h4"/>',
 'atlas-resilience':'<path d="M20 7V3m0 4h-4M4 17v4m0-4h4"/><path d="M5.8 9A7 7 0 0 1 18 6.5L20 7M4 17l2-1.5A7 7 0 0 0 18.2 15"/><path d="M9 10.5c0-1.5 6-1.5 6 0v5c0 1.5-6 1.5-6 0zM9 10.5c0 1.5 6 1.5 6 0"/>',
 'outil-mdp':'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.5"/>',
 'jeu-attaque':'<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="M8.5 12h7M12 8.5v7"/>',
 'outil-labo':'<path d="M9 3h6M10 3v6L4.5 18.5A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
 'articles':'<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>',
 'outils':'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
 'jeux':'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 11v3M5.5 12.5h3M15.5 12h.01M18 13.5h.01"/>',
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
Object.assign(ICONS, {
  aide:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m0-12.8-3.6 3.6m-5.6 5.6-3.6 3.6"/>',
  srch:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  dark:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', auto:'<circle cx="12" cy="12" r="9"/><path class="c-fill" d="M12 3a9 9 0 0 1 0 18z"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>', home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', coche:'<path d="m5 12.5 4.5 4.5L19 7.5"/>'
});
Object.assign(ICONS, {
 'essayer':'<path d="m5 4 6.5 16 2.3-6.7L20.5 11z"/><path d="m14 14 5.5 5.5"/>',
 'decouvrir':'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 'reperer-phishing':'<circle cx="15" cy="4" r="1.5"/><path d="M15 5.5v8a4.5 4.5 0 0 1-9 0V12"/><path d="m3.8 14 2.2-2.2 2.2 2.2"/>',
 'introuvable':'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/><path d="M9.2 9.2a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4M11 14.6v.01"/>',
 'formats':'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h3M7.5 17h6"/>'
});
UI.fr.tools.push(['outil-entetes','Analyseur d’en-têtes de sécurité','Collez les en-têtes HTTP de votre site : une note de A+ à F et un conseil pour chaque protection. Rien n’est envoyé.']);
UI.en.tools.push(['outil-entetes','Security headers checker','Paste your site’s HTTP headers: a grade from A+ to F and advice for each protection. Nothing is sent.']);
UI.fr.tools.push(['outil-diagnostic','Auto-diagnostic NIST CSF 2.0','Vingt questions sur les six fonctions du NIST CSF 2.0 : un score, un radar et vos trois priorités. Rien n’est envoyé.']);
UI.en.tools.push(['outil-diagnostic','NIST CSF 2.0 self-assessment','Twenty questions across the six NIST CSF 2.0 functions: a score, a radar chart and your top three priorities. Nothing is sent.']);
Object.assign(ICONS, {
 'questionnaire-securite-client-assureur':'<path d="M8 4H6.5A2.5 2.5 0 0 0 4 6.5v12A2.5 2.5 0 0 0 6.5 21H12"/><path d="M16 4h1.5A2.5 2.5 0 0 1 20 6.5V10"/><rect x="8" y="2.5" width="8" height="3.5" rx="1"/><path d="M8 11h6M8 15h3"/><path d="M18 13l3.5 1.4v2.4c0 2-1.4 3.4-3.5 4.2-2.1-.8-3.5-2.2-3.5-4.2v-2.4z"/>',
 'fraude-president-deepfake':'<circle cx="10" cy="8" r="4"/><path d="M3 21c.8-4 3.6-6 7-6 1 0 1.9.2 2.7.5"/><path d="m18 13 4 7h-8z"/><path d="M18 15.8v1.6M18 18.9v.01"/>',
 'compte-pirate-premiere-heure':'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2"/><path d="M9.5 2.5h5M12 2.5V6"/>'
});
Object.assign(ICONS, {
 'faux-conseiller-bancaire':'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/><path d="M12 7v5M12 14.5v.01"/>',
 'mettre-a-jour-ses-appareils':'<path d="M20 12a8 8 0 0 1-14.3 4.9"/><path d="M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2"/><path d="M12 8.5v6M9.5 12l2.5 2.5 2.5-2.5"/>',
 'wifi-public-vpn':'<path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.3a9.5 9.5 0 0 1 13 0"/><path d="M8.6 15.6a5 5 0 0 1 6.8 0"/><path d="M12 19h.01"/>'
});
UI.fr.tools.push(['outil-email','Vérificateur SPF, DKIM et DMARC','Collez les enregistrements DNS de votre domaine : une note de A à F et les corrections pour empêcher l’usurpation de vos emails. Rien n’est envoyé.']);
UI.en.tools.push(['outil-email','SPF, DKIM and DMARC checker','Paste your domain’s DNS records: a grade from A to F and the fixes that stop your emails being spoofed. Nothing is sent.']);
UI.fr.tools.push(['outil-radiographie','Radiographie d’un email suspect','Collez les en-têtes d’un email reçu : expéditeur affiché contre expéditeur réel, avis SPF, DKIM et DMARC, trajet des serveurs et domaines sosies. Rien n’est envoyé.']);
UI.en.tools.push(['outil-radiographie','Suspicious email X-ray','Paste the headers of an email you received: displayed sender versus real sender, SPF, DKIM and DMARC results, server route and lookalike domains. Nothing is sent.']);
UI.fr.rxL = 'email bizarre, mail suspect, arnaque, faux expéditeur, usurpation, hameçonnage, phishing, en-têtes, Return-Path, Received, Authentication-Results, Reply-To, punycode, domaine sosie';
UI.en.rxL = 'strange email, suspicious mail, scam, fake sender, spoofing, phishing, headers, Return-Path, Received, Authentication-Results, Reply-To, punycode, lookalike domain';
UI.fr.tools.push(['outil-plan','Plan de réponse à incident express','Treize questions pour préparer la première heure d’une cyberattaque : un plan d’une page à imprimer, qui appeler et qui prévenir. Rien n’est envoyé.']);
UI.en.tools.push(['outil-plan','Express incident response plan','Thirteen questions to prepare the first hour of a cyberattack: a one-page plan to print, who to call and who to notify. Nothing is sent.']);
UI.fr.tools.push(['outil-3d','Défenses en 3D','Faites tourner deux maquettes en 3D : six couches de défense autour de vos données, puis un réseau segmenté face à un rançongiciel. Retirez une protection pour voir ce qui passe.']);
UI.en.tools.push(['outil-3d','Cyber defences in 3D','Turn two 3D models: six layers of defence around your data, then a segmented network facing ransomware. Remove a protection to see what gets through.']);
UI.fr.tools.push(['outil-hygiene','Mon score d’hygiène numérique','Dix questions sur vos habitudes : un radar et vos trois priorités, chacune avec le contenu qui explique quoi faire. Rien n’est envoyé.'],
 ['outil-recuperation','Mon plan de récupération de comptes','Préparez, avant d’en avoir besoin, de quoi reprendre la main sur vos comptes : une liste à cocher et à imprimer, sans aucun secret.']);
UI.en.tools.push(['outil-hygiene','My digital hygiene score','Ten questions about your habits: a radar chart and your top three priorities, each with the content that explains what to do. Nothing is sent.'],
 ['outil-recuperation','My account recovery plan','Prepare, before you need it, what it takes to get your accounts back: a checklist to tick and print, with no secrets in it.']);
Object.assign(ICONS, {
 'prompt-injection-ia':'<path d="M4 4.5h16v11.5h-8.5L6.5 20v-4H4z"/><path d="m12 6.8 1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/>',
 'passkeys-mfa':'<path d="M5 9.5a8 8 0 0 1 14 0"/><path d="M7.4 19.5a11 11 0 0 1-1-4.6 5.6 5.6 0 0 1 11.2 0v.6"/><path d="M10.2 21a13 13 0 0 1-1-5.9 2.8 2.8 0 0 1 5.6 0c0 1.7.2 3.3.8 4.9"/><path d="M12 15v.6c0 1.9.3 3.6 1 5.2"/>',
 'sauvegarde-rancongiciel':'<ellipse cx="10" cy="5.5" rx="6.5" ry="2.5"/><path d="M3.5 5.5v12c0 1.4 2.9 2.5 6.5 2.5M16.5 5.5v4M3.5 11.5c0 1.4 2.9 2.5 6.5 2.5"/><path d="M21 17a3.8 3.8 0 1 1-1.1-2.7"/><path d="M20.3 12.3v2.2h-2.2"/>'
});
UI.fr.games.push(['jeu-ia','Assistant IA : sûr ou piégé ?','Un assistant IA lit des emails et des pages, puis propose d’agir. Autorisez, bloquez ou demandez à l’humain : huit scénarios expliqués.']);
UI.en.games.push(['jeu-ia','AI assistant: safe or trapped?','An AI assistant reads emails and pages, then proposes to act. Allow, block or ask the human: eight scenarios, each explained.']);
UI.fr.fun.push(['jeu-cablage','Câblage réseau','Tournez les câbles pour relier chaque appareil au routeur. Une grille toujours soluble, de 4 × 4 à 6 × 6.'],
 ['jeu-cesar','Roue de César','Tournez la roue de chiffrement jusqu’à ce que le conseil de sécurité devienne lisible. Moins de tours, plus de points.'],
 ['jeu-bits','Bits à bits','Basculez huit interrupteurs pour écrire un nombre en binaire. En mode Zen, sans chrono, ou en 60 secondes chrono.']);
UI.fr.games.push(['jeu-verifier','Vérifier avant d’agir','Un SMS « de la banque », un appel « de la direction », un nouveau RIB : exécuter, rappeler, double validation ou signaler ? Deux contextes, Vie perso et Travail.']);
UI.en.games.push(['jeu-verifier','Check before you act','A text “from the bank”, a call “from the boss”, new bank details: go ahead, call back, second approval or report? Two settings, Personal life and Work.']);
UI.fr.fun.push(['jeu-mots-meles','Mots mêlés cyber','Retrouvez les mots du glossaire cachés dans la grille. Chaque mot trouvé affiche sa définition.']);
UI.fr.fun.push(['jeu-pixels','Pixels cachés','Noircissez les cases indiquées par les nombres des lignes et des colonnes : une icône de sécurité apparaît.']);
UI.fr.games.push(['jeu-triage','Trier les failles','Une semaine de failles fictives (CVSS, EPSS, KEV) et trois correctifs par jour : lesquels d’abord ?']);
UI.en.games.push(['jeu-triage','Patch triage','A week of fictional flaws (CVSS, EPSS, KEV) and three patches a day: which ones first?']);
UI.fr.fun.push(['jeu-parefeu','Pare-feu express','Vous êtes le pare-feu : laissez passer ou bloquez les paquets selon la règle du moment.']);
UI.fr.games.push(['jeu-fraude','Désamorcez la fraude','Un faux appel réclame un virement ou un code : appliquez le contre-appel. Seul, ou à deux sur deux écrans.']);
UI.fr.fun.push(['jeu-mot','Mot mystère du jour','Un mot du glossaire à trouver en six essais, le même pour tous ce jour-là.']);
UI.fr.fun.push(['jeu-lumi','Lumi et la tour des relais','Plateforme : guidez une sonde lumineuse au sommet d’une tour radio, entre clés de session et parasites.'],['jeu-faisceau','Faisceau','Un serpent libre, sans grille : collectez les paquets, évitez les pare-feu d’une arène qui se resserre.']);
UI.fr.games.push(['jeu-maison','Ma maison numérique','Six pièces, quinze réglages risqués : corrigez-les un à un et la maison s’allume, pièce après pièce.']);
UI.fr.games.push(['jeu-crise','Cellule de crise','Un rançongiciel frappe une PME fictive : sept heures, une décision par heure, un bilan expliqué.']);
const plain = h => String(h).replace(/<[^>]+>/g, '');
const here_ = () => (location.hash.slice(1) || 'accueil').split('/')[0] || 'accueil';
const anchor_ = () => { const a = location.hash.slice(1).split('/')[1] || ''; try { return decodeURIComponent(a); } catch(e){ return a; } };
function toAnchor(id, instant){
  const el = id && document.getElementById(id);
  if (!el || !main.contains(el)) return false;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.scrollIntoView({behavior: instant || calm() ? 'auto' : 'smooth', block: 'start'});
  el.focus({preventScroll: true});
  return true;
}
function crumbs(here, upd){
  const h = isNF ? '' : here_(), parts = [['#accueil', t('crumbHome')]], uv = univOf(h);
  if (UNIVS.includes(uv) && h !== uv) parts.push(['#' + uv, uTx(uv)[0]]);
  const rub = h.startsWith('article-') ? 0 : h.startsWith('outil-') ? 1 : h.startsWith('jeu-') ? 2 : -1;
  if (rub >= 0 || /^jeux-/.test(h)) parts.push(['#' + ['articles','outils','jeux'][rub < 0 ? 2 : rub], t('nav')[rub < 0 ? 2 : rub]]);
  const F = rub === 2 && FAMS().find(x => x[3].includes(h));
  if (F) parts.push(['#' + F[2], F[1]]);
  if (h.startsWith('fiche-')) parts.push(['#fiches', t('navMemo')]);
  if (h === 'accueil') return '';
  const u = upd && /^\d{4}-\d{2}-\d{2}$/.test(upd) ? `<p class="c-upd"><time datetime="${upd}">${t('updOn')} ${esc(new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'fr-FR', {day:'numeric', month:'long', year:'numeric'}).format(new Date(upd + 'T12:00:00')))}</time></p>` : '';
  return `<nav class="crumbs cc-ariane" aria-label="${t('crumbLbl')}"><ol>${parts.map(([u, n]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}<li><span aria-current="page">${esc(plain(here))}</span></li></ol>${u}</nav>`;
}
/* phase 9 : en-tête V3 des pages du site (À propos, Contact, Mentions légales, Confidentialité, page introuvable ; même gabarit dans 404.html) */
const head = (k, tt, l) => `<header class="cc-page__tete"><div class="cc-container cc-container--large cc-stack cc-stack--3">${crumbs(tt)}<p class="cc-label">${k}</p><h1>${tt}</h1>${l ? `<p class="cc-chapo">${l}</p>` : ''}</div></header>`;
const page = (k, tt, l, body, x = '') => `<div class="v3 cc-page">${head(k, tt, l)}<div class="cc-container cc-container--large cc-page__corps${x}">${body}</div></div>`;

Object.assign(UI.fr, {
  oD:'Découvrir',
  hLead:'Des gestes simples pour protéger vos comptes, repérer les arnaques et savoir quoi faire si ça arrive, sans jargon.',
  hGo:'Commencer le parcours', hGoOn:(n, m) => `Reprendre le parcours · étape ${n} sur ${m}`, hHelp:'Ça m’arrive maintenant',
  hTrust:'Sans compte ni traceur : tout se passe dans votre navigateur.', hK:'Contenus personnels, à visée pédagogique',
  uLbl:'Les deux univers', uGo:n => `Explorer ${n}`, uSt:['articles', 'étapes de parcours', 'outils', 'jeux et simulations'],
  eT:'Une progression en quatre temps',
  eL:[['Découvrir', 'Trois questions pour savoir par où commencer.', 'accueil/h-q'], ['Comprendre', 'Des articles courts et sourcés, à lire en quelques minutes.', 'comprendre'], ['Expérimenter', 'L’outil ou le jeu qui va avec, juste après la lecture.', 'pratiquer'], ['Maîtriser', 'Un quiz à la fin de chaque article, puis les simulations.', 'pratiquer/simulations']],
  sT:'À lire', sAll:'Tous les articles', prT:'Pour pratiquer', prL:'Deux outils et trois jeux pour commencer. Tout se passe dans votre navigateur.', pAll:'Tout Pratiquer', LV:['Débutant', 'Intermédiaire', 'Avancé'],
  qT:'Par où commencer ?', qL:'Trois questions, une proposition. Vos réponses restent dans cette page : rien n’est envoyé ni enregistré.',
  qs:[['Qu’est-ce qui vous amène ?', ['Il m’arrive quelque chose maintenant', 'Je veux prendre de bons réflexes', 'Je travaille dans l’informatique ou la sécurité']], ['Combien de temps avez-vous ?', ['Quelques minutes', 'Une heure environ']], ['Vous préférez…', ['Lire', 'Essayer un outil', 'Jouer']]],
  qWait:'Répondez aux questions : la proposition s’affiche ici.', qMore:'Encore une question, et la proposition s’affiche.', qK:'Notre proposition', qReset:'Effacer mes réponses',
  qWhy:{aide:'Les situations urgentes, avec les gestes à faire dans l’ordre.', path:'Huit étapes courtes, dans l’ordre, environ une heure.', easy:'Un premier contenu de niveau Débutant, à faire en quelques minutes.', pro:'Pour le métier : un contenu de niveau Intermédiaire ou Avancé.'},
  qPath:'Le parcours Débuter', qAide:'L’aide : ça m’arrive maintenant', dAboutH:n => `environ ${n} min`
});
const ORIENT = [['decouvrir', 'oD'], ['comprendre', 'oC'], ['pratiquer', 'oP']];
const otag = (k, txt, same) => `<span class="otag"${k < 0 ? '' : ` data-o="${ORIENT[k][0]}"`}${same ? ' aria-hidden="true"' : ''}><i></i><b${same ? ' class="sr"' : ''}>${k < 0 ? t('fSite') : t(ORIENT[k][1])}</b>${txt ? ' · ' + txt : ''}</span>`;
const PC_IDS = ['phishing', 'mdp', 'mfa', 'sauvegarde', 'piratage', 'fraude', 'ia', 'mots'];
const pcDone = () => { const v = store.get('cyber-parcours', null); return v && Array.isArray(v.done) ? PC_IDS.filter(x => v.done.includes(x)) : []; };
const pcGo = () => { const done = pcDone(), cur = PC_IDS.find(x => !done.includes(x)); return done.length && cur ? [`#debuter/pc-${cur}`, t('hGoOn')(PC_IDS.indexOf(cur) + 1, PC_IDS.length)] : ['#debuter', t('hGo')]; };
const SEL = ['article-reperer-phishing', 'article-compte-pirate-premiere-heure', 'article-faux-conseiller-bancaire'];
const PLAY = {'jeu-fraude':'duo', 'jeu-phishing':'defi'};
const QPICK = {easy:['article-reperer-phishing', 'outil-mdp', 'jeu-phishing'], pro:['article-cycle-vulnerabilites', 'outil-vulns', 'jeu-triage']};
function qProp(a){
  if (a[0] === 0) return ['#aide', t('qAide'), 'aide'];
  if (a[0] === 1 && a[1] === 1) return ['#debuter', t('qPath'), 'path'];
  if (a[0] == null || (a[0] === 1 && a[1] == null) || a[2] == null) return null;
  const k = a[0] === 2 ? 'pro' : 'easy', x = item(QPICK[k][a[2]]);
  return x && [x.href, x.t, k];
}
const ARR = '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const lvl = n => n ? `<span class="cc-niveau" data-n="${n}"><span class="cc-niveau__reperes" aria-hidden="true"><i></i><i></i><i></i></span>${esc(t('LV')[n - 1])}</span>` : '';
/* phase 7 : couverture animée (images/v5) */
const couv = id => /^(article|fiche)-[a-z0-9-]+$/.test(id || '') ? `<img class="cc-couv-img" src="images/v5/${id}.svg" alt="" width="480" height="300" loading="lazy" decoding="async">` : '';
const edito = (x, n, dur, lbl, hn = 'h3', fig = '') => `<article class="cc-card-edito">${fig ? `<div class="cc-card-edito__fig${fig.startsWith('<img') ? ' cc-card-edito__fig--couv' : ''}">${fig}</div>` : ''}<p class="cc-label cc-label--univers">${esc(lbl)}</p><${hn} class="cc-card-edito__titre"><a href="${x.href}">${esc(x.t)}</a></${hn}><p class="cc-card-edito__chapo">${esc(x.d)}</p><p class="cc-meta">${lvl(n)}${dur ? `<span>${esc(dur)}</span>` : ''}</p></article>`;
const tete = (id, h, all, href, l) => `<div class="cc-acc-tete"><div class="cc-stack"><h2 id="${id}">${esc(h)}</h2>${l ? `<p class="cc-chapo">${esc(l)}</p>` : ''}</div>${all ? `<a class="cc-btn cc-btn--discret" href="${href}">${esc(all)} ${ARR}</a>` : ''}</div>`;
/* phase 4 (P4-03) : scène du bandeau */
const MTX = {
  fr: {alt:'Illustration animée : un globe tourne, parcouru par un réseau de machines qui échangent des signaux. Quand l’une d’elles est repérée comme menace, l’anneau de défense l’isole, puis elle est rétablie.', leg:['Signal', 'Menace repérée', 'Isolée', 'Rétablie'], n:'Menaces isolées (démonstration fictive) :'},
  en: {alt:'Animated illustration: a globe turns, crossed by a network of machines exchanging signals. When one of them is flagged as a threat, the defence ring isolates it, then it is restored.', leg:['Signal', 'Threat flagged', 'Isolated', 'Restored'], n:'Threats isolated (fictional demo):'}
};
function home(){
  const M = MTX[LANG] || MTX.fr, A = D().ARTICLES, go = pcGo(), S = t('uSt'), N = [A.length, PC_IDS.length, TOOLS().length, GAMES().length + FUN().length], Q = t('qs');
  const porte = (k, i) => { const [n, d, L] = uTx(k);
    return `<div class="cc-porte" data-univers="${k}"><p class="cc-label cc-label--univers">${esc(t('uK'))} ${i + 1}</p><h2 class="cc-porte__titre">${esc(n)}</h2><p class="cc-chapo">${esc(d)}</p><p class="cc-porte__stats">${[0, 1].map(j => `<span><b>${N[2 * i + j]}</b> ${esc(S[2 * i + j])}</span>`).join('')}</p><ul class="cc-porte__entrees">${L.slice(0, 3).map(([h, tt, l]) => `<li><a href="#${h}"><strong>${esc(tt)}</strong><span>${esc(l)}</span></a></li>`).join('')}</ul><p><a class="cc-btn cc-btn--secondaire" href="#${k}">${esc(t('uGo')(n))} ${ARR}</a></p></div>`; };
  return `<div class="v3 cc-acc">
<section class="cc-container cc-container--large cc-acc-hero" aria-labelledby="h-t"><div class="cc-hero"><div class="cc-stack cc-stack--4"><p class="cc-label cc-entree">${esc(t('hK'))}</p>
<h1 class="cc-display cc-hero__titre" id="h-t"><span class="cc-entree cc-d1">${t('heroA')}</span> <span class="cc-entree cc-d2">${t('heroB')}</span></h1><p class="cc-chapo cc-entree cc-d3">${t('hLead')}</p>
<div class="cc-acc-act cc-entree cc-d4"><a class="cc-btn cc-btn--primaire cc-btn--grand" href="${go[0]}">${esc(go[1])} ${ARR}</a><a class="cc-btn cc-btn--discret" href="#aide">${svgi('aide')}<span>${t('hHelp')}</span></a></div><p class="cc-meta cc-entree cc-d4">${t('hTrust')}</p></div>
<figure class="cc-monde cc-acc-monde" data-monde="accueil"><div class="cc-monde__scene" role="img" aria-label="${esc(M.alt)}"></div><figcaption class="cc-monde__hud"><ul class="cc-monde__leg">${M.leg.map((l, i) => `<li><i data-k="${'smir'[i]}"></i>${esc(l)}</li>`).join('')}</ul><p class="cc-monde__n">${esc(M.n)} <b data-monde-n>0</b></p></figcaption></figure></div></section>
<section class="cc-container cc-container--large cc-acc-portes" aria-label="${esc(t('uLbl'))}">${UNIVS.map(porte).join('')}</section>
<section class="cc-section cc-container cc-container--large" aria-labelledby="h-e"><h2 id="h-e">${esc(t('eT'))}</h2><ol class="cc-acc-etapes" data-reveal>${t('eL').map(([n, l, h], i) => `<li><span aria-hidden="true">0${i + 1}</span><a href="#${h}">${esc(n)}</a><p>${esc(l)}</p></li>`).join('')}</ol></section>
<section data-cyber-atlas></section>
<section class="cc-section cc-section--creux" aria-labelledby="h-q"><div class="cc-container cc-container--large cc-acc-diag"><div class="cc-stack"><h2 id="h-q">${t('qT')}</h2><p class="cc-chapo">${t('qL')}</p></div>
<div class="cc-acc-q">${Q.map(([lg, O], i) => `<fieldset><legend>${i + 1}. ${lg}</legend><div>${O.map((o, j) => `<label><input type="radio" name="hq${i}" value="${j}"><span>${o}</span></label>`).join('')}</div></fieldset>`).join('')}
<div class="cc-acc-q__r" role="status" aria-live="polite"><p>${t('qWait')}</p></div><button type="button" class="cc-btn cc-btn--secondaire" hidden>${t('qReset')}</button></div></div></section>
<section class="cc-section cc-container cc-container--large" aria-labelledby="h-s">${tete('h-s', t('sT'), t('sAll'), '#articles')}<div class="cc-grid cc-grid--3" data-reveal>${SEL.map(item).filter(Boolean).map(x => edito(x, 1, `${A.find(y => 'article-' + y.slug === x.id).min} ${t('min')}`, t('typ').article, 'h3', couv(x.id))).join('')}</div></section>
<section class="cc-section cc-section--univers" data-univers="pratiquer" aria-labelledby="h-p"><div class="cc-container cc-container--large">${tete('h-p', t('prT'), t('pAll'), '#pratiquer', t('prL'))}<div class="cc-acc-apercus" data-ill="apercus"></div></div></section></div>`;
}
function homeInit(){
  const q = main.querySelector('.cc-acc-q'); if (!q) return;
  const box = q.querySelector('[role=status]'), x = q.querySelector('button');
  const upd = () => {
    const a = [0, 1, 2].map(i => { const r = q.querySelector(`input[name="hq${i}"]:checked`); return r ? +r.value : null; }), p = qProp(a);
    x.hidden = a.every(v => v == null);
    box.innerHTML = p ? `<p class="cc-label cc-label--univers">${t('qK')}</p><p><a class="cc-btn cc-btn--discret" href="${p[0]}">${esc(p[1])} ${ARR}</a></p><p>${t('qWhy')[p[2]]}</p>` : `<p>${t(a.some(v => v != null) ? 'qMore' : 'qWait')}</p>`;
  };
  q.addEventListener('change', upd);
  x.addEventListener('click', () => { q.querySelectorAll('input:checked').forEach(r => { r.checked = false; }); upd(); const f = q.querySelector('input'); if (f) f.focus(); });
}

function article(slug){
  const v = CY.ARTICLE && CY.ARTICLE.view(slug);
  return v || notFound();
}

const phead = (kick, tt, lead, body, x) => page(t('fSite') + (kick ? ' · ' + kick : ''), tt, lead, body, x);

const COMMON = ['123456','123456789','12345678','password','motdepasse','azerty','azertyuiop','qwerty','111111','000000','admin','bonjour','soleil','iloveyou','password1','abc123','1234567890','marrakech','casablanca','maroc','sunshine','welcome','letmein','monkey','dragon'];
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


const about = () => phead('', t('abK'), t('abNote'),
  `<div class="cc-page__texte"><h2>${t('abDom')}</h2><ul class="cc-page__liste">${t('abDomL').map(x => `<li>${x}</li>`).join('')}</ul><p><a class="cc-btn cc-btn--secondaire" href="#contact">${t('contactMe')} ${ARR}</a></p></div>`);
let isNF = false;
const notFound = () => (isNF = true, '') + page(t('nfK'), t('nfT'), t('nfL'), `<p><a class="cc-btn cc-btn--primaire" href="#accueil">${t('home')} ${ARR}</a></p><ul class="nf-links">${[...UNIVS.map(k => { const [n, , L] = uTx(k); return [k, n, L.map(x => x[1]).join(', ')]; }), ['aide', t('nv')[4], t('hHelp')], ['contact', t('coT'), t('coL')]].map(([k, n, d]) => `<li><a href="#${k}"><b>${esc(n)}</b><small>${esc(d)}</small></a></li>`).join('')}</ul>`, ' cc-stack cc-stack--bloc');

function pager(h){
  const x = item(h); if (!x) return '';
  const R = RUBRICS(), F = x.fam && FAMS().find(r => r[0] === x.fam), list = F ? F[3] : R.find(r => r[0] === x.rub)[3], TH = t('TH') || {};
  const th = thOf(h), same = th ? list.filter(id => thOf(id) === th) : [], seq = same.length > 1 ? same : list, j = seq.indexOf(h), m = seq.length;
  const pv = item(seq[(j + m - 1) % m]), nx = item(seq[(j + 1) % m]);
  return `<nav class="pager" aria-label="${t('prevItem')} / ${t('nextItem')}"><a class="pv" href="${pv.href}" rel="prev"><small>← ${t('prevItem')}</small><b>${esc(pv.t)}</b></a><a class="nx" href="${nx.href}" rel="next"><small>${t('nextC')}${th && seq === same && TH[th] ? ' · ' + esc(TH[th]) : ''} →</small><b>${esc(nx.t)}</b></a></nav>`;
}

const ROUTES = {
  'accueil': [home, homeInit],
  'outil-risques': null,
  'outil-vulns': null, 'outil-mdp': null,
  'jeu-phishing': null,
  'jeu-attaque': null,
  'a-propos': [about]
};
let last = '', first = true;
const ALIAS = {kit: 'kit-v3', 'jeux-detente': 'jeux-divertissement', 'jeux-pedagogiques': 'jeux-reflexion', 'pratiquer/p-detente': 'jeux-divertissement', 'pratiquer/p-jeux': 'jeux-reflexion', 'pratiquer/simulations': 'jeux-reflexion/simulations'};
function render(keepScroll){
  const al = k => Object.prototype.hasOwnProperty.call(ALIAS, k) && ALIAS[k], a = al(location.hash.slice(1)) || al(here_());
  if (a){ try { history.replaceState(history.state, '', '#' + a); } catch(e){ location.hash = a; return; } }
  const h = here_(), wait = window.CYLazy ? CYLazy.pending(h) : [];
  if (wait.length){
    main.setAttribute('aria-busy', 'true');
    const done = () => { wait.forEach(t => { if (!CYLazy.ready(t)) t.failed = true; }); main.removeAttribute('aria-busy'); if (here_() === h) render(keepScroll); };
    Promise.all(wait.map(t => CYLazy.load(t).catch(e => console.warn(e.message)))).then(done);
    return;
  }
  const go = () => draw(keepScroll), u0 = html.dataset.univers, u1 = univOf(h);
  if (!first && keepScroll !== true && window.CYMotion) CYMotion.transition(go, {type: u0 !== u1 && UNIVS.includes(u0) && UNIVS.includes(u1) ? 'univers' : 'page'});
  else go();
}
function draw(keepScroll){
  const h = here_();
  const own = Object.prototype.hasOwnProperty.call(ROUTES, h) ? ROUTES[h] : null;
  const r = h.startsWith('article-') ? [() => article(h.slice(8))] : own || [notFound];
  isNF = false;
  const sub = /^(article-|outil-|jeu-)/.test(h) && (own || h.startsWith('article-'));
  try {
    main.innerHTML = r[0]() + (sub ? feedback(h) : '');
    if (r[1]) r[1]();
  } catch(e){
    console.error('[' + h + ']', e);
    main.innerHTML = failView();
    const rl = main.querySelector('[data-reload]'); if (rl) rl.addEventListener('click', () => location.reload());
  }
  document.querySelectorAll('.stack').forEach(tb => { const hs = [...tb.querySelectorAll('thead th')].map(th => th.textContent); tb.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || '')); });
  if (window.CY) CY.hooks.forEach(f => { try { f(h); } catch(e){ console.error('[hook ' + h + ']', e); } });
  html.dataset.univers = isNF ? 'transverse' : univOf(h);
  shell(h);
  if (h === 'accueil') delete html.dataset.lat; else { html.dataset.lat = !wideQ.matches || store.get('cyber-menu', 0) ? 'rail' : 'plein'; if (window.CYLazy) CYLazy.need('lat').then(() => CY.LATERALE && CY.LATERALE.maj(here_())); }
  const h1 = main.querySelector('h1'), name = S('nomSite');
  const ttl = h === 'accueil' || !h1 ? '' : h1.textContent.replace(/\s+/g, ' ').trim();
  document.title = ttl ? ttl + ' · ' + name : name;
  const an = keepScroll !== true && anchor_();
  if (!(an && toAnchor(an, true)) && h !== last && keepScroll !== true){
    window.scrollTo(0, 0);
    if (!first && h1){ h1.tabIndex = -1; h1.focus({preventScroll:true}); }
  }
  last = h; first = false;
  if (window.CYMotion) CYMotion.reveal(main);
  bouge();
  if (window.CYLazy && CYLazy.after){ const had = new Set(hooks); CYLazy.after(h).then(n => { if (n && here_() === h) hooks.filter(f => !had.has(f)).forEach(f => { try { f(h); } catch(e){ console.error('[hook ' + h + ']', e); } }); }); }
}
const TH_COLOR = {light:'#F7F6F2', dark:'#12161F'};
const lightQ = matchMedia('(prefers-color-scheme: light)');
const thOk = v => v === 'auto' || !!TH_COLOR[v];
const thRead = v => v === 'terminal' ? 'dark' : v;
let thPref = (() => { try { const v = thRead(localStorage.getItem('cyber-theme')); return thOk(v) ? v : 'light'; } catch(e){ return 'light'; } })();
const thResolve = p => p === 'auto' ? (lightQ.matches ? 'light' : 'dark') : p;
function applyTheme(){
  const th = thResolve(thPref);
  html.dataset.theme = th;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = TH_COLOR[th];
  drawThemes();
}
function setTheme(th){
  th = thRead(th);
  if (!thOk(th)) th = 'light';
  thPref = th;
  try { localStorage.setItem('cyber-theme', th); } catch(e){}
  if (window.CYMotion) CYMotion.transition(applyTheme, {type: 'theme'}); else applyTheme();
}
const thLive = () => thPref === 'auto' ? applyTheme() : drawThemes();
if (lightQ.addEventListener) lightQ.addEventListener('change', thLive); else if (lightQ.addListener) lightQ.addListener(thLive);
addEventListener('storage', e => { const v = thRead(e.newValue); if (e.key === 'cyber-theme' && thOk(v)){ thPref = v; applyTheme(); } });
function drawThemes(){
  const box = $('#th-menu'); if (!box) return;
  const L = THS(), D = Object.fromEntries(t('themes').map(x => [x[0], x[2]])), now = L.find(x => x[0] === thResolve('auto'));
  D.auto = t('thAuto')[1](now ? now[1] : '');
  const open = box.contains(document.activeElement) ? document.activeElement.dataset.th : null;
  const tb = $('#theme');
  tb.setAttribute('aria-label', t('themeLbl') + t('sep') + (L.find(x => x[0] === thPref) || L[0])[1] + '. ' + t('theme'));
  tb.innerHTML = svgi(thPref);
  box.innerHTML = L.map(([k, n]) => `<button type="button" role="menuitemradio" aria-checked="${k === thPref}" data-th="${k}">${svgi(k)}<span><b>${n}</b><small>${D[k]}</small></span><svg class="cc-i cc-coche" viewBox="0 0 24 24" aria-hidden="true">${ICONS.coche}</svg></button>`).join('');
  document.querySelectorAll('[data-thseg] [data-th]').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === thPref));
  if (open){ const b = box.querySelector(`[data-th="${open}"]`); if (b) b.focus(); }
}
const thIsOpen = () => $('#th-menu').dataset.etat === 'ouvert';
function thSet(o){ $('#th-menu').dataset.etat = o ? 'ouvert' : 'ferme'; $('#theme').setAttribute('aria-expanded', !!o); }
function thClose(back){ thSet(false); if (back) $('#theme').focus(); }
$('#theme').addEventListener('click', e => { e.stopPropagation(); panneau(null); const o = !thIsOpen(); thSet(o); if (o) ($('#th-menu [aria-checked=true]') || $('#th-menu button')).focus(); });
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
document.addEventListener('click', e => { if (thIsOpen() && (!e.target.closest || !e.target.closest('.th-wrap'))) thSet(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && thIsOpen()) thClose(true); });
new MutationObserver(() => document.querySelectorAll('.stack tbody td:not([data-l])').forEach(c => { const tb = c.closest('table'); c.dataset.l = tb.rows[0].cells[c.cellIndex]?.textContent || ''; })).observe(main, {childList:true, subtree:true});
window.addEventListener('hashchange', () => { if (here_() === last && anchor_() && toAnchor(anchor_())) return; render(); });
const ordOf = () => {
  const s = document.currentScript; if (!s) return Infinity;
  const src = s.getAttribute('src'), all = [...document.scripts], i = all.findIndex(x => src ? x.getAttribute('src') === src : x === s);
  return i < 0 ? Infinity : i;
};
const inOrder = (arr, x) => { x.ord = ordOf(); let i = arr.length; while (i > 0 && arr[i - 1].ord > x.ord) i--; arr.splice(i, 0, x); return arr.length; };
const hooks = [];
hooks.push = (...fs) => { fs.forEach(f => inOrder(hooks, f)); return hooks.length; };
const pageSets = [];

/* Pictogrammes complémentaires : même grille 24 × 24, tracé monoligne, sans remplissage décoratif. */
Object.assign(ICONS, {
 'risques':'<path d="M12 3 21 8v8l-9 5-9-5V8z"/><path d="m3 8 9 5 9-5M12 13v8"/><circle cx="12" cy="8" r="2"/>',
 'bouclier':'<path d="M12 2.8 20 6v5.2c0 5-3.2 8.2-8 10-4.8-1.8-8-5-8-10V6z"/><path d="m8.2 12.2 2.4 2.4 5.2-5.3"/>',
 'passkey':'<circle cx="8.5" cy="12" r="5.5"/><path d="M14 12h7m-3 0v3m-3-3v2"/><circle cx="8.5" cy="12" r="1.4"/>',
 'sauvegarde':'<ellipse cx="12" cy="5.5" rx="8.5" ry="3"/><path d="M3.5 5.5v6c0 1.7 3.8 3 8.5 3M20.5 5.5v5"/><path d="M3.5 11.5v6c0 1.7 3.8 3 8.5 3"/><path d="M16 14a4 4 0 1 1-1 5m1-5v3h3"/>',
 'telephone':'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 5.5h4m-3 12.5h2"/><path d="M3 9v6m18-6v6"/>',
 'verification':'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M7.5 10.5l2 2 4-4"/>',
 'priorite':'<path d="M4 20V12h4v8M10 20V8h4v12M16 20V4h4v16"/><path d="M3 6h4m-2-2 2 2-2 2"/>',
 'recuperation':'<path d="M20 8V3m0 5h-5M4 16v5m0-5h5"/><path d="M5.8 9A7 7 0 0 1 18 6l2 2M4 16l2-1.5A7 7 0 0 0 18.2 15"/>'
});

/* phase 4 (P4-02) : moteur des scènes [data-monde] chargé à l'approche */
let mIO = [];
function monde(root){
  const go = el => CYLazy.need('monde').then(() => window.CY.MONDE && CY.MONDE.mount(el));
  if (!root){ mIO.forEach(o => o.disconnect()); mIO = []; }
  (root || main).querySelectorAll('[data-monde]:not([data-monde-vu])').forEach(el => {
    el.setAttribute('data-monde-vu', '');
    if (!window.CYLazy) return;
    if (!window.IntersectionObserver) return go(el);
    const o = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting){ o.disconnect(); go(el); } }, {rootMargin:'25% 0px'});
    o.observe(el); mIO.push(o);
  });
}
const mondeBox = (k, alt, cls) => `<div class="cc-monde${cls ? ' ' + cls : ''}" data-monde="${k}"><div class="cc-monde__scene" role="img" aria-label="${esc(alt)}"></div></div>`;
hooks.push(() => monde());

window.CY = {
  $, esc, store, t, D, S, fmt, head, page, monde, mondeBox, bouge, univOf, THS, phead, otag, calm, pwFold, icon, svgi, ICONS, UI, ROUTES, render, item, dur, CRACK, COMMON, issueUrl, hooks, pager, readMin: minutes, TOOLS, GAMES, FUN, crumbs, PLAY, couv, edito, tete, lvl, ARR, pcDone, pcGo, PC_IDS,
  PAGES: () => pageSets.flatMap(p => p.f()),
  addPages(f){ inOrder(pageSets, {f}); },
  get LANG(){ return LANG; },
  here: here_, anchor: anchor_,
  theme: setTheme, get THEME(){ return thPref; },
  route(id, view, init){ ROUTES[id] = [view, init]; }
};
document.addEventListener('DOMContentLoaded', () => {
  if (window.CYLazy) CYLazy.routes().forEach(([id, tag]) => { if (!ROUTES[id]){ const v = () => { throw new Error('script non chargé : ' + tag.getAttribute('src')); }; v.lazy = tag; ROUTES[id] = [v]; } });
  if (needEn()) CYLazy.en().catch(() => { LANG = 'fr'; }).then(() => { chrome(); render(); });
  else { chrome(); render(); }
});
}
