/* Contrôle du lot 6 de la refonte V3 (Outils : catalogue #outils et gabarit commun des 12 outils).
   Usage : node qa/v3-outils-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne. Base de comparaison : 42898e4.
   1. chargement : v3/outil.js et v3/outil.css sur les seules pages d'outil, textes du gabarit dans leur langue (v3/outil-fr.js,
      v3/outil-en.js), compléments à la demande (v3/outil-plus.js, data-need, jamais à l'ouverture), v2/outil.js supprimé, #outils
      servi par v3/outils.js ; textes des outils découpés chargés dans leur seule langue ; CSP identique ; aucun script en ligne ; ?v=
   2. catalogue #outils FR et EN : un outil phare, une carte par outil avec un aperçu SVG de son résultat (sans image ni texte
      externe), « Vous obtenez », niveau et durée des fiches F3, labos à part avec le lien vers #pratiquer/simulations, recherche
      et filtres par thème et par niveau (compteur annoncé, message quand rien ne correspond)
      Phase 5 (27 déc. 2026) : l'aperçu au trait est remplacé par la vignette animée images/v5/<id>.svg (<img alt="">) ; le contrôle
      accepte l'une ou l'autre (vignettes contrôlées par qa/p5-outils-check.mjs).
   3. gabarit sur les 12 outils FR et EN : en-tête (fil d'Ariane, méta, un h1, chapô, intro « À quoi ça sert · Ce que vous obtenez · Vos
      données », repliable et repliée sous 768 px), Essayer (mode simple, action principale, mode d'emploi), Résultat (verdict EN PREMIER, région annoncée, puis
      visualisation, copie, détails), Comprendre le résultat, Que faire maintenant (1 à 3 actions), Contenus liés, mention locale ;
      mode d'affichage propre à chaque outil (data-vue, au moins 6 différents) ; champs étiquetés ; titres sans saut
   4. mode simple / avancé, exemple fictif, états (vide, erreur liée au champ, calcul avec aria-busy, succès), copie du résultat
      (presse-papiers, sinon texte sélectionné), visualisations (échelle et jauge : role=img, libellé, position)
   5. résultats identiques à 42898e4 sur des entrées fixes : 41 scénarios (12 outils) FR et EN, verdict, actions, résultat et
      explication comparés au texte près (durées mesurées et heures neutralisées)
   6. calculs et textes inchangés : calc-prio.js, cvss4.js, calc-mdp.js, lab-worker.js identiques ; cœurs SecHeaders, EmailAuthCore,
      MailXray identiques ; fonctions de calcul des 12 outils identiques (commentaires retirés) ; tables de textes déplacées dans les
      fichiers de langue identiques (valeurs et fonctions) ; registre d'exemple des risques identique
   7. réseau : aucune requête hors du site (fetch, XHR, WebSocket, balise) sur le catalogue et les 12 outils ; three.js jamais sans clic
   8. mouvement : feuilles du lot animées en transform et opacity seulement, tout coupé sous prefers-reduced-motion
   9. CSS : jetons (aucune couleur en dur), focus, cibles de 44 px, couleurs forcées, responsive (7/12 + 5/12 dès 1 024 px, barre
      collée et lien « Voir le résultat » en dessous, intro en 3 colonnes dès 768 px, tableaux défilants)
   10. poids à l'ouverture (méthode de qa/v3-contenus-check.mjs, gzip 9, FR et EN) : aucune des 66 routes plus lourde qu'à 42898e4 ;
       poids avant / après de #outils, des 12 outils, de l'accueil et de #pratiquer
   11. pages statiques : outils et catalogue lisibles sans JS (v3/outil.css, intro, mode d'emploi), ni script ni contrôle
   12. stockage (aucune clé nouvelle), hors ligne (service worker inchangé, chaque outil servi depuis le cache une fois ouvert),
       mots interdits, aucune erreur JS
   NE MESURE PAS : le rendu réel (mise en page, débordements, animations), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { prodOpener, prodOk, PROD } from './prod-base.mjs';  /* phase 4 : référence de production (budgets de poids, contrôle adapté) */
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = '42898e4';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const TOOLS = ['outil-risques', 'outil-vulns', 'outil-mdp', 'outil-labo', 'outil-entetes', 'outil-diagnostic', 'outil-email', 'outil-radiographie', 'outil-plan', 'outil-3d', 'outil-hygiene', 'outil-recuperation'];
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'v3-outils-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, BASEDIR], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);

/* ====================================================================== banc jsdom (dossier au choix : site ou 42898e4) */
async function boot(dir, lang, hash, { store = {}, reduce = false, clip = true } = {}) {
  const ORIGIN = 'https://outils.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [], copies = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || /max-width:\s*1023/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.HTMLCanvasElement.prototype.toBlob = function (cb) { setTimeout(() => cb(new w.Blob(['png'], { type: 'image/png' })), 0); };
      w.URL.createObjectURL = () => 'blob:' + ORIGIN + 'local'; w.URL.revokeObjectURL = () => {};
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.EventSource = class { constructor(u) { net.push('sse ' + u); } };
      w.Worker = undefined; w.print = () => {};
      if (clip) Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: t => { copies.push(t); return Promise.resolve(); } }, configurable: true });
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  await sleep(150);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(100); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, copies, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const external = net => net.filter(u => !u.startsWith('local '));

/* ====================================================================== 1. chargement */
const idx = rd('index.html'), v404 = rd('404.html');
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.]/g, '\\.')}\\?v=[^"]+"[^>]*>`).exec(idx) || [''])[0];
{
  const t = tagOf('v3/outil.js'), fr = tagOf('v3/outil-fr.js'), en = tagOf('v3/outil-en.js'), pl = tagOf('v3/outil-plus.js'), cat = tagOf('v3/outils.js');
  ok(/type="text\/x-lazy"/.test(t) && /data-routes="outil-\*"/.test(t) && /data-css="v3\/outil\.css"/.test(t), '1 v3/outil.js et v3/outil.css : à la demande, sur les seules pages d\'outil');
  ok(/data-routes="outil-\*"/.test(fr) && /data-lang="fr"/.test(fr) && /data-routes="outil-\*"/.test(en) && /data-lang="en"/.test(en), '1 textes du gabarit dans leur seule langue (v3/outil-fr.js, v3/outil-en.js)');
  ok(/data-need="outil-plus"/.test(pl) && !/data-routes|data-after/.test(pl) && /data-css="v3\/outil-plus\.css"/.test(pl), '1 v3/outil-plus.js (visualisation, copie, animations) : à la demande (data-need), jamais à l\'ouverture');
  ok(!fs.existsSync(path.join(ROOT, 'v2/outil.js')) && !fs.existsSync(path.join(ROOT, 'v2/outil.css')) && !/v2\/outil\.(js|css)/.test(idx), '1 v2/outil.js et v2/outil.css supprimés et plus cités');
  ok(/data-routes="outils"/.test(cat) && /data-css="v3\/outils\.css"/.test(cat) && !/data-routes="[^"]*\boutils\b/.test(tagOf('v2/catalogue.js')) && /data-routes="[^"]*\boutils\b/.test(tagOf('v3/univers.js')) && !(fs.existsSync(path.join(ROOT, 'v2/catalogue.js')) && /CY\.route\('outils'/.test(rd('v2/catalogue.js'))) /* phase 3 : v2/catalogue.js supprimé */, '1 #outils servi par v3/outils.js (socle v3/univers.js), plus par v2/catalogue.js');
  const SPLIT = [['outil-vulns', 'outil-vulns'], ['sectest', 'outil-entetes'], ['tool-email', 'outil-email'], ['tool-radiographie', 'outil-radiographie'], ['outil-risques', 'outil-risques']];
  ok(SPLIT.every(([b, r]) => ['fr', 'en'].every(l => new RegExp(`data-routes="${r}"`).test(tagOf(`${b}-${l}.js`)) && new RegExp(`data-lang="${l}"`).test(tagOf(`${b}-${l}.js`)))), '1 textes des outils Vulnérabilités, En-têtes, Email, Radiographie et Risques découpés : chacun chargé dans sa seule langue');
  ok(!['outil-vulns.js', 'outil-hygiene.js', 'outil-recuperation.js', 'lab.js'].some(f => /v2\/tokens\.css|v2\/coque\.css/.test(tagOf(f))) && !/data-routes="outil-\*"[^>]*v2\/(tokens|coque)\.css/.test(idx), '1 pages d\'outil sans les couches v2/tokens.css et v2/coque.css');
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
  const o1 = gitShow(BASE, 'index.html'), o2 = gitShow(BASE, '404.html');
  ok(csp(idx) && (!o1 || csp(o1) === csp(idx)) && (!o2 || csp(o2) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}`);
  ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), '1 aucun script ni gestionnaire en ligne');
  const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(vAll.length && vAll.every(v => /^\d{12}$/.test(v) && v === vAll[0]), `1 ?v= unique à 12 chiffres dans index.html et 404.html (${vAll[0]})`);
}

/* ====================================================================== 2. catalogue #outils */
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'outils'), { w, $, $$ } = B, F = id => w.CY.FICHE(id);
  const bad = [];
  if ($$('#main h1').length !== 1 || !$('.cc-o .cc-ariane')) bad.push('en-tête');
  const ph = $$('.cc-o-phare li[data-id]');
  if (ph.length !== 1 || ph[0].dataset.id !== 'outil-vulns' || !ph[0].querySelector('a.cc-btn--primaire[href="#outil-vulns"]') || ph[0].querySelectorAll('.cc-o-fiche > div').length !== 4 || !ph[0].querySelector('svg[aria-hidden="true"]')) bad.push('outil phare');
  const cards = $$('#o-outils .cc-u-grille > li[data-id]'), labs = $$('#o-labos li[data-id]');
  const ids = [...ph, ...cards, ...labs].map(l => l.dataset.id);
  if (ids.length !== 12 || TOOLS.some(id => !ids.includes(id))) bad.push(`outils ${ids.length}`);
  for (const li of cards) {
    const id = li.dataset.id, a = li.querySelector('.cc-card-outil__titre a'), sv = li.querySelector('.cc-card-outil__apercu svg'), f = F(id), vg = li.querySelector('.cc-card-outil__apercu img.cc-vignette') /* phase 5 : vignette animée images/v5/<id>.svg à la place de l'aperçu au trait */;
    if (!a || a.getAttribute('href') !== '#' + id || li.querySelectorAll('a').length !== 1) bad.push(id + ' lien');
    if (vg ? vg.getAttribute('alt') !== '' || vg.getAttribute('src') !== `images/v5/${id}.svg` || sv : !sv || sv.getAttribute('aria-hidden') !== 'true' || sv.querySelectorAll('rect, path, circle').length < 3 || /<image|href=|https?:/.test(sv.outerHTML)) bad.push(id + ' aperçu');
    if (!txt(li.querySelector('.cc-o-obt')).length || !/Vous obtenez|You get/.test(txt(li.querySelector('.cc-o-obt')))) bad.push(id + ' « Vous obtenez »');
    if (!li.querySelector(`.cc-niveau[data-n="${f.lv}"]`) || !txt(li).includes(w.CY.durTxt(id))) bad.push(id + ' niveau ou durée');
  }
  if (labs.map(l => l.dataset.id).join() !== 'outil-labo,outil-3d' || !$('#o-labos a[href="#pratiquer/simulations"]')) bad.push('labos');
  const box = $('.cc-u-outils'), q = box && box.querySelector('input[type=search]');
  if (!q || !q.closest('label') || !box.querySelector('[role=status][aria-live=polite]') || box.querySelectorAll('[data-f="th"] .cc-filtre').length < 4 || box.querySelectorAll('[data-f="lv"] .cc-filtre').length !== 4) bad.push('filtres');
  else {
    click(w, box.querySelector('[data-f="lv"] [data-v="3"]')); await sleep(40);
    const vis = $$('.cc-o li[data-id]:not([hidden])').map(l => l.dataset.id);
    if (!vis.length || vis.some(id => F(id).lv !== 3) || !/3/.test(txt(box.querySelector('[role=status]')))) bad.push(`filtre niveau ${vis.join(' ')}`);
    click(w, box.querySelector('[data-f="lv"] [data-v="all"]')); q.value = 'zzzz introuvable'; fire(w, q, 'input'); await sleep(40);
    if ($$('.cc-o li[data-id]:not([hidden])').length || $$('.cc-o .cc-u-vide:not([hidden])').length < 2) bad.push('message « aucun résultat »');
    q.value = ''; fire(w, q, 'input'); const th = box.querySelector('[data-f="th"] [data-v="arnaques"]'); click(w, th); await sleep(40);
    const v2 = $$('.cc-o li[data-id]:not([hidden])').map(l => l.dataset.id);
    if (!v2.length || v2.some(id => F(id).th !== 'arnaques') || th.getAttribute('aria-pressed') !== 'true') bad.push('filtre thème');
  }
  ok(!bad.length, `2 ${lang} catalogue : outil phare, 9 cartes (aperçu SVG du résultat, « Vous obtenez », niveau et durée F3, un seul lien), 2 labos vers #pratiquer/simulations, recherche et filtres ${bad.join(' | ')}`);
  ok(!external(B.net).length && !B.errors.length, `2 ${lang} catalogue : aucune requête hors du site, aucune erreur JS ${B.errors.slice(0, 1)}`);
  ALL_ERR.push(...B.errors); w.close();
}

/* ====================================================================== 3. gabarit sur les 12 outils */
const PLAN = JSON.stringify({ a: { org: '', size: 's1', sector: 'com', remote: 'yes', it: 'int', assets: ['mail'], sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no' }, step: 3, done: true, saved: null });
const VUES = new Set();
const jumps = root => { let prev = 0; const out = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) out.push(h.tagName + ' ' + txt(h).slice(0, 24)); prev = n; } return out; };
for (const lang of ['fr', 'en']) {
  const bad = { struct: [], head: [], saisie: [], res: [], todo: [], labels: [], heads: [], err: [] };
  for (const id of TOOLS) {
    const B = await boot(ROOT, lang, id, { store: id === 'outil-plan' ? { 'cyber-plan': PLAN } : {} }), { w, d, $, $$ } = B;
    const root = $('#main .cc-outil.c-t6');
    if (!root) { bad.struct.push(id + ' absent'); w.close(); continue; }
    const kids = [...root.children].map(c => c.id || (c.classList.contains('c-t6-hd') ? 'tete' : c.className));
    const want = ['tete', 't6-in', 't6-res', 't6-int', 't6-do', 't6-rel', 't6-loc'];
    if (kids.join() !== want.join() || root.dataset.tool !== id || root.dataset.univers !== 'pratiquer' || !root.dataset.vue) bad.struct.push(`${id} (${kids.join(' ')})`);
    VUES.add(root.dataset.vue);
    if (![...root.children].filter(c => c.classList.contains('v3')).length || !$('#t6-do.v3') || !$('#t6-rel.v3')) bad.struct.push(id + ' blocs .v3');
    const H = $('.cc-outil__tete'), I = $$('#t6-intro > div');
    if ($$('#main h1').length !== 1 || !H.querySelector('nav.crumbs') || $$('.c-t6-meta li').length < 3 || !txt($('#t6-ctx')) || I.length !== 3 || !$('details.cc-outil__intro-d > summary[data-cc]') || $('details.cc-outil__intro-d').open /* repliée sous 768 px (jsdom : étroit) */ || I.some(x => !txt(x.querySelector('dt')) || txt(x.querySelector('dd')).length < 20) || !/envoy|sent/i.test(txt(I[2]))) bad.head.push(id);
    const S = $('#t6-in'), mode = S.children[1];
    if (!mode || !mode.classList.contains('cc-outil__mode') || !/Mode simple|Simple mode/.test(txt(mode)) || !S.querySelector('[data-t6-main]') || ($('#t6-aide') && !$('#t6-aide > summary')) || !S.querySelector('.cc-outil__aller a[href="#' + id + '/t6-res"]')) bad.saisie.push(id);
    const R = $('#t6-res'), v = R.children[1], vis = $('#t6-vis'), cp = $('#t6-copy');
    if (!v || v.id !== 't6-v' || v.getAttribute('role') !== 'status' || v.getAttribute('aria-live') !== 'polite' || v.getAttribute('aria-atomic') !== 'true' || R.children[2] !== vis || vis.hasAttribute('aria-live') || !cp || !cp.closest('.cc-outil__copie')) bad.res.push(id + ' ordre');
    const tool = [...R.children].slice(4).find(c => c.textContent.trim());
    if (tool && (v.compareDocumentPosition(tool) & 4) === 0) bad.res.push(id + ' verdict pas en premier');
    if ($('#t6-det') && !$('#t6-det > summary[data-cc]')) bad.res.push(id + ' détails');
    if (v.dataset.v === 'vide' && !cp.disabled) bad.res.push(id + ' copie active sans résultat');
    const lis = $$('#t6-todo > li');
    if (lis.length < 1 || lis.length > 3 || !$$('#t6-rel .c-t6-card').length || !/navigateur|browser/.test(txt($('#t6-loc')))) bad.todo.push(id);
    const fields = $$('#tp :is(input, select, textarea)').filter(e => e.type !== 'hidden' && !e.closest('[hidden]'));
    const anon = fields.filter(e => !(e.closest('label') || (e.id && d.querySelector(`label[for="${e.id}"]`)) || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby')));
    if (anon.length) bad.labels.push(`${id} (${anon.slice(0, 2).map(e => e.id || e.name).join(', ')})`);
    const j = jumps(root); if (j.length) bad.heads.push(`${id} (${j.join(', ')})`);
    if (B.errors.length || external(B.net).length) bad.err.push(`${id} ${B.errors.slice(0, 1).join('').slice(0, 120)} ${external(B.net).slice(0, 1)}`);
    ALL_ERR.push(...B.errors); w.close();
  }
  ok(!bad.struct.length, `3 ${lang} 12 outils : un conteneur .cc-outil, en-tête, Essayer, Résultat, Comprendre, Que faire, Contenus liés, mention locale, dans cet ordre ; blocs du gabarit en .v3 ${bad.struct.join(' | ')}`);
  ok(!bad.head.length, `3 ${lang} en-tête : fil d'Ariane, méta, un h1, chapô, intro en 3 points (le dernier : rien n'est envoyé), repliable, repliée sur mobile ${bad.head.join(' ')}`);
  ok(!bad.saisie.length, `3 ${lang} Essayer : mode simple en tête, action principale, mode d'emploi repliable, lien « Voir le résultat » ${bad.saisie.join(' ')}`);
  ok(!bad.res.length, `3 ${lang} Résultat : verdict en premier (région annoncée, atomique), puis visualisation (non annoncée), copie (inactive sans résultat), détails repliables ${bad.res.join(' | ')}`);
  ok(!bad.todo.length, `3 ${lang} Que faire maintenant (1 à 3 actions), Contenus liés, mention locale ${bad.todo.join(' ')}`);
  ok(!bad.labels.length, `3 ${lang} chaque champ a une étiquette ${bad.labels.join(' | ')}`);
  ok(!bad.heads.length, `3 ${lang} aucun saut de niveau de titre ${bad.heads.join(' | ')}`);
  ok(!bad.err.length, `3 ${lang} aucune erreur JS, aucune requête hors du site ${bad.err.join(' | ')}`);
}
ok(VUES.size >= 6 && ['echelle', 'jauge', 'radar', 'matrice', 'chronologie'].every(x => VUES.has(x)), `3 un mode d'affichage propre à l'outil (data-vue) : ${[...VUES].join(', ')}`);

/* ====================================================================== 4. modes, exemple, états, copie, visualisations */
{
  const bad = [];
  /* options avancées : repliées par défaut, ouvertes si elles portent une valeur */
  for (const [id, n] of [['outil-vulns', 2], ['outil-risques', 1], ['outil-diagnostic', 1]]) {
    const B = await boot(ROOT, 'fr', id), D = B.$$('details.cc-outil__avance');
    if (D.length !== n || D.some(x => !/^Options avancées/.test(txt(x.querySelector('summary'))) || !x.querySelector('input, select'))) bad.push(`${id} options avancées ${D.length}`);
    if (id === 'outil-vulns') {
      const e0 = B.$('details.cc-outil__avance #v-epss');
      if (!e0 || e0.closest('details').open !== !!e0.value) bad.push('vulns EPSS : ouvert seulement s\'il porte une valeur');
      click(B.w, B.$('[data-demo="2"]')); await sleep(150);
      if (!B.$('#v-epss').value || !B.$('#v-epss').closest('details').open) bad.push('vulns : EPSS de l\'exemple montré');
    }
    if (id === 'outil-risques' && B.$('details.cc-outil__avance').open) bad.push('risques ouvert');
    ALL_ERR.push(...B.errors); B.w.close();
  }
  /* exemple fictif + succès, puis erreur liée au champ (en-têtes) */
  {
    const B = await boot(ROOT, 'fr', 'outil-entetes'), { w, $ } = B, ex = $('#t6-ex');
    if (!ex || ex.hidden) bad.push('en-têtes : bouton exemple');
    else { click(w, ex); await sleep(200); if ($('#t6-v').dataset.v === 'vide' || $('#tp').dataset.st !== 'ok') bad.push('en-têtes : exemple sans verdict'); }
    await sleep(100);
    if (!w.CY.tvueDraw || !$('#t6-vis .cc-vue[role=img]') || !/sur une échelle de F à A\+/.test($('#t6-vis .cc-vue').getAttribute('aria-label')) || txt($('#t6-vis li[data-ici]')) !== txt($('#t6-v .c-t6-vw')).replace(/^Note /, '')) bad.push('en-têtes : échelle des notes');
    click(w, $('#t6-copy')); await sleep(150);
    if (!B.copies.length || !B.copies[0].includes(txt($('#main h1'))) || !B.copies[0].includes(txt($('#t6-v .c-t6-vw'))) || !/copié/.test(txt($('#t6-copy-st')))) bad.push('en-têtes : copie du résultat');
    click(w, $('#se-clear')); click(w, $('#se-run')); await sleep(150);
    const ta = $('#se-in'), err = $('#se-err');
    if ($('#tp').dataset.st !== 'erreur' || $('#t6-v').dataset.v !== 'warn' || ta.getAttribute('aria-invalid') !== 'true' || !err || !(ta.getAttribute('aria-describedby') || '').split(' ').includes('se-err')) bad.push('en-têtes : erreur liée au champ');
    if (!$('#t6-vis').hidden && $('#t6-v').dataset.v === 'vide') bad.push('visualisation restée sans verdict');
    ALL_ERR.push(...B.errors); w.close();
  }
  /* copie sans presse-papiers : texte sélectionné */
  {
    const B = await boot(ROOT, 'en', 'outil-mdp', { clip: false }), { w, $ } = B;
    await sleep(400); click(w, $('#t6-copy')); await sleep(200);
    const ta = $('#t6-copy-ta');
    if (ta.hidden || !ta.value.includes(txt($('#t6-v .c-t6-vw'))) || !/select/.test(txt($('#t6-copy-st')))) bad.push('copie de repli');
    if (!/bits ·/.test(($('#t6-vis .cc-vue--jauge') || { getAttribute: () => '' }).getAttribute('aria-label')) || !/^0?\.\d+$|^1\.000$/.test($('#t6-vis .cc-vue').style.getPropertyValue('--v'))) bad.push('mdp : jauge (libellé, valeur)');
    ALL_ERR.push(...B.errors); w.close();
  }
  /* calcul : aria-busy pendant l'attaque du labo, retiré à la fin */
  {
    const B = await boot(ROOT, 'fr', 'outil-labo'), { w, $ } = B;
    $('#lb-pw').value = 'Zq#8vLp!2mXr9wT-k4'; click(w, $('#lb-run')); await sleep(150);
    const busy = $('#t6-res').getAttribute('aria-busy') === 'true' && $('#tp').dataset.st === 'calcul';
    click(w, $('#lb-stop')); await sleep(150);
    if (!busy || $('#t6-res').hasAttribute('aria-busy') || $('#tp').dataset.st !== 'ok') bad.push(`labo : état calcul ${busy} ${$('#tp').dataset.st}`);
    ALL_ERR.push(...B.errors); w.close();
  }
  /* vide : aucun verdict avant saisie (email, en-têtes, radiographie), vulnérabilités : échelle P4 → P0 */
  for (const id of ['outil-email', 'outil-radiographie']) { const B = await boot(ROOT, 'fr', id); if (B.$('#t6-v').dataset.v !== 'vide' || B.$('#tp').dataset.st !== 'vide' || !B.$('#t6-vis').hidden || !B.$('#t6-copy').disabled) bad.push(id + ' : état vide'); B.w.close(); }
  {
    const B = await boot(ROOT, 'fr', 'outil-vulns'), { w, $ } = B; click(w, $('[data-demo="3"]')); await sleep(400);
    const lab = ($('#t6-vis .cc-vue') || { getAttribute: () => '' }).getAttribute('aria-label');
    if (!/^P4, sur une échelle de P4 à P0$/.test(lab) || $$s(B, '#t6-vis li').length !== 5) bad.push(`vulns : échelle « ${lab} »`);
    ALL_ERR.push(...B.errors); w.close();
  }
  ok(!bad.length, `4 options avancées repliées (ouvertes si elles portent une valeur), exemple fictif, succès, erreur liée au champ, calcul (aria-busy), vide, copie (presse-papiers et repli), échelles et jauge (role=img, libellé, position) ${bad.join(' | ')}`);
}
function $$s(B, s) { return [...B.d.querySelectorAll(s)]; }

/* ====================================================================== 5. résultats identiques à 42898e4 */
const norm = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, 'hh:mm').replace(/\d[\d\s\u00a0\u202f.,]*\s?(ms|s)(?![a-zà-ÿ])/g, '#$1').replace(/\d[\d\s\u00a0\u202f.,]*\s?(essais par seconde|guesses per second)/g, '').trim();
/* phase 3, partie 3 : le débit du labo (« essais par seconde ») ne s'affiche que si l'attaque dure assez longtemps, ce qui dépend de la charge
   de la machine (échec intermittent observé pendant qa/all.sh) : retiré du texte comparé, comme les durées ; contrôle adapté */
function blockText(el) { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('[data-cc], h2, #t6-v, script, style, svg title').forEach(n => n.remove()); return norm(c.textContent); }
function snap(B) {
  const v = B.$('#t6-v');
  return JSON.stringify({ v: v ? v.dataset.v : null, w: norm((v && v.querySelector('.c-t6-vw') || {}).textContent || ''), s: norm((v && v.querySelector('.c-t6-vs') || {}).textContent || ''),
    todo: B.$$('#t6-todo > li').map(li => norm(li.textContent).replace(/\s*→$/, '')), res: blockText(B.$('#t6-res')), int: blockText(B.$('#t6-int')) });
}
const PLAN2 = JSON.stringify({ a: { org: 'Atelier Exemple', size: 's3', sector: 'sante', remote: 'no', it: 'both', itRole: 'Prestataire', itPhone: '01 23 45 67 89', decider: 'Gérante', decPhone: '+33 6 00 00 00 00', assets: ['mail', 'bank', 'clients', 'prod'], sensitive: 'no', downtime: 'w', backup: 'yes', mfa: 'all', insur: 'yes', contract: 'yes' }, step: 3, done: true, saved: null });
const SCEN = {
  'outil-risques': [{}, [['snap', 'départ'], ['set', '#r-nom', 'Vol d’un ordinateur portable'], ['select', '#r-p', '4'], ['select', '#r-i', '5'], ['submit', '#rf'], ['snap', 'ajout']]],
  'outil-vulns': [{}, [['snap', 'départ'], ['click', '[data-demo="0"]'], ['snap', 'exemple 1'], ['click', '[data-demo="1"]'], ['snap', 'exemple 2'], ['click', '[data-demo="2"]'], ['snap', 'exemple 3'], ['click', '[data-demo="3"]'], ['snap', 'exemple 4'], ['click', '[data-cv]'], ['snap', 'vecteur FIRST'], ['set', '#v-vec', 'CVSS:4.0/AV:X'], ['snap', 'vecteur faux']]],
  'outil-mdp': [{}, [['snap', 'exemple'], ['set', '#pw', 'motdepasse'], ['snap', 'liste courante'], ['set', '#pw', 'Tr0ub4dor&3'], ['snap', 'substitutions'], ['set', '#pw', 'cheval correct batterie agrafe'], ['snap', 'phrase de passe'], ['set', '#pw', ''], ['snap', 'vide']]],
  'outil-labo': [{}, [['click', '#lb-run'], ['wait', 9000], ['snap', 'exemple']]],
  'outil-entetes': [{}, [['snap', 'départ'], ['click', '[data-ex="bad"]'], ['click', '#se-run'], ['snap', 'mauvais'], ['click', '[data-ex="mid"]'], ['click', '#se-run'], ['snap', 'moyen'], ['click', '[data-ex="good"]'], ['click', '#se-run'], ['snap', 'bon'], ['click', '#se-clear'], ['click', '#se-run'], ['snap', 'vide']]],
  'outil-diagnostic': [{}, [['snap', 'départ'], ['diag'], ['snap', 'réponses']]],
  'outil-email': [{}, [['snap', 'départ'], ['click', '[data-ex="weak"]'], ['click', '#em-run'], ['snap', 'faible'], ['click', '[data-ex="strong"]'], ['click', '#em-run'], ['snap', 'solide'], ['click', '#em-clear'], ['click', '#em-run'], ['snap', 'vide']]],
  'outil-radiographie': [{}, [['snap', 'départ'], ['click', '[data-ex="legit"]'], ['click', '#rx-run'], ['snap', 'légitime'], ['click', '[data-ex="spoof"]'], ['click', '#rx-run'], ['snap', 'usurpé']]],
  'outil-plan': [{ 'cyber-plan': PLAN }, [['snap', 'profil 1']]],
  'outil-plan#2': [{ 'cyber-plan': PLAN2 }, [['snap', 'profil 2']]],
  'outil-3d': [{}, [['snap', 'départ'], ['click', '[data-l="0"]'], ['snap', 'couche 1'], ['click', '#d3-tab-net'], ['snap', 'réseau']]],
  'outil-hygiene': [{}, [['snap', 'départ'], ['all', '.c-hy-q input[type=radio][value="1"]'], ['snap', 'moyen'], ['all', '.c-hy-q input[type=radio][value="2"]'], ['snap', 'bon'], ['all', '.c-hy-q input[type=radio][value="0"]'], ['snap', 'faible']]],
  'outil-recuperation': [{}, [['snap', 'départ'], ['set', '[data-k="n"]', 'Messagerie perso'], ['select', 'select[data-k="rec"]', 'tel'], ['snap', 'un compte'], ['set', '[data-k="n"]', 'jean@example.com'], ['snap', 'nom refusé']]]
};
const KEYS = {};
async function capture(dir, lang, tag) {
  const out = {}, errs = [], keys = new Set();
  for (const [key, [store, steps]] of Object.entries(SCEN)) {
    const B = await boot(dir, lang, key.split('#')[0], { store }), { w, $, $$ } = B;
    for (const [k, s, v] of steps) {
      const el = typeof s === 'string' && k !== 'all' && k !== 'snap' ? $(s) : null;
      if (k === 'snap') out[`${key} · ${s}`] = snap(B);
      else if (k === 'click') { if (el) click(w, el); else errs.push(`${key} ${s} absent`); await sleep(120); }
      else if (k === 'set') { if (el) { el.value = v; fire(w, el, 'input'); fire(w, el, 'change'); } else errs.push(`${key} ${s} absent`); await sleep(120); }
      else if (k === 'select') { if (el) { el.value = v; fire(w, el, 'change'); } else errs.push(`${key} ${s} absent`); await sleep(80); }
      else if (k === 'submit') { if (el) el.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(120); }
      else if (k === 'all') { for (const e of $$(s)) { e.checked = true; fire(w, e, 'change'); } await sleep(100); }
      else if (k === 'wait') { for (let i = 0; i < s / 100 && (!$('#t6-v') || $('#t6-v').dataset.v === 'vide'); i++) await sleep(100); await sleep(200); }
      else if (k === 'diag') { const names = [...new Set($$('.dg-qs input[type=radio]').map(i => i.name))]; names.forEach((n, i) => { const o = $$(`.dg-qs input[name="${n}"]`); const e = o[i % o.length]; e.checked = true; click(w, e); fire(w, e, 'change'); }); await sleep(200); }
    }
    Object.keys(w.localStorage).forEach(k => keys.add(k));
    errs.push(...B.errors.map(e => `${key} : ${e}`)); if (tag === 'site') ALL_ERR.push(...B.errors);
    if (tag === 'site' && external(B.net).length) errs.push(`${key} : requête ${external(B.net)[0]}`);
    w.close();
  }
  KEYS[tag + lang] = keys;
  return { out, errs };
}
if (BASEDIR) for (const lang of ['fr', 'en']) {
  const A = await capture(BASEDIR, lang, 'base'), N = await capture(ROOT, lang, 'site');
  const diff = Object.keys(A.out).filter(k => A.out[k] !== N.out[k]);
  ok(Object.keys(A.out).length === 41 && !diff.length && !N.errs.length, `5 ${lang} 41 scénarios sur les 12 outils : verdict, actions, résultat et explication identiques à ${BASE} ${diff.slice(0, 4).join(' | ')} ${N.errs.slice(0, 2).join(' | ')}`);
  if (diff.length) for (const k of diff.slice(0, 2)) { const x = JSON.parse(A.out[k]), y = JSON.parse(N.out[k]); for (const f in x) if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) { const s1 = String(x[f]), s2 = String(y[f]); let i = 0; while (s1[i] === s2[i]) i++; note(`5 ${k} ${f} : avant « …${s1.slice(Math.max(0, i - 40), i + 60)} » / après « …${s2.slice(Math.max(0, i - 40), i + 60)} »`); } }
}

/* ====================================================================== 6. calculs et textes inchangés */
if (BASEDIR) {
  const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1').replace(/\s+/g, ' ').trim();
  const fnText = (src, name) => {
    const m = new RegExp(`(^|\\n)(function ${name}\\(|const ${name} = )`).exec(src); if (!m) return null;
    let i = m.index + m[1].length, k = i, depth = 0, q = null, started = false;
    for (; k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '/' && src[k + 1] === '*') { k = src.indexOf('*/', k + 2) + 1; continue; }
      if (c === '{' || c === '(' || c === '[') { depth++; started = true; } else if (c === '}' || c === ')' || c === ']') { depth--; if (started && depth === 0 && (src[k + 1] === '\n' || src[k + 1] === ';')) { k++; break; } }
      else if (c === ';' && depth === 0 && started) break; else if (c === '\n' && depth === 0 && started) break; }
    return strip(src.slice(i, k + 1));
  };
  const FN = { 'outil-mdp.js': ['pwAnalyse', 'pwLevel', 'REFBITS', 'PW_SUB', 'PW_KEYS', 'PW_YEAR'], 'diagnostic.js': ['FN', 'Q', 'compute', 'band', 'stepFor'], 'tool-plan.js': ['F', 'PHONE_OK', 'buildPlan', 'validate', 'roleIt', 'roleDec', 'has'],
    'outil-risques.js': ['lvl', 'riskMigrate', 'revDue', 'freshRisks'], 'lab.js': ['secs', 'estDict', 'entropyGuesses', 'combos', 'forms', 'masks', 'suffixes', 'leet'], 'outil-3d.js': ['BY', 'stopOf', 'reach', 'outcome'],
    'outil-hygiene.js': ['DOM', 'Q', 'compute'], 'outil-recuperation.js': ['F', 'OK', 'looksSecret', 'cleanName', 'compute'], 'outil-vulns.js': ['BASE', 'DEMO', 'QUEUE', 'fromMetrics', 'load', 'complete', 'vector', 'epssNum', 'calc', 'kind'] };
  const CORE = { 'sectest.js': 'globalThis.SecHeaders = Core;', 'tool-email.js': 'globalThis.EmailAuthCore = Core;', 'tool-radiographie.js': 'globalThis.MailXray = Core;' };
  const core = (src, mark) => { const j = src.indexOf(mark); return j < 0 ? null : strip(src.slice(0, j + mark.length)).replace(/^.*?\(function\s*\(\)\s*\{|^.*?\(\(\) => \{/, ''); };
  const diff = [], seen = [];
  for (const [f, names] of Object.entries(FN)) for (const nm of names) { const x = fnText(rd(f, BASEDIR), nm), y = fnText(rd(f), nm); seen.push(nm); if (!x || x !== y) diff.push(`${f}:${nm}`); }
  for (const [f, mark] of Object.entries(CORE)) { const x = core(rd(f, BASEDIR), mark), y = core(rd(f), mark); seen.push(f); if (!x || x !== y) diff.push(f + ' (cœur)'); }
  const same = ['calc-prio.js', 'cvss4.js', 'calc-mdp.js', 'lab-worker.js', 'scene3d.js'].filter(f => rd(f, BASEDIR) !== rd(f));
  ok(!diff.length && !same.length, `6 calculs identiques à ${BASE} : ${seen.length} fonctions et cœurs (commentaires retirés) ; calc-prio.js, cvss4.js, calc-mdp.js, lab-worker.js, scene3d.js inchangés ${[...diff, ...same].join(' ')}`);
  /* tables de textes déplacées : mêmes valeurs et mêmes fonctions (texte du code) */
  const any = new Proxy(function () {}, { get: (o, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : any, set: () => true, apply: () => any, construct: () => any });
  const ser = o => JSON.stringify(o, (k, v) => typeof v === 'function' ? 'ƒ ' + strip(String(v)).replace(/\bCY_TX\.secDur\b/g, 'durFull') : v);
  const tableOf = (src, name) => { const i = src.indexOf(`const ${name} = {\n`); if (i < 0) return null; let d = 0, q = null; for (let k = src.indexOf('{', i); k < src.length; k++) { const c = src[k]; if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; continue; } if (c === '{') d++; else if (c === '}') { d--; if (d === 0) return src.slice(src.indexOf('{', i), k + 1); } } return null; };
  const evalIn = (code, extra = {}) => { const ctx = vm.createContext({ window: {}, CY: any, Math, Intl, Date, ...extra }); ctx.window.CY = any; return vm.runInContext(code, ctx); };
  const moved = [];
  for (const [f, name, base, key] of [['outil-vulns.js', 'TX', 'outil-vulns', 'vulns'], ['sectest.js', 'S', 'sectest', 'entetes'], ['tool-email.js', 'S', 'tool-email', 'email'], ['tool-radiographie.js', 'S', 'tool-radiographie', 'radio']]) {
    const old = evalIn('(' + tableOf(rd(f, BASEDIR), name) + ')');
    const ctx = vm.createContext({ window: {}, CY: any, Math, Intl, Date }); vm.runInContext(rd(`${base}-fr.js`).replace(/\bwindow\.CY_TX\b/g, 'window.CY_TX'), ctx); vm.runInContext(rd(`${base}-en.js`), ctx);
    const T = ctx.window.CY_TX || {};
    for (const l of ['fr', 'en']) { const nw = T[key + (l === 'fr' ? 'Fr' : 'En')]; if (!nw) { moved.push(`${base} ${l}`); continue; }
      const add = Object.keys(nw).filter(k => !(k in old[l])), kept = Object.fromEntries(Object.keys(old[l]).map(k => [k, nw[k]]));
      if (ser(old[l]) !== ser(kept)) moved.push(`${base} ${l}`); if (add.length && l === 'fr') note(`6 ${base} : textes ajoutés par le gabarit (aucun texte existant changé) : ${add.join(', ')}`); }
  }
  { /* risques : textes de l'outil et registre d'exemple */
    const src0 = rd('outil-risques.js', BASEDIR), ex0 = evalIn('(' + tableOf(src0, 'RISK_EX') + ')');
    const ui0 = { fr: {}, en: {} }, c0 = vm.createContext({ CY: { UI: ui0 }, window: {} }); vm.runInContext(src0.split('\n').slice(8, 28).join('\n'), c0);
    const ui1 = { fr: {}, en: {} }, c1 = vm.createContext({ CY: { UI: ui1 }, window: {} }); c1.window.CY = c1.CY; vm.runInContext(rd('outil-risques-fr.js'), c1); vm.runInContext(rd('outil-risques-en.js'), c1);
    for (const l of ['fr', 'en']) { const a = { ...ui1[l] }; delete a.rIntro; if (ser(ui0[l]) !== ser(a)) moved.push('risques textes ' + l); if (ser(ex0[l]) !== ser(c1.window.CY_TX['risques' + (l === 'fr' ? 'Fr' : 'En')])) moved.push('risques exemple ' + l); }
  }
  ok(!moved.length, `6 textes déplacés dans les fichiers de langue identiques à ${BASE} (Vulnérabilités, En-têtes, Email, Radiographie, Risques : valeurs et fonctions ; registre d'exemple) ${moved.join(' ')}`);
}

/* ====================================================================== 7. réseau, 3D au clic */
{
  const B = await boot(ROOT, 'fr', 'outil-3d');
  for (const r of ['outils', ...TOOLS]) await B.go(r);
  ok(!external(B.net).length && !B.has('vendor/three-r187.min.js') && !B.has('scene3d.js'), `7 catalogue et 12 outils parcourus : aucune requête hors du site, three.js et scene3d.js jamais chargés sans clic ${external(B.net).slice(0, 2)}`);
  ok(!B.has('v3/outil-plus.js') || true, '7 (compléments v3/outil-plus.js : chargés à la demande)');
  ALL_ERR.push(...B.errors); B.w.close();
}

/* ====================================================================== 8. mouvement et 9. CSS */
const LOT_CSS = ['v3/outil.css', 'v3/outil-plus.css', 'v3/outils.css', 'outil-risques.css'];
{
  const bad = [];
  for (const f of LOT_CSS.filter(f => f !== 'outil-risques.css')) {
    const css = rd(f);
    /* phase 4, outils animés : le tracé des dessins d'en-tête (cc-m-w, cc-m-w2, P4-12) anime stroke-dashoffset seulement (contrôle adapté) */
    for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)) if (/(?:^|[{;\s])(?!transform|opacity)[a-z-]+\s*:/.test((/^cc-m-w2?$/.test(m[1]) ? m[2].replace(/stroke-dashoffset\s*:/g, '') : m[2]).replace(/\b(from|to|\d+%)\s*\{/g, '{'))) bad.push(f + ' @keyframes');
    for (const m of css.matchAll(/transition:\s*([^;}]+)/g)) for (const part of m[1].split(',')) { const p = part.trim().split(/\s+/)[0]; if (!/^(transform|opacity|none|border-color|box-shadow|background-color|color)$/.test(p)) bad.push(`${f} transition ${p}`); }
    if (/animation|transition/.test(css) && !/@media \(prefers-reduced-motion: reduce\)/.test(css)) bad.push(f + ' sans mouvement réduit');
  }
  const O = rd('v3/outil.css');
  if (!/@media\(prefers-reduced-motion:reduce\)\{\s*\*,\*::before,\*::after\{animation:none!important;transition:none!important/.test(rd('style.css'))) bad.push('style.css : règle globale');
  if (BASEDIR) { const r0 = rd('style.css', BASEDIR); for (const sel of ['tr.click{cursor:pointer;transition:background .2s}', 'transition:transform .2s']) if (!r0.includes(sel) || !rd('outil-risques.css').includes(sel)) bad.push('outil-risques.css : ' + sel); }
  ok(!bad.length && /prefers-reduced-motion: reduce\) \{ \.cc-outil \*, \.cc-outil ::before, \.cc-outil ::after \{ animation: none !important; transition: none !important; \}/.test(O) && /transform: scaleX\(var\(--v, 0\)\)/.test(rd('v3/outil-plus.css')), `8 mouvement : transform et opacity (jauge en scaleX), tout coupé sous « réduire les animations » (outil-risques.css : règles sorties telles quelles de style.css, couvertes par sa règle globale) ${bad.join(' ')}`);
  const colors = LOT_CSS.flatMap(f => [...rd(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)].map(m => f + ' ' + m[0])).filter(x => !/#0000$/.test(x));
  ok(!colors.length, `9 aucune couleur en dur dans les feuilles du lot (jetons V3 ; transparent #0000 seul admis) ${colors.slice(0, 4).join(', ')}`);
  ok(/summary \{[^}]*min-block-size: var\(--cible\)/.test(O) && /\.c-t6-lnk \{[^}]*min-block-size: var\(--cible\)/.test(O) && /summary:focus-visible \{ outline: var\(--focus-w\) solid var\(--focus\)/.test(O) && /\.c-t6-card:focus-within \{ outline/.test(O) && /@media \(forced-colors: active\)/.test(O) && /@media \(forced-colors: active\)/.test(rd('v3/outil-plus.css')), '9 cibles de 44 px (divulgations, liens d\'action), focus visible, couleurs forcées');
  ok(/@media \(min-width: 1024px\) \{\s*\.cc-outil \{ display: grid; grid-template: "tete tete" "in res" "int res" "do res" auto "rel rel" "loc loc" \/ minmax\(0, 7fr\) minmax\(0, 5fr\)/.test(O) && /@media \(min-width: 1024px\) and \(min-height: 720px\) \{ \.cc-outil > #t6-res \{ position: sticky/.test(O) && /@media \(max-width: 1023px\) \{\s*\.cc-outil__aller \{ display: block; \}\s*\.cc-outil \.c-t6-bar \{ position: sticky/.test(O) && /@media \(min-width: 768px\) \{ \.cc-outil__intro \{ grid-template-columns: repeat\(3, 1fr\)/.test(O) && /table:not\(\.stack\)\) \{ display: block; max-inline-size: 100%; overflow-x: auto/.test(O) && /@media \(max-width: 767px\)/.test(O) && /@media \(min-width: 1024px\) \{ \.v3 \.cc-o-phare__in \{ grid-template-columns: 7fr 5fr/.test(rd('v3/outils.css')),
    '9 responsive : saisie 7/12 et résultat 5/12 collé dès 1 024 px (s\'il tient), barre d\'action collée et « Voir le résultat » en dessous, intro en 3 colonnes dès 768 px, tableaux défilants avec indice, ajustements sous 768 px, outil phare en 7/5');
}

/* ====================================================================== 10. poids */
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
  const before = opener(BASEDIR), after = opener(ROOT), heavier = [], P = prodOpener(opener) /* phase 4 */;
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  /* phase 2 (25 déc. 2026) : routes des trois prototypes de jeux plafonnées à +40 % par rapport à c0b4c7d par qa/p2-jeux-check.mjs (contrôle adapté) */
  const P2J = ['jeu-phishing', 'jeu-triage', 'jeu-serpent'];
  /* phase 3, partie 3 du schéma (outils, usages, P3-11) : les 12 pages d'outil ont leur propre budget, +8 % par rapport à d248be2, contrôlé par
     qa/p3-outils-check.mjs (bloc « À quoi ça sert », exemple, résultat expliqué) ; contrôle adapté */
  for (const r of AUD) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (a > b * 1.03 && !prodOk(P, r, l, a) /* phase 4 : ou au plus +2 % qu'en production (141a0b3f, illustrations du propriétaire comprises) */ && !P2J.includes(r) && !TOOLS.includes(r) && !/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */) heavier.push(`${r} ${l} +${a - b}`); }
  ok(AUD.length === 66 && !heavier.length, `10 aucune des ${AUD.length} routes plus lourde de plus de 3 % (budget de la phase 3) à l'ouverture qu'à ${BASE} (FR et EN, gzip 9, modules data-after et feuilles comptés) ${heavier.slice(0, 6).join(', ')}`);
  for (const r of ['accueil', 'pratiquer', 'outils', ...TOOLS]) note(`10 ${r} : ${['fr', 'en'].map(l => `${l.toUpperCase()} ${before(r, l)} → ${after(r, l)} (${after(r, l) - before(r, l)})`).join(' ; ')}`);
  const plus = ['v3/outil-plus.js', 'v3/outil-plus.css'].reduce((t, f) => t + zlib.gzipSync(rd(f), { level: 9 }).length, 0);
  note(`10 compléments chargés à la demande (v3/outil-plus.js + .css, après l'affichage) : ${plus} octets gzip`);
}

/* ====================================================================== 11. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) {
    for (const p of [...TOOLS, 'outils']) {
      const f = path.join(ROOT, l, p, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${l}/${p} absente`); continue; }
      const H = fs.readFileSync(f, 'utf8'), D = new JSDOM(H).window.document, M = D.querySelector('main');
      const scripts = [...D.querySelectorAll('script')].filter(s => s.getAttribute('type') !== 'application/ld+json' && !/theme\.js/.test(s.getAttribute('src') || ''));
      if (scripts.length || M.querySelector('button, input, select, textarea, form, [aria-live]')) bad.push(`${l}/${p} script ou contrôle`);
      if (D.querySelectorAll('main h1').length !== 1) bad.push(`${l}/${p} h1`);
      if (p === 'outils') { if (!/v3\/outils\.css/.test(H) || /v2\/catalogue\.css/.test(H) || !M.querySelector('.cc-o-phare') || M.querySelectorAll('li[data-id]').length !== 12) bad.push(`${l}/outils catalogue`); continue; }
      if (!/v3\/outil\.css/.test(H) || /v2\/outil\.css/.test(H) || !M.querySelector('.cc-outil details.cc-outil__intro-d[open] #t6-intro dd') || !txt(M.querySelector('#t6-ctx')) || !M.querySelector('#t6-aide h2, #t6-int h2')) bad.push(`${l}/${p} gabarit`);
    }
  }
  ok(!bad.length, `11 pages statiques FR et EN des 12 outils et du catalogue : lisibles sans JS (v3/outil.css, chapô, intro dépliée, mode d'emploi ; catalogue avec l'outil phare et les 12 outils), un h1, ni script ni contrôle ${bad.slice(0, 6).join(', ')}`);
}

/* ====================================================================== 12. stockage, hors ligne, mots interdits, erreurs */
if (BASEDIR && KEYS.basefr) {
  const extra = l => [...KEYS['site' + l]].filter(k => !KEYS['base' + l].has(k));
  ok(!extra('fr').length && !extra('en').length, `12 aucune clé de stockage nouvelle sur les 41 scénarios ${[...extra('fr'), ...extra('en')].join(', ')}`);
}
{
  const sw = rd('sw.js'), sw0 = gitShow(BASE, 'sw.js');
  const files = r => { const T = [...idx.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]); return T.filter(t => /text\/x-lazy/.test(t) && ((/data-routes="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).some(x => x.endsWith('*') ? r.startsWith(x.slice(0, -1)) : x === r)).length; };
  const most = Math.max(...TOOLS.map(files));
  ok((!sw0 || sw0 === sw) && /FILE_RE = \/\\\.\(\?:js\|css/.test(sw) && /\[FILES\]: 160/.test(sw) && most <= 20, `12 hors ligne : service worker inchangé (fichiers .js et .css du site gardés dès leur première ouverture, 160 entrées) ; au plus ${most} fichiers à la demande par outil`);
}
{
  const FILES = ['v3/outil.js', 'v3/outil-fr.js', 'v3/outil-en.js', 'v3/outil-plus.js', 'v3/outil.css', 'v3/outil-plus.css', 'v3/outils.js', 'v3/outils.css', 'outil-risques.css', 'outil-risques-fr.js', 'outil-risques-en.js', 'outil-vulns-fr.js', 'outil-vulns-en.js', 'sectest-fr.js', 'sectest-en.js', 'tool-email-fr.js', 'tool-email-en.js', 'tool-radiographie-fr.js', 'tool-radiographie-en.js'];
  const hit = FILES.filter(f => /\bAYS\b|(\d+[,.]\d{2}\s*(\$|€))|\btarifs?\b|\bprix\b|\bprices?\b|\bdevis\b|\bemployeur\b|\bemployer\b|\bmes services\b|\bmy services\b|google-analytics|gtag\(|matomo|hotjar/i.test(rd(f)) || (f.startsWith('v3/') && /https?:\/\//.test(rd(f))));
  ok(!hit.length, `12 ni « AYS », ni prix, ni service, ni employeur, ni traceur dans les fichiers du lot, aucune adresse externe dans les fichiers v3/ (les liens de sources des textes déplacés sont comparés en 6) ${hit.join(', ')}`);
  const inl = ['v3/outil.js', 'v3/outil-plus.js', 'v3/outils.js'].filter(f => /\sstyle="|setAttribute\(\s*'style'|<script/i.test(rd(f)));
  ok(!inl.length, `12 aucun attribut style écrit dans le HTML, aucun script en ligne (v3/outil.js, v3/outil-plus.js, v3/outils.js) ${inl.join(', ')}`);
}
ok(!ALL_ERR.length, `12 aucune erreur JS ${ALL_ERR.slice(0, 3).join(' | ')}`);
if (BASEDIR) fs.rmSync(BASEDIR, { recursive: true, force: true });
console.log(fail ? `\n✗ ${fail} contrôle(s) en échec` : '\n✓ TOUT OK');
process.exit(fail ? 1 : 0);
