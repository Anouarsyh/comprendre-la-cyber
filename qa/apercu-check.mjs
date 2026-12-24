/* Contrôle de l'aperçu caché (/apercu/) produit par tools/apercu.mjs.
   Usage : node qa/apercu-check.mjs [dossier du site]   (l'aperçu est construit dans un dossier temporaire, depuis les
   fichiers suivis du dossier de travail ; rien n'est écrit dans le dépôt)
   1. contenu : pas de sw.js, de manifeste, de plan du site, de flux, de robots.txt, de 404.html, ni de fichiers de
      développement (qa, tests, tools, supabase, .md) ; apercu.js, apercu.css et source.txt présents
   2. chaque page : un seul <meta name="robots" content="noindex, nofollow">, aucun lien canonical / alternate / manifest,
      apercu.js avant tout autre script, apercu.css, bandeau en premier dans <body> (langue de la page), CSP identique
      à la page d'origine, aucune adresse absolue du site principal hors /apercu/
   3. chemins relatifs : chaque src / href local de chaque page mène à un fichier de l'aperçu
   4. pwa.js : enregistrement du service worker coupé ; sw.js du site principal : /apercu/ ni intercepté ni gardé
   5. stockage séparé (jsdom) : préfixe « apercu: », clés du site principal invisibles et intactes, key / length / clear
      limités à l'aperçu ; enregistrement d'un service worker refusé
   6. l'aperçu démarre dans jsdom (accueil, #kit, #outil-vulns) sans erreur JS ni requête hors de l'aperçu, en clair
      par défaut, et le thème choisi dans l'aperçu ne change pas celui du site principal
   7. site principal : aucun lien vers apercu/ (pages, scripts, plan du site, flux)
   Options : --apercu <dossier> (aperçu déjà produit, par exemple dans le site principal), --main <dossier> (site principal).
   Lot 3 V3 : vitrine v3/kit.js (#kit → #kit-v3), thème choisi par le menu d'affichage. Construit depuis les fichiers suivis :
   à lancer après le commit des nouveaux fichiers.
   NE MESURE PAS : le rendu réel dans un navigateur, le comportement réel d'un service worker installé. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import os from 'os';
import { build, BANNER } from '../tools/apercu.mjs';

let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* options : --apercu <dossier> contrôle un aperçu déjà produit (au lieu de le construire) ; --main <dossier> site principal
   où l'aperçu est déposé (sw.js, absence de liens ; par défaut le dossier du site) */
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? path.resolve(process.argv[i + 1]) : null; };
const GIVEN = arg('--apercu'), MAIN = arg('--main') || ROOT;
const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'apercu-check-'));
const OUT = GIVEN || path.join(tmp, 'apercu');
try {
if (GIVEN) console.log(`· aperçu contrôlé : ${OUT} (pages d'origine : ${ROOT} ; site principal : ${MAIN})`);
else { const r = build(OUT, { worktree: true }); console.log(`· aperçu construit : ${r.pages} pages, ${r.files} fichiers`); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(OUT, path.join(d, e.name))]);
const all = walk(OUT).map(f => f.split(path.sep).join('/'));

/* 1. contenu */
const banned = all.filter(f => /^(sw\.js|manifest\.webmanifest|sitemap\.xml|feed(-en)?\.xml|robots\.txt|404\.html)$/.test(f) || /^(qa|tests|tools|supabase|node_modules|\.github)\//.test(f) || /\.md$/i.test(f) || /(^|\/)\./.test(f));
ok(banned.length === 0, `1 aucun fichier interdit dans l'aperçu ${banned.slice(0, 5).join(', ')}`);
ok(['apercu.js', 'apercu.css', 'source.txt', 'index.html', 'v3/kit.js', 'fonts/inter-latin-var.woff2'].every(f => all.includes(f)), '1 apercu.js, apercu.css, source.txt, index.html, kit et polices présents');

/* 2. pages */
const pages = all.filter(f => f.endsWith('.html'));
ok(pages.length > 100, `2 ${pages.length} pages`);
const base = 'https://anouarsyh.github.io/comprendre-la-cyber/';
const bad = [];
for (const f of pages) {
  const h = fs.readFileSync(path.join(OUT, f), 'utf8'), src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const head = h.slice(0, h.indexOf('</head>')), rel = '../'.repeat(f.split('/').length - 1);
  const why = [];
  if ((h.match(/<meta name="robots"[^>]*>/g) || []).join() !== '<meta name="robots" content="noindex, nofollow">') why.push('robots');
  if (/<link rel="(canonical|alternate|manifest)"/.test(h)) why.push('canonical/alternate/manifest');
  const firstScript = (/<script\b[^>]*>/.exec(h) || [''])[0];
  if (firstScript !== `<script src="${rel}apercu.js">` || firstScript && h.indexOf(firstScript) > head.length) why.push('apercu.js pas en premier');
  if (!head.includes(`<link rel="stylesheet" href="${rel}apercu.css">`)) why.push('apercu.css');
  const lang = /<html lang="en"/.test(h) ? 'en' : 'fr';
  if (!new RegExp(`<body[^>]*>\\n<p class="apercu-bandeau" role="note" lang="${lang}">${BANNER[lang]}</p>`).test(h)) why.push('bandeau');
  const csp = s => (/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(s) || [])[1];
  if (csp(h) !== csp(src)) why.push('CSP modifiée');
  if (h.split(base).length - 1 !== h.split(base + 'apercu/').length - 1) why.push('adresse du site principal');
  const inl = x => (x.match(/<script>(?!<\/script>)|<style>/g) || []).length;
  if (inl(h) !== inl(src)) why.push('script ou style en ligne ajouté');
  if (why.length) bad.push(`${f} (${why.join(', ')})`);
}
ok(bad.length === 0, `2 chaque page : noindex, nofollow ; sans canonical ni hreflang ni flux ni manifeste ; apercu.js en premier ; bandeau ; CSP inchangée ; adresses vers /apercu/ ${bad.slice(0, 4).join(' | ')}`);

/* 3. chemins relatifs */
const missing = new Set();
for (const f of pages) {
  const h = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const m of h.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(u)) continue;
    const p = new URL(u, 'https://x.test/apercu/' + f).pathname.replace(/^\/apercu\//, '');
    const target = p === '' || p.endsWith('/') ? p + 'index.html' : p;
    if (!all.includes(decodeURIComponent(target))) missing.add(`${f} → ${u}`);
  }
}
ok(missing.size === 0, `3 tous les liens et fichiers locaux des pages existent dans l'aperçu ${[...missing].slice(0, 5).join(' | ')}`);

/* 4. service workers */
const pwa = fs.readFileSync(path.join(OUT, 'pwa.js'), 'utf8');
ok(/if \(false\)\{   \/\* aperçu/.test(pwa) && !/if \('serviceWorker' in navigator/.test(pwa), '4 pwa.js de l\'aperçu : enregistrement du service worker coupé');
const sw = fs.readFileSync(path.join(MAIN, 'sw.js'), 'utf8');
ok(/const APERCU = new URL\('apercu\/', SCOPE\)\.pathname;/.test(sw) && /function keepable\(u\) \{\n[^\n]*\n  if \(u\.pathname\.startsWith\(APERCU\)\) return false;/.test(sw) && /startsWith\(SCOPE\)\) return;[^\n]*\n  if \(u\.pathname\.startsWith\(APERCU\)\) return;/.test(sw),
  '4 sw.js du site principal : /apercu/ ni intercepté (fetch) ni gardé (keepable, donc ni copie ni préchargement)');
/* le gestionnaire fetch du site principal, exécuté pour de faux : une adresse de l'aperçu n'obtient aucune réponse du service worker */
{
  const handlers = {}, SELF = { location: { href: 'https://x.test/comprendre-la-cyber/sw.js?v=1', origin: 'https://x.test' }, addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting() {}, clients: { claim() {} } };
  const cache = { match: async () => undefined, put: async () => {}, keys: async () => [], delete: async () => true };
  new Function('self', 'caches', 'fetch', sw)(SELF, { open: async () => cache, keys: async () => [], delete: async () => true }, () => Promise.reject(new Error('hors ligne')));
  const hit = url => { let r = false; handlers.fetch({ request: { method: 'GET', url, mode: 'navigate', cache: 'default', headers: { get: () => null }, destination: 'document' }, respondWith: () => { r = true; }, waitUntil() {} }); return r; };
  ok(!hit('https://x.test/comprendre-la-cyber/apercu/') && !hit('https://x.test/comprendre-la-cyber/apercu/fr/outil-vulns/') && hit('https://x.test/comprendre-la-cyber/') && hit('https://x.test/comprendre-la-cyber/fr/outil-vulns/'),
    '4 sw.js : pages de l\'aperçu laissées au navigateur, pages du site principal toujours servies par le service worker');
}

/* 5. stockage séparé et enregistrement refusé */
{
  const AJ = fs.readFileSync(path.join(OUT, 'apercu.js'), 'utf8');
  const dom = new JSDOM('<!DOCTYPE html><p>x</p>', { url: 'https://x.test/comprendre-la-cyber/apercu/', runScripts: 'outside-only' });
  const w = dom.window, real = () => Object.keys(w.localStorage).sort().join();   /* clés réelles, sans l'enveloppe */
  w.localStorage.setItem('cyber-theme', 'dark'); w.localStorage.setItem('cyber-carnet', '["a"]');   /* « site principal » */
  w.ServiceWorkerContainer = class { register() { return Promise.resolve('enregistré'); } };
  w.eval(AJ);
  const L = w.localStorage;
  const r1 = L.getItem('cyber-theme') === null && L.length === 0 && L.key(0) === null;
  L.setItem('cyber-theme', 'light'); L.setItem('cyber-lang', '"en"');
  const r2 = L.getItem('cyber-theme') === 'light' && L.length === 2 && [L.key(0), L.key(1)].sort().join() === 'cyber-lang,cyber-theme' && real() === 'apercu:cyber-lang,apercu:cyber-theme,cyber-carnet,cyber-theme';
  L.removeItem('cyber-lang'); const r3 = real() === 'apercu:cyber-theme,cyber-carnet,cyber-theme';
  L.clear(); const r4 = L.length === 0 && real() === 'cyber-carnet,cyber-theme' && Object.getOwnPropertyDescriptor(w.Storage.prototype, 'length').get.call(w.sessionStorage) === 0;
  ok(r1 && r2 && r3 && r4, `5 stockage de l'aperçu préfixé « apercu: » : clés du site principal invisibles et intactes (${real()}), getItem / setItem / removeItem / key / length / clear limités à l'aperçu`);
  let reg = null; new w.ServiceWorkerContainer().register('sw.js').then(() => { reg = 'accepté'; }, e => { reg = 'refusé (' + e.message + ')'; });
  await sleep(10);
  ok(reg && reg.startsWith('refusé'), `5 enregistrement d'un service worker dans l'aperçu : ${reg}`);
  w.close();
}

/* 6. démarrage de l'aperçu dans jsdom */
async function boot(hash, preset) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const ORIGIN = 'https://site.test/', PREFIX = ORIGIN + 'comprendre-la-cyber/apercu/';
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(PREFIX)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(new URL(PREFIX).pathname.length));
      const p = fs.promises.readFile(path.join(OUT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(fs.readFileSync(path.join(OUT, 'index.html'), 'utf8'), { url: PREFIX + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      if (preset) for (const [k, v] of Object.entries(preset)) w.localStorage.setItem(k, v);   /* avant apercu.js : clés « du site principal » */
    } });
  const w = dom.window;
  for (let i = 0; i < 60 && !(w.CY && w.document.querySelector('#main h1')); i++) await sleep(100);
  await sleep(200);
  return { w, d: w.document, errors, net };
}
for (const [hash, want] of [['accueil', null], ['kit', null], ['outil-vulns', null]]) {
  const { w, d, errors, net } = await boot(hash, { 'cyber-theme': 'dark' });
  ok(errors.length === 0 && d.querySelector('#main h1') && (!want || d.querySelector(want)), `6 #${hash} : rendu sans erreur JS (h1 « ${(d.querySelector('#main h1') || {}).textContent || ''} ») ${errors.slice(0, 2).join(' | ')}`);
  ok(net.length === 0, `6 #${hash} : aucune requête hors de l'aperçu ${net.slice(0, 3).join(', ')}`);
  ok(d.documentElement.dataset.theme === 'light' && d.querySelector('body > p.apercu-bandeau:first-child'), `6 #${hash} : clair par défaut malgré « sombre » choisi sur le site principal (stockage séparé), bandeau en tête`);
  if (hash === 'kit') {
    const b = d.querySelector('#th-menu [data-th="dark"]'); b && b.click(); await sleep(400); /* lot 3 V3 : #kit mène à #kit-v3 ; « Sombre » choisi dans le menu d'affichage de la coque */
    const keys = Object.keys(w.localStorage);
    ok(d.documentElement.dataset.theme === 'dark' && keys.includes('apercu:cyber-theme') && w.Storage.prototype.getItem.call(w.localStorage, 'cyber-theme') === 'dark' && keys.includes('cyber-theme'),
      `6 #kit : « Sombre » choisi dans l'aperçu est gardé sous apercu:cyber-theme, la clé du site principal reste à part (${keys.join(', ')})`);
  }
  w.close();
}

/* 7. aucun lien du site principal vers l'aperçu */
const mainFiles = fs.readdirSync(MAIN).filter(f => /\.(html|js|css|xml|webmanifest|txt)$/.test(f) && f !== 'sw.js');
const statics = ['fr', 'en'].flatMap(l => fs.existsSync(path.join(MAIN, l)) ? walkDir(path.join(MAIN, l)) : []);
function walkDir(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walkDir(path.join(d, e.name)) : [path.join(d, e.name)]); }
const linking = [...mainFiles.map(f => path.join(MAIN, f)), ...statics].filter(f => /apercu\//.test(fs.readFileSync(f, 'utf8')));
ok(linking.length === 0, `7 site principal : aucune mention de apercu/ (pages, scripts, plan du site, flux ; sw.js excepté) ${linking.slice(0, 3).map(f => path.relative(MAIN, f)).join(', ')}`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }   /* un aperçu donné par --apercu n'est jamais effacé */
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
