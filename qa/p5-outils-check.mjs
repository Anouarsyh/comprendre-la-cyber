/* Contrôle de la phase 5, partie « outils » (branche phase5/vignettes-outils, base c9a17d35 en production).
   Usage : node qa/p5-outils-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne.
   1. une vignette par outil : images/v5/<id>.svg pour chacun des 12 outils du site (liste CY.TOOLS), donnée par CY.UNIVERS.vignette ;
      poids de chaque fichier entre 3 et 14 Ko (non compressé)
   2. SVG valide (analyseur XML), cadre 480 × 192, identifiants uniques, chaque url(#…) et clip-path renvoie à un identifiant du fichier
   3. aucune source externe : ni script, ni image, ni foreignObject, ni lien (href), ni @import, ni adresse http(s) (hors espace de noms
      SVG), ni gestionnaire on…= ; aucune police chargée
   4. mouvement : toutes les animations sont dans @media (prefers-reduced-motion: no-preference) (image fixe finale sinon), boucles de 4 à
      8 s, en transform, opacity et stroke-dash* seulement, sans steps() (rien qui saute ni ne clignote)
   5. aucun mot : pas de texte hors d'une lettre de note (A à F) dans la vignette des en-têtes ; donc une seule version FR et EN
   6. palette commune : couleurs prises dans la liste de la phase 5 (encre, ivoire, bleu, vert, ambre, rouge de v3/tokens.css et leurs
      nuances de scène) ; aucun violet néon ni cyan des anciennes illustrations
   7. catalogue #outils FR et EN : outil phare, 9 cartes et 2 labos avec leur vignette (<img class="cc-vignette" src="images/v5/<id>.svg"
      alt="" width="480" height="192" loading="lazy" decoding="async">), plus aucun aperçu au trait (svg) dans les cartes
   8. #pratiquer FR et EN : 2 outils phares, les autres cartes et les 2 labos avec leur vignette ; aucun aperçu au trait
   9. anciens schémas retirés : AP, CADRE, PAS de v3/outils.js et MINI de v3/pratiquer.js ; aperçus d'outils de l'accueil inchangés
   10. rien d'autre ne change : calculs, données et textes des outils, app.js, lazy.js, sw.js et jetons identiques à la base ; texte visible et liens de #outils et #pratiquer identiques à la base, FR et EN (titres, textes, filtres)
   11. service worker inchangé : les fichiers images/v5/*.svg passent sa règle des fichiers du site (copie gardée d'abord, par version)
   12. poids à l'ouverture (gzip 9, méthode de qa/p4-outils-check.mjs) : #outils et #pratiquer au plus +3 %, accueil au plus +1 % ; les
       vignettes, chargées à la demande, sont mesurées à part
   NE MESURE PAS : le rendu réel (beauté, fluidité, lisibilité des scènes à l'écran, thème clair et sombre), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const BASE = 'c9a17d35';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const norm = s => String(s || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p5-outils-')); execFileSync('bash', ['-c', 'git -C "$1" archive "$3" | tar -x -C "$2"', '_', ROOT, BASEDIR, BASE], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });

/* ====================================================================== banc jsdom (comme qa/v3-outils-check.mjs) */
async function boot(dir, lang, hash) {
  const ORIGIN = 'https://outils.local/', idx = rd('index.html', dir);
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
  for (let i = 0; i < 40 && !d.querySelector('#main .cc-u-outils'); i++) await sleep(50);
  await sleep(150);
  return { w, d, errors, net, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const visible = el => { const c = el.cloneNode(true); c.querySelectorAll('svg, img, script, style').forEach(n => n.remove()); return norm(c.textContent); };
const links = el => [...el.querySelectorAll('a[href]')].map(a => a.getAttribute('href') + ' ' + norm(a.textContent)).join('\n');

/* ====================================================================== 1 à 6. fichiers */
const B0 = await boot(ROOT, 'fr', 'outils');
const TOOLS = B0.w.CY.TOOLS().map(x => x.id), VG = B0.w.CY.UNIVERS.vignette;
const DIR = path.join(ROOT, 'images/v5');
const SVG = {};
{
  const bad = [];
  if (TOOLS.length !== 12 || TOOLS.some(id => !VG || !VG(id).includes(`images/v5/${id}.svg`)) || (VG && VG('jeu-mot'))) bad.push(`liste : ${TOOLS.length} outils`);
  for (const id of TOOLS) {
    const f = path.join(DIR, id + '.svg');
    if (!fs.existsSync(f)) { bad.push(id + ' absent'); continue; }
    SVG[id] = fs.readFileSync(f, 'utf8');
    const n = Buffer.byteLength(SVG[id]); if (n < 3000 || n > 14336) bad.push(`${id} ${n} o`);
  }
  ok(!bad.length, `1 une vignette par outil (${Object.keys(SVG).length}/12, images/v5/<id>.svg), vignette(id) de v3/univers.js pour chacun (et rien pour un jeu), chacune de 3 à 14 Ko ${bad.join(' | ')}`);
  note('1 poids : ' + Object.entries(SVG).map(([id, s]) => `${id.slice(6)} ${Buffer.byteLength(s)} o (${zlib.gzipSync(s, { level: 9 }).length} gzip)`).join(', '));
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const D = new JSDOM(s, { contentType: 'image/svg+xml' }).window.document, r = D.documentElement;
    if (D.querySelector('parsererror') || r.localName !== 'svg' || r.namespaceURI !== 'http://www.w3.org/2000/svg') { bad.push(id + ' XML'); continue; }
    if (r.getAttribute('viewBox') !== '0 0 480 192' || r.getAttribute('width') !== '480' || r.getAttribute('height') !== '192') bad.push(id + ' cadre');
    const ids = [...D.querySelectorAll('[id]')].map(e => e.id);
    if (new Set(ids).size !== ids.length) bad.push(id + ' identifiants en double');
    const refs = [...s.matchAll(/url\(#([\w-]+)\)/g)].map(m => m[1]);
    if (refs.some(x => !ids.includes(x))) bad.push(id + ' renvoi ' + refs.filter(x => !ids.includes(x)).join(','));
  }
  ok(!bad.length, `2 SVG valides (analyseur XML), cadre 480 × 192, identifiants uniques, renvois url(#…) résolus ${bad.join(' | ')}`);
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const no = s.replace('xmlns="http://www.w3.org/2000/svg"', '');
    if (/<script|<image|<foreignObject|<a[\s>]|<use|href\s*=|@import|@font-face|https?:|\bon[a-z]+\s*=|javascript:|data:/i.test(no)) bad.push(id);
  }
  ok(!bad.length, `3 aucune source externe (script, image, lien, @import, police, adresse, gestionnaire) dans les 12 vignettes ${bad.join(', ')}`);
}
const mediaBlock = s => { const i = s.indexOf('@media (prefers-reduced-motion:no-preference){'); if (i < 0) return [s, '']; let k = s.indexOf('{', i) + 1, n = 1, j = k; for (; j < s.length && n; j++) { if (s[j] === '{') n++; else if (s[j] === '}') n--; } return [s.slice(0, i) + s.slice(j), s.slice(k, j - 1)]; };
{
  const bad = [], durs = new Set();
  for (const [id, s] of Object.entries(SVG)) {
    const st = [...s.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    const [out, inner] = mediaBlock(st);
    if (!inner || /animation|@keyframes/.test(out) || /animation/.test(s.replace(/<style>[\s\S]*?<\/style>/g, ''))) { bad.push(id + ' hors du bloc mouvement'); continue; }
    for (const m of inner.matchAll(/animation:[\w-]+ ([\d.]+)s ([^;}]+)/g)) { const d = +m[1]; durs.add(d); if (d < 4 || d > 8 || !/infinite/.test(m[2]) || /steps\(/.test(m[2])) bad.push(`${id} ${m[0]}`); }
    if (/steps\(/.test(inner)) bad.push(id + ' steps()');
    for (const m of inner.matchAll(/@keyframes [\w-]+\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const b of m[1].matchAll(/\{([^{}]*)\}/g)) for (const p of b[1].split(';').filter(Boolean)) {
      const k = p.split(':')[0].trim(); if (!['transform', 'opacity', 'stroke-dashoffset', 'stroke-dasharray'].includes(k)) bad.push(`${id} ${k}`);
    }
  }
  ok(!bad.length, `4 mouvement : animations dans @media (prefers-reduced-motion: no-preference) seulement (image fixe finale sinon), boucles de ${[...durs].sort().join(', ')} s (4 à 8 s), transform / opacity / stroke-dash* seulement, sans steps() ${bad.join(' | ')}`);
}
{
  const bad = [];
  for (const [id, s] of Object.entries(SVG)) {
    const D = new JSDOM(s, { contentType: 'image/svg+xml' }).window.document;
    D.querySelectorAll('style').forEach(n => n.remove());
    const T = [...D.querySelectorAll('text')].map(t => norm(t.textContent));
    if (T.some(x => !/^[A-F]$/.test(x)) || (T.length && id !== 'outil-entetes')) bad.push(`${id} : ${T.join(' ')}`);
    D.querySelectorAll('text').forEach(n => n.remove());
    if (norm(D.documentElement.textContent)) bad.push(id + ' texte');
  }
  ok(!bad.length, `5 aucun mot dans les vignettes (seule une lettre de note, D puis A, dans celle des en-têtes) : une seule version pour FR et EN ${bad.join(' | ')}`);
}
{
  const PAL = new Set(['#F7F6F2', '#E4E1D8', '#CBC7BB', '#171D29', '#2B3448', '#222A3C', '#1A2030', '#121722', '#252E43', '#05070B', '#536BC5', '#93A6EC', '#B4C3F5', '#34406A', '#1C2752', '#3C4E8F', '#4659A6', '#6E84D2',
    '#7BCF9C', '#3E8A62', '#2D6548', '#3E7A5C', '#2F5C48', '#E8B85A', '#B9852A', '#F3D58E', '#8A6A2E', '#F2938A', '#D2564B', '#B3261E', '#A8573F', '#BE4237',
    '#3A4560', '#5A6580', '#434D66', '#353E54', '#6A7590', '#4D5770', '#3C455B', '#8A94AC', '#4A5470']);
  const NEON = /#(8b7bff|22d3ee|2dd4bf|a78bfa|c4b5fd|a5b4fc|fb7185|fbbf24|0b0f2c|151b4d)/i, bad = [];
  for (const [id, s] of Object.entries(SVG)) { const c = [...s.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map(m => m[0].toUpperCase()).filter(x => !PAL.has(x)); if (c.length || NEON.test(s)) bad.push(`${id} ${[...new Set(c)].join(',')}`); }
  ok(!bad.length, `6 palette commune de la phase 5 (encre, ivoire, bleu, vert, ambre, rouge de v3/tokens.css et nuances de scène) ; aucune couleur néon des anciennes illustrations ${bad.join(' | ')}`);
}
ALL_ERR.push(...B0.errors); B0.w.close();

/* ====================================================================== 7 et 8. catalogue et Pratiquer */
const imgOk = (img, id) => img && img.getAttribute('src') === `images/v5/${id}.svg` && img.getAttribute('alt') === '' && img.getAttribute('width') === '480' && img.getAttribute('height') === '192' && img.getAttribute('loading') === 'lazy' && img.getAttribute('decoding') === 'async' && !img.hasAttribute('aria-hidden') && !img.hasAttribute('style');
const SNAP = {};
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'outils'), { $, $$ } = B, bad = [];
  const ph = $('.cc-o-phare li[data-id]'), cards = $$('#o-outils .cc-u-grille > li[data-id]'), labs = $$('#o-labos li[data-id]');
  if (!ph || !imgOk(ph.querySelector('.cc-o-phare__ap > img.cc-vignette'), ph.dataset.id) || ph.querySelectorAll('img').length !== 1) bad.push('outil phare');
  for (const li of cards) { const a = li.querySelectorAll('.cc-card-outil__apercu > *'); if (a.length !== 1 || !imgOk(a[0], li.dataset.id)) bad.push(li.dataset.id); }
  for (const li of labs) { const a = li.querySelectorAll('.cc-u-lab__ap > *'); if (a.length !== 1 || !imgOk(a[0], li.dataset.id) || !li.querySelector('.cc-u-lab > .cc-stack h3 a')) bad.push(li.dataset.id); }
  if (cards.length !== 9 || labs.length !== 2) bad.push(`${cards.length} cartes, ${labs.length} labos`);
  if ($$('#main :is(.cc-card-outil__apercu, .cc-o-phare__ap, .cc-u-lab__ap) svg').length) bad.push('aperçu au trait restant');
  const ids = $$('#main img.cc-vignette').map(i => i.getAttribute('src'));
  if (new Set(ids).size !== 12) bad.push(`${new Set(ids).size} vignettes distinctes`);
  ok(!bad.length, `7 ${lang} #outils : outil phare, 9 cartes et 2 labos avec leur vignette animée (img décorative alt="", 480 × 192, loading="lazy", decoding="async"), 12 vignettes distinctes, plus aucun aperçu au trait ${bad.join(' | ')}`);
  SNAP['outils-' + lang] = [visible(B.$('#main')), links(B.$('#main'))];
  ALL_ERR.push(...B.errors); B.w.close();
  const P = await boot(ROOT, lang, 'pratiquer'), badP = [];
  const pp = P.$$('#p-outils .cc-u-phares > li'), pg = P.$$('#p-outils .cc-u-grille > li'), pl = P.$$('#p-labos li[data-id]');
  for (const li of [...pp, ...pg]) { const a = li.querySelectorAll('.cc-card-outil__apercu > *'); if (a.length !== 1 || !imgOk(a[0], li.dataset.id)) badP.push(li.dataset.id); }
  for (const li of pl) { const a = li.querySelectorAll('.cc-u-lab__ap > *'); if (a.length !== 1 || !imgOk(a[0], li.dataset.id)) badP.push(li.dataset.id); }
  if (pp.length !== 2 || pg.length !== 8 || pl.length !== 2) badP.push(`${pp.length} phares, ${pg.length} cartes, ${pl.length} labos`);
  if (P.$$('#p-outils .cc-card-outil__apercu svg, #p-labos svg.cc-ill').length) badP.push('aperçu au trait restant');
  ok(!badP.length, `8 ${lang} #pratiquer : 2 outils phares, 8 cartes et 2 labos avec leur vignette animée, aucun aperçu au trait ${badP.join(' | ')}`);
  /* phase 6 : #pratiquer gagne la carte de Ma maison numérique et ses comptes (9 jeux de réflexion) ; retirés, le reste doit être identique (contrôle adapté) */
  const m6 = P.$('#main').cloneNode(true); m6.querySelectorAll('[data-id="jeu-maison"]').forEach(n => n.remove()); m6.querySelectorAll('a[href="#jeu-maison"]').forEach(a => (a.closest('li') || a).remove());
  const r6 = x => x.replace(/(Jeux|Games)(\s*)22(?!\d)/g, (m, a, b) => a + b + '21').replace(/(Débutant|Beginner)(\s*)21(?!\d)/g, (m, a, b) => a + b + '20').replace(/(Réseaux et appareils|Networks and devices)(\s*)9(?!\d)/g, (m, a, b) => a + b + '8').replace(/34 contenus sur 34/g, '33 contenus sur 33').replace(/34 of 34 items/g, '33 of 33 items').replace(/(^|[^\d])9 (jeux|games)/g, (m, a, b) => a + '8 ' + b).replace(/neuf situations/g, 'huit situations').replace(/nine cyber situations/g, 'eight cyber situations');
  SNAP['pratiquer-' + lang] = [r6(visible(m6)), r6(links(m6))];
  ALL_ERR.push(...P.errors); P.w.close();
}

/* ====================================================================== 9. anciens schémas */
{
  const o = rd('v3/outils.js'), p = rd('v3/pratiquer.js'), bad = [];
  if (/const AP = |const CADRE|const PAS = |il-t il-d/.test(o)) bad.push('v3/outils.js');
  if (/const MINI = |APERCU|V\(\)\.FRAME|il-t il-d/.test(p)) bad.push('v3/pratiquer.js');
  const apc = t => (/const APERCU = \{[\s\S]*?\n\};/.exec(t) || [''])[0];
  /* fusion phase 5 : l'accueil prend aussi les vignettes animées pour ses deux aperçus d'outils */
  if ((rd('v3/visuels.js').match(/oimg\('outil-(vulns|hygiene)'\)/g) || []).length !== 2) bad.push('v3/visuels.js : aperçus d\'outils de l\'accueil sans vignette animée');
  ok(!bad.length, `9 anciens aperçus au trait retirés (AP, CADRE, PAS de v3/outils.js ; MINI de v3/pratiquer.js) ; aperçus d'outils de l'accueil (APERCU de v3/visuels.js) en vignettes animées ${bad.join(' | ')}`);
}

/* ====================================================================== 10. rien d'autre ne change */
const unP7 = a => a.replace(/\/\* phase 7 : couverture animée[\s\S]*?\nconst couv = id => [^\n]*\n/, '')
  .replace(`<div class="cc-card-edito__fig\${fig.startsWith('<img') ? ' cc-card-edito__fig--couv' : ''}">`, '<div class="cc-card-edito__fig">')
  .replace(", t('typ').article, 'h3', couv(x.id)))", ", t('typ').article))").replace('PLAY, couv, edito,', 'PLAY, edito,');
/* phase 8 (cohérence, 27 déc. 2026) : page introuvable (fil d'Ariane « Accueil » seul, mêmes rubriques que 404.html) ; ces lignes remises
   comme avant, app.js doit rester identique à la base */
const unP8 = a => a.replace("const h = isNF ? '' : here_(), parts", "const h = here_(), parts")
  .replace(/<ul class="nf-links">\$\{\[\.\.\.UNIVS\.map[^\n]*?\.join\(''\)\}<\/ul><\/div>`;/, "<ul class=\"nf-links\">${RUBRICS().map(([k, n, d]) => `<li><a href=\"#${k}\"><b>${n}</b><small>${d}</small></a></li>`).join('')}<li><a href=\"#contact\"><b>${t('nav')[4]}</b><small>${t('coT')}</small></a></li></ul></div>`;");
/* phase 9 (en-têtes V3 des pages du site, 27 déc. 2026) : app.js ne change que l'en-tête des pages À propos, Contact, Mentions légales,
   Confidentialité et introuvable (head, page, phead, about, notFound, export de CY.page) ; ces lignes remises comme à b917e541 */
/* phase 6 (Ma maison numérique, qa/p6-maison-check.mjs) : app.js et data-en.js gagnent seulement la ligne du jeu dans la liste des jeux et le
   compte « neuf / nine situations » ; ces lignes retirées */
const unP6 = a => a.replace(/^UI\.fr\.games\.push\(\['jeu-maison'.*\n/m, '').replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-maison'\)\).*\n/m, '').replace('neuf situations cyber', 'huit situations cyber').replace('nine cyber situations', 'eight cyber situations');
const unP9 = a => { let old; try { old = execFileSync('git', ['-C', ROOT, 'show', 'b917e541:app.js'], { encoding: 'utf8' }).split('\n'); } catch { return a; }
  const P = ['const head = (', 'const phead = (', 'const about = (', 'const notFound = (', '  $, esc, store, t, D, S, fmt, head'], pick = p => old.find(l => l.startsWith(p));
  return a.split('\n').filter(l => !l.startsWith('/* phase 9 : en-tête V3') && !l.startsWith('const page = (')).map((l, i, L) => {
    const p = P.find(x => l.startsWith(x)); if (p) return pick(p);
    if (L[i - 1] && L[i - 1].startsWith('const about = (')) return old[old.findIndex(x => x.startsWith('const about = (')) + 1];
    return l; }).join('\n'); };
if (BASEDIR) {
  /* calculs, données et textes des outils, accueil et coquille : identiques octet pour octet à la base (les autres fichiers peuvent changer
     à la fusion : vignettes des jeux, ?v=, pages statiques régénérées) */
  const keep = /^(calc-[\w-]+\.js|cvss4\.js|lab-worker\.js|(outil|tool)-[\w-]+\.js|data[\w-]*\.js|ui-text\.js|diagnostic[\w-]*\.js|sectest[\w-]*\.js|app\.js|lazy\.js|sw\.js|v3\/(outil|outils-fr|outils-en|outil-[\w-]+)\.(js|css)|v3\/tokens\.css|v3\/outils\.css)$/;
  const changed = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE, '--', '.'], { encoding: 'utf8' }).split('\n').filter(f => keep.test(f))
    /* phase 7 (27 déc. 2026) : app.js ne gagne que l'aide CY.couv (couvertures animées des articles et des fiches, images/v5) et son emploi
       dans la sélection de l'accueil ; ces lignes retirées, il doit rester identique octet pour octet à la base */
    .filter(f => f !== 'app.js' || unP7(unP8(unP9(unP6(rd('app.js'))))) !== execFileSync('git', ['-C', ROOT, 'show', `${BASE}:app.js`], { encoding: 'utf8' }))
    /* phase 6 : data-en.js ne gagne que la ligne anglaise de Ma maison numérique et le compte « nine » ; retirés, il doit rester identique */
    .filter(f => f !== 'data-en.js' || unP6(rd('data-en.js')) !== execFileSync('git', ['-C', ROOT, 'show', `${BASE}:data-en.js`], { encoding: 'utf8' }));
  const n = execFileSync('git', ['-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD'], { encoding: 'utf8' }).split('\n').filter(f => keep.test(f)).length;
  ok(n >= 40 && !changed.length, `10 calculs, données et textes des outils inchangés (${n} fichiers : calc-*, cvss4, labo, outil-* / tool-*, data*, ui-text, v3/outil*, v3/outils-fr|en, v3/outils.css), ni app.js, lazy.js, sw.js, v3/tokens.css ${changed.join(', ')}`);
  const bad = [];
  for (const lang of ['fr', 'en']) for (const r of ['outils', 'pratiquer']) {
    /* phase 8 (cohérence) : même libellé « Ouvrir l’outil » / « Open the tool » sur toutes les cartes d'outil, flèche dessinée (ARR) comme sur les cartes de jeu */
    const B = await boot(BASEDIR, lang, r), before = [visible(B.$('#main')).replace(/(Ouvrir|Open)(?: l’outil| the tool)? → ?/g, (m, v) => v === 'Open' ? 'Open the tool ' : 'Ouvrir l’outil '), links(B.$('#main'))]; B.w.close();
    const after = SNAP[r + '-' + lang];
    if (before[0] !== after[0]) { bad.push(`${lang} #${r} texte`); let i = 0; while (before[0][i] === after[0][i]) i++; note(`10 ${lang} #${r} : « …${before[0].slice(Math.max(0, i - 60), i + 60)} » / « …${after[0].slice(Math.max(0, i - 60), i + 60)} »`); }
    if (before[1] !== after[1]) bad.push(`${lang} #${r} liens`);
  }
  ok(!bad.length, `10 texte visible et liens de #outils et #pratiquer identiques à ${BASE}, FR et EN (titres, résumés, « Vous obtenez », « Pour », filtres, labos) ${bad.join(' | ')}`);
}

/* ====================================================================== 11. service worker */
{
  const sw = rd('sw.js'), re = new RegExp((/const FILE_RE = \/(.+)\/i;/.exec(sw) || [])[1] || '^$', 'i'), bad = [];
  if (BASEDIR && sw !== rd('sw.js', BASEDIR)) bad.push('sw.js changé');
  for (const id of TOOLS) { const u = new URL(`images/v5/${id}.svg`, 'https://x.example/site/'); if (!re.test(u.pathname) || u.search) bad.push(id); }
  ok(!bad.length, `11 service worker inchangé : les 12 vignettes (images/v5/*.svg, sans paramètre) suivent sa règle des fichiers du site (copie gardée d'abord, cache par version vidé à chaque publication) ${bad.join(' | ')}`);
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
  const before = opener(BASEDIR), after = opener(ROOT), bad = [], M = [];
  for (const [r, lim] of [['outils', 1.03], ['pratiquer', 1.03], ['accueil', 1.01], ['comprendre', 1.03], ['articles', 1.03]]) for (const l of ['fr', 'en']) {
    const a = before(r, l), b = after(r, l); M.push(`${r} ${l.toUpperCase()} ${a} → ${b} (${((b / a - 1) * 100).toFixed(2)} %)`); if (b > a * lim) bad.push(`${r} ${l}`);
  }
  const all = Object.values(SVG).reduce((t, s) => t + Buffer.byteLength(s), 0), allz = Object.values(SVG).reduce((t, s) => t + zlib.gzipSync(s, { level: 9 }).length, 0);
  ok(!bad.length, `12 poids à l'ouverture (gzip 9, FR et EN) : #outils et #pratiquer au plus +3 %, accueil au plus +1 % (cette partie n'y touche pas), par rapport à ${BASE} ${bad.join(', ')}`);
  M.forEach(m => note('12 ' + m));
  note(`12 vignettes chargées à la demande (loading="lazy", hors mesure) : 12 fichiers, ${all} o non compressés, ${allz} o gzip au total ; une carte affichée coûte en moyenne ${Math.round(allz / 12)} o gzip`);
}

ok(!ALL_ERR.length, `aucune erreur JS ${[...new Set(ALL_ERR)].slice(0, 4).join(' | ')}`);
console.log(fail ? `✗ ${fail} contrôle(s) en échec` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
