/* =========================================================
   v2/nav.js · lot F2 : barre latérale (ordinateur), tiroir (mobile), sélecteur « Sujet » et rail.
   Chargé à la demande (lazy.js) : avec les pages des rubriques (Débuter, Lire, Outils, Jeux, Aide), au premier appui sur ☰,
   et avec la palette de recherche (thème des contenus). L'accueil et les pages du site s'en passent : ils n'ont pas de barre latérale.
   Expose CY.NAV (draw, drawer), CY.themeOf et les noms des 6 thèmes (t('TH')). Styles : v2/coque.css.
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {$, esc, store, t, svgi, ICONS, UI} = CY;
Object.assign(UI.fr, {
  menuC:'Fermer le menu', drLbl:'Menu', sbLbl:'Navigation de la rubrique', rubT:'Rubriques',
  railC:'Replier la barre latérale', railO:'Déplier la barre latérale', sujet:'Sujet', sjAll:'Tous', sjNone:'Rien sur ce sujet ici pour l’instant.',
  TH:{comptes:'Comptes et mots de passe', arnaques:'Arnaques et e-mails', failles:'Failles et sites web', reseaux:'Réseaux et appareils', risques:'Risques et gouvernance', ia:'IA'},
  allTools:'Tous les outils', allGames:'Tous les jeux', allSit:'Toutes les situations', gArt:'Articles', gPath:'Le parcours',
  gTool:['Vérifier','Évaluer','Préparer','Expérimenter'], gGame:['Pour apprendre','Pour se détendre']
});
Object.assign(UI.en, {
  menuC:'Close the menu', drLbl:'Menu', sbLbl:'Section navigation', rubT:'Sections',
  railC:'Collapse the sidebar', railO:'Expand the sidebar', sujet:'Topic', sjAll:'All', sjNone:'Nothing on this topic here yet.',
  TH:{comptes:'Accounts and passwords', arnaques:'Scams and emails', failles:'Flaws and websites', reseaux:'Networks and devices', risques:'Risk and governance', ia:'AI'},
  allTools:'All tools', allGames:'All games', allSit:'All situations', gArt:'Articles', gPath:'The path',
  gTool:['Check','Assess','Prepare','Experiment'], gGame:['To learn','To unwind']
});
Object.assign(ICONS, {
  x:'<path d="M6 6l12 12M18 6 6 18"/>', panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  'g-check':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', 'g-file':'<path d="M14 3H6v18h12V7zM14 3v4h4"/>',
  'g-scale':'<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  'g-bug':'<path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM12 11v8M4 13h4m8 0h4M5 7l3 2m11-2-3 2M5 19l3-2m11 2-3-2"/>'
});
/* Thème principal de chaque contenu (6 thèmes ; les articles par leur slug). Sert au « Sujet », aux pastilles de la recherche
   et à « Contenu suivant ». Les jeux de détente sans rapport avec un thème n'en ont pas. */
const THM = {
  comptes:'compte-pirate-premiere-heure passkeys-mfa histoire-chiffrement mots-de-passe-longs fiche-mots-de-passe fiche-double-authentification fiche-compte-pirate outil-mdp outil-labo jeu-code jeu-cesar',
  arnaques:'faux-conseiller-bancaire fraude-president-deepfake reperer-phishing fiche-faux-message outil-email outil-radiographie jeu-phishing jeu-verifier',
  failles:'cycle-vulnerabilites outil-vulns outil-entetes jeu-attaque jeu-config jeu-triage',
  reseaux:'mettre-a-jour-ses-appareils wifi-public-vpn sauvegarde-rancongiciel fiche-sauvegardes outil-3d jeu-cablage jeu-bits jeu-parefeu',
  risques:'questionnaire-securite-client-assureur qui-garde-les-gardiens grc-en-5-minutes risque-incertitude outil-risques outil-diagnostic outil-plan',
  ia:'prompt-injection-ia fiche-assistant-ia jeu-ia'
};
const TOF = {};
Object.entries(THM).forEach(([k, s]) => s.split(' ').forEach(i => TOF[i] = k));
const themeOf = id => TOF[id] || TOF[String(id).replace(/^article-/, '')] || '';
const TGRP = [['g-check', 'outil-mdp outil-email outil-entetes outil-radiographie'], ['g-scale', 'outil-vulns outil-risques outil-diagnostic'], ['g-file', 'outil-plan'], ['g-bug', 'outil-labo outil-3d']];
const {RUBS, RHREF, RIC} = CY.SHELL;
/* réglages, une seule clé versionnée : {v:1, rail, sj} (barre repliée, sujet choisi) ; lecture validée (theme.js lit rail) */
const navGet = () => { const o = store.get('cyber-nav', null), ok = o && typeof o === 'object' && o.v === 1; return {v:1, rail: ok && o.rail === true, sj: ok && THM[o.sj] ? o.sj : 'all'}; };
const navSet = p => store.set('cyber-nav', Object.assign(navGet(), p));
const html = document.documentElement;
const MARK = () => ($('#top .c-mark') || {}).outerHTML || '';
const CHEV = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const cur = h => h === '#' + (location.hash.slice(1) || 'accueil') ? ' aria-current="page"' : '';
/* contenu d'une rubrique : [titre de groupe ou null, icône, [{href, t, sj, n}]] (2 niveaux au plus) */
const IT = id => { const x = CY.item(id); return x && {href: x.href, t: x.t, sj: themeOf(id)}; };
function side(r){
  const one = (href, tt, ic) => [null, ic, [{href, t: tt}]], ids = k => t(k).map(x => x[0]);
  const fi = () => CY.MEMO && CY.MEMO.list ? CY.MEMO.list().map(([id, tt]) => ({href: '#' + id, t: tt, sj: themeOf(id)})) : [{href: '#fiches', t: t('navMemo')}];
  if (r === 'lire') return [one('#articles', t('allArt'), 'articles'), [t('gArt'), 'articles', CY.D().ARTICLES.map(a => IT('article-' + a.slug))], [t('navMemo'), 'fiches', fi()], one('#glossaire', t('navGl'), 'g-file')];
  if (r === 'outils') return [one('#outils', t('allTools'), 'outils'), ...TGRP.map(([ic, L], i) => [t('gTool')[i], ic, L.split(' ').map(IT).filter(Boolean)])];
  if (r === 'jeux') return [one('#jeux', t('allGames'), 'jeux'), [t('gGame')[0], 'fam-edu', ids('games').map(IT).filter(Boolean)], [t('gGame')[1], 'fam-fun', ids('fun').map(IT).filter(Boolean)]];
  if (r === 'debuter') return [one('#debuter', CY.PATH ? CY.PATH.label() : t('nv')[0], 'decouvrir'), [t('gPath'), 'g-check', CY.PATH && CY.PATH.list ? CY.PATH.list().map(([id, tt], k) => ({href: '#debuter/pc-' + id, t: tt, n: k + 1})) : []]];
  if (r === 'aide') return [one('#aide', t('allSit'), 'aide'), [t('nv')[4], 'aide', CY.AIDE ? CY.AIDE.list().map(([id, tt]) => ({href: '#aide/' + id, t: tt})) : []], [t('navMemo'), 'fiches', fi()]];
  return [];
}
const sbLink = x => `<a class="c-sb-l" href="${x.href}"${x.sj ? ` data-sj="${x.sj}"` : ''}${cur(x.href)}>${x.n ? `<span class="c-sb-n" aria-hidden="true">${x.n}</span>` : ''}<span>${esc(x.t)}</span></a>`;
const langBtns = () => ['fr', 'en'].map(l => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="${l === CY.LANG}">${l.toUpperCase()}</button>`).join('');
const thSeg = () => `<div class="c-sg c-thseg" role="group" aria-label="${t('themeLbl')}">${CY.THS().map(([k, n]) => `<button type="button" data-th="${k}" aria-pressed="${k === CY.THEME}" aria-label="${esc(n)}" title="${esc(n)}">${svgi(k)}</button>`).join('')}</div>`;
function draw(h){
  const sb = $('#sb'), r = CY.rubOf(h), G = side(r).filter(g => g[2].length), N = t('nv'), nav = navGet(), rl = t(nav.rail ? 'railO' : 'railC');
  $('#shell').classList.toggle('c-nosb', !r);
  sb.innerHTML = `<div class="c-dr-top c-dro"><a class="c-logo" href="#accueil">${MARK()}<span>${esc(CY.S('nomSite'))}</span></a><button type="button" class="c-ib" id="dr-x" aria-label="${t('menuC')}">${svgi('x')}</button></div>
  <nav class="c-dr-rub c-dro" aria-label="${t('rubT')}">${RUBS.map((k, i) => `<a class="c-sb-l" href="#${RHREF(k)}"${k === r ? ' aria-current="true"' : ''}>${svgi(RIC[k])}<span>${N[i]}</span></a>`).join('')}</nav>
  ${r ? `<div class="c-sb-h"><label class="c-sj">${t('sujet')}<select id="sujet"><option value="all">${t('sjAll')}</option>${Object.keys(THM).map(k => `<option value="${k}"${nav.sj === k ? ' selected' : ''}>${esc(t('TH')[k])}</option>`).join('')}</select></label><button type="button" class="c-ib c-railb" id="rail-b" aria-controls="sb-b" aria-expanded="${!nav.rail}" aria-label="${rl}" title="${rl}">${svgi('panel')}</button></div>
  <div class="c-rail-l">${G.map(([gh, ic, L]) => `<a class="c-ib" href="${L[0].href}" aria-label="${esc(gh || L[0].t)}" title="${esc(gh || L[0].t)}"${cur(L[0].href)}>${svgi(ic)}</a>`).join('')}</div>
  <nav class="c-sb-b" id="sb-b" aria-label="${N[RUBS.indexOf(r)]}">${G.map(([gh, , L]) => gh ? `<details class="c-sb-g" open><summary>${esc(gh)}${CHEV}</summary>${L.map(sbLink).join('')}</details>` : L.map(sbLink).join('')).join('')}<p class="c-sb-none" hidden>${t('sjNone')}</p></nav>` : ''}
  <div class="c-sb-f"><a href="#glossaire">${t('navGl')}</a><a href="#fiches">${t('navMemo')}</a><a href="#a-propos">${t('fAbout')}</a></div>
  <div class="c-dr-pref c-dro"><div class="c-pref">${t('langLbl')}<div class="c-sg lang" role="group" aria-label="${t('langLbl')}">${langBtns()}</div></div><div class="c-pref">${t('themeLbl')}${thSeg()}</div></div>`;
  if (!html.classList.contains('c-drawer')) sb.setAttribute('aria-label', t('sbLbl'));
  sjApply();
}
/* « Sujet » : ne garde que les contenus du thème choisi (les liens d'en-tête de rubrique restent) */
function sjApply(){
  const sj = navGet().sj, b = $('#sb-b'); if (!b) return;
  b.querySelectorAll('.c-sb-g .c-sb-l').forEach(a => a.hidden = sj !== 'all' && a.dataset.sj !== sj);
  b.querySelectorAll('.c-sb-g').forEach(g => g.hidden = !g.querySelector('.c-sb-l:not([hidden])'));
  b.querySelector('.c-sb-none').hidden = sj === 'all' || !!b.querySelector('.c-sb-g:not([hidden])');
}
/* tiroir (mobile, < 1024 px) : la barre latérale glisse depuis la gauche ; voile, Échap, piège du focus, focus rendu au bouton ☰ */
function drawer(open, back){
  const sb = $('#sb'), b = $('#menu-b'), was = html.classList.contains('c-drawer');
  html.classList.toggle('c-drawer', open);
  html.classList.toggle('c-noscroll', open);
  b.setAttribute('aria-expanded', open);
  $('#scrim').hidden = !open;
  if (open){ sb.setAttribute('role', 'dialog'); sb.setAttribute('aria-modal', 'true'); sb.setAttribute('aria-label', t('drLbl')); const x = $('#dr-x'); if (x) x.focus(); }
  else { sb.removeAttribute('role'); sb.removeAttribute('aria-modal'); sb.setAttribute('aria-label', t('sbLbl')); if (was && back) b.focus(); }
}
document.addEventListener('click', e => {
  const el = e.target.closest ? e.target : null; if (!el) return;
  if (el.closest('#dr-x, #scrim')) return drawer(false, true);
  if (el.closest('#sb a[href]') && html.classList.contains('c-drawer')) drawer(false);
  const rb = el.closest('#rail-b');
  if (rb){ const on = !html.classList.contains('c-rail'), l = t(on ? 'railO' : 'railC'); html.classList.toggle('c-rail', on); navSet({rail: on}); rb.setAttribute('aria-expanded', !on); rb.setAttribute('aria-label', l); rb.title = l; }
  const tb = el.closest('.c-thseg [data-th]'); if (tb) CY.theme(tb.dataset.th);
});
document.addEventListener('change', e => { if (e.target.id === 'sujet'){ navSet({sj: THM[e.target.value] ? e.target.value : 'all'}); sjApply(); } });
const FOC = 'a[href], button:not([disabled]), select, input, summary';
document.addEventListener('keydown', e => {
  if (!html.classList.contains('c-drawer')) return;
  if (e.key === 'Escape'){ e.preventDefault(); return drawer(false, true); }
  if (e.key !== 'Tab') return;
  /* éléments atteignables du tiroir : ni masqués, ni dans un groupe replié, ni réservés au rail de l'ordinateur */
  const F = [...$('#sb').querySelectorAll(FOC)].filter(x => !x.closest('[hidden], .c-rail-l, #rail-b') && !(x.closest('details:not([open])') && x.tagName !== 'SUMMARY'));
  if (!F.length) return;
  const i = F.indexOf(document.activeElement), n = F.length;
  if (e.shiftKey ? i <= 0 : i === n - 1 || i < 0){ e.preventDefault(); F[e.shiftKey ? n - 1 : 0].focus(); }
});
/* passage en grand écran avec le tiroir ouvert : il se ferme */
const wideQ = matchMedia('(min-width: 1024px)');
if (wideQ.addEventListener) wideQ.addEventListener('change', () => { if (wideQ.matches) drawer(false); });
CY.themeOf = themeOf;
CY.THEMES = Object.keys(THM);
CY.NAV = {draw, drawer, sjApply};
})();
