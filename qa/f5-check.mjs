/* Contrôle du lot F5 de la refonte (Lire : page d'article, fiches mémo, glossaire ; corrections de l'accueil et de l'Aide).
   Usage : node qa/f5-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande, comme qa/f4-check.mjs), hors ligne.
   1. chaque article FR et EN : un seul h1 (titre serif), fil d'Ariane, puces format · catégorie héritée, thème F3, niveau, durée
      (= mots du corps ÷ 220), « Publié le » (champ pub) et « Mis à jour le » seulement si un champ maj existe ; chapô ; sommaire
      (une entrée par intertitre, ancres identiques FR/EN, au-dessus du texte et replié sous 1200 px, ouvert au-delà) ; encadrés
      L'essentiel (3 points), À essayer (UNE seule action principale de la page, vers une route qui existe), Attention (section
      annoncée par son intertitre), Définition (texte du glossaire) ; sources (autant que dans extras.js, aucune date de
      consultation inventée) ; quiz ; contenus liés du même thème ; Précédent / Suivant dans le thème ; texte du corps identique
      à data.js / data-en.js ; aucun saut de niveau de titre ; aucun attribut style
   2. largeur de lecture : colonne de 34 em à 17 px ; caractères par ligne ESTIMÉS avec les chasses réelles d'Inter (lues dans
      fonts/inter-latin-var.woff2, table hmtx, graisse par défaut) sur le texte de chaque article : entre 65 et 75
   3. aucune police mono dans l'en-tête ni le corps de l'article : cascade calculée (feuilles de l'accueil + v2/lire.css +
      v2/article.css, à 390 et 1280 px) ; chaque élément de l'en-tête prend --font-ui (Inter), le h1 --font-titre (serif)
   4. fiches mémo : #fiches (catalogue F3) ; chaque fiche FR et EN : en-tête v2 (Fiche mémo, thème, niveau, durée), un h1, une
      seule action principale (Imprimer) ; textes chargés dans la seule langue affichée (memo-fr.js / memo-en.js)
   5. glossaire FR et EN : un h1, recherche, filtres par thème (compteurs justes, filtrage), index alphabétique, une carte par terme
   6. cohérence « Compte piraté » : 8 gestes numérotés dans l'article, la fiche mémo et l'Aide, précédés du même préalable
      (« Avant tout ») ; titres de la fiche (memo-fr.js, memo-en.js, v2/fiches.js) en « 8 » ; plus aucun « 10 gestes / 10 steps »
   7. accueil : icônes des portes à la couleur de leur porte (cascade : var(--accent), violet pour Lire, sarcelle pour Outils et
      Jeux, contraste ≥ 4,5:1 sur la carte, clair et sombre) ; « Outil · environ n min » et « Jeu · environ n min » = fiches F3
   8. pages statiques fr/ et en/ : articles (en-tête et métadonnées, sommaire <details>, encadrés, sources, liens, ni script ni
      bouton ni quiz, feuilles v2/lire.css et v2/article.css), fiches, glossaire ; un h1 chacune
   9. accessibilité : contrastes AA des textes des nouveaux encadrés (clair, sombre) ; cibles de 44 px ; aucune animation,
      transitions sur jetons de durée ; v2/*.css du lot sous .v2 (contrôle complet : qa/f1-check.mjs)
   10. poids (méthode de qa/f4-check.mjs) : aucune page plus lourde qu'en 07e77b5 (FR et EN), la page d'article plus légère
   11. ?v=202612241600 partout (lot F6) ; aucune erreur JS sur 33 routes ; aucune requête hors du site ; ni « AYS », ni prix, ni traceur
      dans les fichiers du lot ; CSP inchangée
   Lot 3 V3 : jetons v2 devenus alias (contrastes via qa/v3-env.mjs, violet/sarcelle = Comprendre/Pratiquer), data-space → data-univers.
   Lot 5 de la V3 (V3-10) : gabarit d'article, fiches, glossaire et parcours V3 (v3/lire.css, qa/v3-contenus-check.mjs) ; ici, contrôles
   de forme adaptés : puces → fiche d'identité (dl.cc-fiche : type, thème, niveau, lecture, publication), colonne de lecture et polices
   lues dans v3/base.css et v3/lire.css (titres et citations en serif par la charte V3, aucune mono), #fiches en feuillets, en-tête V3
   des fiches, feuilles v3/lire.css ; corps, « L'essentiel » et sources lus dans articles/<langue>/<slug>.js (extras.js supprimé).
   NE MESURE PAS : le rendu réel (positions, retours à la ligne, polices chargées), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { v2Env, resolveVar } from './v3-env.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const norm = s => String(s).replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */, BASE = '07e77b5';   /* lots F6 et F7 : nouvelle version */
const idx = rd('index.html');

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f4-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { wide = true, xl = wide, store = {} } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /min-width:\s*1200/.test(q) ? xl : /min-width:\s*1024/.test(q) ? wide : /max-width:\s*(1023|767)/.test(q) ? !wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.Worker = class { postMessage() {} terminate() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(80); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const jumps = root => { let prev = 0; const bad = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) bad.push(`${h.tagName} « ${txt(h).slice(0, 30)} »`); prev = n; } return bad; };

/* données du site (dans un bac à sable sans DOM) */
/* lot 5 de la V3 : corps, « L'essentiel » et sources dans articles/<langue>/<slug>.js (globalThis.CORPS, globalThis.EXTRAS) */
const ARTFILES = ['fr', 'en'].flatMap(l => fs.readdirSync(path.join(ROOT, 'articles', l)).sort().map(f => rd(`articles/${l}/${f}`))).join('\n');
const DATA = (() => { const g = { window: {} }; const F = new Function('window', rd('data.js') + '\n' + rd('data-en.js') + '\n' + ARTFILES + ';return {ARTICLES, EN: typeof EN !== "undefined" ? EN : null, EXTRAS: globalThis.EXTRAS};'); return F(g.window); })();
const ARTS = DATA.ARTICLES, ARTS_EN = (DATA.EN && DATA.EN.ARTICLES) || [];
const words = h => String(h).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const plainOf = h => { const D = new JSDOM('<body>' + h + '</body>'); return txt(D.window.document.body); };

/* ====================================================================== moteur CSS minimal (cascade : sélecteurs, spécificité, ordre, média) */
function splitTop(s, sep) { const out = []; let d = 0, cur = '', q = null; for (const ch of s) { if (q) { cur += ch; if (ch === q) q = null; continue; } if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; } if (ch === '(') d++; else if (ch === ')') d--; if (d === 0 && ch === sep) { out.push(cur.trim()); cur = ''; continue; } cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
function specificity(sel) {
  let a = 0, b = 0, c = 0, s = sel.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
  s = s.replace(/:(is|not|has)\(((?:[^()]|\([^()]*\))*)\)/g, (m, k, inner) => { const best = splitTop(inner, ',').map(specificity).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]).pop() || [0, 0, 0]; a += best[0]; b += best[1]; c += best[2]; return ''; });
  s = s.replace(/::[\w-]+(\([^)]*\))?/g, () => { c++; return ''; }); s = s.replace(/#[\w-]+/g, () => { a++; return ''; });
  s = s.replace(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(\([^)]*\))?/g, () => { b++; return ''; }); s.replace(/(^|[\s>+~])([a-zA-Z][\w-]*)/g, () => { c++; return ''; });
  return [a, b, c];
}
const mediaOk = (t, width) => !t || splitTop(t, ',').some(q => { q = q.trim().toLowerCase(); if (/print|forced-colors:\s*active|prefers-reduced-motion:\s*reduce|prefers-color-scheme:\s*dark/.test(q)) return false; let r = true; for (const m of q.matchAll(/\((max|min)-width:\s*([\d.]+)px\)/g)) r = r && (m[1] === 'max' ? width <= +m[2] : width >= +m[2]); return r; });
let ORDER = 0;
function rulesOf(files) {
  const out = [];
  for (const f of files) {
    const walk = (list, media) => { for (const r of list) { if (r.type === 4) walk(r.cssRules, [...media, r.media.mediaText]); else if (r.type === 12) walk(r.cssRules, media); else if (r.type === 1) { const props = {}; for (let i = 0; i < r.style.length; i++) { const k = r.style[i]; props[k] = [r.style.getPropertyValue(k).trim(), r.style.getPropertyPriority(k) === 'important']; } for (const sel of splitTop(r.selectorText, ',')) out.push({ f, sel, spec: specificity(sel), order: ORDER++, media, props }); } } };
    walk(cssom.parse(rd(f)).cssRules, []);
  }
  return out;
}
const SHELL_CSS = [...idx.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
const ART_CSS = SHELL_CSS.concat(['v2/lire.css', 'v2/article.css']);
/* famille d'un raccourci font : ce qui suit la taille (et l'interligne) */
const fontOf = v => { const t = splitTop(v.replace(/\s+/g, ' '), ' '); let i = -1; t.forEach((x, k) => { if (/\d(px|em|rem|%|pt)\b|\/|var\(--fs-|^(small|medium|large|x-large)$/.test(x)) i = k; }); return t.slice(i + 1).join(' '); };
const gt = (k, b) => { for (let i = 0; i < k.length; i++) if (k[i] !== b[i]) return k[i] > b[i]; return false; };
/* valeur gagnante d'une propriété pour un élément (sans héritage) ; font-family tient compte du raccourci font */
function winner(R, el, prop, width) {
  let best = null;
  for (const r of R) {
    if (/::?(before|after|marker|placeholder)/.test(r.sel) || !r.media.every(m => mediaOk(m, width))) continue;
    let v = r.props[prop]; if (!v && prop === 'font-family' && r.props.font) v = [fontOf(r.props.font[0]), r.props.font[1]];
    if (!v) continue;
    let m = false; try { m = el.matches(r.sel); } catch { m = false; }
    if (!m) continue;
    const k = [v[1] ? 1 : 0, ...r.spec, r.order];
    if (!best || gt(k, best.k)) best = { k, v: v[0], r };
  }
  return best;
}
const famOf = (R, el, width) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const b = winner(R, e, 'font-family', width); if (b && b.v !== 'inherit') return [b.v, b.r, e]; } return ['', null, null]; };

/* ====================================================================== jetons v2 et contrastes */
const TOK = rd('v2/tokens.css');
const _strip = E => Object.fromEntries(Object.entries(E).map(([k, v]) => [k, resolveVar(E, v)]));
/* lot 3 V3 : v2/tokens.css n'est plus qu'une couche d'alias vers v3/tokens.css ; tables résolues par qa/v3-env.mjs. Les anciens noms
   violet / sarcelle désignent désormais les accents des univers Comprendre / Pratiquer. */
const envT = th => { const C = _strip(v2Env(th, 'comprendre')), P = _strip(v2Env(th, 'pratiquer')); return { ...C, '--violet-text': C['--accent'], '--violet-soft': C['--accent-soft'], '--teal-text': P['--accent'], '--teal-soft': P['--accent-soft'], '--grad-violet-uni': C['--accent-uni'], '--grad-teal-uni': P['--accent-uni'] }; };
const LIGHT = envT('light'), DARK = envT('dark');
const hex = s => { s = s.replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const col = (v, under) => { v = v.trim(); if (v.startsWith('#')) return hex(v); const m = /rgba?\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\)/.exec(v); const c = [+m[1], +m[2], +m[3]], a = m[4] ? +m[4] : 1; return a === 1 || !under ? c : c.map((x, i) => Math.round(x * a + under[i] * (1 - a))); };
const lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const res = (T, k) => { let v = T[k]; for (let i = 0; i < 4 && /^var\(/.test(v); i++) v = T[/var\((--[\w-]+)\)/.exec(v)[1]]; return v; };

/* ====================================================================== chasses d'Inter (WOFF2 : table directory, Brotli, cmap format 4, hmtx) */
const INTER = (() => {
  const b = fs.readFileSync(path.join(ROOT, 'fonts/inter-latin-var.woff2')), TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];
  let off = 48; const tabs = [], b128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const c = b[off++]; v = (v << 7) | (c & 0x7f); if (!(c & 0x80)) return v >>> 0; } };
  for (let i = 0; i < b.readUInt16BE(12); i++) { const f = b[off++], tag = (f & 63) === 63 ? b.toString('latin1', off, (off += 4)) : TAGS[f & 63], tv = (f >> 6) & 3, orig = b128(); let tl = orig; if ((tag === 'glyf' || tag === 'loca') ? tv === 0 : tv !== 0) tl = b128(); tabs.push({ tag, tl, tv }); }
  const data = zlib.brotliDecompressSync(b.subarray(off, off + b.readUInt32BE(20))); let p = 0; const T = {}; for (const t of tabs) { T[t.tag] = { d: data.subarray(p, p + t.tl), tv: t.tv }; p += t.tl; }
  if (T.hmtx.tv !== 0) return null;   /* hmtx transformée : non lue */
  const H = T.hhea.d, M = T.hmtx.d, C = T.cmap.d, upm = T.head.d.readUInt16BE(18), nH = H.readUInt16BE(34), cm = new Map();
  for (let i = 0; i < C.readUInt16BE(2); i++) { const so = C.readUInt32BE(4 + i * 8 + 4); if (C.readUInt16BE(so) !== 4) continue; const sc = C.readUInt16BE(so + 6) / 2, e = so + 14, s = e + sc * 2 + 2, dd = s + sc * 2, r = dd + sc * 2;
    for (let k = 0; k < sc; k++) { const end = C.readUInt16BE(e + k * 2), st = C.readUInt16BE(s + k * 2), dl = C.readInt16BE(dd + k * 2), ro = C.readUInt16BE(r + k * 2); for (let c = st; c <= end && c !== 0xffff; c++) { let g; if (!ro) g = (c + dl) & 0xffff; else { g = C.readUInt16BE(r + k * 2 + ro + (c - st) * 2); if (g) g = (g + dl) & 0xffff; } if (!cm.has(c)) cm.set(c, g); } } }
  return t => { let wsum = 0, n = 0; for (const ch of t) { const g = cm.get(ch.codePointAt(0)); if (g == null) continue; wsum += M.readUInt16BE(4 * Math.min(g, nH - 1)); n++; } return n ? wsum / n / upm : 0; };
})();

const W = {
  fr: { typ: ['Article', 'Dossier'], fmt: 'Article', minRead: n => `${n} min de lecture`, pub: 'Publié le', upd: 'Mis à jour le', ess: 'L’essentiel', tryK: 'À essayer', src: 'Sources', def: 'Définition', warn: /^Attention/, fiche: 'Fiche mémo', print: 'Imprimer ou enregistrer en PDF', aideN: '8 gestes', door: ['Outil', 'Jeu'], about: n => `environ ${n} min` },
  en: { typ: ['Article', 'In-depth guide'], fmt: 'Article', minRead: n => `${n} min read`, pub: 'Published', upd: 'Updated', ess: 'Key points', tryK: 'Try it', src: 'Sources', def: 'Definition', warn: /^Beware/, fiche: 'Cheat sheet', print: 'Print or save as PDF', aideN: '8 steps', door: ['Tool', 'Game'], about: n => `about ${n} min` }
};

/* ====================================================================== 1. articles FR et EN */
const tocIds = {};
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'article-' + ARTS[0].slug), bad = { h1: [], meta: [], dates: [], toc: [], ess: [], cta: [], warn: [], def: [], src: [], qz: [], rel: [], pg: [], text: [], lvl: [], style: [], mm: [] };
  const L = lang === 'en' ? ARTS_EN : ARTS, X = DATA.EXTRAS[lang];
  for (const a0 of ARTS) {
    const slug = a0.slug, id = 'article-' + slug, a = L.find(x => x.slug === slug) || a0;
    await B.go(id);
    const m = B.$('#main'), c = m.querySelector('.c-ar'), hd = c && c.querySelector('header.c-ar-hd'), F = B.w.CY.FICHE(id), TH = B.w.CY.t('TH');
    if (!c || !hd) { bad.h1.push(slug + ' (gabarit absent)'); continue; }
    if (m.querySelectorAll('h1').length !== 1 || !hd.querySelector('h1.c-ar-h1') || txt(hd.querySelector('h1')) !== norm(a.titre) || !hd.querySelector('nav.crumbs') || txt(hd.querySelector('.c-ar-chapo')) !== norm(a.chapo)) bad.h1.push(slug);
    /* lot 5 de la V3 : fiche d'identité (dl.cc-fiche) : type (article d'introduction ou dossier, selon le niveau F3), thème, niveau, lecture, dates */
    const li = [...hd.querySelectorAll('.c-ar-meta > div > dd')].map(txt), n = Math.max(1, Math.round(words(a.corps) / 220));
    if (li[0] !== W[lang].typ[F.lv > 1 ? 1 : 0] || li[1] !== TH[F.th] || !li[2] || !li[2].endsWith(B.w.CY.LV(F.lv)) || li[3] !== W[lang].minRead(n) || !hd.querySelector('.c-ar-meta .c-ar-fmt')) bad.meta.push(`${slug} [${li.join(' | ')}]`);
    const tm = [...hd.querySelectorAll('.c-ar-meta time')], dt = t => txt(t.closest('div').querySelector('dt'));
    if (!tm.length || tm[0].getAttribute('datetime') !== a.pub || !dt(tm[0]).startsWith(W[lang].pub) || (a.maj ? !(tm[1] && tm[1].getAttribute('datetime') === a.maj && dt(tm[1]).startsWith(W[lang].upd)) : tm.length !== 1)) bad.dates.push(slug);
    const h2 = [...m.querySelectorAll('.c-ar-corps h2')], toc = c.querySelector('details.c-ar-toc'), links = toc ? [...toc.querySelectorAll('a[data-to]')] : [];
    if (h2.length >= 3 ? !(toc && links.length === h2.length && links.every((l, i) => l.dataset.to === h2[i].id && l.getAttribute('href') === `#${id}/${h2[i].id}`) && toc.compareDocumentPosition(c.querySelector('article.c-ar-body')) & 4 && toc.open) : toc) bad.toc.push(slug);
    tocIds[lang + slug] = h2.map(h => h.id).join();
    const ess = m.querySelector('.c-co-ess');
    if (!ess || txt(ess.querySelector('h2')) !== W[lang].ess || ess.querySelectorAll('li').length !== X[slug].pts.length || ess.compareDocumentPosition(m.querySelector('.c-ar-corps')) !== 4) bad.ess.push(slug);
    const cta = [...m.querySelectorAll('.c-cta')], tr = m.querySelector('.c-co-try');
    if (cta.length !== 1 || !tr || !tr.contains(cta[0]) || cta[0].getAttribute('href') !== a.outil[0] || !B.w.CY.ROUTES[a.outil[0].slice(1)] || txt(tr.querySelector('h2')) !== W[lang].tryK || m.querySelectorAll('.btn.glow, button.glowb').length) bad.cta.push(`${slug} (${cta.length})`);
    const wh = h2.filter(h => W[lang].warn.test(txt(h))), wb = [...m.querySelectorAll('.c-co-warn')];
    if (wb.length !== wh.length || !wh.every(h => h.parentElement.matches('.c-co-warn'))) bad.warn.push(slug);
    const df = m.querySelector('.c-ar-corps .c-co-def'), first = m.querySelector('.c-ar-corps .gl-term[data-gl]');
    if (first ? !(df && txt(df.querySelector('.c-co-k')) === W[lang].def && txt(df).includes(txt(B.w.CY.GLOSSARY.byId(first.dataset.gl) && { textContent: B.w.CY.GLOSSARY.byId(first.dataset.gl).def }))) : df) bad.def.push(slug);
    const src = [...m.querySelectorAll('.c-ar-src li')];
    if (src.length !== X[slug].src.length || txt(m.querySelector('.c-ar-src h2')) !== W[lang].src || m.querySelector('.c-ar-seen') && X[slug].src.every(s => typeof s === 'string')) bad.src.push(slug);
    if (m.querySelectorAll('.qz .qz-q').length !== 3) bad.qz.push(slug);
    const rel = [...m.querySelectorAll('.c-ar-rel .c-ar-card .c-ar-ct a')].map(x => x.getAttribute('href').slice(1));
    if (!rel.length || !rel.every(r => B.w.CY.themeOf(r) === F.th)) bad.rel.push(slug);
    const pg = m.querySelector('nav.c-ar-pg'), pv = pg && pg.querySelector('a[rel=prev]'), nx = pg && pg.querySelector('a[rel=next]');
    const same = ARTS.map(x => 'article-' + x.slug).filter(j => B.w.CY.themeOf(j) === F.th);
    if (!pv || !nx || (same.length > 1 && ![pv, nx].every(x => same.includes(x.getAttribute('href').slice(1))))) bad.pg.push(slug);
    /* texte du corps : celui de data.js / data-en.js (termes du glossaire et encadrés ajoutés mis à part) */
    const body = m.querySelector('.c-ar-corps').cloneNode(true); body.querySelectorAll('.c-co-def, .c-co-k').forEach(x => x.remove());
    if (txt(body) !== plainOf(a.corps)) bad.text.push(slug);
    if (jumps(c).length) bad.lvl.push(`${slug} ${jumps(c).join(' ')}`);
    if (c.querySelector('[style]')) bad.style.push(slug);
    const fid = B.w.CY.ficheOf(id), mm = m.querySelector('.c-ar-mm a');
    if (fid ? !(mm && mm.getAttribute('href') === '#' + fid) : mm) bad.mm.push(slug);
  }
  ok(!bad.h1.length, `1 ${lang} 16 articles : un h1 (titre), fil d'Ariane, chapô ${bad.h1.join(', ')}`);
  ok(!bad.meta.length, `1 ${lang} fiche d'identité : type (lot 5 de la V3), thème F3, niveau, durée (mots ÷ 220) ${bad.meta.join(', ')}`);
  ok(!bad.dates.length, `1 ${lang} « Publié le » (champ pub), « Mis à jour le » seulement avec un champ maj (aucun aujourd'hui) ${bad.dates.join(', ')}`);
  ok(!bad.toc.length, `1 ${lang} sommaire : une entrée par intertitre, avant le texte, ouvert à partir de 1200 px ${bad.toc.join(', ')}`);
  ok(!bad.ess.length && !bad.warn.length && !bad.def.length, `1 ${lang} encadrés : L'essentiel en tête, Attention (intertitre qui l'annonce), Définition du 1er terme (texte du glossaire) ${[...bad.ess, ...bad.warn, ...bad.def].join(', ')}`);
  ok(!bad.cta.length, `1 ${lang} « À essayer » : la seule action principale de la page, vers une route qui existe ${bad.cta.join(', ')}`);
  ok(!bad.src.length, `1 ${lang} sources : autant que dans le fichier de l'article, aucune date de consultation inventée ${bad.src.join(', ')}`);
  ok(!bad.qz.length && !bad.mm.length, `1 ${lang} quiz (3 questions) et lien vers la fiche mémo de l'article quand elle existe ${[...bad.qz, ...bad.mm].join(', ')}`);
  ok(!bad.rel.length && !bad.pg.length, `1 ${lang} contenus liés du même thème, Précédent / Suivant dans le thème ${[...bad.rel, ...bad.pg].join(', ')}`);
  ok(!bad.text.length, `1 ${lang} texte du corps identique à articles/${lang}/<slug>.js ${bad.text.join(', ')}`);
  ok(!bad.lvl.length && !bad.style.length, `1 ${lang} titres sans saut de niveau, aucun attribut style ${[...bad.lvl, ...bad.style].join(', ')}`);
  /* sous 1200 px : sommaire replié, toujours avant le texte */
  const M = await boot(lang, 'article-passkeys-mfa', { wide: false });
  const tc = M.$('#main details.c-ar-toc');
  ok(tc && !tc.open && !M.errors.length, `1 ${lang} mobile : sommaire replié au-dessus du texte ${M.errors.join(' ').slice(0, 120)}`);
  if (lang === 'fr') {
    const a = M.$('#main .c-ar-toc a[data-to]'); click(M.w, a);
    ok(M.w.location.hash === '#article-passkeys-mfa/' + a.dataset.to && !tc.open && a.getAttribute('aria-current') === 'location', '1 fr un clic dans le sommaire : adresse de la section, section en cours, sommaire refermé sur mobile');
  }
}
ok(ARTS.every(a => tocIds['fr' + a.slug] === tocIds['en' + a.slug]), '1 ancres des sections identiques en FR et en EN');

/* ====================================================================== 2. largeur de lecture */
{
  /* lot 5 de la V3 : colonne de lecture .c-ar-corps (v3/lire.css) dans .cc-prose (v3/base.css, --fs-corps de v3/tokens.css) */
  const A = rulesOf(['v3/base.css', 'v3/lire.css']), body = A.find(r => /^\.v3 \.c-ar-corps$/.test(r.sel) && r.props['max-inline-size']), pr = A.find(r => /^\.v3 \.cc-prose$/.test(r.sel) && r.props['font-size']);
  const fs17 = parseFloat((/--fs-corps:\s*([\d.]+)rem/.exec(rd('v3/tokens.css')) || [])[1]) * 16;
  ok(body && body.props['max-inline-size'][0] === '34em' && pr && pr.props['font-size'][0] === 'var(--fs-corps)' && fs17 === 17, `2 colonne de lecture : max-inline-size ${body && body.props['max-inline-size'][0]} sur un corps de ${fs17} px (${body ? 34 * fs17 : '?'} px)`);
  const wid = A.filter(r => /c-ar-(corps|body)/.test(r.sel) && !/::?(before|after)/.test(r.sel) && /\b(p|li|ul|ol)\b/.test(r.sel) && (r.props['max-width'] || r.props.width || r.props['max-inline-size'] || r.props['inline-size']));
  ok(!wid.length, `2 aucun paragraphe ni liste plus large que la colonne ${wid.map(r => r.sel).join(', ')}`);
  if (!INTER) note('2 chasses d\'Inter illisibles (hmtx transformée) : estimation sautée');
  else {
    const per = [];
    for (const [lang, L] of [['fr', ARTS], ['en', ARTS_EN]]) for (const a of L) { const avg = INTER(plainOf(a.corps)); per.push([lang + ' ' + a.slug, 34 / avg]); }
    const out = per.filter(([, c]) => c < 65 || c > 75), lo = Math.min(...per.map(p => p[1])), hi = Math.max(...per.map(p => p[1]));
    ok(!out.length && per.length === 32, `2 ESTIMATION : ${lo.toFixed(1)} à ${hi.toFixed(1)} caractères par ligne sur les 32 articles (chasses d'Inter, 34 em), cible 65 à 75 ${out.map(o => `${o[0]} ${o[1].toFixed(1)}`).join(', ')}`);
  }
}

/* ====================================================================== 3. aucune police mono dans l'en-tête (ni le corps) */
{
  /* lot 5 de la V3 : polices de la charte V3 (v3/base.css) : texte en --font-texte (Inter), titres h1 et h2 et citations en --font-titre (serif) ; aucune mono */
  const R = rulesOf(SHELL_CSS.concat(['v3/lire.css'])), bad = [];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'article-faux-conseiller-bancaire');
    const hd = B.$('#main .c-ar-hd'), els = [hd, ...hd.querySelectorAll('*')].filter(e => !e.closest('svg'));
    for (const width of [390, 1280]) for (const e of els) {
      const [v] = famOf(R, e, width), want = e.matches('h1') ? 'var(--font-titre)' : 'var(--font-texte)';
      if (v !== want) bad.push(`${lang} ${width} ${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).split(' ')[0] : ''} : ${v || '(aucune)'}`);
    }
    for (const e of [...B.$$('#main .c-ar-corps :is(p, li, h2, strong, blockquote)')].slice(0, 40)) { const [v] = famOf(R, e, 1280), want = e.matches('h2, blockquote') ? 'var(--font-titre)' : 'var(--font-texte)'; if (v !== want) bad.push(`${lang} corps ${e.tagName.toLowerCase()} : ${v}`); }
  }
  ok(!bad.length, `3 en-tête et corps : Inter (--font-texte), titres et citations en serif (--font-titre), aucune police mono, à 390 et 1280 px ${[...new Set(bad)].slice(0, 6).join(' | ')}`);
}

/* ====================================================================== 4. fiches mémo */
const MEMO_IDS = ['fiche-faux-message', 'fiche-mots-de-passe', 'fiche-double-authentification', 'fiche-sauvegardes', 'fiche-compte-pirate', 'fiche-assistant-ia'];
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'fiches'), bad = [];
  ok(B.$$('#main .cc-feuillets > li').length === 6 && !B.errors.length, `4 ${lang} #fiches : 6 feuillets (lot 5 de la V3, v3/bibliotheque.js)`);
  for (const id of MEMO_IDS) {
    await B.go(id);
    const m = B.$('#main'), hd = m.querySelector('.c-mm header.c-ar-hd'), F = B.w.CY.FICHE(id), li = hd ? [...hd.querySelectorAll('.c-ar-meta > div > dd')].map(txt) : [];
    const okk = hd && m.querySelectorAll('h1').length === 1 && txt(hd.querySelector('h1')) === norm(F.t) && li[0] === W[lang].fiche && li[1] === B.w.CY.t('TH')[F.th] && li[2] === B.w.CY.LV(F.lv) && /\d+ min$/.test(li[3] || '')
      && m.querySelectorAll('.c-cta').length === 1 && txt(m.querySelector('.c-cta')) === W[lang].print && m.querySelectorAll('.mm-b').length >= 2 && !jumps(m).length && !m.querySelector('[style]');
    if (!okk) bad.push(`${id} [${li.join(' | ')}]`);
  }
  ok(!bad.length && !B.errors.length, `4 ${lang} 6 fiches : en-tête V3 (fiche d'identité : Fiche mémo, thème, niveau, durée), un h1, une seule action principale (imprimer) ${bad.join(', ')} ${B.errors.join(' ').slice(0, 120)}`);
  const other = lang === 'fr' ? 'memo-en.js' : 'memo-fr.js';
  ok(B.has('memo-' + lang + '.js') && !B.has(other) && B.has('v3/lire.css') && !B.has('v2/fiche.css') && !B.has('pro.css'), `4 ${lang} textes des fiches dans la seule langue affichée (memo-${lang}.js), feuille v3/lire.css (lot 5 de la V3)`);
}

/* ====================================================================== 5. glossaire */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'glossaire'), m = B.$('#main'), E = [...m.querySelectorAll('.c-gl-e')], G = B.w.CY.GLOSSARY.items();
  const chips = [...m.querySelectorAll('.c-gl-chip')], counts = chips.map(c => +txt(c.querySelector('.c-gl-c')));
  const sum = E.length === G.length && chips[0] && chips[0].dataset.th === 'all' && counts[0] === E.length && chips.slice(1).every((c, i) => counts[i + 1] === E.filter(e => e.dataset.th === c.dataset.th).length);
  ok(m.querySelectorAll('h1').length === 1 && m.querySelector('.c-gl input#gl-q') && sum && m.querySelectorAll('.c-gl-idx a').length >= 10 && !B.errors.length && !jumps(m).length, `5 ${lang} glossaire : un h1, recherche, ${chips.length - 1} filtres par thème aux compteurs justes, index A-Z, ${E.length} cartes (${G.length} termes)`);
  const ch = chips[2]; click(B.w, ch); await sleep(30);
  const vis = E.filter(e => !e.hidden);
  const okF = ch.getAttribute('aria-pressed') === 'true' && vis.length === counts[2] && vis.every(e => e.dataset.th === ch.dataset.th) && txt(m.querySelector('#gl-count')).startsWith(String(counts[2]));
  const q = m.querySelector('#gl-q'); click(B.w, chips[0]); q.value = 'phishing'; q.dispatchEvent(new B.w.Event('input')); await sleep(20);
  ok(okF && E.filter(e => !e.hidden).length >= 1 && E.filter(e => !e.hidden).length < E.length, `5 ${lang} filtre par thème et recherche : la liste et le compteur suivent`);
  ok(!B.has('glossaire-art.js') && !B.has('article.js') && B.has('v3/lire.css'), `5 ${lang} #glossaire : ni le code des articles (glossaire-art.js, article.js) ; v3/lire.css (lot 5 de la V3)`);
}

/* ====================================================================== 6. cohérence « Compte piraté » : 8 gestes */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'article-compte-pirate-premiere-heure');
  const steps = B.$$('#main .c-ar-corps ol.steps > li'), pre0 = txt(B.$$('#main .c-ar-corps h2')[0]);
  await B.go('fiche-compte-pirate');
  const fno = B.$$('#main .mm-no'), fpre = B.$('#main .mm-b-pre'), ft = txt(B.$('#main h1'));
  await B.go('aide');
  const sec = B.$('#aide-compte'), ag = sec ? sec.querySelectorAll('.c-ai-g > li') : [], apre = sec && sec.querySelector('.c-ai-pre');
  ok(steps.length === 8 && fno.length === 8 && ag.length === 8 && /\b8\b/.test(ft) && txt(sec.querySelector('.c-ai-n')) === W[lang].aideN
    && fpre && apre && txt(apre).startsWith(pre0), `6 ${lang} 8 gestes partout (article ${steps.length}, fiche ${fno.length}, Aide ${ag.length} « ${txt(sec && sec.querySelector('.c-ai-n'))} »), titre de la fiche « ${ft} », même préalable (« ${pre0} ») dans la fiche et l'Aide`);
}
{
  const files = ['memo-fr.js', 'memo-en.js', 'v2/fiches.js', 'aide.js', 'article.js', 'data.js', 'data-en.js'].map(rd).join('\n');
  ok(!/\b10 (gestes|steps)\b/i.test(files) && /les 8 gestes dans l’ordre/.test(rd('memo-fr.js')) && /the 8 steps in order/.test(rd('memo-en.js')) && (rd('v2/fiches.js').match(/8 gestes|8 steps/g) || []).length === 2, '6 plus aucun « 10 gestes / 10 steps » ; titres de la fiche en « 8 » (memo-fr.js, memo-en.js, v2/fiches.js)');
}

/* ====================================================================== 7. accueil : univers et contraste des accents */
/* lot 4 de la V3 (V3-21) : les trois portes deviennent deux univers (Comprendre, Pratiquer) ; les durées des aperçus d'outils et de jeux
   (v3/visuels.js) sont comparées aux fiches F3 par qa/v3-accueil-check.mjs. Reste ici : l'univers de chaque porte et le contraste. */
{
  const bad = [];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'accueil'), doors = B.$$('#main .cc-acc-portes > .cc-porte');
    if (doors.map(d => d.dataset.univers).join() !== 'comprendre,pratiquer') bad.push(`${lang} univers des portes : ${doors.map(d => d.dataset.univers).join()}`);
    for (const [T, th] of [[LIGHT, 'clair'], [DARK, 'sombre']]) for (const sp of ['violet', 'teal']) { const surf = col(res(T, '--surface')), r = cr(col(res(T, `--${sp}-text`), surf), surf); if (r < 4.5) bad.push(`${th} ${sp} ${r.toFixed(2)}`); }
  }
  ok(!bad.length, `7 accueil : deux univers (Comprendre, Pratiquer), accents de contraste ≥ 4,5:1 sur la carte, clair et sombre ${bad.join(' | ')}`);
}

/* ====================================================================== 8. pages statiques */
{
  const bad = [];
  for (const lang of ['fr', 'en']) {
    for (const a of ARTS) {
      const f = path.join(ROOT, lang, 'article-' + a.slug, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${lang}/${a.slug} absente`); continue; }
      const h = fs.readFileSync(f, 'utf8'), D = new JSDOM(h).window.document, m = D.querySelector('main');
      const okk = D.querySelectorAll('h1').length === 1 && m.querySelector('.c-ar-hd .c-ar-meta .c-ar-fmt') && m.querySelector('.c-ar-meta time') && m.querySelector('.c-co-ess li') && m.querySelector('.c-ar-src li') && m.querySelector('.c-ar-rel') && m.querySelector('nav.c-ar-pg')
        && (m.querySelectorAll('.c-ar-corps h2').length < 3 || m.querySelector('details.c-ar-toc a[href^="#s-"]')) && !m.querySelector('button, input, form, .qz, .art-share') && D.querySelectorAll('script:not([type="application/ld+json"])').length === 1
        && /v3\/lire\.css/.test(h) && !/v2\/(lire|article)\.css/.test(h) && !/labo\.css/.test(h) && !m.querySelector('[aria-current="location"], [data-rich]');
      if (!okk) bad.push(`${lang}/${a.slug}`);
    }
    for (const id of [...MEMO_IDS, 'glossaire']) {
      const f = path.join(ROOT, lang, id, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${lang}/${id} absente`); continue; }
      const h = fs.readFileSync(f, 'utf8'), D = new JSDOM(h).window.document, m = D.querySelector('main');
      const okk = D.querySelectorAll('h1').length === 1 && m.querySelector('.c-ar-hd') && /v3\/lire\.css/.test(h) && !m.querySelector('button, input, form') && (id === 'glossaire' ? m.querySelectorAll('.c-gl-e').length > 50 && m.querySelector('.c-gl-idx') : m.querySelector('.c-ar-meta dd') && m.querySelectorAll('.mm-b').length >= 2 && !/v2\/fiche\.css/.test(h)); /* lot 5 de la V3 : v3/lire.css remplace v2/fiche.css */
      if (!okk) bad.push(`${lang}/${id}`);
    }
  }
  ok(!bad.length, `8 pages statiques fr/ et en/ : 16 articles (métadonnées, sommaire, encadrés, sources, liens, sans quiz ni bouton), 6 fiches, glossaire ${bad.join(', ')}`);
}

/* ====================================================================== 9. accessibilité */
{
  const LOT = ['v2/lire.css', 'v2/article.css', 'v2/fiche.css'], CSS = LOT.map(rd).join('\n');
  ok(!/@keyframes|\banimation\s*:/.test(CSS) && [...CSS.matchAll(/transition:\s*([^;]+);/g)].every(m => m[1].trim() === 'none' || /var\(--t-(court|moyen)\)/.test(m[1]) && !/\d+m?s/.test(m[1].replace(/var\([^)]*\)/g, ''))), '9 aucune animation ; transitions sur les jetons de durée (0 ms sous « réduire les animations »)');
  const R = rulesOf(LOT), tgt = [/\.c-ar-toc a$/, /\.c-ar-toc summary$/, /\.c-ar-lnk$/, /\.c-gl-chip$/, /\.c-gl-idx a$/, /\.mm-more a$/, /\.qz-o$/, /\.c-ar-pg a$/, /\.c-gl-x$/];
  const low = tgt.filter(re => !R.some(r => re.test(r.sel) && /var\(--(cible|h-ctl-lg)\)/.test(((r.props['min-height'] || r.props.height || [''])[0]))));
  ok(!low.length, `9 cibles de 44 px au moins (sommaire, liens, filtres, index, réponses du quiz, Précédent / Suivant, fermeture de bulle) ${low.map(String).join(', ')}`);
  ok(R.every(r => /(^|[\s(])\.v2\b|\.c-[\w-]+/.test(r.sel)), '9 règles des feuilles du lot sous .v2 ou une classe c-…');
  const bad = [];
  for (const [th, T] of [['clair', LIGHT], ['sombre', DARK]]) for (const sp of ['violet']) {
    const S = Object.assign({}, T, { '--accent': T[`--${sp}-text`], '--accent-soft': T[`--${sp}-soft`] });
    const surf = col(res(S, '--surface')), C = (k, under) => col(res(S, k), under || surf);
    const pairs = [['--text', '--bg-2'], ['--text-2', '--bg-2'], ['--text', '--accent-soft'], ['--accent', '--accent-soft'], ['--accent', '--bg-2'], ['--text', '--warn-bg'], ['--warn', '--warn-bg'], ['--ok', '--ok-bg'], ['--danger', '--danger-bg'], ['--text-2', '--surface'], ['--text-2', '--bg-3'], ['--bg', '--text']];
    for (const [f, b] of pairs) { const bg = C(b), r = cr(C(f, bg), bg); if (r < 4.5) bad.push(`${th} ${f} sur ${b} ${r.toFixed(2)}`); }
  }
  ok(!bad.length, `9 contrastes AA des textes des encadrés, du quiz, des puces et des filtres (clair, sombre) ${bad.join(' | ')}`);
}

/* ====================================================================== 10. poids */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  return gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0);
}
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length, base = weigh(dir);
  const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      k += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); } }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
/* valeurs de 07e77b5 (lot F4) mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [102283, 133614], aide: [115251, 146582], debuter: [117211, 148542], articles: [119744, 150926], 'article-reperer-phishing': [173668, 203679], 'article-compte-pirate-premiere-heure': [173668, 203679], fiches: [130047, 161229], 'fiche-faux-message': [120761, 152092], 'fiche-compte-pirate': [120761, 152092], glossaire: [123906, 154656], outils: [119744, 150926], 'outil-vulns': [151079, 177351], 'outil-mdp': [127036, 158367], jeux: [119744, 150926], 'jeu-phishing': [132060, 158332], 'jeu-serpent': [120068, 151399], kit: [119378, 150709], contact: [114192, 145523] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f5-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note(`10 ${BASE} indisponible dans l'historique : valeurs notées`);
  const after = opener(ROOT), heavier = [], line = [];
  for (const r of Object.keys(FALLBACK)) for (const [i, l] of ['fr', 'en'].entries()) {
    const b = before ? before(r, l) : FALLBACK[r][i], a = after(r, l);
    if (a > b) heavier.push(`${r} ${l} +${a - b}`);
    if (l === 'fr') line.push(`${r} ${b} → ${a} (${a - b >= 0 ? '+' : ''}${a - b})`);
  }
  ok(!heavier.length, `10 aucune page plus lourde qu'en ${BASE} (gzip, FR et EN, ${Object.keys(FALLBACK).length} pages) ${heavier.join(', ')}`);
  note('10 FR : ' + line.join(' ; '));
  const art = r => (before ? before(r, 'fr') : FALLBACK[r][0]) - after(r, 'fr');
  ok(art('article-reperer-phishing') > 2000, `10 page d'article plus légère : −${art('article-reperer-phishing')} o en FR (labo.css et memo.js plus chargés ; gabarit hors d'app.js)`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. routes, version, contenu du lot, CSP */
{
  const ROUTES = ['accueil', 'debuter', 'aide', 'articles', 'article-reperer-phishing', 'article-passkeys-mfa', 'article-faux-conseiller-bancaire', 'article-mettre-a-jour-ses-appareils', 'fiches', 'fiche-faux-message', 'fiche-compte-pirate',
    'glossaire', 'outils', 'outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-risques', 'outil-plan', 'outil-labo', 'jeux', 'jeux-pedagogiques', 'jeu-phishing', 'jeu-triage', 'jeu-ia', 'jeu-serpent',
    'jeu-cesar', 'a-propos', 'contact', 'confidentialite', 'kit', 'article-qui-n-existe-pas', 'page-qui-n-existe-pas'];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'accueil'), bad = [];
    for (const r of ROUTES) { const e0 = B.errors.length; await B.go(r); if (B.errors.length > e0 || B.$$('#main h1').length !== 1 || B.$('#main .oops')) bad.push(`${r} (${B.errors.slice(e0).join(' ').slice(0, 120)})`); }
    ok(!bad.length && !B.net.some(u => !u.startsWith('local ')), `11 ${lang} ${ROUTES.length} routes : aucune erreur JS, un h1 chacune, aucune requête hors du site ${bad.join(', ')}`);
    /* l'article n'a plus besoin de memo.js ni de labo.css */
    const A = await boot(lang, 'article-reperer-phishing');
    ok(!A.has('memo.js') && !A.has('labo.css') && A.has('v3/lire.css') && !A.has('v2/article.css') && A.has('glossaire-art.js'), `11 ${lang} un article charge v3/lire.css (lot 5 de la V3) et glossaire-art.js, ni memo.js ni labo.css`);
  }
  const vs = h => [...h.matchAll(/\?v=(\d+)/g)].map(m => m[1]), nf = rd('404.html');
  ok(vs(idx).length > 60 && vs(idx).every(v => v === VER) && vs(nf).length > 0 && vs(nf).every(v => v === VER), `11 ?v=${VER} partout dans index.html (${vs(idx).length}) et 404.html (${vs(nf).length})`);
  const LOT = ['app.js', 'article.js', 'memo.js', 'memo-fr.js', 'memo-en.js', 'glossaire.js', 'glossaire-art.js', 'aide.js', 'v2/fiches.js', 'v2/lire.css', 'v2/article.css', 'v2/fiche.css'].map(rd).join('\n')
    /* phase 2 (mission du propriétaire) : seule la signature AYS du pied de page est admise, par son nom accessible (aysL, app.js) */
    .replace(/aysL:'(Signature AYS|AYS signature)'/g, '');
  ok(!/\bAYS\b/.test(LOT) && !/\d+[,.]\d{2}\s*(\$|€)|\b(tarif|prix|price)\b/i.test(LOT) && !/google-analytics|gtag\(|matomo|plausible|hotjar|sendBeacon\(/i.test(LOT), '11 ni « AYS », ni prix, ni traceur dans les fichiers du lot');
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`) && !/<script>(?!<\/script>)/.test(idx) && !/<script[^>]+src="https?:/.test(idx), '11 CSP inchangée, aucun script en ligne ni externe');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
