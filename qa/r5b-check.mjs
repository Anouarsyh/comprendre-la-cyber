/* Contrôle du lot R5-b « quiz et glossaire : une langue à la fois » (19 déc. 2026).
   Usage : node qa/r5b-check.mjs [dossier du site]
   Avant ce lot, quiz.js et glossaire.js portaient les textes des DEUX langues ; ils sont maintenant séparés en
   quiz.js (code) + quiz-fr.js / quiz-en.js (questions) et glossaire.js (code, liens, options) + glossaire-fr.js /
   glossaire-en.js (termes). lazy.js ne charge que les fichiers data-lang de la langue affichée.
   0. index.html : balises inertes des quatre fichiers de données (data-lang, data-ready, routes, ?v= commun), placées
      après leur module ; fichiers sans requête réseau ni adresse externe, qui ne créent rien d'autre que CY.QZ.xx / CY.GL.xx
   1. textes : mêmes articles et mêmes termes en FR et en EN ; questions, réponses, explications et termes identiques
      au commit BASE (avant le lot), valeur par valeur et dans le même ordre (si l'historique git est disponible)
   2. comme un vrai navigateur (jsdom + chargeur de fichiers : les balises « text/x-lazy » restent inertes jusqu'au besoin),
      en FR puis en EN :
      - accueil : aucun fichier du quiz ni du glossaire ;
      - article : quiz.js, glossaire.js et les données de SA langue seulement ; quiz et termes cliquables affichés ;
      - changement de langue (bouton de l'en-tête) sur l'article : les données de l'autre langue se chargent, le quiz
        et les termes sont redessinés dans l'autre langue ; puis page #glossaire dans l'autre langue, et retour ;
      - page #glossaire ouverte directement : glossaire.js et sa langue, sans le quiz ; page #articles : sans données ;
      - recherche ouverte depuis l'accueil : glossaire de la langue affichée seulement, index de recherche identique ;
      - aucune requête réseau, aucune erreur JavaScript.
   3. aucun changement visible : le contenu de #main (articles avec quiz, page #glossaire hors en-tête de page refait au lot R7, avant et après un changement
      de langue) et l'index de la recherche sont identiques, caractère pour caractère, à ceux du commit BASE rendus
      de la même façon (si l'historique git est disponible).
   Quand un lot modifiera volontairement une question ou un terme, remplacer BASE par le commit qui précède ce lot. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import vm from 'node:vm';

const BASE = 'a75ae48';   // refonte-r5 avant le lot (accueil refait), dernier état où quiz.js et glossaire.js portaient les deux langues
const ORIGIN = 'https://x.test';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const atBase = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${BASE}:${f}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString(); } catch { return null; } };
const html = rd('index.html');
const DATA = { quiz: ['quiz-fr.js', 'quiz-en.js'], glossaire: ['glossaire-fr.js', 'glossaire-en.js'] };
const ALL6 = ['quiz.js', 'glossaire.js', ...DATA.quiz, ...DATA.glossaire];

/* ====================================================================== 0. balises et fichiers */
{
  const tags = [...html.matchAll(/<script src="([^"?]+)\?v=([^"]+)"[^>]*><\/script>/g)].map(m => ({ f: m[1], v: m[2], s: m[0], i: m.index }));
  const tag = f => tags.find(t => t.f === f);
  const vers = new Set(tags.map(t => t.v));
  ok(ALL6.every(tag) && vers.size === 1, `0 index.html : balises des 6 fichiers présentes, même ?v= que tous les scripts (${[...vers].join(', ')})`);
  const want = {
    'quiz-fr.js': ['article-*', null, 'fr', 'CY.QZ.fr', 'quiz.js'], 'quiz-en.js': ['article-*', null, 'en', 'CY.QZ.en', 'quiz.js'],
    'glossaire-fr.js': ['glossaire article-*', 'search mot', 'fr', 'CY.GL.fr', 'glossaire.js'], 'glossaire-en.js': ['glossaire article-*', 'search mot', 'en', 'CY.GL.en', 'glossaire.js']
  };
  /* lot F7 : les termes du glossaire sont aussi demandés par le Mot mystère du jour, en fin de partie (data-need « mot ») */
  const attr = (s, a) => (new RegExp(` ${a}="([^"]*)"`).exec(s) || [])[1] || null;
  const bad = Object.entries(want).filter(([f, [routes, need, lang, ready, code]]) => {
    const t = tag(f), c = tag(code);
    return !t || !c || attr(t.s, 'type') !== 'text/x-lazy' || attr(t.s, 'data-routes') !== routes || attr(t.s, 'data-need') !== need
      || attr(t.s, 'data-lang') !== lang || attr(t.s, 'data-ready') !== ready || attr(t.s, 'data-css') !== null || t.i < c.i;
  }).map(([f]) => f);
  ok(!bad.length, `0 balises inertes des données : routes (quiz : article-* ; glossaire : glossaire article-* et recherche), data-lang, data-ready, après leur module ${bad.join(' ')}`);
  /* lot F3 : la page #articles (catalogue v2) remplace le bandeau du glossaire par l'onglet « Glossaire » de Lire : glossaire.js n'y est plus chargé */
  /* lot F5 : glossaire.js porte v2/lire.css (page #glossaire au modèle v2) ; ses fonctions d'article sont dans glossaire-art.js.
     Lot 4 de la V3 : il porte aussi, en tête, les couches v2 (v2/tokens.css, v2/coque.css), qui ne sont plus chargées au démarrage (V3-22) */
  /* lot 5 de la V3 : glossaire.js porte v3/lire.css (page #glossaire et articles V3) */
  ok(/data-routes="glossaire article-\*" data-need="search" data-css="v3\/lire\.css" data-ready="CY\.GLOSSARY"/.test(tag('glossaire.js').s) && /data-routes="article-\*" data-ready="CY\.QUIZ"/.test(tag('quiz.js').s),
    '0 balises de quiz.js et glossaire.js : glossaire.js sur #glossaire, les articles et la recherche (plus sur #articles, lot F3)');
  const net = ALL6.filter(f => /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\(|https?:\/\//.test(rd(f)));
  ok(!net.length, `0 les 6 fichiers : aucune requête réseau, aucune adresse externe ${net.join(' ')}`);
  /* un fichier de données ne crée que CY.QZ.xx ou CY.GL.xx */
  const extra = [];
  for (const f of [...DATA.quiz, ...DATA.glossaire]) {
    const ctx = { CY: {} }; ctx.window = ctx; vm.createContext(ctx);
    const before = Object.keys(ctx);
    vm.runInContext(rd(f), ctx, { filename: f });
    const [, k, l] = /^(quiz|glossaire)-(fr|en)\.js$/.exec(f), K = k === 'quiz' ? 'QZ' : 'GL';
    if (Object.keys(ctx).join() !== before.join() || Object.keys(ctx.CY).join() !== K || Object.keys(ctx.CY[K]).join() !== l) extra.push(f);
  }
  ok(!extra.length, `0 fichiers de données : chacun crée seulement CY.QZ.fr, CY.QZ.en, CY.GL.fr ou CY.GL.en ${extra.join(' ')}`);
}

/* ====================================================================== 1. textes */
const load = (files, src) => { const ctx = { CY: {} }; ctx.window = ctx; vm.createContext(ctx); files.forEach(f => vm.runInContext(src(f), ctx, { filename: f })); return ctx.CY; };
const NEW = load([...DATA.quiz, ...DATA.glossaire], rd);
/* glossaire.js : la liste [id, liens, options] (A = lien vers un article) */
const listOf = src => { const m = /\nconst A = s => 'article-' \+ s;\nconst TERMS = (\[[\s\S]*?\n\]);\n/.exec(src); return m ? vm.runInNewContext(`const A = s => 'article-' + s; ${m[1]}`) : null; };
const SKEL = listOf(rd('glossaire.js'));
{
  const qf = Object.keys(NEW.QZ.fr), qe = Object.keys(NEW.QZ.en), ids = SKEL ? SKEL.map(x => x[0]) : [];
  ok(qf.length >= 16 && qf.join() === qe.join() && qf.every(s => NEW.QZ.fr[s].length === 3 && NEW.QZ.en[s].length === 3 && NEW.QZ.fr[s].every((q, i) => q[1] === NEW.QZ.en[s][i][1])),
    `1 quiz : ${qf.length} articles, les mêmes en FR et en EN, 3 questions chacun, bonnes réponses aux mêmes places`);
  ok(SKEL && ids.length >= 60 && new Set(ids).size === ids.length && ids.join() === Object.keys(NEW.GL.fr).join() && ids.join() === Object.keys(NEW.GL.en).join()
    && SKEL.every(x => x.length === 2 || (x.length === 3 && x[2] === 'n')),
    `1 glossaire : ${ids.length} termes, mêmes identifiants et même ordre dans glossaire.js, glossaire-fr.js et glossaire-en.js`);
  const oq = atBase('quiz.js'), og = atBase('glossaire.js');
  if (oq && og) {
    const Q = vm.runInNewContext('(' + /\nconst Q = (\{[\s\S]*?\n\});\n/.exec(oq)[1] + ')');
    const now = Object.fromEntries(qf.map(s => [s, { fr: NEW.QZ.fr[s], en: NEW.QZ.en[s] }]));
    ok(JSON.stringify(now) === JSON.stringify(Q), `1 quiz : questions, réponses et explications identiques à ${BASE} (FR et EN, même ordre)`);
    const T = listOf(og);
    /* phase 6 : les mots correctif et règle 3-2-1 renvoient aussi vers Ma maison numérique (qa/p6-maison-check.mjs) : lien retiré avant comparaison */
    const back = SKEL.map(([id, links0, opt]) => { const links = links0.filter(l => l !== 'jeu-maison'); return opt ? [id, links, NEW.GL.fr[id], NEW.GL.en[id], opt] : [id, links, NEW.GL.fr[id], NEW.GL.en[id]]; });
    ok(T && JSON.stringify(back) === JSON.stringify(T), `1 glossaire : noms, autres noms, définitions, liens et options identiques à ${BASE} (FR et EN, même ordre)`);
  } else note(`1 historique git absent : textes non comparés à ${BASE}`);
}

/* ====================================================================== 2. navigateur */
async function boot(dir, lang, hash = 'accueil') {
  const errors = [], net = [], got = [];
  class Loader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin !== ORIGIN) { net.push('ressource ' + url); return null; }
      got.push(u.pathname.slice(1));
      if (/\.css$/.test(u.pathname)) { const p = Promise.resolve(Buffer.from('')); p.abort = () => {}; return p; }
      const f = path.join(dir, decodeURIComponent(u.pathname));
      if (!fs.existsSync(f)) { errors.push('fichier introuvable ' + u.pathname); return null; }
      const p = Promise.resolve(fs.readFileSync(f)); p.abort = () => {}; return p;
    }
  }
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = (e.detail && e.detail.message) || e.message || String(e); if (!/navigation|getContext|Could not parse CSS|HTMLMediaElement/i.test(m)) errors.push(m); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  let seed = 20261219;
  const dom = new JSDOM(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), {
    url: `${ORIGIN}/index.html#${hash}`, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      /* contexte 2D factice (animation de l'accueil) : garde les valeurs écrites, fonctions vides pour le dessin */
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + String(u && u.url || u)); return Promise.reject(new w.TypeError('hors ligne')); };
      w.XMLHttpRequest = class { open(m, u) { net.push('xhr ' + u); } send() {} setRequestHeader() {} abort() {} };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.WebSocket = class { constructor(u) { net.push('websocket ' + u); } close() {} send() {} };
      w.EventSource = class { constructor(u) { net.push('eventsource ' + u); } close() {} };
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.requestAnimationFrame = () => 0; w.cancelAnimationFrame = () => {};
      w.Worker = class { postMessage() {} terminate() {} addEventListener() {} removeEventListener() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); }; w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); }; }
      if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
      w.addEventListener('unhandledrejection', e => errors.push('rejet : ' + String(e.reason && e.reason.stack || e.reason)));
    }
  });
  const w = dom.window, main = () => w.document.getElementById('main');
  await new Promise(r => w.addEventListener('load', r));
  const settle = async () => { await sleep(20); for (let i = 0; i < 300 && main().hasAttribute('aria-busy'); i++) await sleep(10); await sleep(40); };
  await settle();
  const go = async r => { w.location.hash = '#' + r; await sleep(5); await settle(); };
  const lang_ = async l => { w.document.querySelector(`#lang button[data-l="${l}"]`).click(); for (let i = 0; i < 300 && w.CY.LANG !== l; i++) await sleep(10); await settle(); };
  const has = f => got.includes(f);
  return { w, d: w.document, main, go, lang_, settle, has, got, errors, net };
}
/* termes du glossaire et quiz tels qu'affichés, pour comparer aux données (espaces insécables de la typographie ramenés à l'espace) */
const sp = s => String(s).replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
function quizShown(d) { return [...d.querySelectorAll('#main .qz fieldset.qz-q')].map(f => [sp(f.querySelector('.qz-t').textContent), ...[...f.querySelectorAll('.qz-ot')].map(o => sp(o.textContent))]); }
const quizData = (l, slug) => NEW.QZ[l][slug].map(q => [sp(q[0]), ...q.slice(2).map(o => sp(o[0]))]);
async function popOf(B) {   // ouvre la définition du premier terme cliquable de l'article
  const t = B.d.querySelector('#main .gl-term[data-gl]'); if (!t) return null;
  t.click(); await sleep(10);
  const p = B.d.querySelector('.gl-pop'), r = p && { id: t.dataset.gl, name: sp(p.querySelector('strong').textContent), def: sp(p.querySelector('p').textContent) };
  t.click(); await sleep(10);
  return r;
}
const popOk = (l, p) => !!p && NEW.GL[l][p.id] && p.name === sp(NEW.GL[l][p.id][0]) && p.def === sp(NEW.GL[l][p.id][2]);
/* lot F5 : une carte de terme commence par son thème (.c-gl-th) quand il en a un */
const glOk = (B, l) => { const e = [...B.d.querySelectorAll('#main .gl-e')]; return e.length === SKEL.length && e.every(x => { const v = NEW.GL[l][x.id.slice(3)]; return v && sp(x.querySelector('dt').textContent) === sp(v[0]) && sp(x.querySelector('dd > p:not(.c-gl-th)').textContent) === sp(v[2]); }); };

const SLUG = Object.keys(NEW.QZ.fr)[0];
for (const L of ['fr', 'en']) {
  const O = L === 'fr' ? 'en' : 'fr';
  const B = await boot(ROOT, L);
  ok(!ALL6.some(B.has), `2 ${L} accueil : ni quiz ni glossaire chargés (${B.got.filter(f => ALL6.includes(f)).join(', ') || 'aucun'})`);
  await B.go('article-' + SLUG);
  ok(B.has('quiz.js') && B.has(`quiz-${L}.js`) && B.has('glossaire.js') && B.has(`glossaire-${L}.js`) && !B.has(`quiz-${O}.js`) && !B.has(`glossaire-${O}.js`),
    `2 ${L} article : quiz.js, quiz-${L}.js, glossaire.js, glossaire-${L}.js chargés ; rien de l'autre langue (${B.got.filter(f => ALL6.includes(f)).join(', ')})`);
  ok(JSON.stringify(quizShown(B.d)) === JSON.stringify(quizData(L, SLUG)), `2 ${L} article : les 3 questions et leurs réponses affichées en ${L}`);
  const p1 = await popOf(B);
  ok(popOk(L, p1) && B.d.querySelectorAll('#main .gl-term[data-gl]').length >= 1, `2 ${L} article : termes cliquables, définition en ${L} (${p1 && p1.name})`);
  /* changement de langue sur l'article */
  await B.lang_(O);
  ok(B.w.CY.LANG === O && B.has(`quiz-${O}.js`) && B.has(`glossaire-${O}.js`) && B.w.location.hash === '#article-' + SLUG, `2 ${L} → ${O} sur l'article : quiz-${O}.js et glossaire-${O}.js chargés au changement de langue`);
  ok(JSON.stringify(quizShown(B.d)) === JSON.stringify(quizData(O, SLUG)) && B.d.querySelectorAll('#main .qz').length === 1, `2 ${L} → ${O} : le quiz est redessiné en ${O}, une seule fois`);
  const p2 = await popOf(B);
  ok(popOk(O, p2), `2 ${L} → ${O} : termes cliquables, définition en ${O} (${p2 && p2.name})`);
  await B.go('glossaire');
  ok(glOk(B, O) && B.w.CY.GLOSSARY.count() === SKEL.length, `2 ${L} → ${O} : page #glossaire, ${SKEL.length} termes en ${O}`);
  const n0 = B.got.length;
  await B.lang_(L);
  ok(glOk(B, L) && B.got.length === n0, `2 ${O} → ${L} : page #glossaire redessinée en ${L}, sans nouveau téléchargement`);
  await B.go('article-' + SLUG);
  ok(JSON.stringify(quizShown(B.d)) === JSON.stringify(quizData(L, SLUG)) && popOk(L, await popOf(B)), `2 ${O} → ${L} : retour à l'article, quiz et termes en ${L}`);
  ok(!B.net.length && !B.errors.length, `2 ${L} parcours : aucune requête réseau, aucune erreur ${[...B.net, ...B.errors].slice(0, 3).join(' | ')}`);
  B.w.close();

  /* page #glossaire et page #articles ouvertes directement */
  const G = await boot(ROOT, L, 'glossaire');
  ok(glOk(G, L) && G.has('glossaire.js') && G.has(`glossaire-${L}.js`) && !G.has(`glossaire-${O}.js`) && !G.has('quiz.js') && !G.has(`quiz-${L}.js`),
    `2 ${L} #glossaire : glossaire.js et glossaire-${L}.js seulement (${G.got.filter(f => ALL6.includes(f)).join(', ')})`);
  await G.go('articles');
  ok(!!G.d.querySelector('#main .c-tabl a[href="#glossaire"]'), `2 ${L} #articles : onglet « Glossaire » de Lire (lot F3, à la place du bandeau)`);
  G.w.close();
  const A = await boot(ROOT, L, 'articles');
  ok(!!A.d.querySelector('#main .c-tabl a[href="#glossaire"]') && !A.has('glossaire.js') && !A.has(`glossaire-${L}.js`) && !A.has(`glossaire-${O}.js`), `2 ${L} #articles ouverte directement : onglet « Glossaire », ni glossaire.js ni les termes (inutiles sur cette page, lot F3)`);
  ok(!A.net.length && !A.errors.length && !G.net.length && !G.errors.length, `2 ${L} #glossaire et #articles : aucune requête réseau, aucune erreur`);
  A.w.close();

  /* recherche depuis l'accueil */
  const S = await boot(ROOT, L);
  S.d.getElementById('srch-btn').click();
  for (let i = 0; i < 200 && !S.has(`glossaire-${L}.js`); i++) await sleep(10);
  await sleep(50);
  const gp = S.w.CY.PAGES().find(p => p[0] === 'glossaire');
  ok(S.has('glossaire.js') && S.has(`glossaire-${L}.js`) && !S.has(`glossaire-${O}.js`) && gp && gp[3].includes(NEW.GL[L][SKEL[0][0]][2].slice(0, 40).replace(/ :/g, L === 'fr' ? '\u00a0:' : ' :')),
    `2 ${L} recherche : glossaire.js et glossaire-${L}.js chargés à l'ouverture, termes en ${L} dans l'index`);
  ok(!S.net.length && !S.errors.length, `2 ${L} recherche : aucune requête réseau, aucune erreur ${[...S.net, ...S.errors].slice(0, 3).join(' | ')}`);
  S.w.close();
}

/* ====================================================================== 3. rendu identique au commit BASE */
{
  let tmp = null;
  try {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'r5b-base-'));
    execFileSync('bash', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, '_', ROOT, BASE, tmp], { stdio: ['ignore', 'ignore', 'ignore'] });
  } catch { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); tmp = null; }
  if (!tmp) note(`3 historique git absent : rendu non comparé à ${BASE}`);
  else {
    const slugs = Object.keys(NEW.QZ.fr);
    for (const L of ['fr', 'en']) {
      const O = L === 'fr' ? 'en' : 'fr';
      /* page #glossaire : depuis le lot R7, l'en-tête de page (surtitre « Comprendre · Lexique », classes du conteneur) suit le
         design system ; on compare donc, caractère pour caractère, tout ce qui porte le contenu : h1, chapô, fil d'Ariane,
         chaque entrée (HTML complet), l'index des lettres, le champ et son étiquette, le compteur, le message « aucun terme » et la note */
      /* lot F5 : article et glossaire refaits au modèle v2 (gabarit, en-tête, cartes) : on compare le contenu, plus le balisage :
         texte du corps de l'article, questions et réponses du quiz ; termes du glossaire (nom, définition, autres noms, liens), h1 et note ;
         dans l'index de recherche, les entrées du glossaire et des articles (memo.js n'est plus chargé sur les articles) */
      const bodyTxt = m => { const c = m.querySelector('.c-ar-corps'); if (c) { const k = c.cloneNode(true); k.querySelectorAll('.c-co-def, .c-co-k').forEach(x => x.remove()); return sp(k.textContent); }
        const a = m.querySelector('article.art'); return a ? sp([...a.children].filter(x => /^(P|H2|OL|UL|BLOCKQUOTE)$/.test(x.tagName)).map(x => x.textContent).join(' ')) : ''; };
      const artSnap = m => JSON.stringify([bodyTxt(m), quizShown(m.ownerDocument)]);
      const glSnap = m => JSON.stringify([sp((m.querySelector('h1') || {}).textContent || ''), sp((m.querySelector('.gl-note') || {}).textContent || ''),
        [...m.querySelectorAll('.gl-e')].map(e => [e.id, sp(e.querySelector('dt').textContent), sp(e.querySelector('dd > p:not(.c-gl-th)').textContent), sp((e.querySelector('.gl-also') || {}).textContent || ''), [...e.querySelectorAll('.gl-more a')].map(x => x.getAttribute('href')).filter(h => h !== '#jeu-maison' /* phase 6 : lien vers Ma maison numérique (correctif, règle 3-2-1), qa/p6-maison-check.mjs */).sort()])]);   /* lot 5 de la V3 : liens rangés en « À lire » puis « En pratique » : on compare l'ensemble des liens */
      const idxSnap = P => JSON.stringify(P.filter(x => x[0] === 'glossaire' || /^article-/.test(x[0])));
      const snap = async dir => {
        const B = await boot(dir, L), out = [];
        for (const s of slugs) { await B.go('article-' + s); out.push(artSnap(B.main())); }
        await B.go('glossaire'); out.push(glSnap(B.main()));
        out.push(idxSnap(B.w.CY.PAGES()));
        await B.go('article-' + slugs[1]); await B.lang_(O); out.push(artSnap(B.main()));
        await B.go('glossaire'); out.push(glSnap(B.main()));
        out.push(idxSnap(B.w.CY.PAGES()));
        const errs = [...B.net, ...B.errors]; B.w.close();
        return { out, errs };
      };
      /* lot 0 (23 déc.) : descriptions de jeux corrigées (nombre de messages du jeu Phishing, contextes de Vérifier avant d'agir) ; on les ramène au texte d'avant */
      const LOT0 = [['Treize messages en niveau Débutant (emails, SMS, QR code), neuf en niveau Pro : à vous de démasquer les faux.', 'Huit emails, à vous de démasquer les faux.'], ['Thirteen messages at Beginner level (emails, texts, a QR code), nine at Pro: spot the fakes.', 'Eight emails: spot the fakes.'],
        ['Deux contextes, Vie perso et Travail.', 'Deux niveaux, Vie perso et Travail.'], ['Two settings, Personal life and Work.', 'Two levels, Personal life and Work.'],
        /* 24 déc. : nouveaux cas du jeu Phishing (16 et 12 messages), même retour au texte d'avant */
        ['Seize messages en niveau Débutant (emails, SMS, QR code), douze en niveau Pro : à vous de démasquer les faux.', 'Huit emails, à vous de démasquer les faux.'], ['Sixteen messages at Beginner level (emails, texts, a QR code), twelve at Pro: spot the fakes.', 'Eight emails: spot the fakes.']];
      const forms = n => [n, n.replace(/ :/g, '&nbsp;:'), n.replace(/ :/g, '\u00a0:')];
      const unlot0 = x => LOT0.reduce((t, [n, o]) => forms(n).reduce((u, m) => u.split(m).join(o).split(JSON.stringify(m).slice(1, -1)).join(JSON.stringify(o).slice(1, -1)), t), x);
      /* lot F2 : le bas de page « Précédent / Contenu suivant » suit désormais le thème du contenu : hors comparaison */
      const unpager = x => x.replace(/<nav class="pager[^"]*"[\s\S]*?<\/nav>/g, "");
      /* lot F3 : « Pour aller plus loin » est calculé par thème (v2/fiches.js) et la page #glossaire reçoit les onglets de Lire : hors comparaison */
      const unrel = x => unpager(x).replace(/<section class="wrap related"[\s\S]*?<\/section>/g, '');
      const a = await snap(tmp), b = await snap(ROOT); a.out = a.out.map(unrel); b.out = b.out.map(unlot0).map(unrel);
      const diff = a.out.map((x, i) => x === b.out[i] ? -1 : i).filter(i => i >= 0);
      ok(a.out.length === b.out.length && !diff.length && !b.errs.length && !a.errs.length,
        `3 ${L} : #main identique à ${BASE} sur les ${slugs.length} articles à quiz, la page #glossaire, l'index de recherche, puis après passage en ${O} (article, glossaire, index) ${diff.slice(0, 5).join(' ')} ${[...a.errs, ...b.errs].slice(0, 2).join(' | ')}`);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
