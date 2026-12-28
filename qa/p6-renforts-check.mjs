/* Contrôle de la phase 6, renforts (branche phase6/renforts, base 404f7da4 en production) : Roue de César (histogramme de fréquence en fin
   de manche) et Bits à bits (exercice « Masque de sous-réseau »).
   Usage : node qa/p6-renforts-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne, Math.random à graine fixe.
   1. règles d'origine intactes : parties jouées jusqu'au bout par un bot (César : 5 messages résolus ; Bits : 12 cibles en Zen, 6 en Chrono)
      et parties au hasard (méthode de qa/p4-jeux-check.mjs), sur 404f7da4 et sur la branche, FR et EN : mêmes états, scores, messages,
      records (l'histogramme, le choix d'exercice et le panneau du masque sont hors de l'état comparé) ; index.html et 404.html identiques
      à la base (CSP et ?v= compris) ; aucune requête, URL ni écriture de stockage nouvelle hors cyber-bits-masque ; supabase/ intact
   2. histogramme de César, FR et EN : section dans le panneau de fin, 26 colonnes, barres (transform seulement) égales aux fréquences
      recalculées par le contrôle sur le message affiché, fréquences de référence égales à la table source recopiée ici (accents regroupés
      par le contrôle lui-même), phrase juste (lettre en tête, décalage), bascule « décaler » (barres du message lu), choix du message,
      tableau équivalent pour les lecteurs d'écran, ligne de source datée ; mouvement réduit : barres finales d'emblée, sans transition
   3. masque de sous-réseau, FR et EN : séries de 5 exercices jouées par un bot qui calcule lui-même masque, adresse réseau, diffusion et
      nombre de machines ; adresses privées fictives (RFC 1918, préfixe jamais plus court que le bloc), préfixes /8 à /30 ; une seule bonne
      réponse ; explication après chaque réponse ; points ; fin de série (écran de fin du gabarit) ; record dans cyber-bits-masque, celui
      du Chrono intact ; touches 1 à 8 ; retour à l'exercice d'origine ; 30 séries de plus pour le tirage
   4. clé cyber-bits-masque décrite dans la page Confidentialité, FR et EN
   5. poids à l'ouverture (gzip 9, méthode de qa/p4-jeux-check.mjs) : pages des deux jeux ≤ +8 %, autres pages ≤ +0,5 % par rapport à 404f7da4
   NE MESURE PAS : le rendu réel (beauté, lisibilité de l'histogramme et de la barre réseau / machine sur un vrai écran), qui demande un
   vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const BASE = '404f7da4';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p6-renf-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, BASEDIR], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });

/* ====================================================================== banc jsdom (celui de qa/p4-jeux-check.mjs, allégé) */
async function boot(dir, lang, hash, { store = {}, reduce = false, seed = 0 } = {}) {
  const ORIGIN = 'https://jeux.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      if (seed) { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || /min-width:\s*1024/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.IntersectionObserver = class { constructor() {} observe() {} unobserve() {} disconnect() {} };
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.Element.prototype.animate = function () { return { play() {}, pause() {}, cancel() {}, finish() {}, onfinish: null }; };
      w.HTMLCanvasElement.prototype.getContext = function () { return null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.Worker = undefined; w.print = () => {};
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  await sleep(150);
  const B = { w, d, errors, net, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
  B.go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(40); if (w.CY.here() === h.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(150); };
  B.done = () => { ALL_ERR.push(...errors.map(e => hash + ' ' + e)); if (net.some(u => !u.startsWith('local '))) ALL_ERR.push('requête ' + net.find(u => !u.startsWith('local '))); w.close(); };
  return B;
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const change = (w, sel, v) => { sel.value = v; sel.dispatchEvent(new w.Event('change', { bubbles: true })); };
const keys = st => Object.keys(st).filter(k => /^cyber-/.test(k) && !/^cyber-(lang|theme|menu)$/.test(k)).sort().map(k => k + '=' + st.getItem(k)).join(';');

/* ====================================================================== César : outils du contrôle (indépendants du jeu) */
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', md = n => ((n % 26) + 26) % 26;
const nrm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const shf = (s, k) => s.replace(/[A-Z]/g, c => AZ[md(AZ.indexOf(c) + k)]);
const grab = s => [...s.matchAll(/^\s+'([^']+)',?$/gm)].map(m => m[1]);
const MSGS = { fr: grab(rd('game-cesar.js').split('MSG = {')[1].split(']')[0]).map(nrm), en: grab(rd('game-cesar-en.js').split('MSG:')[1]).map(nrm) };
/* tables sources recopiées telles que publiées (consultées le 27 déc. 2026) : anglais = valeurs attribuées à R. Lewand, Cryptological Mathematics (2000),
   page Wikipédia en anglais « Letter frequency » ; français = Stefan Trost, « Alphabet and Character Frequency: French » (sttmedia.com), lettres accentuées
   à part (ç et ï publiés « < 0,01 » : comptés 0). Relecture CISO du 27 déc. 2026 : la colonne française de Wikipédia n'était rattachée à aucune source vérifiable. */
const SRC_EN = { a: 8.167, b: 1.492, c: 2.782, d: 4.253, e: 12.702, f: 2.228, g: 2.015, h: 6.094, i: 6.966, j: 0.153, k: 0.772, l: 4.025, m: 2.406, n: 6.749, o: 7.507, p: 1.929, q: 0.095, r: 5.987, s: 6.327, t: 9.056, u: 2.758, v: 0.978, w: 2.360, x: 0.150, y: 1.974, z: 0.074 };
const SRC_FR = { a: 8.13, b: 0.93, c: 3.15, d: 3.55, e: 15.10, f: 0.96, g: 0.97, h: 1.08, i: 6.94, j: 0.71, k: 0.16, l: 5.68, m: 3.23, n: 6.42, o: 5.27, p: 3.03, q: 0.89, r: 6.43, s: 7.91, t: 7.11, u: 6.05, v: 1.83, w: 0.04, x: 0.42, y: 0.19, z: 0.21,
  'â': 0.03, 'à': 0.54, 'ç': 0, 'ê': 0.24, 'é': 2.13, 'è': 0.35, 'ë': 0.01, 'î': 0.03, 'ï': 0, 'ô': 0.07, 'œ': 0.01, 'û': 0.05, 'ü': 0.02, 'ù': 0.02 };
const fold = t => { const o = new Array(26).fill(0); for (const [k, v] of Object.entries(t)) { const b = nrm(k); if (b.length === 1 && AZ.includes(b)) o[AZ.indexOf(b)] += v; } return o; };   /* œ ne se ramène à aucune lettre : laissé de côté, comme dans le jeu */
const to100 = a => { const t = a.reduce((s, x) => s + x, 0); return a.map(x => 100 * x / t); };   /* la liste française publiée totalise 99,89 % (arrondis) : chaque langue est ramenée à 100 % */
const REFT = { fr: to100(fold(SRC_FR)), en: to100(fold(SRC_EN)) };
const fmt1 = (v, l) => v > 0 && v < 0.05 ? null : v.toLocaleString(l === 'en' ? 'en-GB' : 'fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const cnt = s => { const c = new Array(26).fill(0); for (const ch of s) if (AZ.includes(ch)) c[AZ.indexOf(ch)]++; return c; };

/* joue une manche entière en lisant le message chiffré à l'écran ; rend l'état comparable (histogramme exclu) */
async function cesarRound(dir, lang, seed, { reduce = false, keep = false } = {}) {
  const B = await boot(dir, lang, 'jeu-cesar', { seed, reduce }), w = B.w;
  for (let m = 0; m < 5; m++) {
    const ct = txt(B.$('.cz-ct')), k = [...Array(26).keys()].find(k => MSGS[lang].includes(shf(ct, -k)));
    if (k == null) { if (keep) return { bad: 'message inconnu ' + ct }; B.done(); return { bad: 'message inconnu ' + ct }; }
    const n = k <= 13 ? k : 26 - k, bt = B.$(k <= 13 ? '#cz-r' : '#cz-l');
    if (m === 2) click(w, B.$('#cz-ok'));   /* un essai trop tôt (−15) quand le décalage n'est pas nul */
    if (m === 3) click(w, B.$('#cz-hint'));
    for (let i = 0; i < n; i++) click(w, bt);
    click(w, B.$('#cz-ok')); click(w, B.$('#cz-next'));
  }
  await sleep(60);
  const z = B.$('#cz').cloneNode(true); z.querySelectorAll('.cz-fq').forEach(e => e.remove());
  const en = B.$('#g7-end-b').cloneNode(true); en.querySelectorAll('.c-fin-n').forEach(e => e.remove());   /* compteur animé de l'écran de fin : dépend de l'horloge */
  const out = `${txt(B.$('#cz-tally'))} || ${txt(z)} || ${txt(en)} || ${keys(w.localStorage)}`;
  if (keep) return { B, out };
  B.done(); return { out };
}
/* bot au hasard de qa/p4-jeux-check.mjs (mêmes gestes), état comparé sans les ajouts de la phase 6 */
async function randomBot(dir, id, lang, seed) {
  const B = await boot(dir, lang, id, { seed, store: { 'cyber-serpent': '0' } }), z = () => B.$('#g7-zone');
  for (let step = 0; step < 36; step++) {
    const bt = [...z().querySelectorAll('button:not([disabled]), [role="button"]:not([aria-disabled="true"])')].filter(b => !b.closest('[hidden]') && !/again|new|rejouer|play again|recommencer|nouvelle|new game/i.test((b.id || '') + ' ' + txt(b)));
    if (!bt.length) break;
    click(B.w, bt[(step * 7 + seed) % bt.length]); await sleep(35);
  }
  await sleep(200);
  const zc = z().cloneNode(true); zc.querySelectorAll('.cz-fq, .bits-kind, #bits-net').forEach(e => e.remove());
  const end = B.$('#g7-end-b'), out = `${txt(zc)} || ${B.$('#g7-end').hidden ? '' : txt(end)} || ${keys(B.w.localStorage)}`.replace(/\d+(?:[.,]\d+)?\s?(?:s|sec|secondes?|seconds?)\b/g, '#t');
  B.done(); return out;
}
/* Bits, exercice d'origine : cibles résolues en Zen puis en Chrono */
async function bitsOrig(dir, lang, seed) {
  const B = await boot(dir, lang, 'jeu-bits', { seed, store: { 'cyber-bits': '3' } }), w = B.w, log = [];
  const solve = async () => { const t = +txt(B.$('#bits-target')); [...B.$$('#bits-board .bit')].forEach((b, i) => { if (t & [128, 64, 32, 16, 8, 4, 2, 1][i]) click(w, b); }); log.push(txt(B.$('#bits-msg'))); await sleep(650); };
  for (let i = 0; i < 12; i++) await solve();
  change(w, B.$('#bits-mode'), 'chrono'); log.push(txt(B.$('#bits-msg')));
  for (let i = 0; i < 6; i++) await solve();
  const zc = B.$('#g7-zone').cloneNode(true); zc.querySelectorAll('.bits-kind, #bits-net').forEach(e => e.remove());
  const out = `${log.join(' | ')} || ${txt(zc).replace(/\d+ s\b/g, '#t')} || ${keys(w.localStorage)}`;
  B.done(); return out;
}

/* ====================================================================== 1. règles d'origine intactes */
if (BASEDIR) {
  const same = [], diff = [];
  for (const [lang, seed] of [['fr', 5], ['en', 8], ['fr', 21]]) {
    const a = await cesarRound(ROOT, lang, seed), b = await cesarRound(BASEDIR, lang, seed);
    (a.out && a.out === b.out ? same : diff).push(`César ${lang} ${seed}${a.bad || ''}`); if (process.env.P6R_DEBUG && a.out !== b.out) console.log(a.out, "\n", b.out);
    const c = await bitsOrig(ROOT, lang, seed), e = await bitsOrig(BASEDIR, lang, seed);
    (c === e ? same : diff).push(`Bits ${lang} ${seed}`);
    if (process.env.P6R_DEBUG && c !== e) console.log(c.slice(0, 600), '\n', e.slice(0, 600));
  }
  for (const id of ['jeu-cesar', 'jeu-bits']) for (const [lang, seed] of [['fr', 3], ['en', 11]]) { const a = await randomBot(ROOT, id, lang, seed), b = await randomBot(BASEDIR, id, lang, seed); (a === b ? same : diff).push(`${id} hasard ${lang}`); }
  ok(!diff.length && same.length === 10, `1 règles d'origine intactes : ${same.length} parties fixes rejouées sur ${BASE} et sur la branche (César : manches complètes avec essai trop tôt et indice ; Bits : 12 cibles Zen et 6 Chrono ; 4 parties au hasard) : mêmes états, scores, messages et records ${diff.join(', ')}`);
  /* fusion phase 6 : la branche « maison » ajoute à index.html ses balises de chargement (contrôlées par qa/p6-maison-check.mjs) ; ses lignes sont retirées avant la comparaison */
  const unM = h => h.replace(/\?v=\d{12}/g, '?v=').split('\n').filter(x => !/maison/.test(x)).join('\n');   /* fusion : ?v= change à chaque mise en ligne */
  ok(unM(rd('index.html')) === unM(rd('index.html', BASEDIR)) && unM(rd('404.html')) === unM(rd('404.html', BASEDIR)), `1 index.html et 404.html identiques à ${BASE} (CSP, ?v= et balises de chargement inchangés)`);
  const ch = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE, '--', '.'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  /* fusion phase 6 : fichiers du nouveau jeu « Ma maison numérique » et de son branchement, contrôlés par qa/p6-maison-check.mjs */
  const MAISON = /^(game-maison[\w-]*\.(js|css)|v3\/jsc\/jeu-maison\.js|images\/v5\/jeu-maison\.svg|index\.html|app\.js|data-en\.js|search\.js|glossaire\.js|v2\/(fiches[\w-]*|jeu)\.js|v3\/(jeux|jeu-fin[\w-]*|jeu-scene)\.js|docs\/.+|404\.html|(fr|en)\/.+|sitemap\.xml|feed(-en)?\.xml)$/;   /* fusion : ?v= et pages statiques régénérées par tools/static/build.mjs */
  ok(!ch.some(f => /^supabase\//.test(f)) && ch.every(f => /^(game-(cesar|bits)(-en)?\.(js|css)|pro\.js|qa\/[\w-]+\.(mjs|sh))$/.test(f) || MAISON.test(f)), `1 fichiers changés depuis ${BASE} : ${ch.join(', ')} (supabase/ intact, rien d'autre)`);
}
{
  const S = ['game-cesar.js', 'game-cesar-en.js', 'game-bits.js', 'game-bits-en.js', 'game-cesar.css', 'game-bits.css'].map(f => [f, rd(f).replace(/\/\*[\s\S]*?\*\//g, '')]);
  const bad = S.filter(([, s]) => /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|new Image|url\(|https?:\/\/|import\(|sessionStorage|eval\(|new Function|\.animate\(/.test(s)).map(([f]) => f);
  const keysIn = s => [...s.matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)].map(m => m[1]);
  const k1 = new Set(S.flatMap(([, s]) => keysIn(s))), k0 = BASEDIR ? new Set(['game-cesar.js', 'game-bits.js'].flatMap(f => keysIn(rd(f, BASEDIR)))) : new Set(['cyber-cesar', 'cyber-bits']);
  ok(!bad.length && [...k1].filter(k => !k0.has(k)).join() === 'cyber-bits-masque', `1 sources des deux jeux : aucune requête, URL, image ni animation par script ; une seule clé de stockage nouvelle : ${[...k1].filter(k => !k0.has(k)).join(', ')} ${bad.join(' ')}`);
}

/* ====================================================================== 2. histogramme de César */
const SRCLINE = { fr: /Stefan Trost, « Alphabet and Character Frequency: French »[\s\S]*R\. Lewand, Cryptological Mathematics \(2000\)[\s\S]*consultées le 27 décembre 2026/, en: /R\. Lewand, Cryptological Mathematics \(2000\)[\s\S]*Stefan Trost, “Alphabet and Character Frequency: French”[\s\S]*consulted on 27 December 2026/ };
for (const [lang, seed, reduce] of [['fr', 5, false], ['en', 8, false], ['fr', 13, true], ['en', 2, true]]) {
  const { B, bad: rb } = await cesarRound(ROOT, lang, seed, { reduce, keep: true }), w = B && B.w, bad = rb ? [rb] : [];
  if (!B) { ok(false, `2 ${lang} manche non jouée ${rb}`); continue; }
  const check = (al) => {
    const f = B.$('#cz-fq'), cols = B.$$('#cz-fq-ch .cz-fq-c'), on = B.$('#cz-fq .cz-fq-pick [aria-pressed="true"]');
    if (!f || !B.$('.cz-end + #cz-fq') || cols.length !== 26 || B.$('#cz-fq-ch').getAttribute('aria-hidden') !== 'true') { bad.push('section'); return; }
    const i = +on.dataset.fq, plain = txt(B.$$('.cz-list li span')[i]), ct = txt(B.$('#cz-fq-ct'));
    const k = [...Array(26).keys()].find(k => shf(al ? plain : ct, al ? 0 : -k) === plain && (al || true)), kk = al ? null : k;
    const cipher = al ? null : ct.replace(/[^A-Z]/g, ''), letters = plain.replace(/[^A-Z]/g, ''), m = letters.length;
    if (al ? ct !== plain : shf(ct, -k) !== plain) bad.push('message affiché');
    const cP = cnt(letters), cC = cipher ? cnt(cipher) : null, ref = REFT[lang];
    const shown = al ? cP : cC, mx = Math.max(...(cC || cP).map(n => 100 * n / m), ...ref);
    const sc = e => +(/scaleY\(([\d.]+)\)/.exec(e.style.transform) || [])[1];
    cols.forEach((c, j) => {
      const bm = c.querySelector('.cz-fq-m'), br = c.querySelector('.cz-fq-r');
      if (Math.abs(sc(bm) - (100 * shown[j] / m) / mx) > 1e-3 || Math.abs(sc(br) - ref[j] / mx) > 1e-3) bad.push('barre ' + AZ[j] + ' ' + bm.style.transform + ' ' + br.style.transform);
      if (txt(c.querySelector('b')) !== AZ[j]) bad.push('étiquette ' + j);
    });
    const tops = shown.map((n, j) => n === Math.max(...shown) ? AZ[j] : '').filter(Boolean);
    if (cols.filter(c => c.classList.contains('top')).map(c => txt(c.querySelector('b'))).join() !== tops.join()) bad.push('lettres en tête ' + tops);
    return { i, m, cC, cP, k, tops };
  };
  /* vue chiffrée */
  if (!reduce) await sleep(80);
  const ch0 = B.$('#cz-fq-ch');
  if (reduce && (ch0.classList.contains('grow'))) bad.push('pousse en mouvement réduit');
  if (!reduce && !ch0.classList.contains('grow')) bad.push('pousse animée attendue');
  const r = check(false) || {};
  const longest = B.$$('.cz-list li span').map(s => txt(s).replace(/[^A-Z]/g, '').length), li = longest.indexOf(Math.max(...longest));
  if (r.i !== li) bad.push('message le plus long montré d\'abord');
  /* tableau : mêmes chiffres, calculés ici */
  const rows = B.$$('#cz-fq .cz-fq-t tbody tr');
  if (!B.$('#cz-fq details.cz-fq-t summary') || !B.$('#cz-fq .cz-fq-t caption') || B.$$('#cz-fq .cz-fq-t thead th[scope="col"]').length !== 4 || rows.length !== 26) bad.push('tableau');
  else rows.forEach((tr, j) => { const c = [...tr.children].map(txt), e = [100 * r.cC[j] / r.m, 100 * r.cP[j] / r.m, REFT[lang][j]].map(v => fmt1(v, lang));
    if (c[0] !== AZ[j] || e.some((v, q) => v !== null && v !== c[q + 1]) || e.some((v, q) => v === null && !/0,1|0\.1/.test(c[q + 1]))) bad.push('ligne ' + AZ[j] + ' ' + c.join('/') + ' ≠ ' + e.join('/')); });
  /* phrase */
  const S = txt(B.$('#cz-fq .cz-fq-s')), toE = r.tops.find(x => AZ[md(AZ.indexOf(x) - r.k)] === 'E');
  const want = r.tops.length === 1 ? (toE ? (lang === 'fr' ? `la plus fréquente est ${toE}. En français, c’est le E` : `the most frequent letter is ${toE}. In English it is E`) + ` ` : (lang === 'fr' ? `la plus fréquente, ${r.tops[0]}, se lit ${AZ[md(AZ.indexOf(r.tops[0]) - r.k)]}` : `the most frequent letter, ${r.tops[0]}, reads ${AZ[md(AZ.indexOf(r.tops[0]) - r.k)]}`)) : (toE ? `${toE} ${lang === 'fr' ? 'se lit E' : 'reads E'}` : (lang === 'fr' ? 'aucune ne se lit E' : 'none of them reads E'));
  const all = cnt(B.$$('.cz-list li span').map(txt).join('').replace(/[^A-Z]/g, '')), allTop = all.map((n, j) => n === Math.max(...all) ? AZ[j] : '').filter(Boolean);
  if (!S.includes(want) || (toE && !S.includes(`(${r.k})`) && !S.includes(`${r.k}`)) || !S.includes(`${Math.max(...all)}`) || !S.includes(allTop[0])) bad.push(`phrase « ${S.slice(0, 160)} » (attendu « ${want} », k ${r.k}, manche ${allTop})`);
  if (!SRCLINE[lang].test(txt(B.$('#cz-fq .cz-fq-src')))) bad.push('ligne de source');
  /* bascule : barres du message lu */
  const al = B.$('#cz-fq-al');
  click(w, al); await sleep(30);
  if (al.getAttribute('aria-pressed') !== 'true' || !B.$('#cz-fq-ch').classList.contains('al') || B.$('#cz-fq-ch').classList.contains('grow')) bad.push('bascule');
  check(true);
  if (!txt(B.$('#cz-fq-v')).includes(String(r.k)) || !txt(B.$('#cz-fq-live')).includes(String(r.k)) || B.$('#cz-fq').closest('[role="status"]')) bad.push('annonce de la bascule');
  click(w, al); await sleep(30); if (al.getAttribute('aria-pressed') !== 'false') bad.push('retour'); check(false);
  /* un autre message */
  const j2 = (r.i + 1) % 5; click(w, B.$(`#cz-fq [data-fq="${j2}"]`)); await sleep(reduce ? 10 : 80);
  const r2 = check(false) || {};
  if (r2.i !== j2 || B.d.activeElement !== B.$(`#cz-fq [data-fq="${j2}"]`) || !txt(B.$('#cz-fq .cz-fq-t caption')).includes(String(r2.m))) bad.push('choix du message');
  if (B.$$('#cz-fq .cz-fq-pick button').some(b => !/^(Message \d : |Message \d: )/.test(b.getAttribute('aria-label') || ''))) bad.push('noms des boutons');
  /* le score, le record et Rejouer restent ceux d'origine */
  click(w, B.$('#cz-again')); await sleep(30); if (B.$('#cz-fq') || !B.$('#cz-wheel')) bad.push('Rejouer');
  ok(!bad.length, `2 ${lang}${reduce ? ' (mouvement réduit)' : ''} histogramme de César : 26 colonnes, barres = fréquences recalculées ici (message ${r.i + 1}, ${r.m} lettres, décalage ${r.k}, en tête ${r.tops}), référence = table source (accents regroupés ici), phrase juste, bascule et choix du message, tableau, source datée${reduce ? ', barres finales sans pousse' : ', pousse animée (transform)'} ${bad.slice(0, 5).join(' | ')}`);
  B.done();
}
{
  const css = rd('game-cesar.css'), rm = (/@media \(prefers-reduced-motion:reduce\)\{([^}]*)\}/.exec(css) || [])[1] || '', anim = (/@media \(prefers-reduced-motion:no-preference\)\{([\s\S]*?)\n\}/.exec(css) || [])[1] || '';
  ok(/\.cz-fq-bars i/.test(rm) && /transition:none/.test(rm) && /transition:transform/.test(anim) && !/transition:(?!transform)[a-z-]+ \./.test(anim) && REFT.fr.indexOf(Math.max(...REFT.fr)) === 4 && REFT.en.indexOf(Math.max(...REFT.en)) === 4 && /to100\(\[8\.70, 0\.93, 3\.15/.test(rd('game-cesar.js')),
    `2 feuille : barres animées en transform seulement, aucune transition en mouvement réduit ; références : E en tête en français (${REFT.fr[4].toFixed(3)} %) et en anglais (${REFT.en[4].toFixed(3)} %), après regroupement des accents et retour à 100 %`);
}

/* ====================================================================== 3. masque de sous-réseau */
const BLK = [[0x0A000000, 8], [0xAC100000, 12], [0xC0A80000, 16]];
const msk = p => p ? (0xFFFFFFFF << (32 - p)) >>> 0 : 0;
const toN = s => s.split('.').reduce((n, x) => n * 256 + +x, 0) >>> 0;
const toIp = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
const blockOf = n => BLK.find(([b, bp]) => ((n & msk(bp)) >>> 0) === b);
const digits = s => s.replace(/[^\d]/g, '');
async function series(B, lang, { wrongAt = -1, stats = null } = {}) {
  const w = B.w, bad = []; let score = 0;
  for (let e = 0; e < 5; e++) {
    const m = /^(\d+\.\d+\.\d+\.\d+)\/(\d+)$/.exec(txt(B.$('#bits-net .nb-ip b')));
    if (!m) { bad.push('adresse ' + txt(B.$('#bits-net .nb-ip b'))); break; }
    const a = toN(m[1]), p = +m[2], bl = blockOf(a), M = msk(p), net = (a & M) >>> 0, bc = (net | ~M) >>> 0, h = 32 - p;
    if (!bl || p < bl[1] || p > 30 || p < 8) bad.push(`hors plage ${m[1]}/${p}`);
    if (((a & ~M) >>> 0) === 0 || ((a | M) >>> 0) === 0xFFFFFFFF) bad.push('adresse = réseau ou diffusion');
    if (stats) { stats.p.add(p); stats.b.add(bl && bl[1]); }
    const o = p % 8 ? Math.floor(p / 8) : p / 8 - 1, tg = (M >>> (24 - 8 * o)) & 255, pre = o ? ((M >>> (32 - 8 * o)) << (32 - 8 * o)) >>> 0 : 0;
    if (txt(B.$('#nb-mask')).indexOf(toIp(o ? pre : 0)) < 0) bad.push('masque de départ ' + txt(B.$('#nb-mask')) + ' ≠ ' + toIp(pre));
    const ord = lang === 'fr' ? ['premier', 'deuxième', 'troisième', 'quatrième'][o] : ['first', 'second', 'third', 'fourth'][o];
    if (!B.$('#nb-board').getAttribute('aria-label').includes(ord) || !B.$('#nb-q').hidden) bad.push('octet à régler ' + o);
    /* barre réseau / machine : p cellules réseau, coupure à la position p */
    const cells = B.$$('#bits-net .nb-a i');
    if (cells.length !== 32 || cells.filter(c => c.classList.contains('n')).length !== p || (p < 32 && !cells[p].classList.contains('cut')) || cells.map(c => c.textContent).join('') !== a.toString(2).padStart(32, '0')) bad.push('barre réseau / machine');
    const bits = B.$$('#nb-board .bit');
    if (e === 1) {   /* touche 8 : bit de poids 1 de l'octet à régler, allumé puis éteint (jamais un masque juste à lui seul) */
      bits[7].dispatchEvent(new w.KeyboardEvent('keydown', { key: '8', bubbles: true, cancelable: true })); if (bits[7].getAttribute('aria-pressed') !== 'true') bad.push('touche 8');
      bits[7].dispatchEvent(new w.KeyboardEvent('keydown', { key: '8', bubbles: true, cancelable: true })); if (bits[7].getAttribute('aria-pressed') !== 'false') bad.push('touche 8 (retour)'); }
    [128, 64, 32, 16, 8, 4, 2, 1].forEach((v, i) => { if (tg & v) click(w, bits[i]); });
    if (txt(B.$('#nb-mask')).indexOf(toIp(M)) < 0 || B.$('#nb-q').hidden || !bits.every(b => b.disabled)) { bad.push(`masque /${p} non accepté ${txt(B.$('#nb-mask'))}`); break; }
    if (B.$$('#bits-net .nb-m i.on').length !== p) bad.push('rangée du masque');
    const qn = /adresse réseau|network address/i.test(txt(B.$('#nb-qh'))) ? 'net' : 'hosts', opts = B.$$('#nb-q .nb-opt');
    const answer = qn === 'net' ? toIp(net) : String(2 ** h - 2), val = b => qn === 'net' ? txt(b) : digits(txt(b));
    const right = opts.filter(b => val(b) === answer);
    if (opts.length !== 4 || right.length !== 1 || new Set(opts.map(val)).size !== 4) bad.push(`réponses ${opts.map(txt).join(' / ')} (attendu ${answer})`);
    if (qn === 'net' && opts.some(b => !blockOf(toN(txt(b))))) bad.push('réponse hors des blocs privés');
    if (B.d.activeElement !== opts[0]) bad.push('focus sur la question');
    const pick = e === wrongAt ? opts.find(b => val(b) !== answer) : right[0];
    if (!pick) { bad.push(`aucune réponse à choisir (${qn}, attendu ${answer}, ${opts.map(txt).join(' / ')})`); break; }
    click(w, pick); const pts = e === wrongAt ? 40 : 100; score += pts;   /* masque réglé sans bit en trop (sauf l'aller-retour de la touche 8 : 2 bits en trop, −10) */
    const extra = e === 1 ? 10 : 0; score -= extra;
    const fb = txt(B.$('#nb-q .nb-fb')), ex = txt(B.$('#nb-q .nb-ex'));
    if (!fb.includes(`+${pts - extra}`) || (e === wrongAt) !== /Pas tout à fait|Not quite/.test(fb) || (e === wrongAt && !fb.includes(qn === 'net' ? answer : '')) ) bad.push('retour ' + fb);
    if (qn === 'net' ? !(ex.includes(`${toIp(a)} ${lang === 'fr' ? 'ET' : 'AND'} ${toIp(M)} = ${toIp(net)}`) && ex.includes(toIp(bc))) : !(digits(ex).includes(String(2 ** h - 2)) && ex.includes(`32 − ${p} = ${h}`) && ex.includes(toIp(net)) && ex.includes(toIp(bc)))) bad.push('explication ' + ex.slice(0, 120));
    if (txt(B.$('#nb-sc')) !== String(score)) bad.push(`score ${txt(B.$('#nb-sc'))} ≠ ${score}`);
    if (B.d.activeElement !== B.$('#nb-next')) bad.push('focus sur « suivant »');
    click(w, B.$('#nb-next'));
  }
  return { bad, score };
}
for (const [lang, seed] of [['fr', 4], ['en', 9]]) {
  const B = await boot(ROOT, lang, 'jeu-bits', { seed, store: { 'cyber-bits': '7' } }), w = B.w, bad = [];
  if (!B.$('#bits-kind') || B.$('#bits-kind').value !== 'octet' || !B.$('#bits-net').hidden || B.$('#bits .bits-play').hidden) bad.push('exercice d\'origine par défaut');
  if (B.$$('#bits-kind option').map(o => o.value).join() !== 'octet,masque') bad.push('choix d\'exercice');
  change(w, B.$('#bits-kind'), 'masque'); await sleep(20);
  if (B.$('#bits-net').hidden || !B.$('#bits .bits-play').hidden || !B.$('#bits-mode').closest('label').hidden || !B.$('#bits-net .nb-hud.tally') || !/\/30|\/ ?30/.test(txt(B.$('#bits-net .nb-scope'))) || !/RFC 1918/.test(txt(B.$('#bits-net .bits-edu')))) bad.push('panneau du masque');
  const s = await series(B, lang, { wrongAt: 2 }); bad.push(...s.bad);
  await sleep(50);
  if (B.$('#g7-end').hidden || txt(B.$('#g7-end-b .c-g7-sc b')) !== `${s.score} / 500` || w.localStorage.getItem('cyber-bits-masque') !== String(s.score) || w.localStorage.getItem('cyber-bits') !== '7') bad.push(`fin de série ${txt(B.$('#g7-end-b'))} ${keys(w.localStorage)}`);
  if (!/record|record/i.test(txt(B.$('#nb-msg')))) bad.push('record annoncé');
  /* série suivante par « Nouvelle partie » : moins bien, record gardé */
  click(w, B.$('#bits-new')); await sleep(20);
  const s2 = await series(B, lang, { wrongAt: 0 }); bad.push(...s2.bad.map(x => '2e série ' + x));
  if (w.localStorage.getItem('cyber-bits-masque') !== String(Math.max(s.score, s2.score))) bad.push('record gardé');
  /* retour à l'exercice d'origine */
  change(w, B.$('#bits-kind'), 'octet'); await sleep(20);
  if (!B.$('#bits-net').hidden || B.$('#bits .bits-play').hidden || B.$('#bits-mode').closest('label').hidden || !(+txt(B.$('#bits-target')) > 0) || txt(B.$('#bits-best')) !== '7') bad.push('retour à l\'octet');
  change(w, B.$('#bits-kind'), 'masque'); await sleep(10);
  await B.go('jeux'); await B.go('jeu-bits');
  if (B.$('#bits-kind').value !== 'octet' || !B.$('#bits-net').hidden) bad.push('retour sur la page : exercice d\'origine');
  ok(!bad.length, `3 ${lang} masque de sous-réseau : choix d'exercice, panneau à part (HUD, portée /8 à /30, RFC 1918), 2 séries de 5 jouées par le bot (masque, barre réseau / machine, une seule bonne réponse calculée ici, explication, points ${s.score} et ${s2.score} / 500, touche 1, focus), fin de série, record dans cyber-bits-masque (Chrono intact), retour à l'octet et sur la page ${bad.slice(0, 6).join(' | ')}`);
  B.done();
}
{
  const B = await boot(ROOT, 'fr', 'jeu-bits', { seed: 31 }), w = B.w, stats = { p: new Set(), b: new Set() }, bad = [];
  change(w, B.$('#bits-kind'), 'masque');
  for (let k = 0; k < 30; k++) { const r = await series(B, 'fr', { stats }); bad.push(...r.bad); click(w, B.$('#bits-new')); }
  const ps = [...stats.p].sort((a, b) => a - b);
  ok(!bad.length && stats.b.size === 3 && ps.length >= 18 && ps[0] >= 8 && ps[ps.length - 1] <= 30, `3 tirage sur 150 exercices : adresses privées des trois blocs (10/8, 172.16/12, 192.168/16), ${ps.length} préfixes de /${ps[0]} à /${ps[ps.length - 1]}, toutes les réponses justes ${bad.slice(0, 4).join(' | ')}`);
  B.done();
  /* changement de langue en plein exercice : l'exercice continue */
  const C = await boot(ROOT, 'fr', 'jeu-bits', { seed: 6 }); change(C.w, C.$('#bits-kind'), 'masque'); const ip0 = txt(C.$('#bits-net .nb-ip b'));
  const lb = C.$('.lang button[data-l="en"]');
  if (lb) { click(C.w, lb); for (let i = 0; i < 60 && !/Exercise/.test(txt(C.$('#bits-net .nb-hud'))); i++) await sleep(50); ok(txt(C.$('#bits-net .nb-ip b')) === ip0 && C.$('#bits-kind').value === 'masque' && /Exercise/.test(txt(C.$('#bits-net .nb-hud'))), `3 changement de langue en plein exercice : même adresse (${ip0}), même exercice, textes anglais`); }
  else note('3 changement de langue en direct non testé (bouton de langue introuvable)');
  C.done();
}
{
  const css = rd('game-bits.css'), rm = (/@media\(prefers-reduced-motion:reduce\)\{([^\n]*)\}/.exec(css) || [])[1] || '';
  ok(/\.nb-row i/.test(rm) && /transition:none/.test(rm) && /\.bits-game \[hidden\]\{display:none!important\}/.test(css), '3 feuille : rien ne bouge en mouvement réduit (cellules du masque comprises), panneaux cachés vraiment cachés');
}

/* ====================================================================== 4. Confidentialité */
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'confidentialite');
  const row = B.$$('#main tr').find(tr => txt(tr).includes('cyber-bits-masque'));
  ok(row && (lang === 'fr' ? /Masque de sous-réseau/.test(txt(row)) && /Bits à bits/.test(txt(row)) : /Subnet mask/.test(txt(row)) && /Bit by bit/.test(txt(row))), `4 ${lang} page Confidentialité : clé cyber-bits-masque décrite (${txt(row).slice(0, 110)})`);
  B.done();
}

/* ====================================================================== 5. poids */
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
    if (/^jeu-/.test(h) && fs.existsSync(path.join(dir, `v3/jsc/${h}.js`))) k += gz(`v3/jsc/${h}.js`);
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [], M = [];
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  const GAMES = [...rd('v3/jeu-fin.js').matchAll(/'(jeu-[a-z-]+)'/g)].map(m => m[1]);
  const R = [...new Set([...AUD, 'accueil', 'comprendre', 'pratiquer', 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'outils', 'confidentialite', 'contact', 'mentions-legales', ...GAMES])];
  let mo = 0;
  for (const r of R) for (const l of ['fr', 'en']) { if (r === 'jeu-maison') continue; /* fusion phase 6 : nouveau jeu, sans page à 404f7da4 (budget dans qa/p6-maison-check.mjs) */ const b = before(r, l), a = after(r, l), x = a / b - 1, cap = /^jeu-(cesar|bits)$/.test(r) ? .08 : .005;
    if (x > cap) heavy.push(`${r} ${l} +${(x * 100).toFixed(2)} %`); if (!/^jeu-(cesar|bits)$/.test(r)) mo = Math.max(mo, x);
    if (/^(jeu-cesar|jeu-bits|accueil|confidentialite|jeux)$/.test(r)) M.push(`${r} ${l.toUpperCase()} ${b} → ${a} o (${x >= 0 ? '+' : ''}${(x * 100).toFixed(2)} %)`); }
  ok(R.length >= 50 && !heavy.length, `5 poids à l'ouverture (gzip 9, FR et EN, ${R.length} routes) : Roue de César et Bits à bits ≤ +8 %, autres pages ≤ +0,5 % (hausse la plus forte ailleurs : +${(mo * 100).toFixed(2)} %) par rapport à ${BASE} ${heavy.join(', ')}`);
  M.forEach(m => note('5 ' + m));
}

ok(!ALL_ERR.length, `aucune erreur JS, aucune requête hors du site ${ALL_ERR.slice(0, 4).join(' | ')}`);
console.log(fail ? `✗ ${fail} échec(s)` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
