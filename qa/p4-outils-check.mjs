/* Contrôle de la phase 4, outils animés (branche phase4/outils-anim, base d8a2b9fb en production).
   Usage : node qa/p4-outils-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne. jsdom n'a pas Web Animations :
   Element.prototype.animate est remplacé par un enregistreur (images clés, options, lecture / pause / annulation), IntersectionObserver
   par un observateur que le contrôle déclenche lui-même.
   1. chargement : v3/scene.js sur les seules pages d'outil ; CSP identique à d8a2b9fb ; aucun script ni gestionnaire en ligne ;
      ?v= unique, au moins 202612262300 (contrôle souple) ; sources : aucune requête, aucune image, aucune couleur en dur
   2. mini-animation sur les 10 outils et les 2 labos, FR et EN : pas `an` valides (éléments data-k existants, types connus, histoire
      de 3 à 5 s, état final tenu au moins 1,4 s, tracés en pathLength="1"), mêmes scène et pas en FR et en EN, textes (cas, repères,
      explications) identiques à d8a2b9fb ; une animation par pas, en boucle, sur transform / opacity / stroke-dash* seulement
   3. arrêts : rien ne tourne hors écran (avant l'IntersectionObserver ou quand la scène sort) ; Pause (libellé FR / EN, aria-pressed,
      choix gardé d'un outil à l'autre), survol, focus dans le bloc, onglet caché ; changement de route : animations annulées
   4. mouvement réduit : aucune animation créée, aucun bouton Pause, dessin final (scène identique au texte de v3/usages/)
   5. résultat animé sans changement de valeur : sur les 12 outils, les saisies fixes de qa/p3-outils-check.mjs donnent exactement le
      même résultat (verdict, actions, résultat, explication) qu'à d8a2b9fb, avec le module d'animation actif ; au moins une animation
      de résultat jouée (verdict, note, barres, listes), uniquement en transform / opacity
   6. calculs identiques octet pour octet à d8a2b9fb (calc-*.js, cvss4.js, labo, fichiers et textes des 12 outils, données, jeux)
   7. petits écrans : après le bouton principal, le résultat remonte en haut de l'écran (focus sur « Votre résultat ») ; immédiat
      sous mouvement réduit ; rien sur ordinateur
   8. affichage : étapes numérotées, grand verdict, bord de ton du résultat, transitions douces, couleurs forcées, jetons seulement
   9. catalogue, Pratiquer, accueil : une vignette animée par outil (un seul data-m), au survol ou au focus seulement ; fixe sous
      mouvement réduit (phase 5, 27 déc. 2026 : #outils et #pratiquer ont désormais une vignette animée images/v5/ par outil,
      contrôlée par qa/p5-outils-check.mjs ; l'accueil garde ses deux aperçus à un mouvement)
   10. couvertures : 16 articles, 6 fiches, « À la une » (phase 7 : images animées images/v5, plus de dessin au trait) ; 3 dessins d'outil : un seul mouvement (data-m), en attente hors écran
       (data-arme) puis joué à l'apparition (data-vu), rejoué au survol, jamais en boucle ; textes alternatifs et décoratifs inchangés ;
       rien sous mouvement réduit ; pages statiques sans attente
   11. pictogrammes gardés : icônes de thème, de filtres, de titres d'outils et de jeux identiques à d8a2b9fb
   12. poids à l'ouverture (gzip 9, méthode de qa/p3-outils-check.mjs) : pages d'outil ≤ +5 %, pages d'articles et catalogues ≤ +3 %,
       accueil ≤ +1 % par rapport à d8a2b9fb ; mesures
   NE MESURE PAS : le rendu réel (beauté, fluidité, lisibilité des mini-animations à l'écran), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';

const BASE = 'd8a2b9fb';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'buffer', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const TOOLS = ['outil-risques', 'outil-vulns', 'outil-mdp', 'outil-labo', 'outil-entetes', 'outil-diagnostic', 'outil-email', 'outil-radiographie', 'outil-plan', 'outil-3d', 'outil-hygiene', 'outil-recuperation'];
const PROPS = new Set(['offset', 'easing', 'opacity', 'transform', 'transformOrigin', 'strokeDasharray', 'strokeDashoffset', 'composite']);
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p4-outils-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, BASEDIR], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });

/* ====================================================================== banc jsdom */
async function boot(dir, lang, hash, { store = {}, reduce = false, mobile = true, anim = true } = {}) {
  const ORIGIN = 'https://outils.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [], scrolls = [], A = [], IO = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || (mobile && /max-width:\s*1023/.test(q)), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function (o) { scrolls.push([this.id, o && o.behavior]); };
      w.IntersectionObserver = class { constructor(cb, o) { this.cb = cb; this.o = o; this.els = new Set(); IO.push(this); } observe(e) { this.els.add(e); } unobserve(e) { this.els.delete(e); } disconnect() { this.els.clear(); this.dead = true; } fire(v = true) { const E = [...this.els].map(target => ({ target, isIntersecting: v })); if (E.length) this.cb(E, this); } };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      if (anim) w.Element.prototype.animate = function (k, o) { const a = { el: this, k, o: typeof o === 'number' ? { duration: o } : (o || {}), st: 'running', play() { this.st = 'running'; }, pause() { this.st = 'paused'; }, cancel() { this.st = 'idle'; }, finish() { this.st = 'finished'; } }; A.push(a); return a; };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.URL.createObjectURL = () => 'blob:' + ORIGIN + 'local'; w.URL.revokeObjectURL = () => {};
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.Worker = undefined; w.print = () => {};
      Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: () => Promise.resolve() }, configurable: true });
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  await sleep(150);
  return { w, d, errors, net, scrolls, A, IO, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const external = net => net.filter(u => !u.startsWith('local '));
const sceneA = B => B.A.filter(a => a.el.closest && a.el.closest('#t6-u'));
const ioOf = (B, el) => B.IO.filter(o => !o.dead && o.els.has(el));
const idx = rd('index.html'), v404 = rd('404.html');
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];

/* ====================================================================== 1. chargement, sources */
{
  const tg = tagOf('v3/scene.js');
  ok(/type="text\/x-lazy"/.test(tg) && /data-routes="outil-\*"/.test(tg) && /data-ready="CY\.SCENE"/.test(tg) && !/data-need|data-after/.test(tg), '1 v3/scene.js chargé sur les seules pages d\'outil (data-routes="outil-*")');
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1], o1 = gitShow(BASE, 'index.html'), o2 = gitShow(BASE, '404.html');
  ok(csp(idx) && (!o1 || csp(o1.toString()) === csp(idx)) && (!o2 || csp(o2.toString()) === csp(v404)) && !/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), `1 CSP d'index.html et de 404.html identiques à ${BASE}, aucun script ni gestionnaire en ligne`);
  const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(vAll.length && vAll.every(v => v === vAll[0]) && +vAll[0] >= 202612262300, `1 ?v= unique dans index.html et 404.html, au moins 202612262300 (${vAll[0]})`);
  const SRC = ['v3/scene.js', 'v3/outil-plus.js', ...TOOLS.flatMap(id => [`v3/usages/${id}-fr.js`, `v3/usages/${id}-en.js`])].map(f => [f, rd(f).replace(/\/\*[\s\S]*?\*\//g, '')]);
  const bad = SRC.filter(([f, s]) => /fetch\(|XMLHttpRequest|new Image|<img|url\(|https?:\/\/|import\(|localStorage|sessionStorage|#[0-9a-f]{3,8}\b|rgba?\(|\son[a-z]+=/i.test(s)).map(([f]) => f);
  const S = rd('v3/scene.js');
  ok(!bad.length && /new IntersectionObserver\(/.test(S) && /'visibilitychange'/.test(S) && /isConnected/.test(S) && /prefers-reduced-motion: reduce/.test(S) && /iterations: Infinity/.test(S) && !/addEventListener\('scroll'|requestAnimationFrame\(loop/.test(S),
    `1 sources : aucune requête, image, stockage ni couleur en dur ; arrêt hors écran, onglet caché, départ de la route, mouvement réduit ; aucune boucle de dessin ni écouteur de défilement ${bad.join(' ')}`);
}

/* ====================================================================== 2. mini-animations */
const U = { fr: {}, en: {} }, U0 = { fr: {}, en: {} };
const loadU = (src, l, id) => { const ctx = vm.createContext({ window: {} }); ctx.window.CY = ctx.CY = {}; vm.runInContext(src, ctx); return ctx.CY.T6U && ctx.CY.T6U[l] && ctx.CY.T6U[l][id]; };
for (const id of TOOLS) for (const l of ['fr', 'en']) { U[l][id] = loadU(rd(`v3/usages/${id}-${l}.js`), l, id); const o = gitShow(BASE, `v3/usages/${id}-${l}.js`); U0[l][id] = o && loadU(o.toString('utf8'), l, id); }
const TYPES = ['o', 'w', 'x', 's', 'sx', 'sy', 'b', 'r'];
{
  const bad = [], dur = [];
  for (const id of TOOLS) {
    const F = U.fr[id], E = U.en[id], an = F && F.an;
    if (!F || !E || !Array.isArray(an)) { bad.push(id + ' absent'); continue; }
    if (F.sc !== E.sc || JSON.stringify(F.an) !== JSON.stringify(E.an)) bad.push(id + ' FR/EN');
    for (const l of ['fr', 'en']) if (U0[l][id] && (JSON.stringify(U[l][id].x) !== JSON.stringify(U0[l][id].x) || JSON.stringify(U[l][id].m) !== JSON.stringify(U0[l][id].m))) bad.push(`${id} ${l} textes modifiés`);
    const D = new JSDOM(`<svg>${F.sc}</svg>`).window.document, L = an[0], st = an.slice(1), K = [...D.querySelectorAll('[data-k]')].map(e => e.getAttribute('data-k'));
    if (!(L >= 5 && L <= 8) || !st.length || new Set(st.map(s => String(s[0]))).size !== st.length || K.sort().join() !== st.map(s => String(s[0])).sort().join()) bad.push(id + ' éléments');
    const end = Math.max(...st.map(s => s[3]));
    if (end < 3 || end > 5 || L - end < 1.4) bad.push(`${id} durée ${end} s / ${L} s`);
    for (const [k, ty, t0, t1] of st) {
      const el = D.querySelector(`[data-k="${k}"]`);
      if (!TYPES.includes(ty) || !(t0 >= 0 && t1 > t0)) bad.push(`${id} pas ${k}`);
      if (ty === 'w' && (!el || el.getAttribute('pathLength') !== '1' || el.hasAttribute('stroke-dasharray'))) bad.push(`${id} tracé ${k}`);
      if (el && el.hasAttribute('transform')) bad.push(`${id} transform sur ${k}`);
    }
    if (D.querySelectorAll('text, image, a, use, foreignObject, [style], script').length || D.querySelectorAll('rect, path, circle').length < 6) bad.push(id + ' dessin');
    dur.push(`${id.slice(6)} ${end} s / ${L} s`);
  }
  ok(!bad.length, `2 pas des 12 mini-animations : éléments existants, types connus, histoire de 3 à 5 s, état final tenu ≥ 1,4 s, tracés en pathLength, mêmes scène et pas FR / EN, textes (cas, repères, explications) identiques à ${BASE} ${bad.join(' | ')}`);
  note('2 ' + dur.join(' · '));
}
for (const lang of ['fr', 'en']) {
  const bad = [];
  for (const id of TOOLS) {
    const B = await boot(ROOT, lang, id), sv = B.$('#t6-u .c-t6-sc svg'), an = U[lang][id].an, A = sceneA(B), pb = B.$('#t6-pause');
    if (!sv || A.length !== an.length - 1) { bad.push(`${id} ${A.length} animations`); B.w.close(); continue; }
    if (A.some(a => a.o.iterations !== Infinity || a.o.duration !== an[0] * 1000 || !a.k.length || a.k.some(f => Object.keys(f).some(p => !PROPS.has(p))) || a.k[0].offset !== 0 || a.k[a.k.length - 1].offset !== 1 || a.k.some((f, i) => i && f.offset < a.k[i - 1].offset))) bad.push(id + ' images clés');
    if (!pb || pb.type !== 'button' || !pb.closest('.c-t6-sc') || pb.getAttribute('aria-label') !== (lang === 'fr' ? 'Mettre l’animation en pause' : 'Pause the animation') || pb.getAttribute('aria-pressed') !== 'false') bad.push(id + ' bouton Pause');
    if (sv.getAttribute('aria-hidden') !== 'true') bad.push(id + ' scène non décorative');
    ALL_ERR.push(...B.errors); if (B.errors.length || external(B.net).length) bad.push(`${id} ${B.errors[0] || external(B.net)[0]}`);
    B.w.close();
  }
  ok(!bad.length, `2 ${lang} 12 pages : une animation par pas (boucle, durée de la boucle, transform / opacity / stroke-dash* seulement), bouton Pause nommé dans la scène, scène décorative ${bad.join(' | ')}`);
}

/* ====================================================================== 3. arrêts */
{
  const bad = [], B = await boot(ROOT, 'fr', 'outil-vulns'), { w, $ } = B, A = () => sceneA(B), run = () => A().filter(a => a.st === 'running').length, box = $('#t6-u .c-t6-sc'), pb = $('#t6-pause');
  if (run()) bad.push('tourne avant d\'être vue (hors écran)');
  ioOf(B, box).forEach(o => o.fire(true)); if (run() !== A().length) bad.push('ne démarre pas à l\'écran');
  ioOf(B, box).forEach(o => o.fire(false)); if (run()) bad.push('tourne hors écran');
  ioOf(B, box).forEach(o => o.fire(true));
  click(w, pb); if (run() || pb.getAttribute('aria-pressed') !== 'true' || pb.getAttribute('aria-label') !== 'Relancer l’animation') bad.push('Pause');
  click(w, pb); if (run() !== A().length || pb.getAttribute('aria-label') !== 'Mettre l’animation en pause') bad.push('relance');
  fire(w, $('#t6-u .c-t6-sc svg'), 'pointerenter'); if (run()) bad.push('survol'); fire(w, $('#t6-u .c-t6-sc svg'), 'pointerleave'); if (run() !== A().length) bad.push('fin du survol');
  $('#t6-ex').dispatchEvent(new w.FocusEvent('focusin', { bubbles: true })); if (run()) bad.push('focus dans le bloc'); $('#t6-ex').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); if (run() !== A().length) bad.push('fin du focus');
  Object.defineProperty(B.d, 'hidden', { value: true, configurable: true }); fire(w, B.d, 'visibilitychange'); if (run()) bad.push('onglet caché');
  Object.defineProperty(B.d, 'hidden', { value: false, configurable: true }); fire(w, B.d, 'visibilitychange'); if (run() !== A().length) bad.push('onglet revenu');
  click(w, pb); const old = A();
  w.location.hash = '#outil-mdp'; await sleep(900);
  if (old.some(a => a.st !== 'idle')) bad.push('animations de l\'outil quitté non annulées');
  const pb2 = $('#t6-pause'); ioOf(B, $('#t6-u .c-t6-sc')).forEach(o => o.fire(true));
  if (!pb2 || pb2.getAttribute('aria-pressed') !== 'true' || sceneA(B).filter(a => a.st === 'running').length) bad.push('Pause non gardée d\'un outil à l\'autre');
  w.location.hash = '#outils'; await sleep(900);
  if (sceneA(B).some(a => a.st !== 'idle') || B.w.CY.SCENE.cur) bad.push('animations non annulées en quittant les outils');
  ALL_ERR.push(...B.errors); B.w.close();
  ok(!bad.length, `3 arrêts : rien ne tourne hors écran, Pause (libellé, aria-pressed, gardée pour la visite), survol, focus dans le bloc, onglet caché ; changement de route : animations annulées ${bad.join(' | ')}`);
}

/* ====================================================================== 4. mouvement réduit */
{
  const bad = [];
  for (const id of TOOLS) for (const l of ['fr', 'en']) {
    const B = await boot(ROOT, l, id, { reduce: true }), sv = B.$('#t6-u .c-t6-sc svg');
    const ref = new JSDOM(`<svg>${U[l][id].sc}</svg>`).window.document.querySelector('svg').innerHTML;
    if (B.A.length || B.$('#t6-pause') || !sv || sv.innerHTML !== ref || !B.$('#t6-u .c-t6-sc').hasAttribute('data-fixe')) bad.push(`${l} ${id}`);
    B.w.close();
  }
  const css = rd('v3/outil.css');
  ok(!bad.length && /prefers-reduced-motion: reduce\) \{ \.cc-outil \*, \.cc-outil ::before, \.cc-outil ::after \{ animation: none !important; transition: none !important; \}/.test(css),
    `4 mouvement réduit (12 outils, FR et EN) : aucune animation créée, aucun bouton Pause, dessin final identique à la scène ; animations CSS coupées ${bad.join(' ')}`);
  const N = await boot(ROOT, 'fr', 'outil-email', { anim: false });
  ok(!N.$('#t6-pause') && N.$('#t6-u .c-t6-sc').hasAttribute('data-fixe') && !N.errors.length, '4 navigateur sans Web Animations : dessin fixe, aucun bouton, aucune erreur');
  N.w.close();
}

/* ====================================================================== 5. résultat animé, valeurs inchangées */
const norm = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, 'hh:mm').replace(/\d[\d\s\u00a0\u202f.,]*\s?(ms|s)(?![a-zà-ÿ])/g, '#$1').replace(/\d[\d\s\u00a0\u202f.,]*\s?(essais par seconde|guesses per second)/g, '').trim();
function blockText(el) { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('[data-cc], h2, #t6-v, script, style, svg title').forEach(n => n.remove()); return norm(c.textContent); }
function snap(B) {
  const v = B.$('#t6-v');
  return JSON.stringify({ v: v ? v.dataset.v : null, w: norm((v && v.querySelector('.c-t6-vw') || {}).textContent || ''), s: norm((v && v.querySelector('.c-t6-vs') || {}).textContent || ''),
    todo: B.$$('#t6-todo > li').map(li => norm(li.textContent).replace(/\s*→$/, '')), res: blockText(B.$('#t6-res')), int: blockText(B.$('#t6-int')) });
}
const PW = l => l === 'en' ? 'sunshine2026!' : 'soleil2026!';
const PLAN = JSON.stringify({ a: { org: '', size: 's1', sector: 'com', remote: 'yes', it: 'int', itRole: '', itPhone: '', decider: '', decPhone: '', assets: ['mail'], sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no' }, step: 3, done: true, saved: null });
/* saisies fixes de qa/p3-outils-check.mjs (§ 3), plus un deuxième temps qui change le résultat déjà affiché */
const MAIN = {
  'outil-vulns': () => [{}, [['click', '[data-demo="0"]'], ['click', '[data-demo="1"]']]],
  'outil-mdp': l => [{}, [['set', '#pw', PW(l)], ['set', '#pw', 'Cheval-Agrafe-Batterie-Correct-Lune']]],
  'outil-labo': l => [{}, [['set', '#lb-pw', PW(l)], ['click', '#lb-run'], ['wait', 9000]]],
  'outil-entetes': () => [{}, [['click', '[data-ex="mid"]'], ['click', '#se-run'], ['click', '[data-ex="bad"]'], ['click', '#se-run']]],
  'outil-email': () => [{}, [['click', '[data-ex="weak"]'], ['click', '#em-run'], ['click', '[data-ex="good"]'], ['click', '#em-run']]],
  'outil-radiographie': () => [{}, [['click', '[data-ex="spoof"]'], ['click', '#rx-run']]],
  'outil-risques': l => [{}, [['set', '#r-nom', l === 'en' ? 'Stolen laptop holding customer files' : 'Ordinateur portable volé avec des fichiers clients'], ['select', '#r-p', '4'], ['select', '#r-i', '5'], ['submit', '#rf']]],
  'outil-diagnostic': () => [{}, [['diag']]],
  'outil-plan': () => [{ 'cyber-plan': PLAN }, []],
  'outil-3d': () => [{}, [['click', '[data-l="5"]'], ['click', '[data-l="4"]']]],
  'outil-hygiene': () => [{}, [['all', '.c-hy-q input[type=radio][value="1"]'], ['all', '.c-hy-q input[type=radio][value="2"]']]],
  'outil-recuperation': l => [{}, [['set', '[data-k="n"]', l === 'en' ? 'Personal email' : 'Messagerie perso'], ['select', 'select[data-k="rec"]', 'tel']]]
};
async function waitV(B, ms) { for (let i = 0; i < ms / 100 && (!B.$('#t6-v') || B.$('#t6-v').dataset.v === 'vide' || B.$('#tp').dataset.st === 'calcul'); i++) await sleep(100); await sleep(200); }
async function steps(B, list) {
  const { w, $, $$ } = B;
  for (const [k, s, v] of list) {
    const el = typeof s === 'string' && k !== 'all' ? $(s) : null;
    if (k === 'click') { if (el) click(w, el); await sleep(160); }
    else if (k === 'set') { if (el) { el.value = v; fire(w, el, 'input'); fire(w, el, 'change'); } await sleep(160); }
    else if (k === 'select') { if (el) { el.value = v; fire(w, el, 'change'); } await sleep(100); }
    else if (k === 'submit') { if (el) el.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(160); }
    else if (k === 'all') { for (const e of $$(s)) { e.checked = true; fire(w, e, 'change'); } await sleep(160); }
    else if (k === 'wait') { await waitV(B, s); }
    else if (k === 'diag') { const names = [...new Set($$('.dg-qs input[type=radio]').map(i => i.name))]; names.forEach((n, i) => { const o = $$(`.dg-qs input[name="${n}"]`); const e = o[i % o.length]; e.checked = true; click(w, e); fire(w, e, 'change'); }); await sleep(240); }
  }
}
for (const lang of ['fr', 'en']) {
  const diff = [], none = [], props = [], n = [];
  for (const id of TOOLS) {
    const [store, list] = MAIN[id](lang), N = await boot(ROOT, lang, id, { store });
    for (let i = 0; i < 40 && !N.w.CY.treagir; i++) await sleep(100);
    const a0 = N.A.length; await steps(N, list); await sleep(200);
    const after = snap(N), R = N.A.slice(a0).filter(a => !(a.el.closest && a.el.closest('#t6-u')));
    if (!N.w.CY.treagir || (!R.length && id !== 'outil-plan')) none.push(id);
    if (R.some(a => a.k.some(f => Object.keys(f).some(p => !PROPS.has(p))) || a.o.iterations === Infinity)) props.push(id);
    n.push(`${id.slice(6)} ${R.length}`);
    ALL_ERR.push(...N.errors); N.w.close();
    if (BASEDIR) {
      const A = await boot(BASEDIR, lang, id, { store, anim: false }); await sleep(300); await steps(A, list); await sleep(200);
      const before = snap(A); A.w.close();
      if (before !== after) { diff.push(id); const x = JSON.parse(before), y = JSON.parse(after); for (const f in x) if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) { const s1 = String(x[f]), s2 = String(y[f]); let i = 0; while (s1[i] === s2[i]) i++; note(`5 ${lang} ${id} ${f} : ${BASE} « …${s1.slice(Math.max(0, i - 40), i + 60)} » / ici « …${s2.slice(Math.max(0, i - 40), i + 60)} »`); break; } }
      if (JSON.parse(after).v === 'vide') diff.push(id + ' sans verdict');
    }
  }
  ok(BASEDIR && !diff.length, `5 ${lang} 12 outils : avec le module d'animation actif, les saisies fixes donnent exactement le résultat de ${BASE} (verdict, actions, résultat, explication) ${diff.join(' | ')}`);
  ok(!none.length && !props.length, `5 ${lang} le résultat s'anime quand il change (verdict, note, barres, listes), en transform / opacity seulement, sans boucle (plan : verdict déjà là à l'ouverture) ${[...none, ...props].join(' ')}`);
  note(`5 ${lang} animations de résultat : ${n.join(' · ')}`);
}

/* ====================================================================== 6. calculs identiques */
{
  const T = ['calc-prio.js', 'calc-mdp.js', 'cvss4.js', 'lab.js', 'lab-worker.js', 'scene3d.js', 'data.js', 'data-en.js', 'data-pratique.js', 'outil-vulns.js', 'outil-vulns-fr.js', 'outil-vulns-en.js', 'outil-mdp.js', 'outil-mdp-fr.js', 'outil-mdp-en.js', 'outil-risques.js', 'outil-risques-fr.js', 'outil-risques-en.js',
    'sectest.js', 'sectest-fr.js', 'sectest-en.js', 'diagnostic.js', 'diagnostic-fr.js', 'diagnostic-en.js', 'tool-email.js', 'tool-email-fr.js', 'tool-email-en.js', 'tool-radiographie.js', 'tool-radiographie-fr.js', 'tool-radiographie-en.js', 'tool-plan.js', 'tool-plan-fr.js', 'tool-plan-en.js',
    'outil-3d.js', 'outil-3d-fr.js', 'outil-3d-en.js', 'outil-hygiene.js', 'outil-recuperation.js', 'anim-outils.js', 'anim-pros.js', 'games.js', 'tests/prio.test.mjs',
    ...fs.readdirSync(ROOT).filter(f => /^(calc-|game-).*\.js$/.test(f))];
  /* phase 6 : nouveau jeu Ma maison numérique (game-maison*.js, absents de la base, contrôlés par qa/p6-maison-check.mjs) ; data-en.js gagne seulement sa ligne de la liste anglaise et le compte « nine » : ces ajouts retirés, il doit rester identique (contrôle adapté) */
  const strip6 = (f, b) => f === 'data-en.js' ? Buffer.from(b.toString('utf8').replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-maison'\)\).*\n/m, '').replace('nine cyber situations', 'eight cyber situations')) : b;
  const F = [...new Set(T)].filter(f => !['games.js', 'game-lumi.js', 'game-faisceau.js'].includes(f) /* phase 4, jeux (P4-22, P4-23, P4-25) : rendu, niveau bonus et modes en plus, contrôlés par qa/p4-jeux-check.mjs § 8, 12 et 13 */ && !/^game-(cesar|bits)(-en)?\.js$/.test(f) /* phase 6 (renforts) : histogramme et exercice du masque, contrôlés par qa/p6-renforts-check.mjs */ && !/^game-maison/.test(f)), changed = F.filter(f => { const o = gitShow(BASE, f); return !o || !fs.existsSync(path.join(ROOT, f)) || !o.equals(strip6(f, fs.readFileSync(path.join(ROOT, f)))); });
  ok(BASEDIR && !changed.length, `6 calculs identiques octet pour octet à ${BASE} : ${F.length} fichiers (calc-*, CVSS, labo, 12 outils et leurs textes, données, animations d'outil existantes, jeux) ${changed.join(' ')}`);
}

/* ====================================================================== 7. petits écrans */
{
  const bad = [];
  { const B = await boot(ROOT, 'fr', 'outil-email'); click(B.w, B.$('[data-ex="weak"]')); await sleep(100); B.scrolls.length = 0; click(B.w, B.$('#em-run')); await sleep(400);
    if (!B.scrolls.some(([e, b]) => e === 't6-res' && b === 'smooth') || B.d.activeElement !== B.$('#t6-h-res')) bad.push('email : résultat non remonté'); B.w.close(); }
  { const B = await boot(ROOT, 'en', 'outil-radiographie', { reduce: true }); click(B.w, B.$('[data-ex="spoof"]')); await sleep(100); B.scrolls.length = 0; click(B.w, B.$('#rx-run')); await sleep(400);
    if (!B.scrolls.some(([e, b]) => e === 't6-res' && b === 'auto')) bad.push('radiographie : défilement animé sous mouvement réduit'); B.w.close(); }
  /* ordinateur : le défilement de l'outil lui-même (l'analyseur d'email descend déjà au résultat à d8a2b9fb) reste seul */
  const desk = async dir => { const B = await boot(dir, 'fr', 'outil-email', { mobile: false }); click(B.w, B.$('[data-ex="weak"]')); await sleep(100); B.scrolls.length = 0; click(B.w, B.$('#em-run')); await sleep(400); const r = JSON.stringify(B.scrolls), f = B.d.activeElement && B.d.activeElement.id; B.w.close(); return r + f; };
  if (BASEDIR && (await desk(ROOT)) !== (await desk(BASEDIR))) bad.push('ordinateur : défilement ou focus différents de ' + BASE);
  { const B = await boot(ROOT, 'fr', 'outil-mdp'); B.scrolls.length = 0; const e = B.$('#pw'); e.value = 'abc'; fire(B.w, e, 'input'); await sleep(300);
    if (B.scrolls.length) bad.push('mot de passe : défilement pendant la saisie'); B.w.close(); }
  ok(!bad.length, `7 petits écrans : après le bouton principal, le résultat remonte en haut de l'écran (focus sur « Votre résultat »), immédiat sous mouvement réduit ; rien sur ordinateur ni pendant une saisie ${bad.join(' | ')}`);
}

/* ====================================================================== 8. affichage */
{
  const css = rd('v3/outil.css'), bad = [];
  if (!/:is\(#t6-in, #t6-res, #t6-int, #t6-do\) > \.c-t6-h2::before \{ counter-increment: t6e; content: counter\(t6e\);/.test(css) || !/background: var\(--u-accent\); color: var\(--on-accent\)/.test(css)) bad.push('étapes numérotées');
  if (!/\.c-t6-vw \{ font: 400 clamp\([^)]*\) \/ 1\.15 var\(--font-titre\)/.test(css)) bad.push('grand verdict');
  if (!['ok', 'warn', 'bad', 'info'].every(k => css.includes(`#t6-res:has(.c-t6-v-${k}) { border-block-start-color:`))) bad.push('bord de ton');
  if (!/:is\(#t6-sens, #t6-vis\):not\(\[hidden\]\) \{ animation: cc-o-neuf/.test(css) || !/\.c-t6-v \{ transition: background-color/.test(css)) bad.push('transitions');
  if (!/forced-colors: active\)[^\n]*\.c-t6-pause \{ border-color: ButtonText; \}/.test(css)) bad.push('couleurs forcées');
  const col = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)].map(m => m[0]).filter(x => x !== '#0000');
  if (col.length) bad.push('couleurs en dur ' + col.join(' '));
  const B = await boot(ROOT, 'fr', 'outil-hygiene'), H = B.$$('#t6-in > .c-t6-h2, #t6-res > .c-t6-h2, #t6-int > .c-t6-h2, #t6-do > .c-t6-h2');
  if (H.length !== 4 || B.$$('#tp input, #tp button, #tp select, #tp textarea').length < 10) bad.push('sections ou contrôles');
  B.w.close();
  ok(!bad.length, `8 affichage des outils : étapes numérotées (1 Essayer, 2 Votre résultat, 3 Comprendre, 4 Que faire), grand verdict, bord du résultat à la couleur du ton, transitions douces, couleurs forcées, jetons seulement ; contrôles existants en place ${bad.join(' | ')}`);
}

/* ====================================================================== 9. vignettes */
const MARKS = h => [...h.matchAll(/data-m="([a-z])"/g)].map(m => m[1]);
{
  const bad = [];
  /* phase 5 (27 déc. 2026) : dans #outils et #pratiquer, la vignette au trait à un seul mouvement est remplacée par une vignette animée
     (images/v5/<id>.svg, une <img> décorative, contrôlée par qa/p5-outils-check.mjs) ; ici : une vignette par carte, aucun data-m ;
     l'accueil garde ses deux aperçus à un mouvement */
  const V5 = c => c.querySelectorAll('img.cc-vignette').length === 1 && !c.querySelector('[data-m]') ? 1 : c.querySelectorAll('[data-m]').length;
  const B = await boot(ROOT, 'fr', 'outils'), per = B.$$('.cc-card-outil__apercu, .cc-o-phare__ap').map(V5);
  /* #outils : l'outil phare et 9 cartes ont une vignette ; les 2 labos sont en lignes (phase 5 : avec leur vignette, hors de ce compte) */
  if (per.length !== 10 || per.some(n => n !== 1)) bad.push('#outils ' + per.join(','));
  if (B.$$(':is(.cc-card-outil__apercu, .cc-o-phare__ap) svg:is([data-arme], [data-vu])').length) bad.push('vignettes jouées sans survol');
  B.w.close();
  const P = await boot(ROOT, 'fr', 'pratiquer'), pc = P.$$('.cc-card-outil__apercu').map(V5);
  if (pc.length < 10 || pc.some(n => n !== 1)) bad.push('#pratiquer ' + pc.join(','));
  P.w.close();
  const vcss = rd('v3/visuels.css');
  if (!/\.v3 :is\(\.cc-card-outil, \.cc-o-phare__in\):is\(:hover, :focus-within\) :is\(\.cc-card-outil__apercu, \.cc-o-phare__ap\) \[data-m\] \{ animation: cc-m-w2 var\(--d-entree\) var\(--ease-sortie\) both; \}/.test(vcss) || !/prefers-reduced-motion: reduce\) \{ \.v3 \[data-m\] \{ animation: none !important; \} \}/.test(vcss) || /infinite/.test(vcss)) bad.push('visuels.css');
  const vs = rd('v3/visuels.js'), ap = (/const APERCU = \{([\s\S]*?)\n\};/.exec(vs) || [])[1] || '';
  /* phase 5 : les aperçus d'outils de l'accueil sont les vignettes animées images/v5 (contrôlées par qa/p5-outils-check.mjs et v3-accueil-check) */
  if ((ap.match(/oimg\('outil-[a-z]+'\)/g) || []).length !== 2 && MARKS(ap).length !== 2) bad.push('accueil : aperçus');
  ok(!bad.length, `9 vignettes d'outils (#outils, #pratiquer, accueil) : un seul mouvement chacune, joué au survol ou au focus seulement, une fois, fixe sous mouvement réduit ${bad.join(' | ')}`);
}

/* ====================================================================== 10. couvertures */
/* phase 7 (27 déc. 2026) : les couvertures au trait à un seul mouvement des 16 articles, des 6 fiches et de « À la une » (v3/couvertures.js,
   MM_ART de memo.js, UNE_ART de v3/comprendre.js) sont remplacées par des couvertures animées autonomes images/v5/article-<slug>.svg et
   fiche-<slug>.svg (une <img> décorative donnée par CY.couv d'app.js), contrôlées par qa/p7-couvertures-check.mjs. Ici : plus aucun data-m
   ni ancien dessin pour elles ; les 3 dessins d'outil gardent leur mouvement unique, en attente hors écran puis joué à l'apparition. */
{
  const bad = [];
  if (fs.existsSync(path.join(ROOT, 'v3/couvertures.js'))) bad.push('v3/couvertures.js encore là');
  if (/MM_ART|data-m=/.test(rd('memo.js')) || /UNE_ART|data-m=/.test(rd('v3/comprendre.js'))) bad.push('anciens dessins de fiches ou de « À la une »');
  const art = rd('v3/outil-art.js'); if ([...art.matchAll(/^ '(outil-[a-z]+)':'(.*)',?$/gm)].some(f => MARKS(f[2]).length !== 1) || MARKS(art).length !== 3) bad.push('dessins d\'outil');
  /* textes alternatifs, décoratifs : comme à d8a2b9fb, data-m et pathLength retirés */
  const strip = s => s.replace(/ data-m="[a-z]"( pathLength="1")?/g, '').replace(/'il-p" data-m="s'/g, "'il-p'");
  for (const f of ['v3/outil-art.js']) {   /* phase 5 : v3/visuels.js a changé ses aperçus pour les vignettes images/v5 ; phase 7 : couvertures en images */
    const o = gitShow(BASE, f); if (!o) continue;
    if (strip(rd(f)) !== o.toString('utf8')) bad.push(f + ' : autre chose que les mouvements a changé');
  }
  for (const f of ['v3/lire.css', 'v3/univers.css', 'v3/visuels.css', 'v3/outil.css']) { const c = rd(f); if (/infinite/.test(c.split('P4-12')[1] || '')) bad.push(f + ' boucle infinie'); }
  const lire = rd('v3/lire.css');
  if (!/\.v3 \[data-arme\] \[data-m\] \{ animation-play-state: paused; \}/.test(lire) || !/\.v3 :is\(article, li\):hover \[data-vu\] \[data-m\], \.v3 \[data-vu\]:hover \[data-m\] \{ animation-name: cc-m-w2; \}/.test(lire) || !/prefers-reduced-motion: reduce\) \{ \.v3 \[data-m\] \{ animation: none !important; \} \}/.test(lire) || !/@media print \{ \.v3 \[data-m\]/.test(lire)) bad.push('lire.css');
  /* jsdom : les couvertures sont des images (aucun data-m) ; le dessin d'outil est en attente hors écran, joué à l'apparition */
  for (const [r, sel] of [['articles', '.cc-bib__couv'], ['fiches', '.cc-feuillet-carte__visuel'], ['comprendre', '.cc-u-une .cc-card-edito__fig'], ['article-reperer-phishing', '.cc-ar__couv']]) {
    const B = await boot(ROOT, 'fr', r); await sleep(300);
    const S = B.$$(sel); if (!S.length || S.some(s => s.querySelector('[data-m], svg') || !s.querySelector('img.cc-couv-img[src^="images/v5/"]'))) bad.push(`${r} : couverture`);
    ALL_ERR.push(...B.errors); B.w.close();
  }
  for (const [r, sel] of [['outil-vulns', '.c-t6-art']]) {
    const B = await boot(ROOT, 'fr', r); await sleep(500);
    const S = B.$$(sel).filter(s => s.querySelector('[data-m]'));
    if (!S.length || S.some(s => !s.hasAttribute('data-arme'))) bad.push(`${r} : pas en attente (${S.length})`);
    B.IO.forEach(o => { if ((o.o || {}).rootMargin === '0px 0px -10% 0px') o.fire(true); });
    if (S.some(s => !s.hasAttribute('data-vu') || s.hasAttribute('data-arme'))) bad.push(`${r} : pas joué à l'apparition`);
    ALL_ERR.push(...B.errors); B.w.close();
    const R = await boot(ROOT, 'fr', r, { reduce: true }); await sleep(400);
    if (R.$$(sel).some(s => s.hasAttribute('data-arme') || s.hasAttribute('data-vu'))) bad.push(`${r} : mouvement réduit`); R.w.close();
  }
  for (const f of ['fr/articles/index.html', 'en/fiches/index.html', 'fr/comprendre/index.html', 'fr/outil-vulns/index.html']) { const h = rd(f); if (/data-arme|data-vu/.test(h)) bad.push(f + ' : page statique en attente'); }
  ok(!bad.length, `10 couvertures (16 articles, 6 fiches, « À la une ») : images animées images/v5 (phase 7, qa/p7-couvertures-check.mjs), plus de dessin au trait ; 3 dessins d'outil : un seul mouvement chacun, en attente hors écran puis joué à l'apparition, jamais en boucle, rien sous mouvement réduit ; pages statiques au dessin final ${bad.join(' | ')}`);
}


/* ====================================================================== 11. pictogrammes gardés */
if (BASEDIR) {
  const icons = async dir => { const B = await boot(dir, 'fr', 'comprendre', { anim: false }); const I = JSON.stringify(B.w.CY.ICONS), f = B.$$('.cc-filtres .cc-filtre svg').length; B.w.close(); const T = await boot(dir, 'fr', 'outil-mdp', { anim: false }); const t = (T.$('.c-t6-title-icon') || { innerHTML: '' }).innerHTML; T.w.close(); const J = await boot(dir, 'fr', 'jeu-mot', { anim: false }); const j = (J.$('#main h1') || { innerHTML: '' }).innerHTML; J.w.close(); return [I, f, t, j]; };
  const [a, b] = [await icons(BASEDIR), await icons(ROOT)];
  ok(a[0] === b[0] && a[1] === b[1] && a[1] > 0 && a[2] === b[2] && a[2].includes('<svg') && a[3] === b[3] && /* phase 8 (cohérence) : v2/jeu.js aligne l'en-tête et les contenus liés des jeux sur les outils ; la table des pictogrammes des jeux reste identique */ ((x, y) => !!x && x === y)(/^const GAME_ICON = .*$/m.exec(gitShow(BASE, 'v2/jeu.js').toString()) + '', /^const GAME_ICON = .*$/m.exec(fs.readFileSync(path.join(ROOT, 'v2/jeu.js'), 'utf8').replace("'jeu-maison':'home',", '')) + '' /* phase 6 : + l'icône du nouveau jeu (maison), les autres inchangées */),
    `11 pictogrammes du 25 déc. gardés : ${Object.keys(JSON.parse(b[0])).length} icônes identiques, ${b[1]} filtres de thème illustrés, icône de titre d'outil et de jeu inchangées`);
}

/* ====================================================================== 12. poids */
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
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [], M = [];
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  const R = [...new Set([...AUD, 'comprendre', 'pratiquer', 'jeux-divertissement', 'jeux-reflexion'])];
  const cap = r => /^jeu-/.test(r) ? Infinity /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */ : TOOLS.includes(r) ? 1.05 : r === 'accueil' ? 1.01 : 1.03;
  for (const r of R) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (a > b * cap(r)) heavy.push(`${r} ${l} +${((a / b - 1) * 100).toFixed(2)} %`); }
  let mt = 0, mc = 0;
  for (const r of R) for (const l of ['fr', 'en']) { const x = after(r, l) / before(r, l) - 1; if (TOOLS.includes(r)) mt = Math.max(mt, x); else if (r !== 'accueil') mc = Math.max(mc, x); }
  ok(R.length >= 66 && !heavy.length, `12 poids à l'ouverture (gzip 9, FR et EN, ${R.length} routes) : pages d'outil ≤ +5 %, articles, fiches et catalogues ≤ +3 %, accueil ≤ +1 % par rapport à ${BASE} ${heavy.join(', ')}`);
  for (const r of ['accueil', 'outils', 'pratiquer', 'comprendre', 'articles', 'fiches', 'article-reperer-phishing', 'fiche-faux-message', ...TOOLS]) M.push(`${r} ${['fr', 'en'].map(l => { const b = before(r, l), a = after(r, l); return `${l.toUpperCase()} ${b} → ${a} (${((a / b - 1) * 100).toFixed(2)} %)`; }).join(' ; ')}`);
  M.forEach(m => note('12 ' + m));
  note(`12 hausse la plus forte : page d'outil +${(mt * 100).toFixed(2)} %, autre page +${(mc * 100).toFixed(2)} % ; chargés après l'affichage (hors mesure) : v3/outil-plus.js ${zlib.gzipSync(fs.readFileSync(path.join(ROOT, 'v3/outil-plus.js')), { level: 9 }).length} o gzip (résultat animé)`);
}

ok(!ALL_ERR.length, `aucune erreur JS ${ALL_ERR.slice(0, 3).join(' | ')}`);
console.log(fail ? `\n✗ ${fail} contrôle(s) en échec` : '\n✓ TOUT OK');
process.exit(fail ? 1 : 0);
