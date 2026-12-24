#!/usr/bin/env node
/* Banc de tests « Comprendre la cyber » — statique + rendu jsdom, en parallèle.
   Usage : node qa/run.mjs [dossier du site, par défaut la racine du dépôt] [--verbose]
   Code de sortie : 0 si aucun échec, 1 sinon. Les avertissements ne font pas échouer. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fork, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ORIGIN = 'https://qa.local';
const LANGS = ['fr', 'en'];
const THEMES = ['dark', 'light', 'terminal', 'auto'];
const BAD_TEXT = /\b(undefined|NaN)\b|\[object Object\]/;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ======================================================================
   Outils communs
   ====================================================================== */
function walk(dir, out = [], top = true) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    if (top && e.name === 'apercu') continue;   /* aperçu caché de la refonte (tools/apercu.mjs) : copie d'une autre branche, contrôlée par qa/apercu-check.mjs */
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out, false); else out.push(p);
  }
  return out;
}
function parseCSP(html) {
  const tag = (/<meta\b[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/i.exec(html) || [])[0];
  if (!tag) return null;
  const m = /\scontent=(?:"([^"]*)"|'([^']*)')/i.exec(tag);
  if (!m) return null;
  const d = {};
  for (const part of (m[1] ?? m[2]).split(';')) {
    const [k, ...v] = part.trim().split(/\s+/);
    if (k) d[k.toLowerCase()] = v;
  }
  return d;
}
/* L'URL est-elle autorisée par la directive (repli sur default-src) ? */
function cspAllows(csp, directive, url) {
  if (!csp) return true;
  const src = csp[directive] || csp['default-src'];
  if (!src) return true;
  let u; try { u = new URL(url, ORIGIN + '/'); } catch { return false; }
  if (u.protocol === 'data:') return src.includes('data:');
  if (u.protocol === 'blob:') return src.includes('blob:');
  for (const s of src) {
    if (s === "'none'") return false;
    if (s === '*') return true;
    if (s === "'self'" && u.origin === ORIGIN) return true;
    if (/^[a-z]+:$/.test(s) && u.protocol === s) return true;
    const m = /^(?:(https?):\/\/)?(\*\.)?([^/:]+)(?::\d+)?/.exec(s);
    if (m && !s.startsWith("'")) {
      if (m[1] && m[1] + ':' !== u.protocol) continue;
      if (m[2] ? u.hostname.endsWith('.' + m[3]) : u.hostname === m[3]) return true;
    }
  }
  return false;
}

/* ======================================================================
   PROCESSUS DE RENDU (jsdom)
   ====================================================================== */
async function worker() {
  const { JSDOM, VirtualConsole, ResourceLoader } = await import('jsdom');
  const { webcrypto } = await import('node:crypto');
  const util = await import('node:util');
  const fileCache = new Map();
  const readCached = f => { if (!fileCache.has(f)) fileCache.set(f, fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : null); return fileCache.get(f); };
  let current = null;   // { task, route, issues }
  process.on('unhandledRejection', e => { if (current) current.add('error', 'Promesse rejetée non gérée : ' + (e && e.message || e)); });
  process.on('uncaughtException', e => { if (current) current.add('error', 'Exception non gérée (hors page) : ' + (e && e.message || e)); });

  async function runTask(task) {
    const { site, lang, theme, switchLang } = task;
    const csp = parseCSP(fs.readFileSync(path.join(site, 'index.html'), 'utf8'));
    const issues = [];
    let route = '(chargement)';
    const seen = new Set();
    const add = (level, msg, r = route) => { const k = level + '|' + r + '|' + msg; if (seen.has(k)) return; seen.add(k); issues.push({ level, route: r, msg }); };
    current = { add: (l, m) => add(l, m) };
    const localFile = url => { const u = new URL(url); return path.join(site, decodeURIComponent(u.pathname)); };

    class Loader extends ResourceLoader {
      fetch(url, opts) {
        const u = new URL(url);
        const el = opts && opts.element, tag = el ? el.localName : '';
        if (u.origin !== ORIGIN) {
          const dir = tag === 'script' ? 'script-src' : tag === 'link' ? 'style-src' : tag === 'iframe' ? 'frame-src' : 'img-src';
          if (!cspAllows(csp, dir, url)) add('error', `CSP : chargement externe bloqué (${dir}) : ${url}`);
          return null;
        }
        if (tag === 'link' || /\.css$/i.test(u.pathname)) { const p = Promise.resolve(Buffer.from('')); p.abort = () => {}; return p; } // CSS vérifiée en statique
        const buf = readCached(localFile(url));
        if (!buf) { add('error', `Ressource introuvable : ${u.pathname}`); return null; }
        const p = Promise.resolve(buf); p.abort = () => {}; return p;
      }
    }

    const vc = new VirtualConsole();
    vc.on('error', (...a) => add('error', 'console.error : ' + a.map(x => x && x.message || String(x)).join(' ').slice(0, 300)));
    vc.on('warn', (...a) => add('warn', 'console.warn : ' + a.map(String).join(' ').slice(0, 300)));
    vc.on('jsdomError', e => {
      const m = (e && (e.detail && e.detail.message || e.message)) || String(e);
      if (/Could not parse CSS stylesheet/.test(m)) return;
      if (/Not implemented: (HTMLMediaElement|navigation \(except hash)/.test(m)) return;   // limites de jsdom
      const st = (e && e.detail && e.detail.stack) || (e && e.stack) || '';
      const fr = /qa\.local\/([\w./-]+\.js)(?:\?[^:\s)]*)?:(\d+)/.exec(st);
      const where = fr ? ` @ ${fr[1]}:${fr[2]}` : '';
      add('error', 'Erreur JS : ' + m.split('\n')[0].slice(0, 300) + where);
    });

    let html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: `${ORIGIN}/index.html#accueil`,
      runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc,
      beforeParse(w) {
        try { w.localStorage.clear(); w.localStorage.setItem('cyber-theme', theme); w.localStorage.setItem('cyber-lang', JSON.stringify(lang)); } catch {}
        Object.defineProperty(w.navigator, 'language', { value: lang === 'en' ? 'en-GB' : 'fr-FR', configurable: true });
        const sysLight = theme === 'auto';   // « auto » est testé avec un appareil en mode clair → Jour attendu
        const W = 1280;
        w.matchMedia = q => {
          const t = String(q);
          const evalOne = c => {
            c = c.trim();
            let m;
            if (/prefers-color-scheme:\s*light/.test(c)) return sysLight;
            if (/prefers-color-scheme:\s*dark/.test(c)) return !sysLight;
            if (/prefers-reduced-motion:\s*reduce/.test(c)) return false;
            if ((m = /min-width:\s*(\d+)/.exec(c))) return W >= +m[1];
            if ((m = /max-width:\s*(\d+)/.exec(c))) return W <= +m[1];
            if (/hover:\s*hover|pointer:\s*fine/.test(c)) return true;
            return false;
          };
          const matches = t.split(',').some(p => p.split(/\band\b/).every(evalOne));
          return { matches, media: t, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } };
        };
        w.IntersectionObserver = class {
          constructor(cb) { this.cb = cb; this.els = new Set(); }
          observe(el) { this.els.add(el); w.setTimeout(() => { if (this.els.has(el)) this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1, boundingClientRect: el.getBoundingClientRect(), intersectionRect: el.getBoundingClientRect(), rootBounds: null, time: 0 }], this); }, 0); }
          unobserve(el) { this.els.delete(el); } disconnect() { this.els.clear(); } takeRecords() { return []; }
        };
        w.ResizeObserver = class {
          constructor(cb) { this.cb = cb; this.on = true; }
          observe(el) { w.setTimeout(() => { if (this.on) this.cb([{ target: el, contentRect: { width: W, height: 600, top: 0, left: 0 } }], this); }, 0); }
          unobserve() {} disconnect() { this.on = false; }
        };
        let rafBudget = 0;
        w.__qaResetRaf = () => { rafBudget = 40; };   // quelques images par vue : suffit pour exécuter les boucles d'animation sans saturer le CPU
        w.__qaResetRaf();
        w.requestAnimationFrame = cb => { if (rafBudget-- <= 0) return 0; return w.setTimeout(() => cb(w.performance.now()), 16); };
        w.cancelAnimationFrame = id => w.clearTimeout(id);
        w.scrollTo = w.scroll = w.scrollBy = () => {};
        w.Element.prototype.scrollIntoView = function () {};
        w.Element.prototype.scrollTo = w.Element.prototype.scroll = function () {};
        if (!w.HTMLDialogElement.prototype.showModal) {
          w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
          w.HTMLDialogElement.prototype.show = function () { this.setAttribute('open', ''); };
          w.HTMLDialogElement.prototype.close = function (v) { if (this.hasAttribute('open')) { this.removeAttribute('open'); this.returnValue = v || ''; this.dispatchEvent(new w.Event('close')); } };
        }
        if (!w.CSS) w.CSS = {};
        if (!w.CSS.escape) w.CSS.escape = s => String(s).replace(/[^a-zA-Z0-9_\u00A0-\uFFFF-]/g, c => '\\' + c);
        if (!w.CSS.supports) w.CSS.supports = () => false;
        if (!w.TextEncoder) { w.TextEncoder = util.TextEncoder; w.TextDecoder = util.TextDecoder; }
        if (!w.structuredClone) w.structuredClone = v => structuredClone(v);
        if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
        const fakeCtx = canvas => new Proxy({ canvas }, {
          get(t, k) {
            if (k in t) return t[k];
            if (typeof k === 'symbol' || k === 'then') return undefined;
            if (k === 'measureText') return s => ({ width: String(s).length * 7, actualBoundingBoxAscent: 7, actualBoundingBoxDescent: 2 });
            if (k === 'getImageData' || k === 'createImageData') return (x, y, a = 1, b = 1) => ({ width: a, height: b, data: new Uint8ClampedArray(Math.max(4, a * b * 4)) });
            if (/^create(Linear|Radial|Conic)Gradient$|^createPattern$/.test(k)) return () => ({ addColorStop() {}, setTransform() {} });
            if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            if (k === 'getLineDash') return () => [];
            if (/^isPointIn/.test(k)) return () => false;
            return () => {};
          },
          set(t, k, v) { t[k] = v; return true; }
        });
        w.HTMLCanvasElement.prototype.getContext = function (type) { return /^2d$/i.test(type) ? (this.__ctx ||= fakeCtx(this)) : null; };
        w.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
        w.HTMLCanvasElement.prototype.toBlob = cb => cb && cb(null);
        w.HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
        w.HTMLMediaElement.prototype.pause = function () {};
        w.Worker = class {
          constructor(u) {
            const url = new URL(u, w.location.href).href;
            if (!cspAllows(csp, 'worker-src', url) && !cspAllows(csp, 'script-src', url)) add('error', 'CSP : Worker bloqué : ' + url);
            else if (url.startsWith(ORIGIN) && !readCached(localFile(url))) add('error', 'Worker introuvable : ' + url);
            this.onmessage = null; this.onerror = null;
          }
          postMessage() {} terminate() {} addEventListener() {} removeEventListener() {}
        };
        w.fetch = (input, init) => {
          const url = new URL(typeof input === 'string' ? input : input.url, w.location.href).href;
          if (!cspAllows(csp, 'connect-src', url)) add('error', 'CSP : fetch bloqué (connect-src) : ' + url);
          if (url.startsWith(ORIGIN)) {
            const buf = readCached(localFile(url));
            const txt = buf ? buf.toString('utf8') : '';
            return Promise.resolve({ ok: !!buf, status: buf ? 200 : 404, headers: new Map(), text: async () => txt, json: async () => JSON.parse(txt) });
          }
          return Promise.reject(new w.TypeError('Failed to fetch (réseau simulé hors ligne)'));   // tout hôte externe
        };
        if (!w.navigator.share) Object.defineProperty(w.navigator, 'share', { value: () => Promise.reject(new Error('share')), configurable: true });
        // Liens d'ancre : un clic non intercepté par le site ferait naviguer le routeur vers une route inconnue
        w.__qaClicks = [];
        w.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.__qaProbe) { w.__qaClicks.push(e.defaultPrevented); e.preventDefault(); } });
      }
    });
    const w = dom.window, doc = w.document;
    await Promise.race([new Promise(r => w.addEventListener('load', r)), sleep(15000)]);
    await sleep(40);

    const CY = w.CY;
    if (!CY) { add('error', 'window.CY absent : app.js ne s’est pas exécuté'); w.close(); return { issues, views: 0, routes: [] }; }
    const UI = CY.UI;
    const flatStr = o => { const out = new Set(); (function f(v) { if (typeof v === 'string') out.add(v.trim()); else if (Array.isArray(v)) v.forEach(f); else if (v && typeof v === 'object') Object.values(v).forEach(f); })(o); return out; };
    const otherOnlyFor = l => { const own = flatStr(UI[l]); return new Set([...flatStr(UI[l === 'fr' ? 'en' : 'fr'])].filter(s => s && !own.has(s))); };
    /* lot F6 : une partie des libellés anglais arrive avec data-en.js (EN_UI) : le cache est refait quand UI.en grandit */
    const otherOnlyCache = {}, otherOnlyOf = l => { const k = l + ':' + Object.keys(UI.en).length + ':' + Object.keys(UI.fr).length; return otherOnlyCache[k] || (otherOnlyCache[k] = otherOnlyFor(l)); };
    const nfTitle = l => UI[l].nfT;

    const articleSlugs = l => ((CY.D && (l === CY.LANG ? CY.D() : null)) || { ARTICLES: [] }).ARTICLES.map(a => a.slug);
    const known = h => {
      if (h in CY.ROUTES) return true;
      if (h.startsWith('article-')) return articleSlugs(CY.LANG).includes(h.slice(8));
      return false;
    };
    const base = ['accueil', 'articles', 'outils', 'jeux', 'contact', 'a-propos', 'mentions-legales', 'confidentialite', ...(CY.ROUTES.services ? ['services'] : [])];
    let routes = [...new Set([...base, ...Object.keys(CY.ROUTES), ...articleSlugs(lang).map(s => 'article-' + s)])];
    const UNKNOWN = 'route-inconnue-qa';
    routes.push(UNKNOWN);

    /* lot 3 de la V3 : Terminal retiré, une valeur « terminal » enregistrée s'affiche en sombre et coche « Sombre » (P-1) */
    const expectTheme = theme === 'auto' ? 'light' : theme === 'terminal' ? 'dark' : theme, expectChk = theme === 'terminal' ? 'dark' : theme;
    let views = 0;

    function inspect(r, l) {
      views++;
      const main = doc.getElementById('main');
      const mtext = (main ? main.textContent : '').replace(/\s+/g, ' ').trim();
      if (!mtext) add('error', 'Contenu principal vide');
      else if (/^(Chargement…|Loading…)$/.test(mtext) || mtext.length < 40 && /Chargement…|Loading…/.test(mtext)) add('error', 'Contenu bloqué sur « Chargement… »');
      const h1s = main ? main.querySelectorAll('h1') : [];
      if (!h1s.length) add('error', 'Aucun h1 dans le contenu principal');
      else if (h1s.length > 1) add('warn', `${h1s.length} h1 dans la page`);
      const h1t = h1s[0] ? h1s[0].textContent.trim() : '';
      if (r === UNKNOWN) { if (h1t !== nfTitle(l)) add('error', 'Une route inconnue n’affiche pas la page introuvable'); }
      else if (h1t === nfTitle(l)) add('error', 'La route affiche la page introuvable');
      // langue
      if (doc.documentElement.lang !== l) add('error', `<html lang="${doc.documentElement.lang}"> au lieu de "${l}"`);
      const chromeTexts = [...doc.querySelectorAll('.mainnav .nav-item > a, .nav-more-b, .nav-more-p a, .tabbar a, .tb-more, .sheet-more a, #foot-cols h2, #foot-cols a, #foot-legal a, #to-top, #skip')].map(e => e.textContent.replace(/[→↑]/g, '').trim()).filter(Boolean);
      const otherOnly = otherOnlyOf(l);
      const wrongLang = chromeTexts.filter(s => otherOnly.has(s) || otherOnly.has(s + ' ↑'));
      // mots typiques de l'autre langue dans les libellés du menu et du pied de page (attrape aussi un libellé recopié non traduit)
      const MARK = l === 'en' ? /\b(outils?|jeux|propos|accueil|mentions|légales|confidentialité|aller|contenu|haut|retour|rubriques?|le|la|les|du|des|et)\b|[àâçéèêëîïôûùœ]/i
                              : /\b(tools?|games?|about|home|legal|privacy|skip|back|top|the|and|of|to)\b/i;
      for (const s of chromeTexts) if (MARK.test(s) && !wrongLang.includes(s)) wrongLang.push(s);
      if (wrongLang.length) add('error', `Libellés du menu/pied dans l’autre langue : ${[...new Set(wrongLang)].join(', ')}`);
      // langue du contenu, paragraphe par paragraphe (hors code et passages marqués lang=…)
      const FR = new Set(['le', 'la', 'les', 'des', 'du', 'une', 'est', 'et', 'pour', 'dans', 'vous', 'avec', 'sur', 'pas', 'qui', 'que', 'au', 'aux', 'ce', 'votre', 'sont', 'il', 'elle', 'ou', 'mais']);
      const EN = new Set(['the', 'and', 'of', 'to', 'is', 'you', 'your', 'with', 'for', 'are', 'this', 'that', 'it', 'on', 'not', 'what', 'how', 'be', 'or', 'but', 'they', 'from']);
      let bad = 0, sample = '';
      for (const el of main ? main.querySelectorAll('p, li, h1, h2, h3, td, blockquote, figcaption, label, summary') : []) {
        if (el.closest('pre, code, kbd, samp, script, style')) continue;
        const lg = el.closest('[lang]'); if (lg && lg !== doc.documentElement && lg.getAttribute('lang').slice(0, 2) !== l) continue;
        if (el.querySelector('p, li, td, blockquote')) continue;   // seulement les blocs feuilles
        const ws = el.textContent.replace(/«[^»]*»|“[^”]*”|"[^"]*"/g, ' ').toLowerCase().match(/[a-zàâçéèêëîïôûùüÿœ]+/g) || [];
        if (ws.length < 8) continue;
        let fr = 0, en = 0; for (const x of ws) { if (FR.has(x)) fr++; if (EN.has(x)) en++; }
        const other = l === 'en' ? fr : en, own = l === 'en' ? en : fr;
        if (other >= 3 && other > 3 * own) { bad++; if (!sample) sample = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 70); }
      }
      if (bad) add('error', `${bad} paragraphe(s) semblent en ${l === 'en' ? 'français' : 'anglais'} (heuristique) : « ${sample}… »`);
      // thème
      if (doc.documentElement.dataset.theme !== expectTheme) add('error', `data-theme="${doc.documentElement.dataset.theme}" au lieu de "${expectTheme}"`);
      const chk = doc.querySelector('#th-menu [aria-checked="true"]');
      if (!chk || chk.dataset.th !== expectChk) add('error', `Menu des thèmes : choix coché « ${chk ? chk.dataset.th : 'aucun'} » au lieu de « ${expectChk} »`);
      // texte visible : undefined / NaN
      const tw = doc.createTreeWalker(doc.body, w.NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) {
        const p = n.parentElement; if (!p || p.closest('script,style,template,noscript')) continue;
        const m = BAD_TEXT.exec(n.data);
        if (m) add('error', `Texte « ${m[0]} » visible : « …${n.data.slice(Math.max(0, m.index - 40), m.index + 30).replace(/\s+/g, ' ').trim()}… »`);
      }
      // parcours des éléments : attributs, liens, images, accessibilité, CSP
      const ids = new Map();
      const probes = [];
      for (const el of doc.querySelectorAll('*')) {
        const tag = el.localName;
        for (const a of el.attributes) {
          if (/^on[a-z]+$/.test(a.name)) add('error', `CSP : attribut ${a.name}= sur <${tag}> (bloqué, 'unsafe-inline' absent)`);
          if (BAD_TEXT.test(a.value)) add('error', `Attribut ${a.name}="${a.value.slice(0, 80)}" sur <${tag}> contient ${BAD_TEXT.exec(a.value)[0]}`);
        }
        if (el.id) ids.set(el.id, (ids.get(el.id) || 0) + 1);
        if (tag === 'script' && !el.src && el.textContent.trim() && !/json/.test(el.type)) add('error', 'CSP : <script> en ligne présent dans le DOM');
        if (tag === 'a') {
          if (!el.hasAttribute('href')) { if (!el.hasAttribute('tabindex') && !el.getAttribute('role')) add('error', `<a> sans href (non atteignable au clavier) : « ${el.textContent.trim().slice(0, 40)} »${el.id ? ' #' + el.id : ''}`); continue; }
          const href = el.getAttribute('href');
          if (href === '#') { add('warn', `Lien href="#" : « ${el.textContent.trim().slice(0, 40)} »`); continue; }
          if (href.startsWith('#')) {
            const x = decodeURIComponent(href.slice(1));
            if (known(x)) continue;
            /* lien direct vers une section (#route/id-de-section, sommaire des articles) : route connue, et section présente si c’est la page affichée */
            if (x.includes('/')) {
              const [xr, xs] = x.split('/');
              if (known(xr) && xs && (xr !== r || doc.getElementById(xs))) continue;
              add('error', `Lien vers une section absente : ${href} (« ${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)} »)`); continue;
            }
            if (doc.getElementById(x)) { probes.push(el); continue; }
            add('error', `Lien interne vers une route inconnue : ${href} (« ${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)} »)`);
          } else if (!/^(https?:|mailto:|tel:|data:)/i.test(href)) {
            const u = new URL(href, w.location.href);
            /* lot 3 de la V3 : un dossier (fr/, en/) vaut son index.html, comme sur GitHub Pages */
            if (u.origin === ORIGIN && !readCached(localFile(u.href)) && !(u.pathname.endsWith('/') && readCached(localFile(u.href) + 'index.html'))) add('error', `Lien vers un fichier absent : ${href}`);
          }
          if (!el.textContent.trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('title') && !el.querySelector('img[alt]:not([alt=""])')) add('error', `Lien sans texte ni aria-label : ${href}`);
        } else if (tag === 'img') {
          if (!el.hasAttribute('alt')) add('error', `<img> sans alt : ${el.getAttribute('src')}`);
          const src = el.getAttribute('src');
          if (src) {
            const u = new URL(src, w.location.href);
            if (!cspAllows(csp, 'img-src', u.href)) add('error', `CSP : image bloquée (img-src) : ${src}`);
            else if (u.origin === ORIGIN && !readCached(localFile(u.href))) add('error', `Image introuvable : ${src}`);
          }
        } else if (tag === 'button') {
          const name = el.textContent.trim() || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title');
          if (!name) add('error', `<button> sans texte ni aria-label${el.id ? ' (#' + el.id + ')' : el.className ? ' (.' + el.className.split(' ')[0] + ')' : ''}`);
        } else if (tag === 'input' || tag === 'select' || tag === 'textarea') {
          const ty = (el.getAttribute('type') || '').toLowerCase();
          if (['hidden', 'submit', 'button', 'reset', 'image'].includes(ty)) continue;
          const lab = el.closest('label') || (el.id && doc.querySelector(`label[for="${w.CSS.escape(el.id)}"]`)) || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title');
          if (!lab) add('error', `Champ <${tag}${ty ? ' type=' + ty : ''}> sans étiquette${el.id ? ' (#' + el.id + ')' : el.name ? ' (name=' + el.name + ')' : ''}`);
        }
        const role = el.getAttribute('role');
        if ((role === 'button' || role === 'link') && !['a', 'button'].includes(tag) && !el.hasAttribute('tabindex')) add('error', `<${tag} role="${role}"> sans tabindex (non atteignable au clavier)`);
        const ti = el.getAttribute('tabindex');
        if (ti && +ti > 0) add('warn', `tabindex="${ti}" positif sur <${tag}>`);
        if (tag === 'link' && /stylesheet/.test(el.rel) && el.href && !cspAllows(csp, 'style-src', el.href)) add('error', 'CSP : feuille de style externe bloquée : ' + el.href);
      }
      for (const [id, n] of ids) if (n > 1) add('warn', `id="${id}" en double (${n}×)`);
      return probes;
    }

    async function probeAnchors(probes) {
      for (const a of probes) {
        a.__qaProbe = true; w.__qaClicks.length = 0;
        a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
        a.__qaProbe = false;
        if (w.__qaClicks.length && w.__qaClicks[0] === false) add('error', `Lien d’ancre ${a.getAttribute('href')} non intercepté : le routeur afficherait la page introuvable`);
      }
    }

    async function go(r) {
      route = r;
      w.__qaResetRaf();
      if (w.location.hash.slice(1) !== r) { w.location.hash = r; }
      await sleep(task.settle || 25);
      if (w.location.hash.slice(1) !== r) add('error', `Navigation impossible (hash = ${w.location.hash})`);
    }

    for (const r of routes) {
      await go(r);
      try { const probes = inspect(r, lang); await probeAnchors(probes); } catch (e) { add('error', 'Erreur du banc pendant l’inspection : ' + e.message); }
    }
    if (switchLang) {
      // bascule de langue par le bouton [data-l], comme un visiteur
      const other = lang === 'fr' ? 'en' : 'fr';
      await go('accueil');
      route = `accueil (bascule ${lang}→${other})`;
      const b = doc.querySelector(`#lang button[data-l="${other}"]`);
      if (!b) add('error', `Bouton de langue [data-l="${other}"] absent`);
      else {
        b.click(); await sleep(30);
        const own2 = flatStr(UI[other]); const oth2 = new Set([...flatStr(UI[lang])].filter(s => s && !own2.has(s)));
        if (doc.documentElement.lang !== other) add('error', `Après clic sur ${other.toUpperCase()}, <html lang="${doc.documentElement.lang}">`);
        const navT = [...doc.querySelectorAll('.mainnav .nav-item > a')].map(e => e.textContent.trim()).filter(s => oth2.has(s));
        if (navT.length) add('error', `Après bascule, menu encore en ${lang.toUpperCase()} : ${navT.join(', ')}`);
        let stored; try { stored = JSON.parse(w.localStorage.getItem('cyber-lang')); } catch {}
        if (stored !== other) add('error', `Langue non enregistrée après bascule (cyber-lang=${stored})`);
        views++;
        /* lot R5-b : le quiz et les termes du glossaire sont chargés par langue (quiz-xx.js, glossaire-xx.js) ;
           après la bascule, un article et la page #glossaire doivent les montrer dans la nouvelle langue */
        const art = routes.find(x => x.startsWith('article-'));
        for (const r of ['articles', 'outils', art, 'glossaire'].filter(Boolean)) {
          await go(r);
          for (let i = 0; i < 100 && doc.getElementById('main').hasAttribute('aria-busy'); i++) await sleep(10);
          route = `${r} (après bascule ${other})`; inspect(r, other);
          if (r === art) {
            if (doc.querySelectorAll('#main .qz fieldset.qz-q').length !== 3) add('error', `Après bascule, quiz absent ou incomplet (${doc.querySelectorAll('#main .qz fieldset.qz-q').length} question(s))`);
            if (!doc.querySelector('#main .gl-term[data-gl]')) add('error', 'Après bascule, aucun terme du glossaire cliquable dans l’article');
          }
          if (r === 'glossaire' && (!w.CY.GLOSSARY || doc.querySelectorAll('#main .gl-e').length !== w.CY.GLOSSARY.count())) add('error', `Après bascule, page Glossaire incomplète (${doc.querySelectorAll('#main .gl-e').length} terme(s))`);
        }
      }
    }
    route = '(fin)';
    await sleep(20);
    current = null;
    w.close();
    return { issues, views, routes };
  }

  process.on('message', async m => {
    if (m.type !== 'task') return;
    const t0 = Date.now();
    let res;
    try { res = await runTask(m.task); }
    catch (e) { res = { issues: [{ level: 'error', route: '(banc)', msg: 'Le rendu a planté : ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ') }], views: 0, routes: [] }; }
    process.send({ type: 'done', id: m.id, res, ms: Date.now() - t0 });
  });
  process.send({ type: 'ready' });
}

/* ======================================================================
   CONTRÔLES STATIQUES (processus principal)
   ====================================================================== */
function runProc(cmd, args, opts = {}) {
  return new Promise(res => {
    const p = spawn(cmd, args, { cwd: opts.cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    const to = setTimeout(() => { p.kill('SIGKILL'); out += '\n(délai dépassé)'; }, opts.timeout || 30000);
    p.on('close', code => { clearTimeout(to); res({ code, out }); });
  });
}
async function pool(items, n, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}
function stripCssComments(s) { return s.replace(/\/\*[\s\S]*?\*\//g, ''); }

async function staticChecks(site, ncpu) {
  const issues = [];
  const add = (level, cat, msg) => issues.push({ level, cat, msg });
  const files = walk(site);
  const rel = f => path.relative(site, f);
  const exists = p => fs.existsSync(p) && fs.statSync(p).isFile();

  // 1a. node --check + tests
  const jsFiles = files.filter(f => /\.(m?js)$/.test(f) && !rel(f).startsWith('tests' + path.sep));
  const testFiles = files.filter(f => rel(f).startsWith('tests' + path.sep) && /\.mjs$/.test(f));
  const procs = pool([...jsFiles.map(f => ['check', f]), ...testFiles.map(f => ['test', f])], ncpu, async ([k, f]) => {
    if (k === 'check') { const r = await runProc(process.execPath, ['--check', f]); if (r.code !== 0) add('error', 'Syntaxe JS', `${rel(f)} : ${r.out.trim().split('\n').slice(0, 5).join(' | ')}`); return; }
    const r = await runProc(process.execPath, [f], { cwd: site, timeout: 45000 });
    const last = r.out.trim().split('\n').filter(Boolean).slice(-1)[0] || '';
    if (r.code !== 0) add('error', 'Tests unitaires', `${rel(f)} échoue (code ${r.code}) : ${r.out.split('\n').filter(l => /FAIL|Error|assert/i.test(l)).slice(0, 6).join(' | ') || last}`);
    else add('info', 'Tests unitaires', `${rel(f)} : ${last}`);
  });

  // 1b. fichiers référencés par index.html et 404.html
  const resolveRef = (from, ref) => {
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) return null;
    if (clean.startsWith('/')) {
      const a = path.join(site, clean), b = path.join(site, clean.split('/').slice(2).join('/'));
      return exists(a) ? a : b;   // 404.html : chemins préfixés par le nom du dépôt
    }
    return path.join(path.dirname(from), clean);
  };
  const html = {};
  for (const name of ['index.html', '404.html']) {
    const f = path.join(site, name);
    if (!exists(f)) { add('error', 'Fichiers', `${name} absent`); continue; }
    html[name] = fs.readFileSync(f, 'utf8');
  }
  const idx = html['index.html'] || '';
  let ogBase = (/<meta property="og:url" content="([^"]+)"/.exec(idx) || [])[1];
  const versions = new Map();
  for (const [name, src] of Object.entries(html)) {
    const f = path.join(site, name);
    for (const m of src.matchAll(/<(script|link|img|source|meta)\b[^>]*>/gi)) {
      const tag = m[0], t = m[1].toLowerCase();
      let ref = (/\s(?:src|href)=["']([^"']+)["']/i.exec(tag) || [])[1];
      if (t === 'meta') { ref = (/property="og:image"[^>]*content="([^"]+)"/.exec(tag) || [])[1]; if (!ref) continue; if (ogBase && ref.startsWith(ogBase)) ref = ref.slice(ogBase.length); else continue; }
      if (!ref || /^(https?:)?\/\//.test(ref) || ref.startsWith('data:') || ref.startsWith('#')) continue;
      const p = resolveRef(f, ref);
      if (p && !exists(p)) add('error', 'Fichiers', `${name} référence un fichier absent : ${ref}`);
      if (name === 'index.html' && (t === 'script' || (t === 'link' && /stylesheet/.test(tag)))) {
        const v = (/[?&]v=([^&"']+)/.exec(ref) || [])[1];
        if (!v) add('warn', 'Cache', `${ref} sans ?v= (risque de version en cache)`); else versions.set(ref, v);
      }
    }
  }
  const vset = new Set(versions.values());
  if (vset.size > 1) add('warn', 'Cache', `Versions ?v= différentes dans index.html : ${[...vset].join(', ')}`);
  // JS à la racine non chargés
  const referenced = new Set([...idx.matchAll(/src=["']([^"'?]+)/g)].map(m => m[1]));
  const allJs = files.filter(f => /\.js$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (const m of allJs.matchAll(/new\s+Worker\(\s*['"]([^'"]+)['"]/g)) { referenced.add(m[1]); if (!exists(path.join(site, m[1]))) add('error', 'Fichiers', `Worker référencé mais absent : ${m[1]}`); }
  for (const f of files.filter(f => path.dirname(f) === site && /\.js$/.test(f))) if (!referenced.has(rel(f))) add('warn', 'Fichiers', `${rel(f)} n’est chargé ni par index.html ni comme Worker`);
  // chemins d'images en dur dans le JS
  for (const m of allJs.matchAll(/['"`]((?:images|fonts)\/[\w./-]+\.(?:svg|png|jpe?g|webp|gif|woff2?))['"`]/g)) if (!exists(path.join(site, m[1]))) add('error', 'Fichiers', `Le JS référence un fichier absent : ${m[1]}`);

  // 1c. CSS
  for (const f of files.filter(f => /\.css$/.test(f))) {
    const raw = fs.readFileSync(f, 'utf8');
    if ((raw.match(/\/\*/g) || []).length !== (raw.match(/\*\//g) || []).length) add('error', 'CSS', `${rel(f)} : commentaire non fermé`);
    const s = stripCssComments(raw).replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
    let depth = 0, line = 1, bad = 0;
    for (const c of s) { if (c === '\n') line++; else if (c === '{') depth++; else if (c === '}') { depth--; if (depth < 0 && !bad) { bad = line; depth = 0; } } }
    if (bad) add('error', 'CSS', `${rel(f)} : accolade fermante en trop (vers la ligne ${bad} hors commentaires)`);
    if (depth > 0) add('error', 'CSS', `${rel(f)} : ${depth} accolade(s) non fermée(s)`);
    for (const m of s.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      const u = m[1]; if (/^(data:|https?:|#)/.test(u) || u === '""') continue;
      if (!exists(path.join(path.dirname(f), u.split(/[?#]/)[0]))) add('error', 'CSS', `${rel(f)} : url(${u}) introuvable`);
    }
  }

  // 1d. SVG : XML valide
  const svgs = files.filter(f => /\.svg$/.test(f));
  if (svgs.length) {
    const { JSDOM } = await import('jsdom');
    for (const f of svgs) {
      try { const d = new JSDOM(fs.readFileSync(f, 'utf8'), { contentType: 'image/svg+xml' }); if (d.window.document.documentElement.localName !== 'svg') add('error', 'SVG', `${rel(f)} : racine <${d.window.document.documentElement.localName}> au lieu de <svg>`); d.window.close(); }
      catch (e) { add('error', 'SVG', `${rel(f)} : XML invalide — ${e.message.split('\n')[0]}`); }
    }
  }

  // 2. CSP statique
  const csp = parseCSP(idx);
  if (!csp) add('error', 'CSP', 'index.html : pas de CSP <meta http-equiv>');
  else {
    if ((csp['script-src'] || csp['default-src'] || []).some(s => s === "'unsafe-inline'" || s === "'unsafe-eval'")) add('warn', 'CSP', `script-src autorise ${(csp['script-src'] || []).filter(s => /unsafe/.test(s)).join(' ')}`);
  }
  for (const [name, src] of Object.entries(html)) {
    for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) if (!/\bsrc=/.test(m[1]) && m[2].trim() && !/application\/(ld\+)?json/.test(m[1])) add('error', 'CSP', `${name} : <script> en ligne (bloqué par script-src)`);
    for (const m of src.matchAll(/<[a-z][^>]*\s(on[a-z]+)\s*=/gi)) add('error', 'CSP', `${name} : attribut ${m[1]}= en ligne`);
  }
  // directive CSP selon ce qui précède immédiatement l'URL littérale
  const directiveFor = ctx =>
    /(\bfetch|sendBeacon)\(\s*['"`]$|new\s+(XMLHttpRequest|WebSocket|EventSource)\(\s*['"`]$|\.open\(\s*['"`]\w+['"`]\s*,\s*['"`]$/.test(ctx) ? 'connect-src'
    : /new\s+(Shared)?Worker\(\s*['"`]$/.test(ctx) ? 'worker-src'
    : /import\(\s*['"`]$|<script\b[^>]*\ssrc=\\?["']?$/.test(ctx) ? 'script-src'
    : /<link\b[^>]*\shref=\\?["']?$/.test(ctx) ? 'style-src'
    : /<(img|source|image)\b[^>]*\s(src|srcset|href)=\\?["']?$|\.src\s*=\s*['"`]$|url\(\s*['"]?$/.test(ctx) ? 'img-src'
    : /<iframe\b[^>]*\ssrc=\\?["']?$/.test(ctx) ? 'frame-src' : null;
  for (const f of files.filter(f => /\.js$/.test(f) && !rel(f).startsWith('tools' + path.sep))) {
    const src = fs.readFileSync(f, 'utf8'), lines = src.split('\n');
    lines.forEach((ln, i) => {
      const t = ln.trim(); if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
      const at = `${rel(f)}:${i + 1}`;
      if (/(^|[^.\w])eval\s*\(/.test(ln)) add('error', 'CSP', `${at} : eval() (bloqué sans 'unsafe-eval')`);
      if (/new\s+Function\s*\(/.test(ln)) add('error', 'CSP', `${at} : new Function() (bloqué sans 'unsafe-eval')`);
      if (/set(Timeout|Interval)\s*\(\s*['"`]/.test(ln)) add('error', 'CSP', `${at} : setTimeout/setInterval avec une chaîne`);
      for (const m of ln.matchAll(/<[a-z][^<>]*?\s(on(?:click|load|error|input|change|submit|focus|blur|key\w+|mouse\w+|pointer\w+|touch\w+))\s*=\s*\\?["'`]/gi)) add('error', 'CSP', `${at} : attribut ${m[1]}= dans du HTML généré (bloqué par la CSP)`);
      if (/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(ln) && /innerHTML|insertAdjacentHTML|`/.test(ln)) add('warn', 'CSP', `${at} : <script> en ligne dans du HTML généré`);
      if (/\bimport\s*\(/.test(ln)) add('warn', 'CSP', `${at} : import() dynamique (à vérifier contre script-src)`);
      for (const m of ln.matchAll(/https?:\/\/[^\s'"`)<>\\]+/g)) {
        const ctx = ln.slice(Math.max(0, m.index - 60), m.index);
        if (/<a\b[^>]*href=\\?["']?$|href:\s*['"`]?$/.test(ctx)) continue;   // simple lien de navigation : hors CSP
        let dir = directiveFor(ctx);
        if (!dir && /^\s*url\s*:/.test(ctx.split(/[,{]/).pop())) dir = 'connect-src';   // objet de configuration : url d'une API
        if (dir && !cspAllows(csp, dir, m[0])) add('error', 'CSP', `${at} : ${m[0]} non autorisé par ${dir}`);
      }
    });
  }
  // routes déclarées statiquement
  const staticRoutes = new Set();
  for (const m of allJs.matchAll(/CY\.route\(\s*['"]([^'"]+)['"]/g)) staticRoutes.add(m[1]);
  const rm = /const ROUTES = \{([\s\S]*?)\n\};/.exec(fs.existsSync(path.join(site, 'app.js')) ? fs.readFileSync(path.join(site, 'app.js'), 'utf8') : '');
  if (rm) for (const m of rm[1].matchAll(/'([\w-]+)'\s*:/g)) staticRoutes.add(m[1]);

  await procs;
  return { issues, staticRoutes: [...staticRoutes], nJs: jsFiles.length, nTests: testFiles.length, nSvg: svgs.length };
}

/* ======================================================================
   ORCHESTRATION
   ====================================================================== */
async function main() {
  const args = process.argv.slice(2);
  const verbose = args.includes('--verbose');
  const siteArg = args.find(a => !a.startsWith('--'));
  const site = path.resolve(siteArg || path.join(path.dirname(SELF), '..'));   // par défaut : la racine du dépôt
  if (!fs.existsSync(path.join(site, 'index.html'))) { console.error(`Pas d’index.html dans ${site}`); process.exit(2); }
  const t0 = Date.now();
  const ncpu = Math.max(2, os.availableParallelism ? os.availableParallelism() : os.cpus().length);

  // Tâches de rendu : une par (langue, thème) ; les combinaisons les plus longues d'abord
  const tasks = [];
  for (const lang of LANGS) for (const theme of THEMES) tasks.push({ site, lang, theme, switchLang: theme === 'dark' });
  const nWorkers = Math.min(ncpu, tasks.length);
  const results = [];
  const kids = [];
  const renderDone = new Promise(resolve => {
    let next = 0, done = 0;
    for (let i = 0; i < nWorkers; i++) {
      const cp = fork(SELF, ['--worker'], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'], execArgv: ['--max-old-space-size=1024'] });
      let mine = -1;
      const feed = () => { if (next < tasks.length) { mine = next++; cp.send({ type: 'task', id: mine, task: tasks[mine] }); } else { mine = -1; cp.kill(); } };
      cp.on('message', m => {
        if (m.type === 'ready') feed();
        else if (m.type === 'done') { results[m.id] = { ...m.res, ms: m.ms, task: tasks[m.id] }; mine = -1; if (++done === tasks.length) resolve(); feed(); }
      });
      cp.on('exit', () => { if (mine >= 0 && !results[mine]) { mine = -1; if (++done === tasks.length) resolve(); } });   // processus planté : la combinaison sera signalée comme non testée
      kids.push(cp);
    }
  });
  const st = await staticChecks(site, Math.max(1, ncpu - 1));
  await Promise.race([renderDone, sleep(90000)]);
  for (const k of kids) try { k.kill('SIGKILL'); } catch {}

  /* ---------- rapport ---------- */
  const out = [];
  const T = (Date.now() - t0) / 1000;
  const errors = st.issues.filter(i => i.level === 'error');
  const warns = st.issues.filter(i => i.level === 'warn');
  out.push(`\n=== Banc de tests — ${site} ===`);
  out.push(`Statique : ${st.nJs} fichiers JS vérifiés (node --check), ${st.nTests} fichier(s) de tests, ${st.nSvg} SVG.`);
  for (const i of st.issues.filter(i => i.level === 'info')) out.push(`  · ${i.msg}`);

  let views = 0; const missing = [];
  const combos = new Map();   // clé route|msg → liste de "fr/dark"
  const warnCombos = new Map();
  let routesSeen = new Set();
  tasks.forEach((t, k) => {
    const r = results[k];
    if (!r) { missing.push(`${t.lang}/${t.theme}`); return; }
    views += r.views; r.routes.forEach(x => routesSeen.add(x));
    for (const i of r.issues) {
      const m = i.level === 'error' ? combos : warnCombos;
      const key = i.route + '\u0000' + i.msg;
      if (!m.has(key)) m.set(key, []);
      m.get(key).push(`${t.lang}/${t.theme}`);
    }
  });
  const allC = tasks.length;
  const fmtC = list => {
    const u = [...new Set(list)];
    if (u.length === allC) return 'toutes langues et thèmes';
    const parts = [];
    for (const l of LANGS) { const th = u.filter(x => x.startsWith(l + '/')).map(x => x.split('/')[1]); if (th.length === THEMES.length) parts.push(`${l.toUpperCase()} (tous thèmes)`); else if (th.length) parts.push(`${l.toUpperCase()} : ${th.join(', ')}`); }
    return parts.join(' ; ');
  };
  // routes connues statiquement mais absentes à l'exécution
  for (const r of st.staticRoutes) if (routesSeen.size && !routesSeen.has(r)) errors.push({ cat: 'Routes', msg: `Route « ${r} » déclarée dans le code mais absente de CY.ROUTES à l’exécution` });
  for (const m of missing) errors.push({ cat: 'Rendu', msg: `Combinaison ${m} non testée (processus planté ou délai dépassé)` });

  out.push(`Rendu jsdom : ${views} vues (${routesSeen.size} routes × ${LANGS.length} langues × ${THEMES.length} thèmes, + bascules de langue), ${nWorkers} processus.`);
  let totalErr = errors.length;
  if (errors.length) {
    out.push(`\n✗ Échecs statiques (${errors.length}) :`);
    const byCat = {}; for (const e of errors) (byCat[e.cat] ||= []).push(e.msg);
    for (const [c, l] of Object.entries(byCat)) { out.push(`  [${c}]`); for (const m of l) out.push(`    - ${m}`); }
  }
  if (combos.size) {
    // regroupe par message ; un message présent sur toutes les routes (souvent dans l'en-tête ou le pied) est donné une seule fois
    const nRoutes = routesSeen.size;
    const byMsg = new Map();
    for (const [k, l] of combos) { const [r, msg] = k.split('\u0000'); if (!byMsg.has(msg)) byMsg.set(msg, { routes: new Set(), combos: [] }); const g = byMsg.get(msg); g.routes.add(r); g.combos.push(...l); }
    const byRoute = new Map(); let nLines = 0;
    const push = (r, line) => { if (!byRoute.has(r)) byRoute.set(r, []); byRoute.get(r).push(line); nLines++; };
    for (const [msg, g] of byMsg) {
      if (nRoutes > 3 && [...routesSeen].every(r => g.routes.has(r))) push('* (toutes les routes)', `${msg}  [${fmtC(g.combos)}]`);
      else for (const [k, l] of combos) { const [r, m2] = k.split('\u0000'); if (m2 === msg) push(r, `${msg}  [${fmtC(l)}]`); }
    }
    totalErr += nLines;
    out.push(`\n✗ Échecs de rendu (${nLines}) :`);
    for (const [r, l] of [...byRoute].sort((a, b) => (a[0][0] === '*' ? -1 : 0) - (b[0][0] === '*' ? -1 : 0))) { out.push(`  ${r[0] === '*' || r[0] === '(' ? r : '#' + r}`); for (const m of l) out.push(`    - ${m}`); }
  }
  const nW = warns.length + warnCombos.size;
  if (nW) {
    out.push(`\n! Avertissements (${nW}, non bloquants) :`);
    for (const w of warns) out.push(`  - [${w.cat}] ${w.msg}`);
    const byMsg = new Map();
    for (const [k, l] of warnCombos) { const [r, msg] = k.split('\u0000'); if (!byMsg.has(msg)) byMsg.set(msg, new Set()); byMsg.get(msg).add(r); }
    for (const [msg, rs] of byMsg) out.push(`  - ${msg}  (routes : ${[...rs].slice(0, verbose ? 99 : 6).join(', ')}${rs.size > 6 && !verbose ? ` … +${rs.size - 6}` : ''})`);
  }
  if (verbose) for (const r of results) if (r) out.push(`  (rendu ${r.task.lang}/${r.task.theme} : ${r.views} vues en ${(r.ms / 1000).toFixed(1)} s)`);
  out.push(`\n${totalErr ? `✗ ÉCHEC : ${totalErr} problème(s)` : '✓ SUCCÈS : aucun échec'} — ${views} vues, durée ${T.toFixed(1)} s\n`);
  console.log(out.join('\n'));
  process.exit(totalErr ? 1 : 0);
}

if (process.argv[2] === '--worker') worker(); else main();
