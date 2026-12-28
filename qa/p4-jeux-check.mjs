/* Contrôle de la phase 4, jeux avancés (branche phase4/jeux-avances, base f2724e52 en production).
   Usage : node qa/p4-jeux-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne. jsdom n'a ni Web Animations ni
   canevas : Element.prototype.animate est remplacé par un enregistreur, getContext('2d') par un contexte factice qui compte ses ordres,
   IntersectionObserver par un observateur que le contrôle déclenche lui-même, Math.random par un tirage à graine fixe (parties rejouables).
   1. chargement : v3/jeu-scene.js (+ feuille) sur les seules pages de jeu, v3/jeu-fin.js (+ feuille, textes d'une seule langue) à la
      demande ; une scène par jeu (v3/jsc/<jeu>.js) ; CSP identique à f2724e52 ; aucun script ni gestionnaire en ligne ; ?v= unique,
      au moins 202612270200 (contrôle souple) ; sources : aucune requête, image, URL ni couleur en dur
   2. écran-titre sur les 21 jeux, FR et EN : boîte réservée dans l'en-tête, canevas décoratif dessiné, scène propre au jeu (21 scènes
      distinctes), bouton Pause (libellé FR / EN, aria-pressed, commun à toutes les scènes), « Jouer » toujours seule action principale
   3. « Jouer » : focus dans la zone, défilement doux (instantané en mouvement réduit), zone centrée quand elle tient dans l'écran,
      HUD et fin demandés ; la scène s'élance puis se repose
   4. arrêts : rien ne tourne avant l'IntersectionObserver ni hors écran, onglet caché, Pause, départ de la route
   5. mouvement réduit : image fixe, aucun bouton Pause, aucune boucle, aucune animation de HUD ni de score
   6. HUD unifié : sur chaque jeu qui a des compteurs, classe c-hud et sorte de compteur ; une valeur qui change s'anime (transform
      seulement) ; aucun élément ajouté dans la zone de jeu
   7. écran de fin sur les 21 jeux (fin provoquée par le gabarit, FR et EN) : score qui compte jusqu'à la valeur, bons réflexes (21 × 2
      langues, même nombre FR / EN), « Jeu suivant » vers le jeu suivant de la catégorie, « Rejouer » gardé ; record battu signalé
      (role="status") quand la clé de record du jeu change, jamais sinon
   8. règles et données intactes : fichiers des 21 jeux, de leurs textes et données identiques octet pour octet à f2724e52 (sauf les
      fichiers que les priorités 2 et 3 changent, vérifiés aux § 12 et 13) ; parties fixes rejouées (graine fixe, mêmes gestes) sur
      f2724e52 et sur la branche : mêmes états, scores, messages et records (les choix de mode ajoutés sont hors de l'état comparé)
   12. Lumi : niveaux 1 à 3 et physique identiques, parties rejouées identiques, niveau 4 atteignable, brouilleur (préavis, frappe,
       trois terminaux, porte) ; Faisceau : cœur rejoué à l'identique, rendu à 480 et 320 px et en mouvement réduit
   13. modes en plus (Morpion 4 × 4, Casse-code à 5 chiffres, Mémoire chrono), records à part décrits dans Confidentialité ;
       mise en scène des parties (transform et opacité seulement, rien en mouvement réduit)
   9. vignettes vivantes des catégories : phase 5, image animée autonome par carte (images/v5), plus de scène montée au survol ou au focus ;
      (l'image elle-même passe à son dessin final en mouvement réduit)
   10. aucune requête hors du site, aucune erreur JS
   11. poids à l'ouverture (gzip 9, méthode de qa/p4-outils-check.mjs, plus la scène du jeu demandée aussitôt) : pages de jeu ≤ +12 %,
       #jeux et catégories ≤ +3 %, accueil et autres pages ≤ +1 % par rapport à f2724e52 (phase 7 : couvertures, ± 0,5 % par rapport à la production dans qa/p7-couvertures-check.mjs) ; mesures
   NE MESURE PAS : le rendu réel (beauté, fluidité, lisibilité des scènes à l'écran), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';

const BASE = 'f2724e52';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'buffer', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const GAMES = ['jeu-lumi', 'jeu-faisceau', 'jeu-serpent', 'jeu-parefeu', 'jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits', 'jeu-memoire', 'jeu-mots-meles', 'jeu-mot', 'jeu-phishing', 'jeu-config', 'jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude', 'jeu-triage', 'jeu-attaque'];
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p4-jeux-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, BASEDIR], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });

/* ====================================================================== banc jsdom */
async function boot(dir, lang, hash, { store = {}, reduce = false, mobile = false, coarse = false, seed = 0, io = true, H = 900 } = {}) {
  const ORIGIN = 'https://jeux.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [], scrolls = [], A = [], IO = [], CTX = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      if (seed) { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || (mobile && /max-width:\s*(1023|767)/.test(q)) || (coarse && /pointer:\s*coarse/.test(q)) || (!mobile && /min-width:\s*1024/.test(q)), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      Object.defineProperty(w, 'innerHeight', { value: H, configurable: true });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function (o) { scrolls.push([this.id, o && o.behavior, o && o.block]); };
      if (io) w.IntersectionObserver = class { constructor(cb, o) { this.cb = cb; this.o = o; this.els = new Set(); IO.push(this); } observe(e) { this.els.add(e); } unobserve(e) { this.els.delete(e); } disconnect() { this.els.clear(); this.dead = true; } fire(v = true) { const E = [...this.els].map(target => ({ target, isIntersecting: v })); if (E.length) this.cb(E, this); } };
      else delete w.IntersectionObserver;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.Element.prototype.animate = function (k, o) { const a = { el: this, k, o: typeof o === 'number' ? { duration: o } : (o || {}), st: 'running', play() { this.st = 'running'; }, pause() { this.st = 'paused'; }, cancel() { this.st = 'idle'; }, finish() { this.st = 'finished'; }, onfinish: null }; A.push(a); return a; };
      const fake = c => { const o = { canvas: c, n: 0, fills: 0 }; CTX.push(o); return new Proxy(o, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return (...a) => { t.n++; if (/^fill/.test(k)) t.fills++; }; }, set(t, k, v) { t[k] = v; return true; } }); };
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.Worker = undefined; w.print = () => {};
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  await sleep(150);
  const B = { w, d, errors, net, scrolls, A, IO, CTX, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
  B.go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(40); if (w.CY.here() === h.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(150); };
  return B;
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const ptr = (w, el, type, pointerType = 'mouse', rel = null) => { const E = w.PointerEvent || w.MouseEvent, e = new E(type, { bubbles: true, cancelable: true, relatedTarget: rel }); if (!('pointerType' in e) || e.pointerType !== pointerType) Object.defineProperty(e, 'pointerType', { value: pointerType }); el.dispatchEvent(e); };
const external = net => net.filter(u => !u.startsWith('local '));
const ioOf = (B, el) => B.IO.filter(o => !o.dead && o.els.has(el));
const until = async (f, n = 60, ms = 25) => { for (let i = 0; i < n; i++) { if (f()) return true; await sleep(ms); } return !!f(); };
const idx = rd('index.html'), v404 = rd('404.html');
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];

/* ====================================================================== 1. chargement, sources */
{
  const t1 = tagOf('v3/jeu-scene.js'), t2 = tagOf('v3/jeu-fin.js'), t3 = tagOf('v3/jeu-fin-fr.js'), t4 = tagOf('v3/jeu-fin-en.js');
  ok(/type="text\/x-lazy"/.test(t1) && /data-routes="jeu-\*"/.test(t1) && /data-need="jscene"/.test(t1) && /data-css="v3\/jeu-scene\.css"/.test(t1) && /data-ready="CY\.JSC"/.test(t1) && idx.indexOf(t1) > idx.indexOf(tagOf('v2/jeu.js')),
    '1 v3/jeu-scene.js (+ v3/jeu-scene.css) sur les seules pages de jeu, après le gabarit v2/jeu.js, et à la demande (vignettes)');
  ok([t2, t3, t4].every(t => /type="text\/x-lazy"/.test(t) && /data-need="jfin"/.test(t) && !/data-routes|data-after/.test(t)) && /data-css="v3\/jeu-fin\.css"/.test(t2) && /data-lang="fr"/.test(t3) && /data-lang="en"/.test(t4),
    '1 v3/jeu-fin.js (+ feuille) et ses textes (une seule langue) seulement à la demande : clic sur « Jouer », premier geste dans la zone, fin de partie');
  const sc = GAMES.filter(id => fs.existsSync(path.join(ROOT, `v3/jsc/${id}.js`)) && new RegExp(`CY\\.JSC\\.def\\('${id}'`).test(rd(`v3/jsc/${id}.js`)));
  ok(sc.length === 21 && fs.readdirSync(path.join(ROOT, 'v3/jsc')).length === 22 && /CY\.JSC\.def\('jeu-maison'/.test(rd('v3/jsc/jeu-maison.js')), `1 une scène d'écran-titre par jeu : v3/jsc/<jeu>.js (${sc.length} / 21, plus Ma maison numérique de la phase 6, contrôlée par qa/p6-maison-check.mjs)`);
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1], o1 = gitShow(BASE, 'index.html'), o2 = gitShow(BASE, '404.html');
  ok(csp(idx) && (!o1 || csp(o1.toString()) === csp(idx)) && (!o2 || csp(o2.toString()) === csp(v404)) && !/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), `1 CSP d'index.html et de 404.html identiques à ${BASE}, aucun script ni gestionnaire en ligne`);
  const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(vAll.length && vAll.every(v => v === vAll[0]) && +vAll[0] >= 202612270200, `1 ?v= unique dans index.html et 404.html, au moins 202612270200 (${vAll[0]})`);
  const SRC = ['v3/jeu-scene.js', 'v3/jeu-fin.js', 'v3/jeu-fin-fr.js', 'v3/jeu-fin-en.js', 'v3/jeu-scene.css', 'v3/jeu-fin.css', ...GAMES.map(id => `v3/jsc/${id}.js`)].map(f => [f, rd(f).replace(/\/\*[\s\S]*?\*\//g, '')]);
  const bad = SRC.filter(([f, s]) => /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image|<img|url\(|https?:\/\/|import\(|sessionStorage|#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|\son[a-z]+=|eval\(|new Function/i.test(s)).map(([f]) => f);
  const S = rd('v3/jeu-scene.js');
  ok(!bad.length && /new IntersectionObserver\(/.test(S) && /'visibilitychange'/.test(S) && /isConnected/.test(S) && /prefers-reduced-motion: reduce/.test(S) && !/addEventListener\('scroll'/.test(S) && !/setItem\(/.test(S + rd('v3/jeu-fin.js')),
    `1 sources : aucune requête, image, URL ni couleur en dur, aucune écriture dans le stockage ; arrêt hors écran, onglet caché, départ de la route, mouvement réduit ; aucun écouteur de défilement ${bad.join(' ')}`);
}

/* ====================================================================== 2 à 5. écran-titre, « Jouer », arrêts, mouvement réduit */
const PAUSE = { fr: ['Mettre l’animation en pause', 'Relancer l’animation'], en: ['Pause the animation', 'Play the animation'] };
const sceneOf = (B, box) => (B.w.CY.JSC ? B.w.CY.JSC.scenes : []).find(s => s.box === box);
const ctxOf = (B, box) => { const c = box && box.querySelector('canvas'); return c && c.__c ? c.__c : { n: 0 }; };
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'jeu-lumi'), bad = [], fns = new Set();
  for (const id of GAMES) {
    if (id !== 'jeu-lumi') await B.go(id);
    const box = B.$('#g7 .c-g7-hd > .c-g7-ttl'), cv = box && box.querySelector('canvas'), pb = box && box.querySelector('button.c-jt-pause');
    if (!box || box.dataset.jt !== id || !cv || cv.getAttribute('aria-hidden') !== 'true') { bad.push(id + ' boîte'); continue; }
    await until(() => B.w.CY.JSC.R[id]);
    if (!B.w.CY.JSC.R[id]) bad.push(id + ' scène non chargée'); else fns.add(String(B.w.CY.JSC.R[id]));
    if (!pb || pb.type !== 'button' || pb.getAttribute('aria-label') !== PAUSE[lang][0] || pb.getAttribute('aria-pressed') !== 'false') bad.push(id + ' Pause');
    if (B.$$('#main .c-cta').length !== 1 || !B.$('#main .c-cta[data-g7-play]')) bad.push(id + ' action principale');
    const n0 = ctxOf(B, box).n; await sleep(120);
    if (box.dataset.jtOn !== '0' || ctxOf(B, box).n !== n0 || !(n0 > 20)) bad.push(`${id} avant l'IntersectionObserver : image fixe attendue (${n0} ordres, jtOn ${box.dataset.jtOn})`);
    ioOf(B, box).forEach(o => o.fire(true)); await sleep(150);
    if (box.dataset.jtOn !== '1' || !(ctxOf(B, box).n > n0 + 40)) bad.push(id + ' animation à l\'écran');
  }
  ok(!bad.length && fns.size === 21, `2 ${lang} écran-titre sur les 21 jeux : boîte dans l'en-tête, canevas décoratif dessiné, scène propre au jeu (${fns.size} scènes distinctes), Pause (« ${PAUSE[lang][0]} », aria-pressed), « Jouer » seule action principale ${bad.slice(0, 6).join(' | ')}`);
  /* Pause commune, onglet caché, hors écran, départ de la route */
  const box = B.$('#g7 .c-g7-ttl'), pb = box.querySelector('.c-jt-pause'), stops = [];
  click(B.w, pb); await sleep(60); let n = ctxOf(B, box).n; await sleep(120);
  if (pb.getAttribute('aria-pressed') !== 'true' || pb.getAttribute('aria-label') !== PAUSE[lang][1] || box.dataset.jtOn !== '0' || ctxOf(B, box).n !== n || !B.w.CY.JSC.paused) stops.push('Pause');
  click(B.w, pb); await sleep(120); if (box.dataset.jtOn !== '1') stops.push('reprise');
  Object.defineProperty(B.d, 'hidden', { value: true, configurable: true }); B.d.dispatchEvent(new B.w.Event('visibilitychange')); await sleep(40); n = ctxOf(B, box).n; await sleep(120);
  if (box.dataset.jtOn !== '0' || ctxOf(B, box).n !== n) stops.push('onglet caché');
  Object.defineProperty(B.d, 'hidden', { value: false, configurable: true }); B.d.dispatchEvent(new B.w.Event('visibilitychange')); await sleep(80);
  ioOf(B, box).forEach(o => o.fire(false)); await sleep(40); n = ctxOf(B, box).n; await sleep(120);
  if (box.dataset.jtOn !== '0' || ctxOf(B, box).n !== n) stops.push('hors écran');
  ioOf(B, box).forEach(o => o.fire(true)); await sleep(60);
  await B.go('jeux'); if (B.w.CY.JSC.scenes.length) stops.push('route quittée : ' + B.w.CY.JSC.scenes.length + ' scène(s)');
  ok(!stops.length, `4 ${lang} arrêts : Pause commune (libellé « ${PAUSE[lang][1]} », aria-pressed), onglet caché, hors écran, départ de la route ${stops.join(' | ')}`);
  ALL_ERR.push(...B.errors); if (external(B.net).length) ALL_ERR.push('requête ' + external(B.net)[0]);
  B.w.close();
}
/* « Jouer » */
for (const [lang, reduce] of [['fr', false], ['en', false], ['fr', true]]) {
  const B = await boot(ROOT, lang, 'jeu-memoire', { reduce }), bad = [];
  const z = B.$('#g7-zone'); z.getBoundingClientRect = () => ({ top: 1200, bottom: 1600, height: 400, left: 0, right: 800, width: 800 });
  const box = B.$('#g7 .c-g7-ttl'); ioOf(B, box).forEach(o => o.fire(true)); await sleep(80);
  const sc = sceneOf(B, box), a0 = B.A.length;
  if (B.net.some(u => /jeu-fin/.test(u))) bad.push('HUD et fin chargés avant « Jouer »');
  click(B.w, B.$('[data-g7-play]')); await until(() => B.w.CY.JFX && B.w.CY.JFIN && B.w.CY.JFIN[lang]);
  const ad = B.d.activeElement, sv = B.scrolls.filter(s => s[0] === 'g7-zone');
  if (!ad || !ad.closest('#g7-zone')) bad.push('focus');
  if (!sv.some(s => s[2] === 'center' && s[1] === (reduce ? 'auto' : 'smooth'))) bad.push('défilement ' + JSON.stringify(sv));
  if (!B.net.includes(`local v3/jeu-fin-${lang}.js`) || B.net.includes(`local v3/jeu-fin-${lang === 'fr' ? 'en' : 'fr'}.js`) || !B.net.includes('local v3/jeu-fin.css')) bad.push('chargement à la demande');
  const za = B.A.slice(a0).filter(a => a.el === z);
  if (reduce ? za.length : (!za.length || za.some(a => a.k.some(f => Object.keys(f).some(k => !['opacity', 'transform', 'offset'].includes(k)))))) bad.push('entrée de la zone ' + za.length);
  if (!reduce) { if (!sc || !sc.kick) bad.push('élan de la scène'); await sleep(1100); if (box.dataset.jtOn !== '0') bad.push('la scène ne se repose pas pendant la partie'); }
  if (reduce && (!box.hasAttribute('data-fixe') || box.querySelector('.c-jt-pause') || box.dataset.jtOn === '1')) bad.push('image fixe');
  ok(!bad.length, `3 ${lang}${reduce ? ' (mouvement réduit)' : ''} « Jouer » : focus dans la zone, zone centrée quand elle tient dans l'écran (${reduce ? 'instantané' : 'défilement doux'}), HUD et fin chargés à ce moment dans la seule langue, ${reduce ? 'aucune animation' : 'entrée en transform / opacité, la scène s\'élance puis se repose'} ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}
/* mouvement réduit : image fixe sur les 21 jeux, aucune boucle */
{
  const B = await boot(ROOT, 'fr', 'jeu-lumi', { reduce: true }), bad = [];
  for (const id of GAMES) {
    if (id !== 'jeu-lumi') await B.go(id);
    const box = B.$('#g7 .c-g7-ttl'); await until(() => B.w.CY.JSC.R[id]); await sleep(30);
    ioOf(B, box).forEach(o => o.fire(true)); const n = ctxOf(B, box).n; await sleep(100);
    if (!box || !box.hasAttribute('data-fixe') || box.querySelector('.c-jt-pause') || !(n > 20) || ctxOf(B, box).n !== n) bad.push(id);
  }
  ok(!bad.length, `5 mouvement réduit : image fixe lisible (scène figée), aucun bouton Pause, aucune boucle, sur les 21 jeux ${bad.join(', ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}

/* ====================================================================== 6 et 7. HUD unifié, écran de fin */
const JF = {}; { const c = vm.createContext({}); c.window = c; vm.runInContext(rd('v3/jeu-fin-fr.js') + rd('v3/jeu-fin-en.js'), c); Object.assign(JF, c.CY.JFIN); }
/* phase 6 : Ma maison numérique s'insère entre Trouvez l'erreur de configuration et Cellule de crise (jeu suivant) ; ses écrans sont contrôlés par qa/p6-maison-check.mjs */
const NEXT = id => { const L = [GAMES.slice(0, 13), [...GAMES.slice(13, 15), 'jeu-maison', ...GAMES.slice(15)]].find(l => l.includes(id)); return L[(L.indexOf(id) + 1) % L.length]; };
ok(GAMES.every(id => JF.fr[id] && JF.en[id] && JF.fr[id].length >= 1 && JF.fr[id].length <= 3 && JF.fr[id].length === JF.en[id].length && [...JF.fr[id], ...JF.en[id]].every(s => s.length > 20 && s.length < 140)), '7 bons réflexes : 1 à 3 par jeu, même nombre en FR et en EN, phrases courtes (21 jeux)');
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'jeu-lumi'), hud = [], none = [], endBad = [], same = [];
  for (const id of GAMES) {
    if (id !== 'jeu-lumi') await B.go(id);
    click(B.w, B.$('[data-g7-play]')); await until(() => B.w.CY.JFX && B.w.CY.JFIN && B.w.CY.JFIN[lang]); await sleep(60);
    const z = B.$('#g7-zone'), k0 = z.querySelectorAll('*').length; B.w.CY.JFX.hud(); const k1 = z.querySelectorAll('*').length;
    if (k0 !== k1) same.push(`${id} ${k0} → ${k1}`);
    const H = [...z.querySelectorAll('.c-hud')];
    if (H.length) hud.push(`${id.slice(4)} (${[...new Set(H.flatMap(h => [...h.querySelectorAll('[data-hk]'), ...(h.dataset.hk ? [h] : [])].map(e => e.dataset.hk)))].join('/')})`); else none.push(id);
    /* fin provoquée par le gabarit */
    B.w.CY.gend({ s: 37, n: 50, msg: 'test', again: () => {} });
    await until(() => B.$('#g7-end-b .c-fin-rx'), 80);
    const b = B.$('#g7-end-b'), rx = b.querySelectorAll('.c-fin-rx li'), nx = b.querySelector('.c-g7-btns a.c-fin-next'), cnt = b.querySelector('.c-fin-n');
    if (rx.length !== JF[lang][id].length || ![...rx].every((li, i) => txt(li) === JF[lang][id][i])) endBad.push(id + ' réflexes');
    if (!nx || nx.getAttribute('href') !== '#' + NEXT(id)) endBad.push(id + ' jeu suivant');
    if (!b.querySelector('[data-g7="again"]')) endBad.push(id + ' rejouer');
    if (!cnt || cnt.getAttribute('aria-hidden') !== 'true' || txt(b.querySelector('.c-g7-sc b')) !== '37 / 50') endBad.push(id + ' score qui compte');
    if (b.querySelector('.c-fin-rec')) endBad.push(id + ' record sans changement');
    if (!B.$('#g7-end').classList.contains('c-fin-on')) endBad.push(id + ' entrée');
    await sleep(1200); if (b.querySelector('.c-fin-n') || b.querySelector('.c-g7-sc b.c-fin-cache')) endBad.push(id + ' compte non terminé');
  }
  ok(none.length <= 2 && !same.length, `6 ${lang} HUD unifié sur ${21 - none.length} jeux : ${hud.join(', ')} ; sans compteur pendant la partie : ${none.join(', ') || 'aucun'} ; aucun élément ajouté dans la zone ${same.join(' | ')}`);
  ok(!endBad.length, `7 ${lang} écran de fin sur les 21 jeux : score qui compte (texte réel gardé pour les lecteurs d'écran), bons réflexes, « Jeu suivant » vers le jeu suivant de la catégorie, « Rejouer » gardé, entrée animée ${endBad.slice(0, 6).join(' | ')}`);
  /* valeur qui change : petit éclat (transform seulement) */
  await B.go('jeu-serpent'); click(B.w, B.$('[data-g7-play]')); await sleep(200);
  const v = B.$('#s-sc'), a0 = B.A.length; v.textContent = '7'; await sleep(120);
  const an = B.A.slice(a0).filter(a => a.el === v);
  ok(an.length === 1 && an[0].k.every(f => Object.keys(f).every(k => ['transform', 'offset'].includes(k))) && v.parentNode.dataset.hkChange === 'plus', `6 ${lang} une valeur du HUD qui change s'anime (transform seulement) et prend la couleur du gain`);
  /* record battu : clé du jeu changée pendant la partie */
  await B.go('jeu-serpent'); B.w.localStorage.setItem('cyber-serpent', '99'); B.w.CY.gend({ s: 99, again: () => {} }); await until(() => B.$('#g7-end-b .c-fin-rx'), 80);
  const r1 = B.$('#g7-end-b .c-fin-rec');
  B.w.CY.gend({ s: 3, again: () => {} }); await until(() => B.$('#g7-end-b .c-fin-rx'), 80); const r2 = B.$('#g7-end-b .c-fin-rec');
  await B.go('jeu-mot'); B.w.CY.gend({ s: 4, n: 6, msg: 'x' }); await until(() => B.$('#g7-end-b .c-fin-rx'), 80); const r3 = B.$('#g7-end-b .c-fin-rec');
  ok(r1 && r1.getAttribute('role') === 'status' && /record|best/i.test(txt(r1)) && !r2 && !r3, `7 ${lang} record battu signalé (role="status") quand la clé du jeu change, jamais sinon ni sur un jeu sans record`);
  ALL_ERR.push(...B.errors); if (external(B.net).length) ALL_ERR.push('requête ' + external(B.net)[0]);
  B.w.close();
}
{
  const B = await boot(ROOT, 'fr', 'jeu-serpent', { reduce: true });
  click(B.w, B.$('[data-g7-play]')); await until(() => B.w.CY.JFX); const a0 = B.A.length; B.$('#s-sc').textContent = '9'; await sleep(100);
  B.w.CY.gend({ s: 40, again: () => {} }); await until(() => B.$('#g7-end-b .c-fin-rx'), 80);
  ok(B.A.length === a0 && !B.$('#g7-end-b .c-fin-n') && txt(B.$('#g7-end-b .c-g7-sc b')) === '40', '5 mouvement réduit : aucune animation du HUD, score affiché tout de suite');
  ALL_ERR.push(...B.errors); B.w.close();
}

/* ====================================================================== 8. règles et données intactes */
const CHANGED = new Set(['game-lumi.js', 'game-faisceau.js', 'games.js', 'v2/jeu.js', 'v2/jeu.css', 'game-cesar.js', 'game-cesar-en.js', 'game-cesar.css', 'game-bits.js', 'game-bits-en.js', 'game-bits.css']);   /* phase 6 (renforts) : histogramme de César, exercice « Masque de sous-réseau » de Bits à bits ; parties d'origine rejouées ci-dessous et par qa/p6-renforts-check.mjs § 1 */   /* phase 8 (cohérence) : gabarit v2/jeu.* aligné sur les outils (en-tête, contenus liés) ; zone de jeu, règles et textes intacts, rejoués ci-dessous et contrôlés par qa/p8-coherence-check.mjs */   /* fichiers changés par les priorités 2 et 3 (rendu, niveau bonus, modes en plus), contrôlés aux § 12 et 13 et par les parties fixes ci-dessous */
{
  const F = fs.readdirSync(ROOT).filter(f => /^(game-[\w-]+\.(js|css)|games\.js|data(-en|-pratique)?\.js|calc-[\w-]+\.js)$/.test(f)).concat(['v2/jeu.js', 'v2/jeu.css', 'v2/fiches.js', 'v2/fiches-fr.js', 'v2/fiches-en.js', 'ui-text.js']);
  /* phase 6 : nouveau jeu Ma maison numérique (game-maison*, absents de la base, contrôlés par qa/p6-maison-check.mjs) ; data-en.js et
     v2/fiches*.js gagnent seulement ses lignes (liste anglaise, compte « nine », fiche, mots-clés) : ces ajouts retirés, ils restent identiques (contrôle adapté) */
  const strip6 = (f, b) => { if (!/^(data-en\.js|v2\/fiches(-fr|-en)?\.js)$/.test(f)) return b; return Buffer.from(b.toString('utf8').replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-maison'\)\).*\n/m, '').replace('nine cyber situations', 'eight cyber situations').replace(/^jeu-maison .*\n/m, '').replace(/,\n    'jeu-maison':'[^']*'/, '')); };
  const diff = BASEDIR ? F.filter(f => !CHANGED.has(f) && !/^game-maison/.test(f) && !strip6(f, fs.readFileSync(path.join(ROOT, f))).equals(fs.readFileSync(path.join(BASEDIR, f)))) : [];
  ok(BASEDIR && F.length >= 50 && !diff.length, `8 ${F.length - CHANGED.size} fichiers des jeux (règles, cas, textes, données, gabarit) identiques octet pour octet à ${BASE}${CHANGED.size ? ` (hors ${[...CHANGED].join(', ')}, contrôlés plus bas)` : ''} ${diff.join(', ')}`);
}
const TURN = ['jeu-morpion', 'jeu-code', 'jeu-memoire', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits', 'jeu-mots-meles', 'jeu-mot', 'jeu-phishing', 'jeu-config', 'jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude', 'jeu-triage', 'jeu-attaque'];
const PACE = { 'jeu-morpion': [14, 430], 'jeu-memoire': [16, 870] };
const norm = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\d+(?:[.,]\d+)?\s?(?:s|sec|secondes?|seconds?|min)\b/g, '#t').trim();
async function bot(dir, id, lang, seed) {
  const B = await boot(dir, lang, id, { seed, store: { 'cyber-serpent': '0' } }), log = [];
  const z = () => B.$('#g7-zone');
  const [NS, WT] = PACE[id] || [36, 35];   /* jeux à minuterie (coup de la machine, cartes qui se retournent) : on attend la fin de chaque geste */
  for (let step = 0; step < NS; step++) {
    const bt = [...z().querySelectorAll('button:not([disabled]), [role="button"]:not([aria-disabled="true"]), .cfg-line, .mot-k')].filter(b => !b.closest('[hidden], .cz-fq') /* phase 6 : boutons de l'histogramme de César, absents de la base */ && !/again|new|rejouer|play again|recommencer|nouvelle|new game/i.test((b.id || '') + ' ' + txt(b)));
    if (!bt.length) break;
    const b = bt[(step * 7 + seed) % bt.length]; click(B.w, b); await sleep(WT);
  }
  await sleep(200);
  const end = B.$('#g7-end-b'), sc = end && end.querySelector('.c-g7-sc b');
  const st = Object.keys(B.w.localStorage).filter(k => /^cyber-/.test(k) && !/^cyber-(lang|theme|menu)$/.test(k)).sort().map(k => k + '=' + B.w.localStorage.getItem(k)).join(';');
  const zc = z().cloneNode(true); zc.querySelectorAll('.c-len, .o-modes, .cz-fq, .bits-kind, #bits-net').forEach(e => e.remove());   /* phase 6 : histogramme de César, choix d'exercice et panneau du masque de Bits à bits, hors état comparé */ const mg = zc.querySelector('#m-grid'); if (mg) mg.closest('label').remove();   /* choix de mode ajoutés (P4-25) : hors état comparé */
  const out = norm(`${txt(zc)} ||${B.$('#g7-end').hidden ? '' : txt(sc) + ' · ' + [...end.querySelectorAll(':scope > p:not([class])')].map(txt).join(' ')} || ${st}`);
  ALL_ERR.push(...B.errors.map(e => id + ' ' + e)); B.w.close();
  return out;
}
if (BASEDIR) {
  const same = [], diff = [], unstable = [];
  for (const id of TURN) for (const [lang, seed] of [['fr', 3], ['en', 11]]) {
    const a = await bot(ROOT, id, lang, seed), a2 = await bot(ROOT, id, lang, seed);
    if (a !== a2) { unstable.push(`${id} ${lang}`); continue; }
    const b = await bot(BASEDIR, id, lang, seed);
    (a === b ? same : diff).push(`${id} ${lang}`);
    if (a !== b && process.env.P4J_DEBUG) console.log(id, '\n  ', a.slice(0, 400), '\n  ', b.slice(0, 400));
  }
  ok(!diff.length && same.length >= 24, `8 parties fixes (graine fixe, mêmes gestes : 36, ou 14 à 16 attendus jusqu’au bout pour les jeux à minuterie) rejouées sur ${BASE} et sur la branche : mêmes états, scores, messages et records sur ${same.length} parties ${diff.join(', ')}`);
  if (unstable.length) note(`8 parties dépendantes de l'horloge de jsdom, non comparées (deux passages sur la branche diffèrent déjà) : ${unstable.join(', ')}`);
}

/* ====================================================================== 9. vignettes vivantes des catégories
   phase 5 : la vignette est une image animée autonome (images/v5/<jeu>.svg, boucle calme, image fixe en mouvement réduit,
   qa/p5-jeux-check.mjs) ; la scène de l'écran-titre ne se monte plus au survol ni au focus (elle cacherait l'illustration) */
for (const [opt, label] of [[{}, 'souris'], [{ reduce: true }, 'mouvement réduit']]) {
  const B = await boot(ROOT, 'fr', 'jeux-divertissement', opt), bad = [];
  const cards = B.$$('.cc-vg-carte'), c = cards[0], a = c && c.querySelector('a[href^="#jeu-"]'), v = c && c.querySelector('.cc-vg');
  if (!c || !a || !v || cards.length !== 13) bad.push('cartes ' + cards.length);
  else {
    if (!cards.every(k => k.querySelector(`.cc-vg > img[src="images/v5/${k.querySelector('a[href^="#jeu-"]').getAttribute('href').slice(1)}.svg"][alt=""][loading="lazy"]`))) bad.push('images');
    ptr(B.w, a, 'pointerover', 'mouse'); await sleep(150);
    if (v.querySelector('canvas') || (B.w.CY.JSC && B.w.CY.JSC.scenes.length)) bad.push('survol');
    a.dispatchEvent(new B.w.FocusEvent('focusin', { bubbles: true })); await sleep(150);
    if (v.querySelector('canvas') || (B.w.CY.JSC && B.w.CY.JSC.scenes.length)) bad.push('focus');
  }
  ok(!bad.length, `9 vignettes des catégories (${label}) : une image animée par carte, aucune scène montée au survol ni au focus ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}

/* ====================================================================== 12. priorité 2 : Lumi (niveau bonus, décor) et Faisceau (rendu) */
if (BASEDIR) {
  const Bn = await boot(ROOT, 'fr', 'jeu-lumi'), Bo = await boot(BASEDIR, 'fr', 'jeu-lumi');
  const Cn = Bn.w.CY.LUMI.core, Co = Bo.w.CY.LUMI.core, J = o => JSON.stringify(o);
  ok(Co.LV.length === 3 && Cn.LV.length === 4 && [0, 1, 2].every(i => J(Cn.LV[i]) === J(Co.LV[i])) && J(Cn.PH) === J(Co.PH) && Cn.TS === Co.TS && Cn.W === Co.W && Cn.H === Co.H,
    `12 Lumi : niveaux 1 à 3 (cartes, plateformes mobiles, temps de référence) et physique identiques à ${BASE} ; un 4e niveau en plus (${Cn.LV[3].w} colonnes contre ${Math.max(...Co.LV.map(l => l.w))} au plus)`);
  /* mêmes entrées, mêmes états : 30 s par niveau, entrées pseudo-aléatoires, et une course à droite */
  const snap = S => J({ p: [S.p.x, S.p.y, S.p.vx, S.p.vy, S.p.on].map(v => typeof v === 'number' ? +v.toFixed(6) : v), score: S.score, lives: S.lives, got: S.got, t: +S.t.toFixed(6), won: S.won, over: S.over, en: S.en.map(e => [+e.x.toFixed(4), e.alive]), keys: S.keys.map(k => k.got), open: S.open, cam: [+S.cam.x.toFixed(4), +S.cam.y.toFixed(4)] });
  const runL = (C, L, mode) => { let seed = 7 + L * 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); const S = C.make(L), out = [];
    for (let i = 0; i < 120 * 30 && !S.over && !S.won; i++) { const inp = mode ? { r: true, j: (i % 90) < 30 } : { l: rnd() < .25, r: rnd() < .6, j: rnd() < .35 }; if (mode ? i % 90 === 0 : rnd() < .04) S.p.buf = C.PH.buffer; C.step(S, inp, 1 / 120); C.camera(S, 1 / 120); if (i % 240 === 0) out.push(snap(S)); }
    out.push(snap(S)); return out.join('\n'); };
  const same = [0, 1, 2].every(L => runL(Cn, L, 0) === runL(Co, L, 0) && runL(Cn, L, 1) === runL(Co, L, 1));
  ok(same, '12 Lumi : niveaux 1 à 3 rejoués (30 s au hasard à graine fixe et une course à droite, par niveau) : mêmes positions, scores, vies, clés, parasites et caméra que sur la base');
  /* niveau 4 atteignable : sauts de 3 cases vers le haut, 4 de côté (méthode de qa/p3-jeux-check.mjs) ; la porte G ne s'ouvre qu'après les trois terminaux */
  const L4 = Cn.LV[3], rows = L4.map, h = rows.length, wd = L4.w, gg = (c, r) => c < 0 || c >= wd ? '#' : r < 0 || r >= h ? ' ' : (rows[r][c] || ' ');
  const mpc = new Set(); (L4.mp || []).forEach(([x0, y0, n, dx, dy]) => { const k = Math.max(Math.abs(dx), Math.abs(dy)); for (let s2 = 0; s2 <= k; s2++) for (let i = 0; i < n; i++) mpc.add((x0 + i + Math.round(dx * s2 / k)) + ',' + (y0 + Math.round(dy * s2 / k))); });
  const gc = rows[0].indexOf('G');   /* la porte va du haut de la carte jusqu'au sol : aucun saut ne la franchit fermée */
  const reachAll = gate => { const sol = ch => ch === '#' || (ch === 'G' && !gate), floor = (c, r) => sol(gg(c, r)) || gg(c, r) === '=' || mpc.has(c + ',' + r), stand = (c, r) => !sol(gg(c, r)) && gg(c, r) !== '^' && floor(c, r + 1);
    let start; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'P') start = [c, r]; }));
    const seen = new Set([start + '']), q = [start];
    while (q.length) { const [c, r] = q.shift(), up = gg(c, r) === 'S' ? 6 : 3; for (let dy = -up; dy <= 12; dy++) for (let dx = -5; dx <= 5; dx++) { const u = -dy, lim = u >= 3 ? 3 : u > 0 ? 4 : 4 + Math.floor(Math.max(0, dy) / 2); if (Math.abs(dx) > lim) continue; const c2 = c + dx, r2 = r + dy; if (!gate && gc > Math.min(c, c2) && gc < Math.max(c, c2)) continue; if (stand(c2, r2) && !seen.has(c2 + ',' + r2)) { seen.add(c2 + ',' + r2); q.push([c2, r2]); } } }
    const R = (c, r) => [0, 1, 2, 3].some(k => seen.has(c + ',' + (r + k))), o = { k: 0, kOk: 0, t: 0, tOk: 0, x: false };
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'k') { o.k++; if (R(c, r)) o.kOk++; } if (ch === 'T') { o.t++; if (R(c, r)) o.tOk++; } if (ch === 'X') o.x = R(c, r); })); return o; };
  const closed = reachAll(false), open = reachAll(true);
  ok(gc > 0 && closed.t === 3 && closed.tOk === 3 && !closed.x && open.x && open.kOk === open.k && open.k >= 4 && rows.every(r => r.length <= wd),
    `12 Lumi niveau 4 atteignable : les 3 terminaux atteignables porte fermée, l'antenne seulement porte ouverte, ${open.kOk}/${open.k} clés`);
  /* brouilleur : préavis de 1,1 s avant la frappe, colonne seulement ; trois terminaux le neutralisent et ouvrent la porte ; antenne atteinte ensuite */
  const dt = 1 / 120, TS = Cn.TS, mk = () => { const q = Cn.make(3); q.en.forEach(e => { e.alive = false; }); return q; }, S = mk(), Jm = S.jam; let warnT = 0, struck = false;   /* parasites retirés : on observe le brouilleur seul */
  S.p.x = 84 * TS; S.p.y = 12 * TS + TS - S.p.h; S.p.on = true;
  for (let i = 0; i < 120 * 6 && !S.dead; i++) { Cn.step(S, {}, dt); if (Jm.warn > 0) warnT += dt; if (Jm.bolt > 0) { struck = true; break; } }
  const warnOk = Math.abs(warnT - 1.1) < .02 && struck;
  const S2 = mk(); S2.p.x = 84 * TS; S2.p.y = 12 * TS + TS - S2.p.h; S2.p.on = true; let dodged = true;
  for (let i = 0; i < 120 * 12; i++) { Cn.step(S2, {}, dt); if (S2.jam.warn > 0 && S2.jam.warn < .5) { S2.p.x = S2.jam.bx + (S2.jam.bx > 90 * TS ? -60 : 60); } if (S2.dead) { dodged = false; break; } }
  const S3 = Cn.make(3), hp = []; for (const m of S3.tm) { S3.p.x = m.x + 5; S3.p.y = m.y + TS - S3.p.h; S3.p.vx = S3.p.vy = 0; Cn.step(S3, {}, dt); hp.push(S3.jam.hp); }
  const g0 = S3.g.indexOf(6), gateOpen = S3.open.g && S3.jam.dead && hp.join() === '2,1,0';
  S3.p.x = S3.exit.x + 4; S3.p.y = S3.exit.y + TS - S3.p.h; Cn.step(S3, {}, dt);
  ok(warnOk && dodged && gateOpen && g0 > 0 && S3.won, `12 Lumi brouilleur : préavis ${warnT.toFixed(2)} s avant la frappe (${warnOk}), frappe évitée en quittant la colonne (${dodged}), trois terminaux le neutralisent (${hp.join(' → ')}) et ouvrent la porte (${gateOpen}), antenne atteinte ensuite (${S3.won})`);
  /* allure lente gardée, record du niveau 4 dans la même clé, textes FR / EN */
  const tx = rd('game-lumi.js');
  ok(/\['1', '2', '3', '4'\]/.test(tx) && /data-act="bonus"/.test(tx) && (tx.match(/Le brouilleur \(bonus\)|The jammer \(bonus\)/g) || []).length === 2 && !/new Audio|AudioContext|\.play\(\)/.test(tx) && Bn.$('#lm-pace') && Bn.$('#lm-lvl').options.length === 4,
    '12 Lumi : record du niveau 4 dans cyber-lumi (même clé, champ « 4 »), niveau bonus proposé après le niveau 3 et dans le choix du niveau, FR et EN, allure lente gardée, jeu muet');
  /* rendu : décor (dégradé, lueur), en clair, en sombre et en mouvement réduit, sans erreur */
  const drawOk = []; for (const [th, red] of [['light', false], ['dark', false], ['light', true]]) { const B = await boot(ROOT, 'fr', 'jeu-lumi', { reduce: red, store: { 'cyber-theme': JSON.stringify(th) } }); await sleep(100); const L = B.w.CY.LUMI; L.go(3); await sleep(400); const cx = B.CTX.find(c => c.canvas.id === 'lm-cv'); drawOk.push(!!cx && cx.n > 200 && !B.errors.length); ALL_ERR.push(...B.errors); B.w.close(); }
  ok(drawOk.every(Boolean), `12 Lumi niveau 4 dessiné en clair, en sombre et en mouvement réduit, sans erreur (${drawOk.join(', ')})`);
  Bn.w.close(); Bo.w.close();
  /* Faisceau : rendu seulement, cœur identique (mêmes parties) */
  const Fn = await boot(ROOT, 'fr', 'jeu-faisceau'), Fo = await boot(BASEDIR, 'fr', 'jeu-faisceau'), Xn = Fn.w.CY.FAISCEAU.core, Xo = Fo.w.CY.FAISCEAU.core;
  const runF = (C, sd) => { let seed = sd; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); let s2 = sd * 3 + 1; const r2 = () => ((s2 = (s2 * 48271) % 2147483647) / 2147483647); const S = C.make(rnd), out = [];
    for (let i = 0; i < 120 * 60 && !S.over; i++) { C.step(S, { l: r2() < .3, r: r2() < .3 }, 1 / 120); if (i % 600 === 0) out.push(J({ x: +S.x.toFixed(5), y: +S.y.toFixed(5), a: +S.a.toFixed(5), sc: S.score, n: S.n, w: S.wave, wl: S.walls.length, ins: S.inset })); }
    out.push(J({ sc: S.score, n: S.n, w: S.wave, over: S.over, cause: S.cause })); return out.join('\n'); };
  ok([3, 17, 99].every(sd => runF(Xn, sd) === runF(Xo, sd)), '12 Faisceau : trois parties de 60 s à graine fixe rejouées : mêmes trajectoires, scores, vagues et fins que sur la base (cœur inchangé)');
  const fr = []; for (const [w0, red] of [[480, false], [320, false], [320, true]]) { const B = await boot(ROOT, 'fr', 'jeu-faisceau', { reduce: red, mobile: w0 < 400 }); const cv = B.$('#fx-cv'); Object.defineProperty(cv, 'clientWidth', { value: w0, configurable: true }); B.w.CY.FAISCEAU.A.start(); await sleep(300); const S = B.w.CY.FAISCEAU.state; if (S) { S.n = 5; S.x = 200; S.y = 200; } await sleep(300); const c = B.CTX.find(q => q.canvas.id === 'fx-cv'); fr.push(!!c && c.n > 100 && !B.errors.length); ALL_ERR.push(...B.errors); B.w.close(); }
  const fx = rd('game-faisceau.js');
  ok(fr.every(Boolean) && /wv\.at = t/.test(fx) && /zk/.test(fx) && /createRadialGradient/.test(fx), `12 Faisceau : bandeau de vague, pare-feu qui se matérialisent, ruban effilé en trois couches, traits épaissis sur petit écran ; dessiné à 480 et 320 px et en mouvement réduit sans erreur (${fr.join(', ')})`);
  Fn.w.close(); Fo.w.close();
}

/* ====================================================================== 13. priorité 3 : modes en plus, records à part, mise en scène des parties */
{
  const B = await boot(ROOT, 'fr', 'jeu-morpion', { seed: 5, store: { 'cyber-morpion': JSON.stringify({ w: 2, d: 1, l: 0 }) } }), w = B.w, bad = [];
  const gsel = B.$('#m-grid'); gsel.value = '4'; gsel.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(50);
  const t = B.$('#ttt'), cells = () => [...t.querySelectorAll('button')];
  if (!t.classList.contains('t4') || cells().length !== 16 || !/4 cases sur 4/.test(t.getAttribute('aria-label')) || !/ligne 1, colonne 4/.test(cells()[3].getAttribute('aria-label'))) bad.push('grille 4 × 4');
  if (txt(B.$('#m-lv option[value="dur"]')) !== 'Difficile') bad.push('niveau « Difficile » (pas « Imbattable ») en 4 × 4');
  for (let k = 0; k < 16 && B.$('#g7-end').hidden; k++) { const c = cells().find(b => !b.disabled); if (!c) break; click(w, c); await sleep(450); }
  const s4 = JSON.parse(w.localStorage.getItem('cyber-morpion-4') || '{}'), s3 = JSON.parse(w.localStorage.getItem('cyber-morpion'));
  if (B.$('#g7-end').hidden || (s4.w || 0) + (s4.d || 0) + (s4.l || 0) !== 1 || JSON.stringify(s3) !== '{"w":2,"d":1,"l":0}') bad.push(`fin et statistiques à part ${JSON.stringify(s4)} ${JSON.stringify(s3)}`);
  if (t.querySelectorAll('.win').length && t.querySelectorAll('.win').length !== 3) bad.push('ligne gagnante de 3');
  gsel.value = '3'; gsel.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(50);
  if (cells().length !== 9 || t.classList.contains('t4') || txt(B.$('#m-lv option[value="dur"]')) !== 'Imbattable') bad.push('retour au 3 × 3');
  ok(!bad.length, `13 Morpion 4 × 4 « alignez 3 » : grille et libellés accessibles 4 × 4, partie jusqu'au bout, statistiques dans cyber-morpion-4 (celles du 3 × 3 intactes), retour au 3 × 3 ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}
{
  const B = await boot(ROOT, 'en', 'jeu-code', { seed: 9, store: { 'cyber-cassecode': '6', 'cyber-cassecode-5': '7' } }), w = B.w, bad = [];
  const ls = B.$('#c-len'), inp = B.$('#c-in'), pad = k => click(w, B.$(`#c-pad [data-k="${k}"]`));
  if (txt(B.$('#c-left')) !== '8' || txt(B.$('#c-best')) !== '6') bad.push('mode 4 par défaut');
  ls.value = '5'; ls.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30);
  if (txt(B.$('#c-left')) !== '10' || inp.maxLength !== 5 || txt(B.$('#c-best')) !== '7') bad.push('mode 5 : 10 essais, record à part');
  [1, 2, 3, 4].forEach(pad); pad('↵'); await sleep(20); if (txt(B.$('#c-msg')) !== 'Enter 5 different digits.') bad.push('5 chiffres demandés');
  for (let k = 0; k < 10 && B.$('#g7-end').hidden; k++) { inp.value = ''; ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].slice(k % 5, k % 5 + 5).forEach(pad); pad('↵'); await sleep(10); }
  const m = /the code was (\d+)/.exec(txt(B.$('#c-msg')) || '');
  if (!m && /found/i.test(txt(B.$('#c-msg')))) note('13 casse-code 5 : code trouvé par hasard');
  else if (!m || m[1].length !== 5 || new Set(m[1]).size !== 5 || B.$('#g7-end').hidden) bad.push('10 essais puis fin, code de 5 chiffres différents ' + txt(B.$('#c-msg')));
  if (w.localStorage.getItem('cyber-cassecode') !== '6') bad.push('record du mode 4 touché');
  ok(!bad.length, `13 Casse-code à 5 chiffres : 10 essais, saisie de 5 chiffres différents, fin de partie, record lu dans cyber-cassecode-5 (celui du mode 4 intact) ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}
{
  const B = await boot(ROOT, 'fr', 'jeu-memoire', { seed: 4, store: { 'cyber-memoire': '20' } }), w = B.w, bad = [];
  const ms = B.$('#o-mode'); ms.value = 'chrono'; ms.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(30);
  if (txt(B.$('#o-tm')) !== '60 s' || txt(B.$('#o-best')) !== '–') bad.push('chrono : 60 s, record à part');
  /* mémoriser les cartes deux à deux, puis tout apparier */
  const card = i => B.$(`#memo .mc[data-i="${i}"]`), name = {};
  for (let i = 0; i < 16; i += 2) { click(w, card(i)); click(w, card(i + 1)); name[i] = card(i).getAttribute('aria-label'); name[i + 1] = card(i + 1).getAttribute('aria-label'); await sleep(name[i] === name[i + 1] ? 20 : 860); }
  const left = Object.keys(name).map(Number).filter(i => !card(i).classList.contains('ok'));
  while (left.length) { const a = left.shift(), j = left.findIndex(b => name[b] === name[a]), b = left.splice(j, 1)[0]; click(w, card(a)); click(w, card(b)); await sleep(20); }
  await sleep(50);
  const rc = w.localStorage.getItem('cyber-memoire-chrono');
  if (B.$('#g7-end').hidden || !/^\d+$/.test(rc || '') || +rc > 60 || w.localStorage.getItem('cyber-memoire') !== '20' || !/secondes/.test(txt(B.$('#o-msg')))) bad.push(`fin chrono, record ${rc}`);
  /* temps écoulé */
  click(w, B.$('#o-new')); await sleep(30); click(w, card(0)); const t0 = w.Date.now, now = t0.call(w.Date); w.Date.now = () => now + 61000; await sleep(700);
  if (!/Temps écoulé/.test(txt(B.$('#o-msg'))) || txt(B.$('#o-tm')) !== '0 s') bad.push('temps écoulé ' + txt(B.$('#o-msg')));
  click(w, card(5)); await sleep(20); if (card(5).classList.contains('up')) bad.push('cartes verrouillées après le temps');
  w.Date.now = t0;
  ok(!bad.length, `13 Mémoire chrono : 60 secondes, partie complète, meilleur temps dans cyber-memoire-chrono (record classique intact), temps écoulé : fin et cartes verrouillées ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); B.w.close();
}
{
  const pv = rd('pro.js');
  ok(['cyber-morpion-4', 'cyber-cassecode-5', 'cyber-memoire-chrono'].every(k => (pv.match(new RegExp(`'${k}': '`, 'g')) || []).length === 2), '13 les trois nouvelles clés de record (cyber-morpion-4, cyber-cassecode-5, cyber-memoire-chrono) décrites dans Confidentialité, en FR et en EN');
}
/* mise en scène : réussite, erreur, apparition, carte qui se retourne (transform / opacité seulement) ; rien en mouvement réduit */
for (const reduce of [false, true]) {
  const B = await boot(ROOT, 'fr', 'jeu-config', { reduce }), w = B.w;
  click(w, B.$('[data-g7-play]')); await until(() => w.CY.JFX); await sleep(80);
  const inZ = a => a.el.closest && a.el.closest('#g7-zone') && !a.el.closest('.c-hud');
  const a0 = B.A.length; const line = B.$('#g7-zone .cfg-line'); if (line) click(w, line); await sleep(150);
  const z1 = B.A.slice(a0).filter(inZ), a1 = B.A.length;   /* relevées tout de suite : la réponse est redessinée au cas suivant */
  const nx = [...B.$$('#g7-zone button')].find(b => /suivant|next/i.test(txt(b))); if (nx) click(w, nx); await sleep(200);
  const z = [...z1, ...B.A.slice(a1).filter(inZ)];
  const props = z.every(a => a.k.every(f => Object.keys(f).every(k => ['opacity', 'transform', 'offset'].includes(k))));
  const flip = z.some(a => a.k.some(f => /rotateY/.test(f.transform || ''))), fb = z.some(a => a.el.matches('.fb'));
  const B2 = await boot(ROOT, 'fr', 'jeu-morpion', { reduce }); click(B2.w, B2.$('[data-g7-play]')); await until(() => B2.w.CY.JFX); await sleep(60); const b0 = B2.A.length; click(B2.w, B2.$('#ttt button')); await sleep(120);
  const pop = B2.A.slice(b0).some(a => a.el.matches && a.el.matches('#ttt button'));
  ok(reduce ? !z.length && !pop : (props && flip && fb && pop), `13 ${reduce ? 'mouvement réduit : aucune animation des parties' : `mise en scène des parties : réponse qui apparaît (${fb}), carte du cas suivant qui se retourne (${flip}), symbole du morpion qui surgit (${pop}), transform et opacité seulement (${props})`}`);
  ALL_ERR.push(...B.errors, ...B2.errors); B.w.close(); B2.w.close();
}

/* ====================================================================== 11. poids */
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
    if (/^jeu-/.test(h) && fs.existsSync(path.join(dir, `v3/jsc/${h}.js`))) k += gz(`v3/jsc/${h}.js`);   /* la scène du jeu, demandée aussitôt par v3/jeu-scene.js */
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [], M = [];
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  const R = [...new Set([...AUD, 'comprendre', 'pratiquer', 'jeux', 'jeux-divertissement', 'jeux-reflexion', ...GAMES])];
  /* phase 7 (27 déc. 2026) : l'aide CY.couv (couvertures animées des articles et des fiches) entre dans app.js, commun à toutes les pages
     (+0,2 à +0,3 % par rapport à a13fcfac, contrôlé à ± 0,5 % par qa/p7-couvertures-check.mjs) ; cumulé depuis f2724e52, les autres pages
     sont admises jusqu'à +1 % ; #articles, les articles, #fiches, les fiches et #comprendre s'allègent (dessins au trait retirés) */
  const cap = r => /^jeu-(cesar|bits)$/.test(r) ? 1.12 * 1.08 /* phase 6 (renforts) : +8 % par rapport à 404f7da4 (qa/p6-renforts-check.mjs § 5) */ : /^jeu-/.test(r) ? 1.12 : /^jeux/.test(r) ? 1.03 : 1.01;
  /* phase 6 (27 déc. 2026) : Ma maison numérique ajoute ses balises à la demande, ses lignes de listes (app.js, v2/fiches*.js) et ses
     entrées des tables communes des jeux (v3/jeu-scene.js, v3/jeu-fin.js) ; une page déjà proche de son plafond depuis f2724e52 est admise
     si elle ne grossit pas de plus de 0,5 % par rapport à 404f7da4 (budget de la phase 6, qa/p6-maison-check.mjs § 8) */
  let P6 = null; try { const d6 = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p4-jeux-p6-')); execFileSync('bash', ['-c', 'git -C "$1" archive 404f7da4 | tar -x -C "$2"', '_', ROOT, d6], { stdio: ['ignore', 'ignore', 'ignore'] }); if (fs.existsSync(path.join(d6, 'index.html'))) { P6 = opener(d6); process.on('exit', () => { try { fs.rmSync(d6, { recursive: true, force: true }); } catch {} }); } } catch {}
  const ok6 = (r, l, a) => !!P6 && a <= P6(r, l) * 1.005;
  let mj = 0, mc = 0, mo = 0;
  for (const r of R) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l), x = a / b - 1; if ((a > b * cap(r) && !ok6(r, l, a)) || (cap(r) === 1.01 && a < b * 0.995 && !/^(accueil|outils|pratiquer|comprendre|articles|fiches)$|^(article|fiche)-/.test(r)) /* phase 5 : vignettes en images à la demande, accueil, #outils et #pratiquer plus légers ; phase 7 : couvertures en images, pages de Comprendre plus légères */) heavy.push(`${r} ${l} ${x >= 0 ? '+' : ''}${(x * 100).toFixed(2)} %`); if (/^jeu-/.test(r)) mj = Math.max(mj, x); else if (/^jeux/.test(r)) mc = Math.max(mc, x); else mo = Math.max(mo, Math.abs(x)); }
  ok(R.length >= 60 && !heavy.length, `11 poids à l'ouverture (gzip 9, FR et EN, ${R.length} routes) : pages de jeu ≤ +12 % (scène comprise), #jeux et catégories ≤ +3 %, accueil et autres pages au plus +1 % (phase 7 : ± 0,5 % par rapport à la production dans qa/p7-couvertures-check.mjs) par rapport à ${BASE} ${heavy.join(', ')}`);
  for (const r of ['accueil', 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'outils', ...GAMES]) M.push(`${r} ${['fr', 'en'].map(l => { const b = before(r, l), a = after(r, l); return `${l.toUpperCase()} ${b} → ${a} (${((a / b - 1) * 100).toFixed(2)} %)`; }).join(' ; ')}`);
  M.forEach(m => note('11 ' + m));
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  note(`11 hausse la plus forte : page de jeu +${(mj * 100).toFixed(2)} %, catégories +${(mc * 100).toFixed(2)} %, autre page ±${(mo * 100).toFixed(2)} % ; à la demande (clic sur « Jouer », premier geste ou fin) : v3/jeu-fin.js ${gz('v3/jeu-fin.js')} o + feuille ${gz('v3/jeu-fin.css')} o + textes ${gz('v3/jeu-fin-fr.js')} o (FR) / ${gz('v3/jeu-fin-en.js')} o (EN) ; scènes ${Math.min(...GAMES.map(id => gz(`v3/jsc/${id}.js`)))} à ${Math.max(...GAMES.map(id => gz(`v3/jsc/${id}.js`)))} o`);
}

ok(!ALL_ERR.length, `10 aucune erreur JS, aucune requête hors du site ${ALL_ERR.slice(0, 3).join(' | ')}`);
console.log(fail ? `\n✗ ${fail} contrôle(s) en échec` : '\n✓ TOUT OK');
process.exit(fail ? 1 : 0);
