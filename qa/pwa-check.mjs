/* Contrôle du lot « site installable et lisible hors ligne » :
   Lot 3 de la V3 (V3-10) : theme-color ivoire #F7F6F2 (palette V3) au lieu de #f6f4ef.
   manifest et icônes, CSP, sw.js (logique de cache simulée : pages réseau d'abord, fichiers cache d'abord,
   versionnage, nettoyage, bornes, ce qui n'est jamais gardé), pwa.js dans jsdom (FR et EN, sans erreur),
   texte de la page Confidentialité, pages statiques.
   Usage : node qa/pwa-check.mjs <dossier du site> */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { execFileSync } from 'child_process';
const ROOT = SITE_ROOT;
const SITE_URL = siteUrl(ROOT);   // adresse publique lue dans index.html (og:url)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const nf = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };

/* ================= 1. manifest et icônes ================= */
let man = null;
try { man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8')); } catch (e) { }
ok(!!man, 'manifest.webmanifest : JSON valide');
man ||= {};
ok(man.name === 'Comprendre la cyber' && typeof man.short_name === 'string' && man.short_name.length > 0 && man.short_name.length <= 12, `manifest : nom « ${man.name} », nom court « ${man.short_name} »`);
ok(man.start_url === './' && man.scope === './' && man.display === 'standalone', 'manifest : start_url et scope « ./ », affichage standalone');
const lightBg = '#F7F6F2';   /* lot 3 V3 : ivoire --bg de v3/tokens.css (F1 : #f6f4ef ; avant : Nuit #121316) */
ok(man.theme_color === lightBg && man.background_color === lightBg, 'manifest : couleurs du thème clair par défaut (V3)');
const pngSize = f => { const b = fs.readFileSync(f); return b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && b.slice(12, 16).toString() === 'IHDR' ? [b.readUInt32BE(16), b.readUInt32BE(20), b[24], b[25]] : null; };
const icons = man.icons || [];
for (const ic of icons) {
  const f = path.join(ROOT, ic.src || '');
  const s = fs.existsSync(f) ? pngSize(f) : null;
  const [w, h] = (ic.sizes || '').split('x').map(Number);
  ok(!!s && s[0] === w && s[1] === h && ic.type === 'image/png' && s[2] === 8, `icône ${ic.src} (${ic.purpose}) : PNG ${s ? s[0] + '×' + s[1] : 'absent'}, annoncé ${ic.sizes}`);
}
for (const [sz, p] of [['192x192', 'any'], ['512x512', 'any'], ['192x192', 'maskable'], ['512x512', 'maskable']]) ok(icons.some(i => i.sizes === sz && (i.purpose || 'any').split(' ').includes(p)), `manifest : icône ${sz} ${p}`);
{ // l'icône maskable a un fond plein (aucun pixel transparent dans les coins)
  const f = path.join(ROOT, 'images', 'icon-maskable-512.png');
  if (fs.existsSync(f)) { const s = pngSize(f); ok(s && s[3] === 6, 'icône maskable : RGBA 8 bits'); }
}
/* chemins : depuis /comprendre-la-cyber/manifest.webmanifest, tout reste dans le dossier du site */
{
  const mu = SITE_URL + 'manifest.webmanifest';
  const scope = new URL(man.scope || '', mu).href, start = new URL(man.start_url || '', mu).href;
  ok(scope === SITE_URL && start.startsWith(scope) && icons.every(i => new URL(i.src, mu).href.startsWith(scope)), 'manifest : scope, start_url et icônes dans /comprendre-la-cyber/');
}

/* ================= 2. HTML et CSP ================= */
const csp = h => { const m = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h); return m ? Object.fromEntries(m[1].split(';').map(s => s.trim().split(/\s+/)).filter(a => a[0]).map(([k, ...v]) => [k, v])) : {}; };
const C = csp(html);
ok((C['manifest-src'] || []).join(' ') === "'self'" && (C['worker-src'] || []).join(' ') === "'self'", "CSP index.html : manifest-src 'self' et worker-src 'self'");
ok((C['script-src'] || []).join(' ') === "'self'" && (C['default-src'] || []).join(' ') === "'self'" && !/unsafe-eval|\*/.test(JSON.stringify(C)), 'CSP index.html : script-src et default-src restent à self, rien de nouveau');
const hosts = JSON.stringify(C).match(/https:\/\/[^"']+/g) || [];
ok(hosts.length === 0, `CSP index.html : aucun domaine tiers (classement public retiré le 19 déc. 2026) ${hosts.join(' ')}`);
ok(/<link rel="manifest" href="manifest\.webmanifest">/.test(html) && /<meta name="theme-color" content="#F7F6F2">/.test(html), 'index.html : lien manifest et theme-color');
ok(/<script src="pwa\.js\?v=[^"]+"><\/script>/.test(html) && /<link rel="stylesheet" href="pwa\.css\?v=[^"]+">/.test(html), 'index.html : pwa.js et pwa.css chargés');
ok(/<link rel="manifest" href="\/comprendre-la-cyber\/manifest\.webmanifest">/.test(nf) && /<meta name="theme-color"/.test(nf), '404.html : lien manifest (chemin du dépôt) et theme-color');
const C4 = csp(nf); ok(!C4['manifest-src'] || C4['manifest-src'].includes("'self'"), '404.html : la CSP permet le manifest (default-src self)');

/* ================= 3. sw.js : logique de cache simulée ================= */
try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'sw.js')]); ok(true, 'sw.js : syntaxe valide'); } catch (e) { ok(false, 'sw.js : syntaxe ' + e.message); }
try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'pwa.js')]); ok(true, 'pwa.js : syntaxe valide'); } catch (e) { ok(false, 'pwa.js : syntaxe ' + e.message); }

const ORIGIN = 'https://x.test', SCOPE = ORIGIN + '/comprendre-la-cyber/';
class FakeCache {
  constructor() { this.m = new Map(); }
  k(r) { return typeof r === 'string' ? r : r.url; }
  async match(r, o = {}) {
    const u = this.k(r); if (this.m.has(u)) return this.m.get(u).clone();
    if (o.ignoreSearch) { const b = u.split('?')[0]; for (const [k, v] of this.m) if (k.split('?')[0] === b) return v.clone(); }
    return undefined;
  }
  async put(r, res) { if (res.bodyUsed) throw new TypeError('body used'); const u = this.k(r); this.m.delete(u); this.m.set(u, res); }
  async keys() { return [...this.m.keys()].map(u => new Request(u)); }
  async delete(r) { return this.m.delete(this.k(r)); }
}
class FakeStorage {
  constructor() { this.c = new Map(); }
  async open(n) { if (!this.c.has(n)) this.c.set(n, new FakeCache()); return this.c.get(n); }
  async keys() { return [...this.c.keys()]; }
  async delete(n) { return this.c.delete(n); }
  async has(n) { return this.c.has(n); }
}
/* réseau simulé : sert les fichiers du dossier comme GitHub Pages sous /comprendre-la-cyber/ */
const net = { online: true, calls: [], override: new Map() };
const mime = f => ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' })[path.extname(f)] || 'application/octet-stream';
async function fakeFetch(input) {
  const url = typeof input === 'string' ? input : input.url;
  net.calls.push(url);
  if (!net.online) throw new TypeError('Failed to fetch');
  const u = new URL(url);
  if (net.override.has(url)) return net.override.get(url)();
  let res;
  if (u.origin === ORIGIN && u.pathname.startsWith('/comprendre-la-cyber/')) {
    let p = decodeURIComponent(u.pathname.slice('/comprendre-la-cyber/'.length));
    if (p === '' || p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    res = f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f), { status: 200, headers: { 'Content-Type': mime(f) } }) : new Response('nf', { status: 404 });
  } else res = new Response('{}', { status: 200 });
  Object.defineProperty(res, 'type', { value: u.origin === ORIGIN ? 'basic' : 'cors' });
  return res;
}
function loadSW(storage, v) {
  const handlers = {}; let claimed = 0, skipped = 0;
  const self = { location: new URL(SCOPE + 'sw.js?v=' + v), addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => { skipped++; return Promise.resolve(); }, clients: { claim: () => { claimed++; return Promise.resolve(); } } };
  const ctx = vm.createContext({ self, caches: storage, fetch: fakeFetch, Request, Response, Headers, URL, console, setTimeout, Promise });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), ctx, { filename: 'sw.js' });
  const ext = async (type, extra = {}) => { const waits = []; let resp = null; const e = { ...extra, waitUntil: p => waits.push(p), respondWith: p => { resp = p; } }; handlers[type](e); const r = resp ? await resp : null; await Promise.all(waits); return { r, responded: !!resp }; };
  return { handlers, ext, get claimed() { return claimed; }, get skipped() { return skipped; } };
}
const nav = url => ({ request: { url, method: 'GET', mode: 'navigate', destination: 'document', headers: new Headers(), cache: 'default' } });
const get = (url, destination = '', extra = {}) => ({ request: { url, method: 'GET', mode: 'no-cors', destination, headers: new Headers(extra.headers || {}), cache: 'default', ...extra.req } });

{
  const st = new FakeStorage();
  await (await st.open('cyber-pages-ANCIEN')).put(SCOPE, new Response('vieux'));
  await (await st.open('cyber-files-ANCIEN')).put(SCOPE + 'app.js?v=ANCIEN', new Response('vieux'));
  await st.open('autre-cache');
  const sw = loadSW(st, '111');
  ok(['install', 'activate', 'fetch'].every(t => typeof sw.handlers[t] === 'function'), 'sw.js : gestionnaires install, activate, fetch');
  await sw.ext('install');
  const names = await st.keys();
  ok(names.includes('cyber-pages-111') && names.includes('cyber-files-111'), 'install : caches nommés avec la version (?v=111)');
  ok(sw.skipped === 1, 'install : skipWaiting');
  const files = await st.open('cyber-files-111'), pages = await st.open('cyber-pages-111');
  const pre = [...files.m.keys()];
  ok(!!(await pages.match(SCOPE)), 'install : accueil gardé');
  ok(pre.some(k => /\/app\.js\?v=/.test(k)) && pre.some(k => /\/style\.css\?v=/.test(k)) && pre.some(k => /\/pwa\.js\?v=/.test(k)) && pre.some(k => /manifest\.webmanifest$/.test(k)), `install : ${pre.length} fichiers de l'accueil gardés (scripts, styles, manifest)`);
  ok(pre.every(k => k.startsWith(SCOPE)) && !pre.some(k => /sw\.js|\.xml/.test(k)), 'install : seulement des fichiers du site (ni autre site, ni sw.js, ni flux)');
  await sw.ext('activate');
  const after = await st.keys();
  ok(!after.includes('cyber-pages-ANCIEN') && !after.includes('cyber-files-ANCIEN'), 'activate : caches de la version précédente effacés');
  ok(after.includes('autre-cache') && after.includes('cyber-pages-111'), 'activate : autres caches et version courante gardés');
  ok(sw.claimed === 1, 'activate : clients.claim');

  // navigation en ligne : réseau d'abord, copie gardée
  net.online = true; net.calls = [];
  let { r } = await sw.ext('fetch', nav(SCOPE + 'fr/article-passkeys-mfa/'));
  ok(r && r.status === 200 && net.calls.length === 1 && /<html/.test(await r.text()), 'page en ligne : réponse du réseau');
  ok(!!(await pages.match(SCOPE + 'fr/article-passkeys-mfa/')), 'page en ligne : copie gardée');
  // navigation hors ligne
  net.online = false;
  ({ r } = await sw.ext('fetch', nav(SCOPE + 'fr/article-passkeys-mfa/')));
  ok(r && r.status === 200 && /passkey/i.test(await r.text()), 'page hors ligne : la copie déjà lue est servie');
  ({ r } = await sw.ext('fetch', nav(SCOPE + '?lang=en')));
  ok(r && /<script src="app\.js/.test(await r.text()), 'page hors ligne : accueil avec ?lang=en servi depuis la copie de l’accueil');
  ({ r } = await sw.ext('fetch', nav(SCOPE + 'index.html')));
  ok(r && /<script src="app\.js/.test(await r.text()), 'page hors ligne : index.html servi depuis la copie de l’accueil');
  ({ r } = await sw.ext('fetch', nav(SCOPE + 'en/jeu-serpent/')));
  const off = r ? await r.text() : '';
  ok(r && r.status === 200 && /hors ligne/i.test(off) && /offline/i.test(off) && /href="\/comprendre-la-cyber\/"/.test(off) && !/<script/i.test(off), 'page jamais lue hors ligne : petite page « hors ligne » FR/EN, lien vers l’accueil, sans script');
  ok(/default-src 'none'/.test(off), 'page hors ligne : sa propre CSP stricte');
  net.online = true;

  // paramètres de suivi : jamais gardés
  await sw.ext('fetch', nav(SCOPE + 'fr/glossaire/?utm_source=x&fbclid=y'));
  ok(![...pages.m.keys()].some(k => /utm_|fbclid/.test(k)), 'page avec utm_/fbclid : pas de copie');
  let x = await sw.ext('fetch', get(SCOPE + 'images/og.png?utm_campaign=z', 'image'));
  ok(!x.responded, 'fichier avec paramètre de suivi : ignoré');

  // fichiers : cache d'abord (lot 4 de la V3 : l'illustration isométrique jeu-ia.svg est supprimée, P-2 ; une image F3 la remplace)
  net.calls = [];
  x = await sw.ext('fetch', get(SCOPE + 'images/resultat/outil-vulns.svg', 'image'));
  ok(x.responded && x.r.status === 200 && net.calls.length === 1, 'image : réseau la première fois');
  net.calls = [];
  x = await sw.ext('fetch', get(SCOPE + 'images/resultat/outil-vulns.svg', 'image'));
  ok(x.r && x.r.status === 200 && net.calls.length === 0, 'image : copie gardée la deuxième fois (sans réseau)');
  net.online = false; net.calls = [];
  x = await sw.ext('fetch', get(pre.find(k => /app\.js\?v=/.test(k)), 'script'));
  ok(x.r && x.r.status === 200 && net.calls.length === 0, 'script versionné : servi hors ligne depuis la copie');
  net.online = true;

  // jamais gardés
  x = await sw.ext('fetch', { request: { url: SCOPE + 'app.js?v=1', method: 'POST', mode: 'cors', destination: '', headers: new Headers(), cache: 'default' } });
  ok(!x.responded, 'POST : ignoré');
  x = await sw.ext('fetch', get('https://api.example.org/rest/v1/items?select=*', '', { req: { mode: 'cors' } }));
  ok(!x.responded, 'API d’un autre site : ignorée (autre origine)');
  x = await sw.ext('fetch', get('https://img.example.org/storage/x.png', 'image'));
  ok(!x.responded, 'image d’un autre site : ignorée');
  x = await sw.ext('fetch', nav('https://ailleurs.test/'));
  ok(!x.responded, 'navigation vers un autre site : ignorée');
  x = await sw.ext('fetch', get(ORIGIN + '/autre-depot/app.js', 'script'));
  ok(!x.responded, 'même domaine hors du dossier du site : ignoré');
  x = await sw.ext('fetch', get(SCOPE + 'images/og.png', 'image', { headers: { range: 'bytes=0-10' } }));
  ok(!x.responded, 'requête Range : ignorée');
  x = await sw.ext('fetch', get(SCOPE + 'feed.xml', ''));
  ok(!x.responded, 'flux Atom (.xml) : laissé au navigateur');
  net.override.set(SCOPE + 'images/absent.png', () => { const r = new Response('x', { status: 404 }); Object.defineProperty(r, 'type', { value: 'basic' }); return r; });
  await sw.ext('fetch', get(SCOPE + 'images/absent.png', 'image'));
  net.override.set(SCOPE + 'images/prive.png', () => { const r = new Response('x', { status: 200, headers: { 'Cache-Control': 'no-store' } }); Object.defineProperty(r, 'type', { value: 'basic' }); return r; });
  await sw.ext('fetch', get(SCOPE + 'images/prive.png', 'image'));
  net.override.set(SCOPE + 'images/gros.png', () => { const r = new Response('x', { status: 200, headers: { 'Content-Length': String(6 * 1024 * 1024) } }); Object.defineProperty(r, 'type', { value: 'basic' }); return r; });
  await sw.ext('fetch', get(SCOPE + 'images/gros.png', 'image'));
  net.override.set(SCOPE + 'images/opaque.png', () => { const r = new Response('x', { status: 200 }); Object.defineProperty(r, 'type', { value: 'opaque' }); return r; });
  await sw.ext('fetch', get(SCOPE + 'images/opaque.png', 'image'));
  ok(!files.m.has(SCOPE + 'images/absent.png') && !files.m.has(SCOPE + 'images/prive.png') && !files.m.has(SCOPE + 'images/gros.png') && !files.m.has(SCOPE + 'images/opaque.png'), 'réponses 404, no-store, > 5 Mo ou opaques : pas de copie');
  ok(!files.m.has(SCOPE + 'sw.js') && !(await sw.ext('fetch', get(SCOPE + 'sw.js?v=111', 'script'))).responded, 'sw.js lui-même : jamais gardé');

  // bornes
  for (let i = 0; i < 260; i++) { const u = SCOPE + `images/t${i}.png`; net.override.set(u, () => { const r = new Response('x'); Object.defineProperty(r, 'type', { value: 'basic' }); return r; }); await sw.ext('fetch', get(u, 'image')); }
  ok(files.m.size <= 160 && files.m.has(SCOPE + 'images/t259.png') && !files.m.has(SCOPE + 'images/t0.png'), `taille bornée : ${files.m.size} fichiers gardés au plus (les plus anciens retirés)`);
  for (let i = 0; i < 90; i++) { const u = SCOPE + `fr/p${i}/`; net.override.set(u, () => { const r = new Response('<html>'); Object.defineProperty(r, 'type', { value: 'basic' }); return r; }); await sw.ext('fetch', nav(u)); }
  ok(pages.m.size <= 60, `taille bornée : ${pages.m.size} pages gardées au plus`);

  // nouvelle publication : nouvelle version, l'ancienne est nettoyée
  const sw2 = loadSW(st, '222');
  await sw2.ext('install'); await sw2.ext('activate');
  const k2 = await st.keys();
  ok(k2.includes('cyber-pages-222') && k2.includes('cyber-files-222') && !k2.some(n => /-111$/.test(n)), 'nouvelle publication (?v=222) : caches de 111 effacés, ceux de 222 créés');
  // version absente ou douteuse
  const sw3 = loadSW(new FakeStorage(), '<script>');
  ok(typeof sw3.handlers.fetch === 'function', 'version douteuse dans l’adresse : nettoyée, le SW démarre quand même');
  // installation sans réseau : ne bloque pas
  net.online = false; const st4 = new FakeStorage(); const sw4 = loadSW(st4, '333'); let threw = false;
  try { await sw4.ext('install'); } catch (e) { threw = true; }
  ok(!threw, 'installation sans réseau : pas d’échec'); net.online = true;
}
{ // lecture du code : règles de prudence visibles
  const s = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  ok(/skipWaiting\(\)/.test(s) && /clients\.claim\(\)/.test(s), 'sw.js : skipWaiting et clients.claim');
  ok(!/https?:\/\//.test(s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '')), 'sw.js : aucune adresse en dur (tout relatif au dossier du SW)');
  ok(!/postMessage|importScripts|sendBeacon|indexedDB/.test(s), 'sw.js : ni import de script, ni envoi, ni base locale');
}

/* ================= 4. pwa.js dans jsdom ================= */
async function boot(lang, opt = {}) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g, ''), { runScripts: 'dangerously', url: opt.url || 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {};
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  const reg = [];
  if (opt.sw) Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { register: (...a) => { reg.push(a); return Promise.resolve({}); } } });
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(200);
  w.dispatchEvent(new w.Event('load')); await sleep(20);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, go, errors, reg };
}
for (const lang of ['fr', 'en']) {
  const { w, go, errors } = await boot(lang); const d = w.document;
  ok(!('serviceWorker' in w.navigator), `${lang} jsdom : pas de serviceWorker (cas d’un navigateur sans SW)`);
  const btn = d.getElementById('pwa-inst');
  ok(!btn || btn.hidden, `${lang} bouton « Installer » caché tant que le navigateur ne le propose pas`);
  // le navigateur propose l'installation
  let prompted = 0, prevented = 0;
  const ev = new w.Event('beforeinstallprompt', { cancelable: true });
  ev.preventDefault = () => { prevented++; }; ev.prompt = () => { prompted++; return Promise.resolve(); }; ev.userChoice = Promise.resolve({ outcome: 'dismissed' });
  w.dispatchEvent(ev); await sleep(10);
  const b = d.getElementById('pwa-inst');
  const want = lang === 'fr' ? 'Installer le site' : 'Install the site';
  ok(b && !b.hidden && b.textContent === want && b.type === 'button' && b.closest('.foot-base'), `${lang} beforeinstallprompt : bouton discret « ${want} » dans le pied de page`);
  ok(prevented === 1, `${lang} pas de bandeau du navigateur (preventDefault)`);
  ok(b && b.title && b.title.startsWith(want), `${lang} bouton : infobulle qui explique`);
  // changement de langue : libellé suit
  const other = lang === 'fr' ? 'en' : 'fr';
  d.querySelector(`#lang button[data-l="${other}"]`).click(); await sleep(80); await go('articles');
  const b2 = d.getElementById('pwa-inst');
  ok(b2 && b2.textContent === (other === 'fr' ? 'Installer le site' : 'Install the site') && d.querySelectorAll('#pwa-inst').length === 1, `${lang}→${other} : libellé traduit, un seul bouton`);
  d.querySelector(`#lang button[data-l="${lang}"]`).click(); await sleep(80);
  b2.click(); await sleep(10);
  ok(prompted === 1 && d.getElementById('pwa-inst').hidden, `${lang} clic : fenêtre d’installation du navigateur, puis bouton caché`);
  await go('accueil');
  ok(d.getElementById('pwa-inst').hidden, `${lang} bouton reste caché après usage`);
  // page Confidentialité
  await go('confidentialite');
  const txt = d.querySelector('#main').textContent;
  ok(lang === 'fr' ? /lecture hors ligne/.test(txt) && /rien n’est envoyé/.test(txt) && /réglages de votre navigateur \(données des sites\)/.test(txt) : /offline reading/.test(txt) && /nothing is sent/.test(txt) && /browser settings \(site data\)/.test(txt), `${lang} Confidentialité : copie hors ligne, rien n’est envoyé, effaçable dans le navigateur`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0, 3).join(' | ')}`);
}
{ // avec un service worker et le sous-chemin du dépôt : enregistrement relatif au dossier
  const { reg, errors } = await boot('fr', { sw: true, url: SITE_URL + '#accueil' });
  const v = (/app\.js\?v=([^"]+)"/.exec(html) || [])[1];
  ok(reg.length === 1 && reg[0][0] === `${SITE_URL}sw.js?v=${v}` && reg[0][1].scope === SITE_URL, `https : sw.js enregistré avec la version de la publication (${reg[0] ? reg[0][0].split('/').pop() : '-'}) et le scope du dossier`);
  ok(errors.length === 0, 'https + SW : aucune erreur JS');
}
{ // en http : pas d'enregistrement
  const { reg, errors } = await boot('fr', { sw: true, url: 'http://x.test/#accueil' });
  ok(reg.length === 0 && errors.length === 0, 'http : aucun enregistrement, aucune erreur');
}

/* ================= 5. pages statiques ================= */
for (const lang of ['fr', 'en']) {
  const dir = path.join(ROOT, lang); const bad = [];
  for (const id of fs.readdirSync(dir)) {
    const f = fs.statSync(path.join(dir, id)).isDirectory() ? path.join(dir, id, 'index.html') : null;
    if (!f || !fs.existsSync(f)) continue;
    const s = fs.readFileSync(f, 'utf8');
    if (/pwa-inst|pwa\.js|<button/.test(s.split('<main')[1] || '')) bad.push(id);
  }
  ok(bad.length === 0, `${lang} pages statiques : aucun morceau du bouton d’installation ${bad.join(',')}`);
}
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK'); process.exit(fail ? 1 : 0);
