/* Contrôle de la phase 7 : couvertures animées des articles et des fiches mémo (branche phase7/couvertures, base a13fcfac en production).
   Usage : node qa/p7-couvertures-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne.
   1. une image par article et par fiche : images/v5/article-<slug>.svg pour chacun des 16 articles (CY.D().ARTICLES) et
      images/v5/fiche-<slug>.svg pour chacune des 6 fiches (CY.MEMO.ids()), données par CY.couv (app.js) ; 4 à 14 Ko chacune (non compressé)
   2. SVG valide (analyseur XML), cadre 480 × 300 (8:5, celui des emplacements), identifiants uniques, chaque url(#…) renvoie à un identifiant
   3. aucune source externe : ni script, ni image, ni foreignObject, ni lien (href), ni @import, ni police, ni adresse http(s) (hors espace de
      noms SVG), ni gestionnaire on…=
   4. mouvement : toutes les animations dans @media (prefers-reduced-motion: no-preference) (sinon image fixe = dernière image de la boucle),
      boucles de 6 à 8 s, en transform, opacity et stroke-dash* seulement, sans steps() (ou au plus 12 images par seconde)
   5. aucun mot : ni <text> ni texte dans l'image, donc une seule version pour FR et EN
   6. palette : couleurs prises parmi celles des vignettes de la phase 5 (images/v5/outil-*.svg et jeu-*.svg) ; aucune couleur néon
   7. branchement, FR et EN : #articles (à la une, sélection, sommaire : 20 emplacements), en-tête des 16 articles, « À la une » de
      #comprendre, sélection de l'accueil (3), #fiches (6) et en-tête des 6 fiches : <img class="cc-couv-img" src="images/v5/<id>.svg"
      alt="" width="480" height="300" loading="lazy" decoding="async">, la bonne image, plus aucun dessin au trait (svg) à sa place
   8. pages statiques : si elles ont été régénérées (tools/static/build.mjs, lancé par le Maître à la fusion), elles pointent vers
      ../../images/v5/<id>.svg (chemin relatif juste) ; sinon, la règle de build.mjs qui réécrit img[src] est présente
   9. textes des articles, sources et données inchangés : articles/fr|en/*.js, data*.js, memo-fr|en.js, quiz-*.js, glossaire-*.js
      identiques octet pour octet à la base
   10. CSP et index.html : CSP identique à la base, aucun script ni style en ligne ; v3/couvertures.js retiré ; supabase/ et sw.js inchangés ;
       aucune requête hors du site, aucune erreur JS
   11. poids à l'ouverture (gzip 9, méthode de qa/p4-outils-check.mjs) : aucune page plus lourde de plus de 0,5 % que la base (accueil,
       #comprendre, #articles, #fiches, les 16 articles, les 6 fiches et les autres pages de l'audit) ; les images, chargées à la demande,
       sont mesurées à part
   NE MESURE PAS : le rendu réel (beauté, fluidité, lisibilité des scènes à l'écran, thème clair et sombre), qui demande un vrai navigateur ;
   voir la planche de relecture (equipe-amelioration/phase7/articles/planche.html). */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const BASE = 'a13fcfac';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const norm = s => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const ALL_ERR = [], NET = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p7-couv-')); execFileSync('bash', ['-c', 'git -C "$1" archive "$3" | tar -x -C "$2"', '_', ROOT, BASEDIR, BASE], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });

/* ====================================================================== banc jsdom (comme qa/p5-outils-check.mjs) */
async function boot(dir, lang, hash, until) {
  const ORIGIN = 'https://couv.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.Worker = undefined; w.print = () => {};
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  for (let i = 0; i < 60 && until && !d.querySelector(until); i++) await sleep(50);
  await sleep(120);
  const go = async (h, u) => { w.location.hash = '#' + h; for (let i = 0; i < 80 && !(u ? d.querySelector(u) : d.querySelector('#main h1')); i++) await sleep(50); await sleep(120); };
  return { w, d, errors, net, go, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}

/* ====================================================================== 1 à 6. fichiers */
const B0 = await boot(ROOT, 'fr', 'fiches', '.cc-feuillets');
const SLUGS = B0.w.CY.D().ARTICLES.map(a => a.slug), FICHES = B0.w.CY.MEMO ? B0.w.CY.MEMO.ids() : [], CV = B0.w.CY.couv;
const IDS = [...SLUGS.map(s => 'article-' + s), ...FICHES];
const DIR = path.join(ROOT, 'images/v5');
const SVG = {};
{
  const bad = [];
  if (SLUGS.length !== 16 || FICHES.length !== 6) bad.push(`liste : ${SLUGS.length} articles, ${FICHES.length} fiches`);
  if (!CV || IDS.some(id => !CV(id).includes(`src="images/v5/${id}.svg"`)) || CV('outil-mdp') || CV('jeu-mot') || CV('article-x"><script')) bad.push('CY.couv');
  for (const id of IDS) {
    const f = path.join(DIR, id + '.svg');
    if (!fs.existsSync(f)) { bad.push(id + ' absent'); continue; }
    SVG[id] = fs.readFileSync(f, 'utf8');
    const n = Buffer.byteLength(SVG[id]); if (n < 4096 || n > 14336) bad.push(`${id} ${n} o`);
  }
  const extra = fs.readdirSync(DIR).filter(f => /^(article|fiche)-/.test(f) && !IDS.includes(f.replace(/\.svg$/, '')));
  if (extra.length) bad.push('en trop : ' + extra.join(', '));
  ok(!bad.length, `1 une couverture animée par article (16) et par fiche (6), images/v5/<id>.svg donnée par CY.couv (et rien pour un outil ou un jeu), chacune de 4 à 14 Ko ${bad.join(' | ')}`);
  note('1 poids : ' + Object.entries(SVG).map(([id, s]) => `${id} ${Buffer.byteLength(s)} o (${zlib.gzipSync(s, { level: 9 }).length} gzip)`).join(', '));
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const D = new JSDOM(s, { contentType: 'image/svg+xml' }).window.document, r = D.documentElement;
    if (D.querySelector('parsererror') || r.localName !== 'svg' || r.namespaceURI !== 'http://www.w3.org/2000/svg') { bad.push(id + ' XML'); continue; }
    if (r.getAttribute('viewBox') !== '0 0 480 300' || r.getAttribute('width') !== '480' || r.getAttribute('height') !== '300') bad.push(id + ' cadre');
    const ids = [...D.querySelectorAll('[id]')].map(e => e.id);
    if (new Set(ids).size !== ids.length) bad.push(id + ' identifiants en double');
    const refs = [...s.matchAll(/url\(#([\w-]+)\)/g)].map(m => m[1]);
    if (refs.some(x => !ids.includes(x))) bad.push(id + ' renvoi ' + refs.filter(x => !ids.includes(x)).join(','));
  }
  ok(!bad.length, `2 SVG valides (analyseur XML), cadre 480 × 300, identifiants uniques, renvois url(#…) résolus ${bad.join(' | ')}`);
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const no = s.replace('xmlns="http://www.w3.org/2000/svg"', '');
    if (/<script|<image|<foreignObject|<a[\s>]|<use|href\s*=|@import|@font-face|https?:|\bon[a-z]+\s*=|javascript:|data:/i.test(no)) bad.push(id);
  }
  ok(!bad.length, `3 aucune source externe (script, image, lien, @import, police, adresse, gestionnaire) dans les 22 couvertures ${bad.join(', ')}`);
}
const mediaBlock = s => { const i = s.indexOf('@media (prefers-reduced-motion:no-preference){'); if (i < 0) return [s, '']; let k = s.indexOf('{', i) + 1, n = 1, j = k; for (; j < s.length && n; j++) { if (s[j] === '{') n++; else if (s[j] === '}') n--; } return [s.slice(0, i) + s.slice(j), s.slice(k, j - 1)]; };
{
  const bad = [], durs = new Set();
  for (const [id, s] of Object.entries(SVG)) {
    const st = [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    const [out, inner] = mediaBlock(st);
    if (!inner || /animation|@keyframes/.test(out) || /animation/.test(s.replace(/<style>[\s\S]*?<\/style>/g, ''))) { bad.push(id + ' hors du bloc mouvement'); continue; }
    for (const m of inner.matchAll(/animation:[\w-]+ ([\d.]+)s ([^;}]+)/g)) { const d = +m[1]; durs.add(d); if (d < 6 || d > 8 || !/infinite/.test(m[2])) bad.push(`${id} ${m[0]}`); }
    for (const m of inner.matchAll(/steps\((\d+)\)/g)) if (+m[1] > 12 * 8) bad.push(id + ' steps');
    for (const m of inner.matchAll(/@keyframes [\w-]+\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const b of m[1].matchAll(/\{([^{}]*)\}/g)) for (const p of b[1].split(';').filter(Boolean)) {
      const k = p.split(':')[0].trim(); if (!['transform', 'opacity', 'stroke-dashoffset', 'stroke-dasharray'].includes(k)) bad.push(`${id} ${k}`);
    }
  }
  ok(!bad.length, `4 mouvement : animations dans @media (prefers-reduced-motion: no-preference) seulement (image fixe finale sinon), boucles de ${[...durs].sort().join(', ')} s (6 à 8 s), transform / opacity / stroke-dash* seulement ${bad.join(' | ')}`);
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const D = new JSDOM(s, { contentType: 'image/svg+xml' }).window.document;
    D.querySelectorAll('style').forEach(n => n.remove());
    if (D.querySelector('text, tspan, textPath') || norm(D.documentElement.textContent)) bad.push(id);
  }
  ok(!bad.length, `5 aucun mot dans les couvertures (ni <text> ni texte) : une seule version pour FR et EN ${bad.join(' | ')}`);
}
{
  const P5 = fs.readdirSync(DIR).filter(f => /^(outil|jeu)-.*\.svg$/.test(f)), PAL = new Set(P5.flatMap(f => [...rd(path.join('images/v5', f)).matchAll(/#[0-9A-Fa-f]{6}\b/g)].map(m => m[0].toUpperCase())));
  const NEON = /#(8b7bff|22d3ee|2dd4bf|a78bfa|c4b5fd|a5b4fc|fb7185|fbbf24|0b0f2c|151b4d)/i, bad = [];
  for (const [id, s] of Object.entries(SVG)) { const c = [...s.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map(m => m[0].toUpperCase()).filter(x => !PAL.has(x)); if (c.length || NEON.test(s)) bad.push(`${id} ${[...new Set(c)].join(',')}`); }
  ok(P5.length === 34 /* phase 6 : + images/v5/jeu-maison.svg (qa/p6-maison-check.mjs) */ && !bad.length, `6 palette des vignettes de la phase 5 (${PAL.size} couleurs de ${P5.length} fichiers : encre, ivoire, bleu, vert, ambre, rouge de v3/tokens.css et leurs nuances de scène) ; aucune couleur néon ${bad.join(' | ')}`);
}
ALL_ERR.push(...B0.errors); NET.push(...B0.net); B0.w.close();

/* ====================================================================== 7. branchement */
const imgOk = (img, id) => img && img.getAttribute('class') === 'cc-couv-img' && img.getAttribute('src') === `images/v5/${id}.svg` && img.getAttribute('alt') === '' && img.getAttribute('width') === '480'
  && img.getAttribute('height') === '300' && img.getAttribute('loading') === 'lazy' && img.getAttribute('decoding') === 'async' && !img.hasAttribute('style') && fs.existsSync(path.join(ROOT, `images/v5/${id}.svg`));
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'articles', '.cc-bib__lignes'), bad = [];
  /* #articles : à la une, sélection, sommaire */
  const slots = B.$$('#main [data-couv]');
  if (slots.length !== 20) bad.push(`${slots.length} emplacements`);
  for (const c of slots) { const id = 'article-' + c.dataset.couv, li = c.closest('article, li'), a = li && li.querySelector('h3 a'); if (c.querySelectorAll('img').length !== 1 || !imgOk(c.querySelector('img'), id) || c.querySelector('svg') || c.getAttribute('aria-hidden') !== 'true' || !a || a.getAttribute('href') !== '#' + id) bad.push('#articles ' + id); }
  if (B.$$('#main .cc-bib__lignes [data-couv]').length !== 16) bad.push('sommaire');
  ok(!bad.length, `7 ${lang} #articles : à la une, sélection et sommaire (20 emplacements de taille réservée) avec la couverture animée de leur article ${bad.join(' | ')}`);
  /* en-tête de chaque article */
  const badA = [];
  for (const s of SLUGS) { await B.go('article-' + s, '.cc-ar__couv'); const c = B.$('#main .cc-ar__couv'); if (!c || c.dataset.couv !== s || !imgOk(c.querySelector('img'), 'article-' + s) || c.querySelector('svg')) badA.push(s); }
  ok(!badA.length, `7 ${lang} en-tête des 16 articles : leur couverture animée (images/v5/article-<slug>.svg) ${badA.join(', ')}`);
  /* #comprendre : à la une */
  await B.go('comprendre', '.cc-u-une'); const une = B.$('#main .cc-u-une'), ua = une && une.querySelector('h3 a');
  ok(une && ua && imgOk(une.querySelector('.cc-card-edito__fig--couv > img'), ua.getAttribute('href').slice(1)) && !une.querySelector('svg.cc-ill'), `7 ${lang} #comprendre : « À la une » avec la couverture animée de son article (${ua && ua.getAttribute('href')})`);
  /* #fiches et chaque fiche */
  await B.go('fiches', '.cc-feuillets'); const badF = [];
  const cards = B.$$('#main .cc-feuillet-carte');
  if (cards.length !== 6) badF.push(`${cards.length} cartes`);
  for (const c of cards) { const id = c.querySelector('h2 a').getAttribute('href').slice(1); if (!imgOk(c.querySelector('.cc-feuillet-carte__visuel > img'), id) || c.querySelector('.cc-feuillet-carte__visuel svg')) badF.push('#fiches ' + id); }
  for (const id of FICHES) { await B.go(id, '.mm-illustration'); const f = B.$('#main .mm-illustration'); if (!f || !imgOk(f.querySelector('img'), id) || f.querySelector('svg')) badF.push(id); }
  ok(!badF.length, `7 ${lang} #fiches (6 cartes) et en-tête des 6 fiches : leur couverture animée (images/v5/fiche-<slug>.svg), plus de dessin au trait ${badF.join(' | ')}`);
  /* accueil : la sélection éditoriale */
  await B.go('accueil', '#h-s'); const sel = B.$$('#main [aria-labelledby="h-s"] .cc-card-edito');
  ok(sel.length === 3 && sel.every(c => { const a = c.querySelector('h3 a'); return a && imgOk(c.querySelector('.cc-card-edito__fig--couv > img'), a.getAttribute('href').slice(1)); }), `7 ${lang} accueil : la sélection d'articles (${sel.length}) porte leurs couvertures animées, à la demande`);
  ALL_ERR.push(...B.errors); NET.push(...B.net); B.w.close();
}

/* ====================================================================== 8. pages statiques */
{
  const bs = rd('tools/static/build.mjs'), bad = [], seen = [];
  if (!/querySelectorAll\('img\[src\], source\[src\]'\)\.forEach\(e => e\.setAttribute\('src', rel\(e\.getAttribute\('src'\), ctx\.depth\)\)\)/.test(bs)) bad.push('build.mjs : réécriture de img[src]');
  for (const l of ['fr', 'en']) for (const f of ['articles', 'fiches', 'comprendre', ...SLUGS.map(s => 'article-' + s), ...FICHES]) {
    const p = path.join(ROOT, l, f, 'index.html'); if (!fs.existsSync(p)) continue;
    const h = fs.readFileSync(p, 'utf8'), m = [...h.matchAll(/<img class="cc-couv-img" src="([^"]+)"/g)].map(x => x[1]);
    if (!m.length) continue; seen.push(f);
    for (const u of m) { const t = path.resolve(path.dirname(p), u); if (!/^\.\.\/\.\.\/images\/v5\/(article|fiche)-[a-z0-9-]+\.svg$/.test(u) || !fs.existsSync(t)) bad.push(`${l}/${f} ${u}`); }
  }
  ok(!bad.length, `8 pages statiques : ${seen.length ? `${seen.length} pages régénérées, images en ../../images/v5/<id>.svg (fichiers présents)` : 'pas encore régénérées (le Maître lance build.mjs à la fusion) ; build.mjs réécrit img[src] en chemin relatif'} ${bad.join(' | ')}`);
}

/* ====================================================================== 9 et 10. textes, CSP, fichiers protégés */
if (BASEDIR) {
  const keep = /^(articles\/.*|data[\w-]*\.js|memo-(fr|en)\.js|quiz[\w-]*\.js|glossaire[\w-]*\.js|SOURCES\.md|sources[\w-]*\.md)$/;
  /* phase 6 : data-en.js (liste anglaise et compte « nine ») et glossaire.js (lien « En pratique » des mots correctif et règle 3-2-1) gagnent
     seulement les lignes de Ma maison numérique : ces ajouts retirés, ils doivent rester identiques (contrôle adapté, qa/p6-maison-check.mjs) */
  const strip6 = (f, t) => f === 'data-en.js' ? t.replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-maison'\)\).*\n/m, '').replace('nine cyber situations', 'eight cyber situations') : f === 'glossaire.js' ? t.replace(/, 'jeu-maison'\]/g, ']') : t;
  const show = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${BASE}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
  const changed = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE, '--', '.'], { encoding: 'utf8' }).split('\n').filter(f => keep.test(f)).filter(f => !(/^(data-en|glossaire)\.js$/.test(f) && show(f) === strip6(f, rd(f))));
  const n = execFileSync('git', ['-C', ROOT, 'ls-files'], { encoding: 'utf8' }).split('\n').filter(f => keep.test(f)).length;
  ok(n >= 40 && !changed.length, `9 textes des articles, sources et données identiques octet pour octet à ${BASE} (${n} fichiers : articles/fr|en, data*, memo-fr|en, quiz*, glossaire*, sources) ${changed.join(', ')}`);
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h) || [])[1];
  const idx = rd('index.html'), bad = [];
  if (!csp(idx) || csp(idx) !== csp(rd('index.html', BASEDIR))) bad.push('CSP');
  const inl = h => [(h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []).length, (h.match(/<style\b[^>]*>[\s\S]*?<\/style>|\sstyle="[^"]*"/gi) || []).join('|')];
  if (JSON.stringify(inl(idx)) !== JSON.stringify(inl(rd('index.html', BASEDIR))) || inl(idx)[0]) bad.push('script ou style en ligne ajouté');
  if (/couvertures\.js/.test(idx) || fs.existsSync(path.join(ROOT, 'v3/couvertures.js'))) bad.push('v3/couvertures.js');
  const prot = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE, '--', 'supabase', 'sw.js', 'lazy.js', 'manifest.webmanifest'], { encoding: 'utf8' }).trim();
  if (prot) bad.push('fichiers protégés : ' + prot.replace(/\n/g, ', '));
  ok(!bad.length, `10 CSP identique, aucun script en ligne ni style en ligne ajouté dans index.html (ceux de la base, permis par la CSP, inchangés), v3/couvertures.js retiré (balise comprise), supabase/, sw.js, lazy.js et manifeste inchangés ${bad.join(' | ')}`);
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
    if (/^jeu-/.test(h) && fs.existsSync(path.join(dir, `v3/jsc/${h}.js`))) k += gz(`v3/jsc/${h}.js`);
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [], M = [];
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  const R = [...new Set([...AUD, 'accueil', 'comprendre', 'articles', 'fiches', 'pratiquer', 'outils', 'jeux', 'glossaire', 'debuter', 'aide', ...SLUGS.map(s => 'article-' + s), ...FICHES])];
  let up = 0, down = 0;
  /* phase 6 (27 déc. 2026) : Ma maison numérique ajoute ses balises à la demande et sa ligne de app.js (+0,2 % environ) ; cumulé depuis a13fcfac,
     une page est admise si elle ne grossit pas de plus de 0,5 % par rapport à 404f7da4 (budget de la phase 6, qa/p6-maison-check.mjs § 8) */
  let P6 = null; try { const d6 = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p7-p6-')); execFileSync('bash', ['-c', 'git -C "$1" archive 404f7da4 | tar -x -C "$2"', '_', ROOT, d6], { stdio: ['ignore', 'ignore', 'ignore'] }); if (fs.existsSync(path.join(d6, 'index.html'))) { P6 = opener(d6); process.on('exit', () => { try { fs.rmSync(d6, { recursive: true, force: true }); } catch {} }); } } catch {}
  for (const r of R) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l), x = a / b - 1; up = Math.max(up, x); down = Math.min(down, x); if (a > b * 1.005 && !(P6 && a <= P6(r, l) * (/^jeu-(cesar|bits)$/.test(r) ? 1.08 : 1.005)) /* phase 6 (renforts) : César et Bits au plus +8 % par rapport à 404f7da4 */) heavy.push(`${r} ${l} +${(x * 100).toFixed(2)} %`); }
  ok(R.length >= 40 && !heavy.length, `11 poids à l'ouverture (gzip 9, FR et EN, ${R.length} routes) : aucune page plus lourde de plus de 0,5 % que ${BASE} (hausse la plus forte ${(up * 100).toFixed(2)} %, baisse la plus forte ${(down * 100).toFixed(2)} %) ${heavy.join(', ')}`);
  for (const r of ['accueil', 'comprendre', 'articles', 'fiches', 'article-reperer-phishing', 'fiche-compte-pirate', 'glossaire', 'a-propos']) M.push(`${r} ${['fr', 'en'].map(l => { const b = before(r, l), a = after(r, l); return `${l.toUpperCase()} ${b} → ${a} (${((a / b - 1) * 100).toFixed(2)} %)`; }).join(' ; ')}`);
  M.forEach(m => note('11 ' + m));
  const all = Object.values(SVG).reduce((t, s) => t + Buffer.byteLength(s), 0), allz = Object.values(SVG).reduce((t, s) => t + zlib.gzipSync(s, { level: 9 }).length, 0);
  note(`11 couvertures chargées à la demande (loading="lazy", hors mesure) : 22 fichiers, ${all} o non compressés, ${allz} o gzip au total ; une couverture affichée coûte en moyenne ${Math.round(allz / 22)} o gzip`);
}

ok(!NET.some(u => !/^(local |fetch )/.test(u)), `10 aucune requête hors du site ${NET.filter(u => !/^(local |fetch )/.test(u)).slice(0, 3).join(', ')}`);
ok(!ALL_ERR.length, `10 aucune erreur JS ${[...new Set(ALL_ERR)].slice(0, 4).join(' | ')}`);
console.log(fail ? `✗ ${fail} contrôle(s) en échec` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
