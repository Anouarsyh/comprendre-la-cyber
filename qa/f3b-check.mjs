/* Contrôle du lot F3b de la refonte (défauts des catalogues relevés sur l'aperçu en ligne).
   Lot 3 de la V3 (V3-10) : barre latérale (groupes, rail, « Sujet ») supprimée, section 5 réduite ; le filtre par thème des
   catalogues et son réglage partagé restent contrôlés ; contrastes sur les jetons V3 (qa/v3-env.mjs).
   Usage : node qa/f3b-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne. jsdom ne fait aucune mise en
   page : la largeur des boutons et l'alignement sont contrôlés sur les règles CSS, pas mesurés à l'écran.
   1. filtres sur mobile : chaque bouton garde sa largeur naturelle (flex: 0 0 auto, min-width: max-content, nowrap) ; sous 768 px,
      rangée défilante bord à bord (nowrap, overflow-x: auto) avec un fondu à droite et une marge de fin plus large que le fondu ;
      cibles de 44 px ; même composant sur #articles, #fiches, #outils, #jeux
   2. aucun bouton de thème à 0 : seuls les thèmes présents dans le catalogue ont un bouton (FR, EN, 4 catalogues) ; un thème absent
      choisi dans le « Sujet » mène à un état vide qui renvoie aux autres catalogues qui l'ont, sans contenu « ap »
   3. #jeux, thème sans simulation (« Comptes et mots de passe ») : message, « Pause détente » ouverte, compteur « 0 simulation ·
      3 jeux de détente » ; thème avec les deux : « Pause détente » repliée, compteur séparé ; recherche sans simulation : message
   4. alignement : les listes du catalogue (ul) remises à zéro dans v2/catalogue.css (marge, retrait, puces), aucun retrait entre
      l'en-tête et la grille ; v2/composants.css (qui portait cette remise à zéro) n'est pas chargé sur ces pages
   5. barre latérale de #outils : un groupe repliable par thème qui a des outils, dans l'ordre des filtres, chaque outil sous son
      thème, une icône de rail distincte par groupe ; plus les anciennes familles (Vérifier, Évaluer…)
   6. thème partagé annoncé : « Thème : … Il reste choisi dans Lire, Outils et Jeux. » + « Tout afficher » en tête de chaque catalogue
      quand un thème est choisi (aussi au chargement, et quand ce thème n'a pas de bouton ici) ; effacé : tout revient, focus sur
      « Tous » ; aucune annonce sans thème ; contraste AA de l'annonce ; pages statiques sans annonce
   7. poids (méthode de qa/f3-check.mjs) : aucune page plus lourde qu'en a42ef6b (lot F3) à l'ouverture, FR et EN
   8. ?v=202612240900 partout ; aucune erreur JS ni requête hors du site ; ni « AYS », ni prix dans les fichiers du lot
   NE MESURE PAS : le rendu réel (largeurs, défilement, fondu, alignement au pixel), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { v2Env } from './v3-env.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const THEMES = ['comptes', 'arnaques', 'failles', 'reseaux', 'risques', 'ia'];
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */; /* lot F4, puis F5, F6 et F7 : nouvelle version */

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f3-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { wide = true, store = {} } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(rd('index.html'), { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /min-width:\s*1024/.test(q) ? wide : /max-width:\s*1023/.test(q) ? !wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.Worker = class { postMessage() {} terminate() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(60); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
/* lot 3 de la V3 : le « Sujet » de la barre latérale est supprimé ; le réglage partagé (cyber-nav) et l'événement « cy-sujet » restent */
const setSj = async (B, k) => { B.w.localStorage.setItem('cyber-nav', JSON.stringify({ v: 1, sj: k })); B.d.dispatchEvent(new B.w.CustomEvent('cy-sujet')); await sleep(30); };
/* lot 5 de la V3 : #articles et #fiches sont la bibliothèque et les feuillets (v3/bibliotheque.js, qa/v3-contenus-check.mjs) ; les
   catalogues v2 contrôlés ici sont #outils et #jeux ; l'état vide renvoie toujours aux quatre rubriques (ALL) et la bibliothèque reprend
   le thème partagé (cyber-nav)
   Lot 6 de la V3 : #outils devient le catalogue V3 (v3/outils.js, qa/v3-outils-check.mjs) ; seul #jeux reste un catalogue v2 contrôlé ici */
const ALL = { articles: ['a'], fiches: ['f'], outils: ['o'], jeux: ['p', 'd'] }, CATS = { jeux: ALL.jeux };

/* ====================================================================== 1 et 4. règles CSS des catalogues */
const CC = rd('v2/catalogue.css');
const rules = [];
(function walk(list, media) { for (const r of list) { if (r.type === 4) walk(r.cssRules, r.media.mediaText); else if (r.type === 1) rules.push({ sel: r.selectorText, media, st: r.style }); } })(cssom.parse(CC).cssRules, '');
const decl = (selRe, prop, media = '') => { let v = ''; for (const r of rules) if (r.media === media && selRe.test(r.sel) && r.st.getPropertyValue(prop)) v = r.st.getPropertyValue(prop).trim(); return v; };
const MOB = (rules.find(r => /max-width:\s*767px/.test(r.media)) || {}).media || '';
{
  const chip = /^\.v2 \.c-cat-chip$/, chips = /^\.v2 \.c-cat-chips$/;
  ok(decl(chip, 'flex') === '0 0 auto' && decl(chip, 'min-width') === 'max-content' && /white-space: nowrap/.test(CC) && decl(/c-cat-chip, \.c-cat-btn/, 'white-space') === 'nowrap',
    `1 bouton de thème à sa largeur naturelle partout : flex ${decl(chip, 'flex')}, min-width ${decl(chip, 'min-width')}, white-space ${decl(/c-cat-chip, \.c-cat-btn/, 'white-space')} (style.css pose min-width: 0 sur tout)`);
  ok(/min-width:0/.test(rd('style.css').replace(/\s/g, '')), '1 cause relevée : « *{min-width:0} » dans style.css, compensé par min-width: max-content');
  const pr = decl(chips, 'padding', MOB).split(/\s+/), fade = decl(chips, 'mask-image', MOB);
  ok(MOB && decl(chips, 'flex-wrap', MOB) === 'nowrap' && decl(chips, 'overflow-x', MOB) === 'auto' && /calc\(-1 \* var\(--s-16\)\)/.test(decl(chips, 'margin-inline', MOB))
    && /linear-gradient\(to right, currentColor calc\(100% - var\(--s-48\)\), transparent\)/.test(fade) && decl(chips, '-webkit-mask-image', MOB) === fade && pr[1] === 'var(--s-48)',
    `1 mobile (${MOB}) : rangée défilante bord à bord (nowrap, overflow-x auto, marge ${decl(chips, 'margin-inline', MOB)}), fondu à droite (${fade}), marge de fin ${pr[1]} pour sortir la dernière puce du fondu`);
  ok(/\.v2 :is\(\.c-cat-chip, \.c-cat-btn\) \{[^}]*min-height: var\(--cible\)/.test(CC) && /--cible:\s*44px/.test(rd('v3/tokens.css')), '1 cibles de 44 px (puces et boutons, dont « Tout afficher »)');
  const lst = /^\.v2 :is\(\.c-cat-grid, \.c-cat-rows, \.c-cat-empty ul\)$/;
  ok(decl(lst, 'padding') === 'var(--s-0)' && decl(lst, 'margin') === 'var(--s-0)' && decl(lst, 'list-style') === 'none',
    `4 listes du catalogue remises à zéro (marge ${decl(lst, 'margin')}, retrait ${decl(lst, 'padding')}, puces ${decl(lst, 'list-style')}) : plus de retrait de 40 px par défaut sous l'en-tête`);
  const indent = rules.filter(r => /c-cat-(r|s|grid|rows|f|hd)\b/.test(r.sel) && !/c-cat-(chips|q|sj|sl|h2|c\b)/.test(r.sel) && ['padding-left', 'padding-inline-start', 'margin-left', 'margin-inline-start', 'padding-inline', 'margin-inline'].some(p => r.st.getPropertyValue(p))).map(r => r.sel);
  ok(!indent.length, `4 aucun retrait à gauche entre l'en-tête et la grille (conteneur de résultats, sections, en-tête, filtres) ${indent.join(' | ')}`);
}

/* ====================================================================== 2, 3, 4, 5, 6. catalogues dans jsdom */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeux');   /* lot 6 de la V3 : #jeux à la place de #outils */
  const { w, d, $, $$ } = B, CY = w.CY, TH = CY.t('TH');
  const F = Object.fromEntries(CY.FICHES.map(id => [id, CY.FICHE(id)]));
  const ids = p => Object.values(F).filter(f => ALL[p].includes(f.f)).map(f => f.id), n = (p, k) => ids(p).filter(id => F[id].th === k).length;
  /* 4. composants.css absent de ces pages (d'où la remise à zéro dans catalogue.css) */
  ok(B.has('v2/catalogue.css') && !B.has('v2/composants.css'), `4 ${lang} #jeux : v2/catalogue.css chargée, v2/composants.css non (sa remise à zéro des listes ne s'applique pas ici)`);
  /* jsdom ne calcule pas les var() : on vérifie que la règle de remise à zéro vise bien la grille rendue */
  const g = $('#main ul.c-cat-grid, #main ul.c-cat-rows');
  ok(g && g.matches('.v2 :is(.c-cat-grid, .c-cat-rows, .c-cat-empty ul)') && g.closest('.c-cat-r') && g.closest('.c-cat-r').parentElement === $('#main .c-cat') /* lot 6 de la V3 : sur #jeux, la grille est dans sa section */ && $('#main .c-cat-hd').parentElement === $('#main .c-cat'), `4 ${lang} #jeux : la grille rendue est visée par la remise à zéro, et sort du même conteneur que l'en-tête et les filtres`);
  /* 2. aucun bouton à 0 */
  for (const p of Object.keys(CATS)) {
    await B.go(p);
    const chips = $$('#main .c-cat-chip'), present = THEMES.filter(k => n(p, k) > 0), absent = THEMES.filter(k => !n(p, k));
    ok(chips.map(b => b.dataset.th).join() === ['all', ...present].join() && chips.every(b => +txt(b.querySelector('.c-cat-c')) > 0) && absent.every(k => !$(`#main .c-cat-chip[data-th="${k}"]`)),
      `2 ${lang} #${p} : ${chips.length} boutons, aucun à 0 (${chips.map(b => txt(b)).join(' | ')})${absent.length ? `, sans ${absent.map(k => TH[k]).join(', ')}` : ''}`);
    ok(!$('#main .c-cat-sj') && $('#main .c-cat-kw') && !$('#main .c-cat-kw').children.length, `6 ${lang} #${p} : aucune annonce de thème quand rien n'est choisi`);
  }
  /* 2. thème absent choisi dans le « Sujet » : état vide vers les autres catalogues */
  for (const [p, k] of [['jeux', 'risques']]) {   /* lot 6 de la V3 : sans #outils */
    if (n(p, k)) { note(`2 ${lang} #${p} : « ${TH[k]} » a maintenant du contenu, cas non contrôlé`); continue; }
    await B.go(p); await setSj(B, k);
    const E = $('#main .c-cat-empty'), L = E ? [...E.querySelectorAll('li')].map(li => [li.querySelector('a').getAttribute('href').slice(1), +txt(li.querySelector('span'))]) : [];
    const want = Object.keys(ALL).filter(c => c !== p).map(c => [c, ids(c).filter(id => F[id].th === k && !F[id].ap).length]).filter(c => c[1]);
    ok(E && txt(E.querySelector('p')).includes(TH[k]) && JSON.stringify(L) === JSON.stringify(want) && E.querySelector('button[data-x="th"]') && !$$('#main .c-cat-chip[aria-pressed="true"]').length && $('#main .c-cat-sj'),
      `2 ${lang} #${p}, « ${TH[k]} » choisi dans le « Sujet » : « ${txt(E && E.querySelector('p'))} », liens ${L.map(x => x.join(' ')).join(', ')}, annonce du thème en tête`);
    await B.go(L[0][0]);
    const bib = L[0][0] === 'articles' && $('#main .cc-bib');   /* lot 5 de la V3 : la bibliothèque reprend le thème partagé */
    ok(bib ? $(`#main .cc-filtres[data-f="th"] .cc-filtre[data-v="${k}"][aria-pressed="true"]`) && $$('#main .cc-bib__lignes > li:not([hidden])').length === L[0][1] : $(`#main .c-cat-chip[data-th="${k}"][aria-pressed="true"]`) && $$('#main .c-cat-card, #main .c-cat-row').length === L[0][1], `2 ${lang} lien « ${L[0][0]} » de l'état vide : rubrique filtrée sur ce thème (${L[0][1]} entrées)`);
    await setSj(B, 'all');
  }
  /* 3. #jeux : simulations et détente */
  await setSj(B, 'comptes'); await B.go('jeux');   /* lot 6 de la V3 : thème partagé posé par le réglage (plus depuis #outils) */
  const st = () => txt($('#main .c-cat-n')), cnt = k => [ids('jeux').filter(id => F[id].f === 'p' && (k === 'all' || F[id].th === k)).length, ids('jeux').filter(id => F[id].f === 'd' && (k === 'all' || F[id].th === k)).length];
  const [e0, f0] = cnt('comptes');
  ok(e0 === 0 && f0 > 0 && $('#main #g-edu .c-cat-none') && /^(Aucune simulation sur ce thème|No simulation on this topic)/.test(txt($('#main #g-edu .c-cat-none'))) && !$('#main #g-edu .c-cat-card') && !$('#main #cs-edu .c-cat-c') && $('#main #g-fun').open && $$('#main #g-fun .c-cat-row').length === f0,
    `3 ${lang} #jeux, « ${TH.comptes} » (thème partagé) : « ${txt($('#main #g-edu .c-cat-none'))} », titre de section sans « 0 », « Pause détente » ouverte (${f0})`);
  ok(st().startsWith(lang === 'fr' ? `0 simulation · ${f0} jeux de détente` : `0 simulations · ${f0} just-for-fun games`), `3 ${lang} compteur : « ${st()} »`);
  const both = THEMES.find(k => cnt(k)[0] > 0 && cnt(k)[1] > 0);
  click(w, $(`#main .c-cat-chip[data-th="${both}"]`)); await sleep(30);
  const [e1, f1] = cnt(both);
  ok(!$('#main #g-fun').open && !$('#main .c-cat-none') && $$('#main #g-edu .c-cat-card').length === e1 && new RegExp(`^${e1} simulations? · ${f1} `).test(st()), `3 ${lang} « ${TH[both]} » : ${e1} simulations, détente repliée, compteur « ${st()} »`);
  click(w, $('#main .c-cat-chip[data-th="all"]')); await sleep(30);
  const [e2, f2] = cnt('all');
  ok(new RegExp(`^${e2} simulations · ${f2} `).test(st()) && !$('#main #g-fun').open, `3 ${lang} tous les thèmes : « ${st()} »`);
  const inp = $('#main .c-cat-q input'); inp.value = lang === 'fr' ? 'serpent' : 'snake'; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(30);
  ok($('#main .c-cat-none') && $('#main #g-fun').open && /^(Aucune simulation pour cette recherche|No simulation for this search)/.test(txt($('#main .c-cat-none'))), `3 ${lang} recherche « ${inp.value} » (détente seulement) : « ${txt($('#main .c-cat-none'))} », détente ouverte`);
  inp.value = ''; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(30);
  /* 5. barre latérale de #outils par thème : supprimée au lot 3 de la V3 (navigation par univers, qa/v3-shell-check.mjs) ;
     le filtre par thème du catalogue reste (sections 2 à 4 et 6) */
  await B.go('jeux');   /* lot 6 de la V3 */
  ok(!$('#sb') && !$('#sb-b'), `5 ${lang} plus de barre latérale (lot 3 de la V3)`);
  click(w, $('#main .c-cat-chip[data-th="failles"]')); await sleep(30);
  /* 6. annonce du thème partagé, d'une rubrique à l'autre */
  for (const p of ['jeux']) {   /* lot 5 de la V3 : la bibliothèque #articles reprend le thème sans annonce (contrôlée plus bas) ; lot 6 de la V3 : sans #outils */
    await B.go(p);
    const A = $('#main .c-cat-sj');
    ok(A && txt(A).includes(TH.failles) && (lang === 'fr' ? /Il reste choisi dans Lire, Outils et Jeux\./ : /It stays selected in Read, Tools and Games\./).test(txt(A)) && A.querySelector('button[data-x="th"]') && A.closest('.c-cat-f') && (A.compareDocumentPosition($('#main .c-cat-r')) & 4),
      `6 ${lang} #${p} : thème gardé annoncé en tête, « ${txt(A)} »`);
  }
  const btn = $('#main .c-cat-sj button'); btn.focus(); click(w, btn); await sleep(30);
  ok(!$('#main .c-cat-sj') && $('#main .c-cat-chip[data-th="all"][aria-pressed="true"]') && d.activeElement === $('#main .c-cat-chip[data-th="all"]') && $$('#main .c-cat-card').length === ids('jeux').filter(id => F[id].f === 'p').length && JSON.parse(w.localStorage.getItem('cyber-nav')).sj === 'all',
    `6 ${lang} « ${txt(btn)} » : thème effacé partout (réglage cyber-nav), liste complète, focus sur « ${txt($('#main .c-cat-chip[data-th="all"]'))} »`);
  ok(B.errors.length === 0 && !B.net.some(u => !u.startsWith('local ')), `8 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  B.w.close();
  /* 6. au chargement, avec un thème mémorisé */
  const C = await boot(lang, 'articles', { store: { 'cyber-nav': JSON.stringify({ v: 1, rail: false, sj: 'reseaux' }) } });
  /* lot 5 de la V3 : bibliothèque, le thème mémorisé est choisi dès l'affichage (filtre enfoncé, sommaire filtré) */
  ok(C.$('#main .cc-filtres[data-f="th"] .cc-filtre[data-v="reseaux"][aria-pressed="true"]') && C.$$('#main .cc-bib__lignes > li:not([hidden])').every(li => F[li.dataset.id].th === 'reseaux') && C.errors.length === 0, `6 ${lang} #articles ouverte avec un thème mémorisé : thème choisi dès l'affichage (« ${txt(C.$('#main .c-cat-sj span'))} »)`);
  C.w.close();
  /* 1. mobile : même rangée de filtres, rendue sans erreur */
  const M = await boot(lang, 'jeux', { wide: false });
  ok(M.$('#main .c-cat-chips[role="group"]') && M.$$('#main .c-cat-chip').every(b => b.classList.contains('c-cat-chip')) && M.errors.length === 0, `1 ${lang} #jeux sur mobile : rangée de filtres rendue, ${M.$$('#main .c-cat-chip').length} boutons, aucune erreur`);
  M.w.close();
}

/* ====================================================================== 6. contraste de l'annonce ; pages statiques */
{
  /* lot 3 de la V3 (V3-10) : jetons v2 en alias de v3/tokens.css, table par qa/v3-env.mjs */
  const env = (th, sp) => v2Env(th, sp);
  const res = (E, v, k = 0) => v.replace(/var\(\s*(--[\w-]+)\s*\)/g, (m, x) => k > 20 ? m : res(E, E[x] || 'MANQUANT', k + 1));
  const col = s => { s = s.trim(); let m = /^#([0-9a-f]{6})$/i.exec(s); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1); m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+))?\s*\)$/i.exec(s); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const out = [];
  for (const th of ['light', 'dark']) for (const sp of ['principal', 'pratique']) {
    const E = env(th, sp), C = k => col(res(E, `var(${k})`));
    for (const bg of ['--bg', '--surface']) { const back = over(C('--accent-soft'), C(bg)); out.push([ratio(C('--text'), back), `${th} ${sp} texte sur l'annonce (sur ${bg})`]); out.push([ratio(C('--text'), C('--surface')), `${th} ${sp} bouton « Tout afficher »`]); }
  }
  ok(out.every(([r]) => r >= 4.5), `6 contraste AA de l'annonce et de son bouton (clair, sombre ; violet, sarcelle) : pire ${Math.min(...out.map(x => x[0])).toFixed(2)}:1`);
  const bad = [];
  for (const l of ['fr', 'en']) for (const p of Object.keys(CATS)) { const h = rd(`${l}/${p}/index.html`); if (/c-cat-sj|c-cat-kw|c-cat-chip/.test(h)) bad.push(`${l}/${p}`); }
  ok(!bad.length, `6 pages statiques (fr/, en/) : ni filtres ni annonce de thème (sans JavaScript, rien n'est choisi) ${bad.join(' ')}`);
}

/* ====================================================================== 7. poids */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  return gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0);
}
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length, base = weigh(dir);
  const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      k += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); } }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
/* valeurs de a42ef6b mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [117619, 148950], articles: [126816, 158015], fiches: [137119, 168318], glossaire: [131597, 162347], outils: [126816, 158015], jeux: [126816, 158015], 'jeux-detente': [126816, 158015], 'article-reperer-phishing': [174606, 204617], 'fiche-faux-message': [128452, 159783], 'outil-vulns': [158770, 185042], 'outil-mdp': [134727, 166058], 'jeu-phishing': [139751, 166023], 'jeu-serpent': [127759, 159090], debuter: [118149, 149480], aide: [130784, 162115] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f3b-base-')); execFileSync('bash', ['-c', `git -C "$1" archive a42ef6b | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note('7 a42ef6b indisponible dans l\'historique : valeurs notées');
  const after = opener(ROOT), heavier = [], line = [];
  for (const r of Object.keys(FALLBACK)) for (const [i, l] of ['fr', 'en'].entries()) {
    const b = before ? before(r, l) : FALLBACK[r][i], a = after(r, l);
    if (a > b) heavier.push(`${r} ${l} +${a - b}`);
    if (l === 'fr' && ['accueil', 'articles', 'outils', 'jeux', 'article-reperer-phishing', 'outil-vulns'].includes(r)) line.push(`${r} ${b} → ${a}`);
  }
  ok(!heavier.length, `7 aucune page plus lourde qu'en a42ef6b à l'ouverture (gzip, FR et EN, ${Object.keys(FALLBACK).length} pages) : ${line.join(' ; ')} ${heavier.join(', ')}`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 8. version, contenu du lot */
{
  const vs = h => [...h.matchAll(/\?v=(\d+)/g)].map(m => m[1]), idx = rd('index.html'), nf = rd('404.html');
  ok(vs(idx).length > 60 && vs(idx).every(v => v === VER) && vs(nf).length > 0 && vs(nf).every(v => v === VER), `8 ?v=${VER} partout dans index.html (${vs(idx).length}) et 404.html (${vs(nf).length})`);
  const LOT = ['v2/catalogue.js', 'v2/catalogue.css', 'v2/fiches-fr.js', 'v2/fiches-en.js'].map(rd).join('\n');   /* lot 3 de la V3 : v2/nav.js supprimé */
  ok(!/\bAYS\b/.test(LOT) && !/\d+[,.]\d{2}\s*(\$|€)|\b(tarif|prix|price)\b/i.test(LOT), '8 ni « AYS », ni prix dans les fichiers du lot');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
