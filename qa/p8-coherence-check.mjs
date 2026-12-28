/* Contrôle de la phase 8 (cohérence de la navigation et de l'affichage d'une page à l'autre, 27 déc. 2026).
   Usage : node qa/p8-coherence-check.mjs [dossier du site]
   1. affichage avant le premier rendu : theme.js dans <head>, synchrone, avant tout contenu, sur index.html, 404.html et chaque page
      statique fr/ et en/ (index « sans JavaScript » compris) ; aucun autre script hors JSON-LD ; même clé « cyber-theme », mêmes couleurs
      de barre de navigateur que app.js ; exécuté seul sur chaque page statique : Clair, Sombre, Auto (système sombre) et « terminal »
      appliqués à <html> et à theme-color ; univers posé par theme.js = univers final d'app.js sur chaque route (pas d'accent qui change)
   2. coque sur chaque route FR et EN (accueil, univers, catalogues, 16 articles, 6 fiches, 12 outils, 21 jeux, catégories, aide, pages
      du site, page introuvable) : barre du haut (marque, Comprendre / Pratiquer / Aide, recherche, FR | EN, affichage, menu), liens
      d'évitement, pied de page (4 colonnes, mentions, confidentialité), barre du bas (5 liens), barre latérale hors accueil, un h1, un fil
      d'Ariane (sauf accueil) qui commence par l'univers de la page ; bouton d'univers, barre du bas et barre latérale marqués selon la page
   3. réglage d'affichage identique sur toutes les routes (Clair, Sombre, Auto) après navigation, theme-color compris
   4. page introuvable : fil d'Ariane « Accueil » seul, aucune rubrique marquée, mêmes quatre rubriques que 404.html, décrites ;
      404.html : barre du haut, pied de page et barre du bas de la coque V3
   5. couleurs : aucune couleur écrite en dur dans les feuilles hors v3/tokens.css et une liste d'exceptions justifiées ; aucun style
      en ligne coloré dans le code des pages
   6. mêmes composants dans les catalogues : cartes d'outil « Ouvrir l'outil » (accueil, Pratiquer, Outils), cartes de jeu « Jouer »,
      badge de niveau .cc-niveau ; pages de jeu : description en ligne (.cc-meta), badge de niveau et chapô comme les outils,
      contenus liés en cartes (étiquette, titre, phrase, thème · niveau)
   7. langue : aucun libellé d'interface français sur les pages anglaises, ni anglais sur les pages françaises (coque, fil d'Ariane,
      boutons, cartes, étiquettes et attributs aria-label / title / alt)
   8. poids à l'ouverture (gzip 9, méthode de qa/p7-couvertures-check.mjs) : aucune page plus lourde de plus de 0,5 % que bdb611a
   9. couverture animée des articles affichée aussi sur téléphone (16:9 sous le chapô), pages statiques comprises
   10. feuilles chargées à la demande sans effet sur les autres pages : pro.css ne vise que les classes de pro.js ; glossaire stylé seul
   11. générateur des pages statiques : « Ouvrir l'outil », « Jouer », libellé du flux, comme l'application
   12. titres des pages de jeu (h1, titres de section) comme ceux des pages d'outil
   (2 bis : barre latérale ouverte directement sur 12 pages d'arrivée, mêmes pictogrammes)
   NE MESURE PAS : le rendu réel (couleurs à l'écran, mise en page, polices), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = 'bdb611a';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const ALL_ERR = [];

/* ====================================================================== 1. affichage avant le premier rendu */
const STATIC = ['fr', 'en'].flatMap(l => ['index.html', ...fs.readdirSync(path.join(ROOT, l)).filter(d => fs.existsSync(path.join(ROOT, l, d, 'index.html'))).map(d => d + '/index.html')].map(f => l + '/' + f));
const PAGES = ['index.html', '404.html', ...STATIC];
{
  const bad = [];
  for (const f of PAGES) {
    const h = rd(f), head = h.slice(0, h.indexOf('</head>')), sc = [...h.matchAll(/<script\b[^>]*>/gi)].map(m => m[0]);
    const th = sc.filter(s => /src="[^"]*theme\.js\?v=/.test(s));
    const others = sc.filter(s => !/theme\.js\?v=/.test(s) && !/application\/ld\+json/.test(s) && (f === 'index.html' ? !/\bsrc=/.test(s) : true));
    if (th.length !== 1 || !head.includes(th[0]) || /\b(async|defer|type="module")\b/.test(th[0]) || others.length || h.indexOf(th[0]) > h.indexOf('<body')) bad.push(f);
    if (!/<meta name="theme-color" content="#F7F6F2">/.test(head) || !/<html[^>]* data-theme="light"/.test(h)) bad.push(f + ' (theme-color ou data-theme initial)');
  }
  ok(PAGES.length >= 130 && !bad.length, `1 ${PAGES.length} pages (index.html, 404.html, ${STATIC.length} pages statiques) : theme.js seul script, synchrone, dans <head> avant le contenu ; theme-color ivoire et Clair au départ ${bad.slice(0, 6).join(', ')}`);
  const T = rd('theme.js'), A = rd('app.js');
  const tc = s => [...s.matchAll(/(light|dark):\s*'(#[0-9A-F]{6})'/g)].map(m => m[1] + m[2]).sort().join();
  ok(/localStorage\.getItem\('cyber-theme'\)/.test(T) && /localStorage\.getItem\('cyber-theme'\)/.test(A) && /setItem\('cyber-theme'/.test(A) && tc(T) === tc(A) && tc(T) === 'dark#12161F,light#F7F6F2',
    `1 même clé « cyber-theme » et mêmes couleurs de barre (${tc(T)}) dans theme.js et app.js`);
  /* theme.js exécuté seul sur chaque page statique, avec chaque réglage enregistré */
  const MODES = [['light', 'light', false], ['dark', 'dark', false], ['auto', 'dark', true], ['auto', 'light', false], ['terminal', 'dark', false]];
  const wrong = [];
  for (const f of PAGES.filter(p => p !== 'index.html')) for (const [stored, want, sysDark] of MODES) {
    class L extends ResourceLoader { fetch(u) { if (!/theme\.js/.test(u)) return Promise.resolve(Buffer.from('')); const p = Promise.resolve(fs.readFileSync(path.join(ROOT, 'theme.js'))); p.abort = () => {}; return p; } }
    const dom = new JSDOM(rd(f), { url: 'https://coque.local/' + f.replace(/index\.html$/, ''), runScripts: 'dangerously', resources: new L(), virtualConsole: new VirtualConsole(),
      beforeParse(w) { w.matchMedia = q => ({ matches: /prefers-color-scheme: light/.test(q) ? !sysDark : /prefers-color-scheme: dark/.test(q) ? sysDark : false, media: q, addEventListener() {}, removeEventListener() {} }); w.localStorage.setItem('cyber-theme', stored); } });
    for (let i = 0; i < 40 && dom.window.document.readyState !== 'complete'; i++) await sleep(5);
    const d = dom.window.document, m = d.querySelector('meta[name=theme-color]');
    if (d.documentElement.dataset.theme !== want || m.content !== (want === 'dark' ? '#12161F' : '#F7F6F2')) wrong.push(`${f} ${stored}→${d.documentElement.dataset.theme}`);
    dom.window.close();
  }
  ok(!wrong.length, `1 theme.js seul sur ${PAGES.length - 1} pages × 5 réglages (Clair, Sombre, Auto système sombre ou clair, « terminal ») : <html data-theme> et theme-color justes avant le rendu ${wrong.slice(0, 5).join(', ')}`);
}

/* ====================================================================== jsdom : l'application */
const idx = rd('index.html');
const ORIGIN = 'https://coque.local/';
async function boot(lang, hash, { store = {}, wide = true, sysDark = false } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p; }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /min-width: 1024px/.test(q) ? wide : /prefers-color-scheme: light/.test(q) ? !sysDark : /prefers-color-scheme: dark/.test(q) ? sysDark : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 7 }) : /^(getImageData|createImageData)$/.test(k) ? () => ({ data: new Uint8ClampedArray(4) }) : /Gradient$|Pattern$/.test(k) ? () => ({ addColorStop() {} }) : k === 'getLineDash' ? () => [] : typeof k === 'symbol' || k === 'then' ? undefined : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = type => /^2d$/i.test(type) ? ctx2d : null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 120 && !ready(); i++) await sleep(50);
  await sleep(80);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 120; i++) { await sleep(25); if (w.CY.here() === h.split('/')[0] && ready()) break; } for (let i = 0; i < 40 && h !== 'accueil' && w.CY.LATERALE === undefined; i++) await sleep(25); await sleep(60); };
  return { w, d, errors, net, go, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const dirs = p => fs.readdirSync(path.join(ROOT, 'fr')).filter(f => f.startsWith(p)).sort();
const ARTS = dirs('article-'), FICH = dirs('fiche-'), OUT = dirs('outil-'), JEU = dirs('jeu-');
const ROUTES = ['accueil', 'comprendre', 'articles', ...ARTS, 'fiches', ...FICH, 'glossaire', 'debuter', 'pratiquer', 'outils', 'outils/o-labos', ...OUT, 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'jeux-reflexion/simulations', ...JEU, 'aide', 'a-propos', 'contact', 'mentions-legales', 'confidentialite', 'page-inconnue', 'article-inconnu'];
ok(ARTS.length === 16 && FICH.length === 6 && OUT.length === 12 && (JEU.length === 21 || (JEU.length === 22 && JEU.includes('jeu-maison'))) /* phase 6 : 22 jeux dès que le Maître a régénéré les pages statiques (Ma maison numérique) */, `2 ${ROUTES.length} routes : ${ARTS.length} articles, ${FICH.length} fiches, ${OUT.length} outils, ${JEU.length} jeux, catalogues, univers, pages du site, page introuvable`);
/* table de theme.js (avant le rendu) */
const themeUniv = (() => { const T = rd('theme.js'), m = /d\.dataset\.univers = (\/.+?\/)\.test\(h\) \? 'comprendre'\s*: (\/.+?\/)\.test\(h\)/s.exec(T); const c = eval(m[1]), p = eval(m[2]); return h => c.test(h) ? 'comprendre' : p.test(h) ? 'pratiquer' : 'transverse'; })();
const NF = new Set(['page-inconnue', 'article-inconnu']);
const LV_FR = /\b(Débutant|Intermédiaire|Avancé)\b/, LV_EN = /\b(Beginner|Intermediate|Advanced)\b/;
const UIW = {
  /* libellés d'interface qui trahissent l'autre langue (mots entiers, hors titres de sources citées) */
  fr: /\b(Open the tool|Play|Home|Search|Level|Beginner|Intermediate|Advanced|Related content|Previous|Next|Back to home|Understand|Practise|Help|Just for fun|Thinking games?|Tools|Games|Articles and|Cheat sheets?|Glossary|Contact me|Legal notice|Privacy|about \d+ min)\b/,
  en: /\b(Ouvrir|Jouer|Accueil|Rechercher|Niveau|Débutant|Intermédiaire|Avancé|Contenus liés|Précédent|Suivant|Retour à l’accueil|Comprendre|Pratiquer|Aide|Divertissement|Jeux de réflexion|Outils|Jeux|Fiches|Glossaire|Me contacter|Mentions légales|Confidentialité|environ \d+ min)\b/
};
const COLL = {};
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'accueil'), shell = [], hl = [], crumb = [], th = [], leak = [], tpl = [], acts = new Set(), nfp = [], latIco = new Map();
  for (const r of ROUTES) {
    await B.go(r);
    const { d, $, $$ } = B, h = r.split('/')[0], html = d.documentElement, u = html.dataset.univers, nf = !!$('#main .nf-links');
    /* 2. coque */
    const s = [];
    if (!$('#top .cc-marque') || $$('#mainnav > :is(button, a)').length !== 3 || !$('#srch-btn') || $$('#lang button[data-l]').length !== 2 || !$('#theme') || !$('#menu-b')) s.push('barre du haut');
    if ($('#skip').getAttribute('href') !== '#main' || !$('#skip-s')) s.push('évitement');
    if ($$('#foot h2').length !== 4 || !$('#foot a[href="#mentions-legales"]') || !$('#foot a[href="#confidentialite"]')) s.push('pied');
    if ($$('#tabbar .cc-barre-bas__l').length !== 5) s.push('barre du bas');
    if (h === 'accueil' ? !!html.dataset.lat : !(html.dataset.lat && $('#lat'))) s.push('barre latérale');
    /* pictogrammes de la barre latérale : le même dessin pour la même entrée, quelle que soit la page ouverte avant */
    if (h !== 'accueil') $$('#lat .cc-lat__l a').forEach(a => { const k = a.getAttribute('href'), v = (a.querySelector('svg') || {}).innerHTML || ''; if (!latIco.has(k)) latIco.set(k, new Map()); const m = latIco.get(k); if (!m.has(v)) m.set(v, r); });
    if ($$('#main h1').length !== 1) s.push('h1 ×' + $$('#main h1').length);
    if ($$('#main .cc-ariane').length !== (h === 'accueil' ? 0 : 1)) s.push('fil d\'Ariane ×' + $$('#main .cc-ariane').length);
    if ($('#main .oops')) s.push('erreur d\'affichage');
    if (s.length) shell.push(`${r} (${s.join(', ')})`);
    /* univers : theme.js avant le rendu = app.js après */
    if (!NF.has(r) && themeUniv(h) !== u) hl.push(`${r} univers theme.js ${themeUniv(h)} ≠ ${u}`);
    /* marquage : bouton d'univers, barre du bas, barre latérale */
    const nu = $$('#mainnav [data-u][aria-current]').map(b => b.dataset.u).join();
    if (nu !== (u === 'transverse' ? '' : u)) hl.push(`${r} bouton d'univers « ${nu} »`);
    if ($('#nu-aide').hasAttribute('aria-current') !== (h === 'aide')) hl.push(`${r} Aide`);
    const bb = $$('#tabbar [aria-current]').map(a => a.dataset.bb), wantBB = h === 'accueil' || h === 'aide' ? [h] : /^jeu/.test(h) ? ['jeux'] : u === 'transverse' ? [] : [u];
    if (bb.join() !== wantBB.join()) hl.push(`${r} barre du bas « ${bb.join()} »`);
    if (h !== 'accueil') {
      const lat = $$('#lat [aria-current]').map(a => a.getAttribute('href').slice(1));
      const want = NF.has(r) || ['a-propos', 'contact', 'mentions-legales', 'confidentialite'].includes(h) ? 0 : 1;
      if ((want ? lat.length < 1 : lat.length) || (lat.length && !lat.some(x => x === r || x === h || ({ article: 'articles', fiche: 'fiches' })[h.split('-')[0]] === x || /^(outils|jeux-|outils\/o-labos)/.test(x)))) hl.push(`${r} barre latérale « ${lat.join()} »`);
    }
    /* fil d'Ariane */
    const C = $$('#main .cc-ariane li').map(txt), home = lang === 'en' ? 'Home' : 'Accueil', UN = { comprendre: lang === 'en' ? 'Understand' : 'Comprendre', pratiquer: lang === 'en' ? 'Practise' : 'Pratiquer' };
    if (h !== 'accueil') {
      const wantC = NF.has(r) ? [home] : u === 'transverse' || h === u ? [home] : [home, UN[u]];
      if (wantC.some((x, i) => C[i] !== x) || (NF.has(r) && C.length !== 2) || C[C.length - 1] !== txt($('#main .cc-ariane [aria-current="page"]'))) crumb.push(`${r} « ${C.join(' > ')} »`);
    }
    /* 7. langue */
    const zone = [...$$('#top, #foot, #tabbar, #tiroir, #lat, #main .cc-ariane, #main .cc-meta, #main .cc-label, #main .cc-btn, #main .c-cta, #main .c-cta2, #main .pager small, #main .cc-card-outil__action, #main .cc-card-jeu__jouer, #main .c-g7-s h2, #main .c-t6-h2, #main .nf-links')].map(txt).join(' | ');
    const attrs = $$('[aria-label], [title], img[alt]').flatMap(e => ['aria-label', 'title', 'alt'].map(a => e.getAttribute(a)).filter(Boolean)).join(' | ');
    const m1 = UIW[lang].exec(zone.replace(/LinkedIn|Comprendre la cyber|Understanding Cyber/g, '')), m2 = UIW[lang].exec(attrs.replace(/Comprendre la cyber|Understanding Cyber/g, ''));
    if (m1 || m2) leak.push(`${r} « ${(m1 || m2)[0]} »`);
    if ((lang === 'en' ? LV_FR : LV_EN).test($$('#main .cc-niveau').map(txt).join(' '))) leak.push(`${r} niveau`);
    /* 6. composants des pages de jeu et des catalogues */
    if (/^jeu-/.test(h) && !NF.has(r)) {
      const hd = $('#main .c-g7-hd'), rel = $$('#main .c-g7-rl > li');
      if (!hd || !hd.classList.contains('v3') || !hd.querySelector('.cc-meta.c-g7-meta .cc-niveau[data-n]') || !hd.querySelector('.cc-chapo#g7-rule')) tpl.push(r + ' en-tête');
      if (rel.length && !rel.every(li => li.matches('.c-g7-card') && li.querySelector('.cc-label') && li.querySelector('h3 a[href^="#"]') && li.querySelector('.cc-meta .cc-niveau') && li.closest('.v3'))) tpl.push(r + ' contenus liés');
    }
    if (/^outil-/.test(h) && !NF.has(r) && !$('#main .cc-outil__tete.v3 .cc-meta .cc-niveau[data-n]')) tpl.push(r + ' en-tête d\'outil');
    $$('#main .cc-card-outil__action, #main .cc-card-jeu__jouer').forEach(a => acts.add(`${a.className.split(' ')[0]}:${txt(a)}:${h}`));
    if (NF.has(r)) nfp.push([r, $$('#main .nf-links a').map(a => [a.getAttribute('href'), txt(a.querySelector('small'))])]);
    COLL[lang + r] = 1;
  }
  ok(!shell.length && !B.errors.length, `2 ${lang} ${ROUTES.length} routes : barre du haut, évitement, pied de page, barre du bas, barre latérale (hors accueil), un h1, un fil d'Ariane ${shell.slice(0, 5).join(' ; ')} ${B.errors.slice(0, 3).join(' | ')}`);
  const icoBad = [...latIco].filter(([, m]) => m.size > 1).map(([k, m]) => `${k} (${[...m.values()].join(' ≠ ')})`), icoNone = [...latIco].filter(([k, m]) => !/\/(enquetes|decisions|simulations)$/.test(k) && m.has('')).map(([k]) => k);
  ok(latIco.size >= 12 && !icoBad.length && !icoNone.length, `2 ${lang} barre latérale : ${latIco.size} entrées, chacune avec le même pictogramme sur toutes les pages ${icoBad.slice(0, 4).join(' ; ')} ${icoNone.join(', ')}`);
  ok(!hl.length, `2 ${lang} univers posé par theme.js = univers final ; bouton d'univers, Aide, barre du bas et barre latérale marqués selon la page ${hl.slice(0, 6).join(' ; ')}`);
  ok(!crumb.length, `2 ${lang} fil d'Ariane : Accueil puis l'univers de la page, la page en dernier (introuvable : Accueil seul) ${crumb.slice(0, 5).join(' ; ')}`);
  ok(!leak.length, `7 ${lang} aucun libellé d'interface de l'autre langue (coque, fil d'Ariane, boutons, cartes, étiquettes, niveaux, attributs) ${leak.slice(0, 6).join(' ; ')}`);
  ok(!tpl.length, `6 ${lang} pages de jeu : en-tête .v3 avec description .cc-meta, badge de niveau et chapô comme les outils ; contenus liés en cartes ; outils : badge de niveau ${tpl.slice(0, 5).join(' ; ')}`);
  const A = [...acts], wantO = lang === 'en' ? 'Open the tool' : 'Ouvrir l’outil', wantJ = lang === 'en' ? 'Play' : 'Jouer';
  const ao = A.filter(a => a.startsWith('cc-card-outil__action')), aj = A.filter(a => a.startsWith('cc-card-jeu__jouer') && !/:pratiquer$/.test(a));
  ok(ao.length >= 3 && ao.every(a => a.split(':')[1] === wantO) && new Set(ao.map(a => a.split(':')[2])).size >= 3 && aj.length && aj.every(a => a.split(':')[1] === wantJ),
    `6 ${lang} même action sur les cartes : « ${wantO} » (${[...new Set(ao.map(a => a.split(':')[2]))].join(', ')}), « ${wantJ} » (${[...new Set(aj.map(a => a.split(':')[2]))].join(', ')})`);
  ok(nfp.length === 2 && nfp.every(([, L]) => L.map(x => x[0]).join() === '#comprendre,#pratiquer,#aide,#contact' && L.every(x => x[1].length > 8)) && /^(Comprendre|Understand)/.test(txt(B.$('#main .nf-links a'))) === true,
    `4 ${lang} page introuvable : Comprendre, Pratiquer, Aide, contact, chacun décrit, comme 404.html ; aucune rubrique marquée`);
  const ext = B.net.filter(u => !/^fetch /.test(u));
  ok(!ext.length, `2 ${lang} aucune requête hors du site ${ext.slice(0, 3).join(', ')}`);
  ALL_ERR.push(...B.errors);
  B.w.close();
}

/* ====================================================================== 2 bis. barre latérale ouverte directement sur différentes pages */
{
  /* le menu est dessiné une fois, à la première page qui n'est pas l'accueil : une visite qui arrive par #articles, par un article ou par
     le glossaire doit voir les mêmes pictogrammes (avant la phase 8, parcours.js, glossaire.js et memo.js les remplaçaient selon la page) */
  const ENTRY = ['articles', 'article-sauvegarde-rancongiciel', 'debuter', 'glossaire', FICH[0], 'fiches', 'outils', OUT[0], 'jeux-reflexion', JEU[0], 'aide', 'contact'];
  const seen = new Map(), bad = new Set();
  for (const r of ENTRY) {
    const B = await boot('fr', r);
    for (let i = 0; i < 80 && !B.$('#lat'); i++) await sleep(25);
    B.$$('#lat .cc-lat__l a').forEach(a => { const k = a.getAttribute('href'), v = (a.querySelector('svg') || {}).innerHTML || ''; if (!seen.has(k)) seen.set(k, [v, r]); else if (seen.get(k)[0] !== v) bad.add(`${k} (${seen.get(k)[1]} ≠ ${r})`); });
    ALL_ERR.push(...B.errors); B.w.close();
  }
  ok(seen.size >= 12 && !bad.size, `2 barre latérale ouverte directement sur ${ENTRY.length} pages (${ENTRY.slice(0, 4).join(', ')}…) : ${seen.size} entrées, mêmes pictogrammes partout ${[...bad].slice(0, 4).join(' ; ')}`);
}

/* ====================================================================== 3. affichage identique sur toutes les routes */
{
  const SAMPLE = ['accueil', 'comprendre', ARTS[0], FICH[0], 'glossaire', 'debuter', 'outils', OUT[0], 'outil-3d', 'jeux', 'jeux-reflexion', JEU[0], 'jeu-lumi', 'aide', 'contact', 'mentions-legales', 'confidentialite', 'a-propos', 'page-inconnue'];
  const bad = [];
  for (const [stored, sysDark, want] of [['light', false, 'light'], ['dark', false, 'dark'], ['auto', true, 'dark'], ['auto', false, 'light']]) {
    const B = await boot('fr', 'accueil', { store: { 'cyber-theme': stored }, sysDark });
    for (const r of SAMPLE) {
      await B.go(r);
      const d = B.d, mt = d.querySelector('meta[name=theme-color]').content, chk = B.$(`#th-menu [aria-checked="true"]`);
      if (d.documentElement.dataset.theme !== want || mt !== (want === 'dark' ? '#12161F' : '#F7F6F2') || !chk || chk.dataset.th !== stored || B.$$('#main [data-theme]').some(e => !e.closest('#kit3'))) bad.push(`${stored} ${r} → ${d.documentElement.dataset.theme}`);
    }
    ALL_ERR.push(...B.errors); B.w.close();
  }
  ok(!bad.length, `3 réglage Clair, Sombre, Auto (système sombre ou clair) : même data-theme, même theme-color et même choix coché sur ${SAMPLE.length} routes, aucune zone qui impose son thème ${bad.slice(0, 5).join(', ')}`);
}

/* ====================================================================== 4. 404.html */
{
  const d = new JSDOM(rd('404.html')).window.document;
  ok(d.querySelector('.v3.cc-coque .cc-topbar .cc-marque') && d.querySelectorAll('.cc-topbar .cc-nav__univers').length === 3 && d.querySelector('.v3.cc-coque .cc-pied .cc-pied__legal a[href$="#mentions-legales"]') && d.querySelector('.cc-pied a[href$="#confidentialite"]')
    && d.querySelectorAll('.v3.cc-coque .cc-barre-bas .cc-barre-bas__l').length === 5 && [...d.querySelectorAll('.nf-links a')].map(a => a.getAttribute('href').split('#')[1]).join() === 'comprendre,pratiquer,aide,contact'
    && [...d.querySelectorAll('a[href^="/"]')].every(a => a.getAttribute('href').startsWith('/comprendre-la-cyber/')),
  '4 404.html : barre du haut, pied de page (mentions, confidentialité) et barre du bas de la coque V3 ; mêmes rubriques que la page introuvable de l\'application ; chemins absolus du dépôt');
}

/* ====================================================================== 5. couleurs écrites en dur */
{
  /* exceptions justifiées : le QR code doit rester noir sur blanc ; ombre et voile neutres valables dans les deux thèmes ; blanc des
     règles réservées au thème clair (= --surface en clair) ; #0000 = transparent ; repli var(--x, #…) quand le jeton existe toujours */
  const ALLOW = [['game-phish.css', /\.ph-qr/], ['ui.css', /box-shadow/], ['v2/palette.css', /::backdrop/], ['game-cablage.css', /\[data-theme=light\]/], ['game-cesar.css', /\[data-theme=light\]/], ['v3/outil.css', /#0000\b/],
    ['tool-plan.css', /pl-dot/], ['outil-3d.css', /d3-(n|ab)/], ['style.css', /\.steps li::before/], ['game-memoire.css', /\.mc \.back/]];
  const files = [...fs.readdirSync(ROOT).filter(f => f.endsWith('.css')), ...['v2', 'v3'].flatMap(dd => fs.readdirSync(path.join(ROOT, dd)).filter(f => f.endsWith('.css')).map(f => dd + '/' + f))].filter(f => f !== 'v3/tokens.css');
  const raw = [];
  for (const f of files) (function walk(list, media) {
    for (const r of list) {
      if (r.type === 4) { walk(r.cssRules, media + ' ' + r.media.mediaText); continue; }
      if (r.cssRules && r.type !== 1) { walk(r.cssRules, media); continue; }
      if (r.type !== 1 || /print|forced-colors/.test(media)) continue;
      for (let i = 0; i < r.style.length; i++) {
        const k = r.style[i], v = r.style.getPropertyValue(k).replace(/var\(--[\w-]+,\s*#[0-9a-f]{3,8}\)/gi, 'var()');
        if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v) && !ALLOW.some(([af, re]) => af === f && (re.test(r.selectorText) || re.test(k + ':' + v)))) raw.push(`${f} ${r.selectorText} { ${k}: ${v} }`);
      }
    }
  })(cssom.parse(rd(f)).cssRules, '');
  /* propriétés personnalisées colorées hors des fichiers de jetons */
  const tokFiles = new Set(['tokens.css', 'v2/tokens.css']);
  ok(files.length >= 50 && !raw.filter(x => !tokFiles.has(x.split(' ')[0]) || !/\{ --/.test(x)).length, `5 ${files.length} feuilles : aucune couleur écrite en dur hors v3/tokens.css et ${ALLOW.length} exceptions justifiées ${raw.slice(0, 4).join(' | ')}`);
  const js = execFileSync('git', ['-C', ROOT, 'ls-files', '*.js'], { encoding: 'utf8' }).split('\n').filter(f => f && !/^(apercu|qa|tests|tools|vendor|node_modules)\//.test(f) && f !== 'sw.js');
  /* exception : game-ia*.js, texte blanc de 1 px = consigne cachée dans un courriel, c'est la règle du jeu (contenu, inchangé) */
  const inl = js.filter(f => !/^game-ia(-en)?\.js$/.test(f) && /style=\\?"[^"]*(?:color|background|fill|stroke)\s*:\s*#[0-9a-f]{3,8}/i.test(rd(f)));
  ok(!inl.length, `5 ${js.length} scripts : aucun style en ligne coloré en dur dans le code des pages ${inl.join(', ')}`);
}

/* ====================================================================== 9. couverture d'article sur téléphone */
{
  /* phase 8 : la couverture animée (images/v5/article-<slug>.svg) n'était affichée qu'à partir de 768 px ; elle l'est aussi sur
     téléphone, sous le chapô, recadrée en 16:9, et revient au 8:5 de la colonne à partir de 768 px */
  const rules = []; (function walk(list, media) { for (const r of list) { if (r.type === 4) { walk(r.cssRules, r.media.mediaText); continue; } if (r.type === 1 && /\.cc-ar__couv\b/.test(r.selectorText)) rules.push([media, r.selectorText, r.style]); } })(cssom.parse(rd('v3/lire.css')).cssRules, '');
  const base = rules.filter(([m]) => !m), wide = rules.filter(([m]) => /min-width:\s*768px/.test(m));
  const hidden = rules.some(([m, , st]) => !/print/.test(m) && st.getPropertyValue('display') === 'none');
  ok(!hidden && base.some(([, sel, st]) => sel === '.v3 .cc-ar__couv' && st.getPropertyValue('aspect-ratio').replace(/\s/g, '') === '16/9') && base.some(([, sel, st]) => /cc-couv-img/.test(sel) && st.getPropertyValue('object-fit') === 'cover')
    && wide.some(([, , st]) => st.getPropertyValue('aspect-ratio').replace(/\s/g, '') === '8/5'),
  `9 couverture d'article jamais masquée à l'écran : 16:9 recadrée sous 768 px, 8:5 au-delà (v3/lire.css)`);
  const B = await boot('fr', ARTS[0], { wide: false }), c = B.$('#main .cc-ar__couv img.cc-couv-img');
  const order = c && [...B.$('#main .cc-ar__tete-in').children].map(e => e.className.split(' ')[0]).join();
  ok(!!c && order === 'cc-stack,cc-ar__couv', `9 téléphone : la couverture suit le titre et le chapô dans l'en-tête de l'article (${order})`);
  ALL_ERR.push(...B.errors); B.w.close();
  const st = ARTS.filter(a => !/cc-ar__couv[^>]*>\s*<img class="cc-couv-img"/.test(rd('fr/' + a + '/index.html')) && !/cc-couv-img/.test(rd('fr/' + a + '/index.html')));
  ok(!st.length, `9 pages statiques des ${ARTS.length} articles : couverture présente (même feuille v3/lire.css) ${st.join(', ')}`);
}

/* ====================================================================== 10. feuilles chargées à la demande : pas de style qui dépend des pages déjà vues */
{
  /* une feuille chargée pour une page reste dans le document : pro.css (Contact, Mentions, Confidentialité) gardait un bloc d'avant
     la V3 (« :root .kicker », couvertures sépia, liens .more) et des règles de fiches et du glossaire, qui changeaient l'étiquette du quiz,
     des outils et des jeux après une visite de ces pages. Elle ne doit plus viser que les classes que pro.js écrit (impression à part). */
  const css = rd('pro.css').replace(/@media print\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, ''), js = rd('pro.js');
  const cls = [...new Set([...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-z][\w-]*)(?![\w-]*\()/gi)].map(m => m[1]))].filter(k => !/^(css|js)$/.test(k));
  const foreign = cls.filter(k => !js.includes(k));
  ok(cls.length > 20 && !foreign.length && !/:root\s*(:not\([^)]*\)\s*)?\.kicker|\.more\[|ph-pic|art-cover/.test(css), `10 pro.css : ${cls.length} classes, toutes écrites par pro.js (plus de règle globale ni de fiche ou de glossaire) ${foreign.join(', ')}`);
  /* état vide du glossaire : même encadré que dans les univers, qu'on arrive ou non par #comprendre */
  ok(/\.v3 \.cc-gl__corps \.cc-u-vide \{[^}]*dashed/.test(rd('v3/lire.css')), '10 glossaire : « aucun résultat » stylé par v3/lire.css (avant : seulement si v3/univers.css avait été chargée par une autre page)');
}

/* ====================================================================== 11. pages statiques : mêmes libellés que l'application */
{
  /* tools/static/build.mjs : cartes du sommaire et lien des pages d'outil et de jeu = « Ouvrir l'outil » / « Jouer » comme les cartes de
     l'application (avant : « Ouvrir » pour les deux, « Lancer le jeu ») ; lien du flux du pied de page = libellé de l'application */
  const B = rd('tools/static/build.mjs'), get = (lang, k) => (new RegExp(`${lang}: \\{[\\s\\S]*?\\b${k}: '([^']*)'`).exec(B) || [])[1];
  const spaFeed = { fr: /fFeed:'([^']*)'/.exec(rd('app.js'))[1], en: /fFeed:'([^']*)'/.exec(rd('data-en.js'))[1] };
  const want = { fr: ['Ouvrir l’outil', 'Jouer'], en: ['Open the tool', 'Play'] }, bad = [];
  for (const l of ['fr', 'en']) {
    if (get(l, 'openTool') !== want[l][0] || get(l, 'openGame') !== want[l][1]) bad.push(`${l} ${get(l, 'openTool')} / ${get(l, 'openGame')}`);
    if (get(l, 'fFeed') !== spaFeed[l]) bad.push(`${l} flux « ${get(l, 'fFeed')} » ≠ « ${spaFeed[l]} »`);
  }
  if (!/group\('outils', 'tool', t\.tool, t\.openTool\)/.test(B) || !/group\('jeux', 'game', t\.game, t\.openGame\)/.test(B) || !/'feed-en\.xml'\), t\.fFeed\]/.test(B)) bad.push('emploi des libellés');
  ok(!bad.length, `11 générateur des pages statiques : « ${want.fr.join(' », « ')} » / « ${want.en.join(' », « ')} » et libellé du flux comme l'application ${bad.join(' ; ')}`);
}

/* ====================================================================== 12. titres des pages de jeu = titres des pages d'outil */
{
  const J = rd('v2/jeu.css'), O = rd('v3/outil.css');
  const h2o = (/\.cc-outil \.c-t6-h2 \{[^}]*font: ([^;]+);/.exec(O) || [])[1], h2j = (/\.v2 \.c-g7-s h2 \{[^}]*font: ([^;]+);/.exec(J) || [])[1];
  const mob = (/@media \(max-width: 767px\) \{([\s\S]*?)\n\}/.exec(J) || [])[1] || '';
  ok(/\.v2 \.c-g7-h1 \{[^}]*font-size: var\(--fs-h1\)/.test(J) && !!h2o && h2o === h2j && !/c-g7-s h2[^{]*\{[^}]*font-size/.test(mob) && /\.v2 \.c-g7-h1 \{ font-size: var\(--fs-24\); \}/.test(mob),
    `12 pages de jeu : h1 à la taille des titres V3 (--fs-h1, comme les outils ; 24 px sous 768 px pour garder « Jouer » dans le premier écran, qa/f7-check.mjs), titres de section « Fin de partie » et « Contenus liés » comme ceux des outils (${h2j})`);
}

/* ====================================================================== 8. poids */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const T = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
  const start = T.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1]);
  const base = gz('index.html') + [...css, ...start].reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base; const seen = new Set();
    for (const t of T) {
      if (!/text\/x-lazy/.test(t)) continue;
      const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
      if (!((rs && fits(rs, h)) || (af && fits(af, h))) || (dl && dl !== l)) continue;
      k += gz(/src="([^"?]+)/.exec(t)[1]);
      for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); }
    }
    if (h !== 'accueil') k += gz('v3/lateral.js') + gz('v3/lateral.css');
    if (/^jeu-/.test(h) && fs.existsSync(path.join(dir, `v3/jsc/${h}.js`))) k += gz(`v3/jsc/${h}.js`);
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  let tmp = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p8-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); } catch { tmp = null; }
  if (!tmp) note(`8 ${BASE} indisponible : poids non comparés`);
  else {
    const before = opener(tmp), after = opener(ROOT), heavy = []; let up = 0, down = 0;
    const R = [...new Set(ROUTES.map(r => r.split('/')[0]).filter(r => !NF.has(r)))];
    for (const r of R) for (const l of ['fr', 'en']) { if (r === 'jeu-maison') continue; /* phase 6 : nouveau jeu, sans page à la base (budget dans qa/p6-maison-check.mjs) */ const b = before(r, l), a = after(r, l), x = a / b - 1; up = Math.max(up, x); down = Math.min(down, x); if (a > b * (/^jeu-(cesar|bits)$/.test(r) ? 1.08 : 1.005) /* phase 6 (renforts) : histogramme de César et exercice du masque de Bits à bits, ces deux pages au plus +8 % (brief de la phase 6, qa/p6-renforts-check.mjs § 5) */) heavy.push(`${r} ${l} +${(x * 100).toFixed(2)} %`); }
    const gz = (dir, f) => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
    const s404 = [gz(tmp, '404.html'), gz(ROOT, '404.html')];
    ok(!heavy.length, `8 poids à l'ouverture (gzip 9, ${R.length} routes × FR et EN) : aucune page plus lourde de plus de 0,5 % que ${BASE} (hausse la plus forte ${(up * 100).toFixed(2)} %, baisse la plus forte ${(down * 100).toFixed(2)} %) ${heavy.join(', ')}`);
    for (const r of ['accueil', 'pratiquer', 'jeu-mot', 'jeu-phishing', 'outil-mdp', 'article-reperer-phishing']) note(`8 ${r} FR ${before(r, 'fr')} → ${after(r, 'fr')} o ; EN ${before(r, 'en')} → ${after(r, 'en')} o`);
    note(`8 404.html seul : ${s404[0]} → ${s404[1]} o gzip (pied de page et barre du bas ajoutés ; feuilles inchangées)`);
    ok(s404[1] - s404[0] < 900, `8 404.html : +${s404[1] - s404[0]} o gzip pour la coque complète (moins de 900 o)`);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

ok(!ALL_ERR.length, `aucune erreur JS ${[...new Set(ALL_ERR)].slice(0, 4).join(' | ')}`);
console.log(fail ? `✗ ${fail} contrôle(s) en échec` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
