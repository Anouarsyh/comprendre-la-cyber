/* Contrôle « aucune requête réseau » (lot R2, 19 déc. 2026), FR et EN.
   Usage : node qa/reseau-check.mjs [dossier du site]
   Ouvre l'accueil comme un navigateur (jsdom, balises « text/x-lazy » chargées à la demande par lazy.js), puis parcourt
   toutes les pages atteignables par les liens internes (#…). Sur chaque page, il note :
     - tout appel fetch, XMLHttpRequest, sendBeacon, WebSocket ou EventSource, quelle que soit l'adresse ;
     - toute ressource (script, image, feuille) demandée à une autre origine que le site.
   Attendu : aucun, sur aucune page, et aucune erreur JavaScript. Les fichiers du site lui-même (scripts à la demande)
   sont servis depuis le dossier, sans réseau. */
import { ROOT as SITE } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import fs from 'node:fs'; import path from 'node:path';
const ORIGIN = 'https://x.test';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };

async function boot(lang) {
  const errors = [], net = [];
  class Loader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin !== ORIGIN) { net.push('ressource ' + url); return null; }
      if (/\.css$/.test(u.pathname)) { const p = Promise.resolve(Buffer.from('')); p.abort = () => {}; return p; }
      const f = path.join(SITE, decodeURIComponent(u.pathname));
      if (!fs.existsSync(f)) { errors.push('fichier introuvable ' + u.pathname); return null; }
      const p = Promise.resolve(fs.readFileSync(f)); p.abort = () => {}; return p;
    }
  }
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const m = (e.detail && e.detail.message) || e.message || String(e); if (!/navigation|getContext|Could not parse CSS|HTMLMediaElement/i.test(m)) errors.push(m); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const dom = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), {
    url: ORIGIN + '/index.html#accueil', runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      /* contexte 2D factice : garde les valeurs écrites (fillStyle…), renvoie des fonctions vides pour le dessin */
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
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r)); await sleep(100);
  const main = w.document.getElementById('main');
  const settle = async () => { for (let i = 0; i < 150 && main.hasAttribute('aria-busy'); i++) await sleep(10); await sleep(30); };
  await settle();
  return { w, main, settle, errors, net };
}

for (const lang of ['fr', 'en']) {
  const { w, main, settle, errors, net } = await boot(lang);
  const seen = new Set(), todo = ['accueil'], hits = [];
  const links = () => [...w.document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1).split(/[?#]/)[0]).filter(h => /^[\w-]+$/.test(h));
  while (todo.length && seen.size < 400) {
    const r = todo.shift(); if (seen.has(r)) continue; seen.add(r);
    const n0 = net.length;
    w.location.hash = '#' + r; await sleep(5); await settle();
    if (net.length > n0) hits.push(`#${r} : ${net.slice(n0).join(' | ')}`);
    for (const h of links()) if (!seen.has(h) && !todo.includes(h)) todo.push(h);
  }
  ok(seen.size > 80, `${lang} ${seen.size} pages parcourues par les liens internes`);
  ok(!net.length, `${lang} aucune requête réseau sur aucune page ${hits.slice(0, 5).join(' ; ')}`);
  ok(typeof w.CY.db === 'undefined' && typeof w.CYBER_DB === 'undefined', `${lang} aucun accès à une base de données (CY.db, CYBER_DB absents)`);
  ok(!errors.length, `${lang} aucune erreur JavaScript ${errors.slice(0, 3).join(' | ')}`);
  w.close();
}
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
