/* Contrôle du lot R4 (refonte M4 : gabarit de lecture et registre labo, labo.css) ; lot F5 : gabarit remplacé par le modèle v2, voir plus bas.
   Usage : node qa/r4-check.mjs <dossier du site>
   1. chaque article FR et EN : un seul h1, niveaux de titres sans saut, en-tête (fil d'Ariane, « Comprendre · Article »,
      catégorie, temps de lecture, date), sommaire (une entrée par intertitre, ancres #article-…/s-… identiques en FR et EN),
      « L'essentiel », « À essayer », sources, quiz, termes du glossaire cliquables, un seul bouton principal, aucun style en ligne
   2. aucun texte d'article modifié : le texte affiché du corps, de « L'essentiel » et des sources est celui de data.js,
      data-en.js et extras.js ; ces fichiers sont identiques à main 7b3b6c2 quand l'historique est disponible
   3. labo.css : jamais sur l'accueil ni sur une autre page que les articles ; chargée avec article.js (article-*),
      liée aux pages statiques d'article ; pas d'italique, pas d'adresse externe, pas de contour de focus retiré,
      mouvement par les jetons (réduit sous prefers-reduced-motion), Instrument Serif ≥ 22 px
   4. contrastes effectifs (cascade réelle : feuilles de l'accueil + labo.css) de chaque élément du gabarit et des encadrés,
      dans Nuit, Jour, Terminal et Auto (clair et sombre), à 390 et 1280 px ; texte des zones labo aussi contre le quadrillage ;
      orange réservé au bouton principal ; tableaux avec légende et en-têtes
   5. pages statiques fr/ et en/ des articles : lisibles sans JavaScript (même structure, sommaire en <details>, ancres
      identiques à main 7b3b6c2 quand l'historique est disponible, labo.css liée, ni script ni bouton ni quiz)
   6. poids : accueil pas plus lourd qu'avant le lot ; ouverture d'un article dans le budget annoncé, par langue
      (lot R5-b : quiz et glossaire séparés par langue, data-lang ; FR = modules sans data-lang + ceux en fr ;
      EN = modules sans data-lang + ceux en en + data-en.js, les textes anglais du site)
   Le moteur CSS (sections marquées « repris de r1-check ») est celui de qa/r1-check.mjs et qa/r3-check.mjs. */
import { ROOT as SITE_ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import zlib from 'zlib';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');
import fs from 'fs'; import path from 'path';

/* ---------------------------------------------------------------- repris de r1-check : moteur CSS minimal */
const ROOT = SITE_ROOT;
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0, warn = 0;
/* états forcés (survol, focus) : la pseudo-classe est retirée du sélecteur avant le test, comme si l'état était actif */
const forced = (sel, ctx) => ctx && ctx.state ? sel.replace(/:(hover|focus-visible|focus-within|focus)(?![\w-])/g, (m, k) => ctx.state.includes(k) ? ':not(#zz-aucun)' : m) : sel; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => { console.log('· ' + m); };

/* ====================================================================== moteur CSS minimal */
const SHELL = ['v3/tokens.css', 'tokens.css', 'ui.css', 'style.css', 'pro.css', 'pwa.css'];   /* lot 3 de la V3 : jetons V3 (seule source des valeurs, la couche v1 en alias), retours.css retirée */
const MODULES = fs.readdirSync(ROOT).filter(f => f.endsWith('.css') && !SHELL.includes(f) && f !== 'static.css').sort();
function splitTop(s, sep) {            // découpe au niveau 0 des parenthèses
  const out = []; let d = 0, cur = '', q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') d++; else if (ch === ')') d--;
    if (d === 0 && (sep === ' ' ? /\s/.test(ch) : ch === sep)) { if (cur.trim() || sep !== ' ') out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(x => sep !== ' ' || x);
}
function specificity(sel) {
  let a = 0, b = 0, c = 0, s = sel;
  s = s.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '');
  s = s.replace(/:(is|not|has)\(((?:[^()]|\([^()]*\))*)\)/g, (m, k, inner) => {
    const best = splitTop(inner, ',').map(specificity).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]).pop() || [0, 0, 0];
    a += best[0]; b += best[1]; c += best[2]; return '';
  });
  s = s.replace(/::[\w-]+(\([^)]*\))?/g, () => { c++; return ''; });
  s = s.replace(/#[\w-]+/g, () => { a++; return ''; });
  s = s.replace(/\.[\w-]+|\[[^\]]*\]|:[\w-]+(\([^)]*\))?/g, () => { b++; return ''; });
  s.replace(/(^|[\s>+~])([a-zA-Z][\w-]*)/g, () => { c++; return ''; });
  return [a, b, c];
}
const cmpSpec = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
/* condition de média : ctx = { width, scheme, print } */
function mediaOk(text, ctx) {
  if (!text) return true;
  return splitTop(text, ',').some(q => {
    q = q.trim().toLowerCase().replace(/^only\s+/, '');
    let neg = false; if (q.startsWith('not ')) { neg = true; q = q.slice(4); }
    const parts = q.split(/\s+and\s+/);
    const r = parts.every(p => {
      p = p.trim();
      if (p === 'screen' || p === 'all') return true;
      if (p === 'print' || p === 'speech') return false;
      const m = /^\(\s*([\w-]+)\s*(?::\s*([^)]+))?\)$/.exec(p);
      if (!m) return true;
      const [, f, v0] = m, v = (v0 || '').trim();
      const px = x => parseFloat(x) * (/em$/.test(x) ? 16 : 1);
      switch (f) {
        case 'max-width': return ctx.width <= px(v);
        case 'min-width': return ctx.width >= px(v);
        case 'max-height': return true; case 'min-height': return true;
        case 'hover': return v === 'hover' ? ctx.width >= 1024 : ctx.width < 1024;
        case 'any-hover': return v === 'hover' ? ctx.width >= 1024 : ctx.width < 1024;
        case 'pointer': case 'any-pointer': return v === 'fine' ? ctx.width >= 1024 : v === 'coarse' ? ctx.width < 1024 : true;
        case 'prefers-color-scheme': return v === (ctx.scheme || 'dark');
        case 'prefers-reduced-motion': return v === 'no-preference';
        case 'forced-colors': return v === 'none';
        case 'prefers-contrast': return v === 'no-preference';
        case 'orientation': return v === 'portrait' ? ctx.width < 768 : ctx.width >= 768;
        default: return true;
      }
    });
    return neg ? !r : r;
  });
}
/* lit une feuille et rend des entrées { sel, spec, order, media[], props } */
let ORDER = 0;
function loadSheet(file, entries, custom) {
  const text = rd(file);
  const sheet = cssom.parse(text);
  const walk = (rules, media) => {
    for (const r of rules) {
      if (r.type === 4 /* media */) walk(r.cssRules, [...media, r.media.mediaText]);
      else if (r.type === 12 /* supports */) walk(r.cssRules, media);
      else if (r.constructor && r.constructor.name === 'CSSContainerRule') walk(r.cssRules, [...media, 'container:' + (r.containerText || r.conditionText || '')]);
      else if (r.type === 1 /* style */) {
        const props = {};
        for (let i = 0; i < r.style.length; i++) { const k = r.style[i]; props[k] = r.style.getPropertyValue(k).trim(); }
        if (!Object.keys(props).length) continue;
        for (const sel of splitTop(r.selectorText, ',')) {
          const e = { file, sel, spec: specificity(sel), order: ORDER++, media, props };
          entries.push(e);
          if (custom && Object.keys(props).some(k => k.startsWith('--'))) custom.push(e);
        }
      } else if (r.cssRules) walk(r.cssRules, media);
    }
  };
  walk(sheet.cssRules, []);
}
function medOk(e, ctx) {
  return e.media.every(m => m.startsWith('container:') ? containerOk(m.slice(10), ctx) : mediaOk(m, ctx));
}
function containerOk(t, ctx) {
  const w = ctx.width * .9;
  const m = /(max|min)-width\s*:\s*([\d.]+)px/.exec(t) || /width\s*([<>]=?)\s*([\d.]+)px/.exec(t);
  if (!m) return true;
  if (m[1] === 'max' || m[1] === '<' || m[1] === '<=') return w <= +m[2];
  return w >= +m[2];
}
/* ---- jetons du :root pour un contexte de thème ---- */
function rootVars(entries, docEl, ctx) {
  const won = {};
  for (const e of entries) {
    if (!medOk(e, ctx)) continue;
    const sel = e.sel.trim();
    if (!/^(:root|html)/.test(sel) || /[\s>+~]/.test(sel.replace(/\([^)]*\)/g, ''))) continue;
    let m = false; try { m = docEl.matches(sel); } catch { m = false; }
    if (!m) continue;
    for (const [k, v] of Object.entries(e.props)) {
      if (!k.startsWith('--')) continue;
      const cur = won[k];
      if (!cur || cmpSpec(e.spec, cur.spec) > 0 || (cmpSpec(e.spec, cur.spec) === 0 && e.order > cur.order)) won[k] = { v, spec: e.spec, order: e.order };
    }
  }
  const out = {}; for (const k in won) out[k] = won[k].v; return out;
}
function resolveVars(v, vars, depth = 0, local = {}) {
  if (depth > 30) return 'CYCLE';
  return v.replace(/var\(\s*(--[\w-]+)\s*(?:,((?:[^()]|\([^()]*\))*))?\)/g, (m, k, fb) => {
    const x = local[k] ?? vars[k];
    if (x !== undefined) return resolveVars(x, vars, depth + 1, local);
    return fb !== undefined ? resolveVars(fb.trim(), vars, depth + 1, local) : 'UNSET';
  });
}
/* ---- couleurs ---- */
const NAMED = { transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1], red: [255, 0, 0, 1] };
function parseColor(s) {
  s = (s || '').trim().toLowerCase();
  if (NAMED[s]) return NAMED[s];
  let m;
  if ((m = /^#([0-9a-f]{3,8})$/.exec(s))) {
    let h = m[1]; if (h.length <= 4) h = [...h].map(x => x + x).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
  }
  if ((m = /^rgba?\((.*)\)$/.exec(s))) {
    const p = m[1].replace('/', ' ').split(/[\s,]+/).filter(Boolean).map(x => x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x));
    return [p[0], p[1], p[2], p[3] === undefined ? 1 : p[3]];
  }
  if ((m = /^color-mix\(\s*in\s+srgb\s*,(.*)\)$/.exec(s))) {
    const [A, B] = splitTop(m[1], ',');
    const pc = x => { const mm = /^(.*?)\s+([\d.]+)%$/.exec(x.trim()); return mm ? [mm[1], parseFloat(mm[2]) / 100] : [x.trim(), null]; };
    let [ca, pa] = pc(A), [cb, pb] = pc(B);
    if (pa === null && pb === null) { pa = .5; pb = .5; } else if (pa === null) pa = 1 - pb; else if (pb === null) pb = 1 - pa;
    const a = parseColor(ca), b = parseColor(cb); if (!a || !b) return null;
    const sum = pa + pb, wa = pa / sum, wb = pb / sum;
    const alpha = a[3] * wa + b[3] * wb;
    if (alpha === 0) return [0, 0, 0, 0];
    const ch = i => (a[i] * a[3] * wa + b[i] * b[3] * wb) / alpha;
    return [ch(0), ch(1), ch(2), alpha * Math.min(1, sum)];
  }
  return null;
}
const over = (fg, bg) => { const a = fg[3]; return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]; };
const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

/* ---- longueurs ---- */
function evalLen(expr, env) {   // env: { width, parent(px), cq }
  const src = expr.trim(); let i = 0;
  const ws = () => { while (/\s/.test(src[i] || '')) i++; };
  function atom() {
    ws();
    if (src[i] === '(') { i++; const v = sum(); ws(); i++; return v; }
    const fm = /^(clamp|min|max|calc)\(/.exec(src.slice(i));
    if (fm) {
      i += fm[0].length; const args = [];
      for (;;) { args.push(sum()); ws(); if (src[i] === ',') { i++; continue; } i++; break; }
      if (fm[1] === 'calc') return args[0];
      if (fm[1] === 'min') return Math.min(...args);
      if (fm[1] === 'max') return Math.max(...args);
      return Math.min(Math.max(args[0], args[1]), args[2]);
    }
    const m = /^(-?[\d.]+)(px|rem|em|%|vw|vh|vmin|cqi|cqw|pt|ch)?/.exec(src.slice(i));
    if (!m) throw new Error('longueur illisible : ' + src);
    i += m[0].length; const n = parseFloat(m[1]);
    switch (m[2]) {
      case 'px': return n; case 'rem': return n * 16; case 'em': return n * env.parent; case '%': return n * env.parent / 100;
      case 'vw': return n * env.width / 100; case 'vh': return n * 8; case 'vmin': return n * Math.min(env.width, 800) / 100;
      case 'cqi': case 'cqw': return n * env.cq / 100; case 'pt': return n * 4 / 3; case 'ch': return n * env.parent * .5;
      default: return n;
    }
  }
  function prod() { let v = atom(); for (;;) { ws(); const c = src[i]; if (c === '*') { i++; v *= atom(); } else if (c === '/') { i++; v /= atom(); } else return v; } }
  function sum() { let v = prod(); for (;;) { ws(); const c = src[i]; if ((c === '+' || c === '-') && /\s/.test(src[i - 1] || ' ')) { i++; v += prod(); } else if (c === '+' || c === '-') { i++; v += c === '+' ? prod() : -prod(); } else return v; } }
  return sum();
}
const KEYWORD_SIZE = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32, inherit: null, initial: 16 };
/* découpe la propriété font : rend { size, family } (chaînes) */
function parseFont(v) {
  if (/^(inherit|initial|unset|caption|icon|menu|message-box|small-caption|status-bar)$/.test(v.trim())) return {};
  const toks = splitTop(v, ' ');
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k].split(/\/(?![^(]*\))/)[0];
    if (/^(normal|italic|oblique|bold|bolder|lighter|small-caps)$/.test(t) || /^\d+$/.test(t) || /^var\(--fw/.test(t)) continue;
    if (/^([\d.]+(px|rem|em|%|pt|vw|cqi)|(clamp|min|max|calc)\(|var\(--fs|xx?-small|small|medium|large|xx?-large)/.test(t)) return { size: t, family: toks.slice(k + 1).join(' ') };
  }
  return {};
}


/* ---------------------------------------------------------------- repris de r1-check : cascade et couleurs effectives */
const ENTRIES = [], CUSTOM = [];
/* lot R4 : cascade d'une page d'article = feuilles de l'accueil + labo.css ; lot F5 : labo.css et encadres.css supprimées (modèle v2) */
const READING = [...SHELL];
for (const f of READING) loadSheet(f, ENTRIES, CUSTOM);
const vdom = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>');
const V = vdom.window.document;
function themeCtx(theme, scheme = 'dark') {
  if (theme && theme !== 'none') V.documentElement.setAttribute('data-theme', theme); else V.documentElement.removeAttribute('data-theme');
  const vars = rootVars(CUSTOM, V.documentElement, { width: 1280, scheme });
  const get = k => resolveVars(`var(${k})`, vars);
  return { vars, get, col: k => parseColor(get(k)) };
}
const TXT = 4.5, UI = 3;
const THEMES = [['dark', 'Nuit', 'dark'], ['light', 'Jour', 'light'], ['terminal', 'Terminal', 'dark'], ['none', 'Auto (appareil clair)', 'light']];
/* paires portées par les règles réelles : couleur et fond d'éléments types, cascade complète (spécificité, ordre, médias) */
const BY = new Map();                // index par clé du composé de droite
function keyOf(sel) {
  const s = sel.replace(/::?(before|after|placeholder|marker|selection|first-letter|first-line|-webkit-[\w-]+|backdrop)(\([^)]*\))?/g, '');
  const parts = splitTop(s.replace(/\s*([>+~])\s*/g, ' $1 '), ' ').filter(x => !/^[>+~]$/.test(x));
  const last = parts[parts.length - 1] || '*';
  const noParen = last.replace(/\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '');   // [href="#x"] n'est pas un identifiant
  let m;
  if ((m = /\.([\w-]+)/.exec(noParen))) return 'c:' + m[1];
  if ((m = /#([\w-]+)/.exec(noParen))) return 'i:' + m[1];
  if ((m = /^([a-zA-Z][\w-]*)/.exec(noParen))) return 't:' + m[1].toLowerCase();
  return '*';
}
const pseudoOf = sel => (/::?(before|after)\b/.exec(sel) || [])[1] || null;
for (const e of ENTRIES) { const k = keyOf(e.sel); e.key = k; e.pseudo = pseudoOf(e.sel); e.bare = e.sel.replace(/::?(before|after)\b/g, ''); if (!BY.has(k)) BY.set(k, []); BY.get(k).push(e); }
function candidates(el) {
  const out = [...(BY.get('*') || []), ...(BY.get('t:' + el.localName) || [])];
  if (el.id) out.push(...(BY.get('i:' + el.id) || []));
  for (const c of el.classList) out.push(...(BY.get('c:' + c) || []));
  return out;
}
const SHORT = { 'border-bottom-color': ['border-bottom-color', 'border-bottom', 'border-color', 'border'], 'background-color': ['background-color', 'background'], color: ['color'], 'border-color': ['border-color', 'border', 'border-top-color', 'border-top'], 'font-family': ['font-family', 'font'], 'font-size': ['font-size', 'font'], 'box-shadow': ['box-shadow'] };
const better = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; };
/* valeur déclarée gagnante d'une propriété (ou null) */
function declared(el, prop, ctx, pseudo = null) {
  let best = null;
  for (const e of candidates(el)) {
    if (e.pseudo !== pseudo) continue;
    let has = null;
    for (const p of SHORT[prop] || [prop]) if (e.props[p] !== undefined) { has = [p, e.props[p]]; }
    if (!has) continue;
    if (!medOk(e, ctx)) continue;
    let m = false; try { m = el.matches(forced(e.bare, ctx)); } catch { m = false; }
    if (!m) continue;
    const imp = /!important/.test(has[1]);
    const rank = [imp ? 1 : 0, ...e.spec, e.order];
    if (!best || better(rank, best.rank)) best = { rank, p: has[0], v: has[1].replace(/\s*!important/, ''), e };
  }
  return best;
}
/* propriétés personnalisées locales (ex. --o posé sur une carte), héritées, par-dessus celles du :root */
const VMEMO = new WeakMap();
function varsFor(el, rootv, ctx) {
  if (!el || el.nodeType !== 1 || el === el.ownerDocument.documentElement) return rootv;
  let m = VMEMO.get(el); const key = ctx.width + (ctx.scheme || '') + (ctx.state || '') + (el.ownerDocument.documentElement.getAttribute('data-theme') || '');
  if (m && m.key === key && m.root === rootv) return m.v;
  const base = varsFor(el.parentElement, rootv, ctx); const won = {};
  for (const e of candidates(el)) {
    if (e.pseudo) continue;
    const ks = Object.keys(e.props).filter(k => k.startsWith('--')); if (!ks.length) continue;
    if (!medOk(e, ctx)) continue;
    let ok2 = false; try { ok2 = el.matches(forced(e.bare, ctx)); } catch {}
    if (!ok2) continue;
    const rank = [...e.spec, e.order];
    for (const k of ks) if (!won[k] || better(rank, won[k].rank)) won[k] = { rank, v: e.props[k] };
  }
  let v = base;
  if (Object.keys(won).length) { v = Object.create(null); Object.assign(v, base); for (const k in won) v[k] = won[k].v; }
  VMEMO.set(el, { key, root: rootv, v }); return v;
}
function colorFromDecl(d, prop, vars) {
  if (!d) return null;
  let v = resolveVars(d.v, vars);
  if (d.p === 'background' || d.p === 'border' || d.p === 'border-top') {
    const toks = splitTop(v, ' ');
    const c = toks.map(parseColor).filter(Boolean).pop();
    if (/gradient\(/.test(v)) return { gradient: true, color: c };
    return c ? { color: c } : null;
  }
  if (v === 'currentcolor' || v === 'currentColor') return { current: true };
  const c = parseColor(v); return c ? { color: c } : null;
}
function effColor(el, vars, ctx, pseudo) {   // couleur du texte, héritée
  for (let n = el, ps = pseudo; n && n.nodeType === 1; n = n.parentElement, ps = null) {
    const d = declared(n, 'color', ctx, ps); const c = colorFromDecl(d, 'color', varsFor(n, vars, ctx));
    if (d && !c && !/inherit|currentcolor/i.test(d.v)) return null;
    if (c && c.color && !/inherit/.test(d.v)) return c.color;
  }
  return parseColor(resolveVars('var(--text-primary)', vars));
}
function effBg(el, vars, ctx, pseudo) {      // premier fond opaque en remontant
  let acc = null;
  for (let n = el, ps = pseudo; n && n.nodeType === 1; n = n.parentElement, ps = null) {
    const d = declared(n, 'background-color', ctx, ps); const c = colorFromDecl(d, 'bg', varsFor(n, vars, ctx));
    if (c && c.color && c.color[3] > 0) { acc = acc ? over(acc, c.color) : c.color; if (acc[3] >= 1) return acc; }
  }
  const page = parseColor(resolveVars('var(--background)', vars));
  return acc ? over(acc, page) : page;
}


/* ====================================================================== lot R4 */
const html = rd('index.html');
const BASE = '7b3b6c2';   // main avant le lot
const { execFileSync } = await import('child_process');
const atBase = f => { try { return execFileSync('git', ['-C', ROOT, 'show', `${BASE}:${f}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString(); } catch { return null; } };
const norm = s => String(s).replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\s+/g, ' ').trim();
const txt = e => norm(e ? e.textContent : '');
const WANT = {
  fr: { oC: 'Comprendre', type: 'Article', minRead: 'min de lecture', toc: 'Sommaire', prat: 'Pratiquer · À essayer', crumb: 'Fil d’Ariane' },
  en: { oC: 'Understand', type: 'Article', minRead: 'min read', toc: 'Contents', prat: 'Practise · Try it', crumb: 'Breadcrumb' }
};
async function boot(lang) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {};
  if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = rd(m[1]); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, go, errors };
}

/* ====================================================================== lot F5 : gabarit R4 remplacé par le modèle v2
   Le gabarit de lecture du lot R4 (labo.css, encadres.css, en-tête « Comprendre · Article », sommaire à gauche) est remplacé au lot F5
   par le modèle v2 de Lire (article.js, v2/lire.css, v2/article.css) : structure, encadrés, sommaire, polices, contrastes et pages
   statiques sont contrôlés par qa/f5-check.mjs (sections 1, 2, 3, 8, 9). Ici restent : aucun texte d'article modifié depuis main
   7b3b6c2 (2), labo.css et encadres.css supprimées et liées nulle part (3), ancres des sections des pages statiques identiques à
   main 7b3b6c2 (5), poids (6). Les sections 1 et 4 (structure et contrastes du gabarit R4) n'ont plus d'objet. */
note('1 et 4 : gabarit R4 remplacé au lot F5 (modèle v2) : structure et contrastes contrôlés par qa/f5-check.mjs');
{
  const files = ['data.js', 'data-en.js', 'extras.js'], base = files.map(atBase);   /* fichiers de main 7b3b6c2 */
  /* lot F3 : les données des pages de pratique (CYCLE, BACKLOG, PHISH, CHAIN) sont sorties telles quelles de data.js dans data-pratique.js ;
     data.js doit être le début exact de l'ancien fichier (articles inchangés) et ces données s'y retrouver mot pour mot */
  /* lot F6 : data-en.js reçoit à la fin les libellés anglais de l'interface (EN_UI, chargés seulement en anglais) ;
     l'ancien fichier doit en être le début exact (articles inchangés) */
  const same = (f, i) => f === 'data-en.js' ? rd(f).startsWith(base[i]) && /\nconst EN_UI = \{/.test(rd(f).slice(base[i].length)) : f !== 'data.js' ? rd(f) === base[i] : (() => { const cut = base[i].indexOf('\nconst CYCLE = ['); return cut > 0 && rd(f) === base[i].slice(0, cut + 1) && phOut(base[i].slice(cut + 1).trimEnd()); })();
  /* lot F7 : les emails français de « Phishing ou pas ? » (PHISH) sont sortis de data-pratique.js, tels quels, dans game-phish-fr.js */
  const phOut = old => { const m = old.match(/const PHISH = \[\n([\s\S]*?)\n\];\n\n/); return !!m && rd('data-pratique.js').includes(old.replace(m[0], '')) && rd('game-phish-fr.js').includes(m[1]); };
  /* lot 5 de la V3 : corps des articles (data.js, data-en.js), « L'essentiel » et sources (extras.js) sortis tels quels dans
     articles/<langue>/<slug>.js (extras.js supprimé, data.js et data-en.js gardent les métadonnées et un champ « min ») : on compare
     les textes évalués à ceux de main 7b3b6c2 (corps, titres, chapôs, catégories, dates, liens d'outil, « L'essentiel », sources),
     et les données de pratique comme avant (data-pratique.js, game-phish-fr.js) */
  const lot5 = () => {
    const vm = createRequire(import.meta.url)('vm'), pick = A => JSON.stringify(A.map(a => ({ slug: a.slug, pub: a.pub, cat: a.cat, titre: a.titre, chapo: a.chapo, outil: a.outil, corps: a.corps })));
    const run = src => { const c = vm.createContext({}); vm.runInContext('var window = this;' + src + ';this.R = {A: ARTICLES, E: EN.ARTICLES, X: JSON.stringify(EXTRAS)};', c); return c.R; };
    const art = ['fr', 'en'].flatMap(l => fs.readdirSync(path.join(ROOT, 'articles', l)).sort().map(f => rd(`articles/${l}/${f}`))).join('\n');
    const O = run(base[0] + '\n' + base[1] + '\n' + base[2]), N = run(rd('data.js') + '\n' + rd('data-en.js') + '\n' + art);
    const order = x => { const o = JSON.parse(x); return JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(l => [l, Object.fromEntries(Object.keys(o[l]).sort().map(k => [k, o[l][k]]))]))); };
    const cut = base[0].indexOf('\nconst CYCLE = [');
    return pick(O.A) === pick(N.A) && pick(O.E) === pick(N.E) && order(O.X) === order(N.X) && !fs.existsSync(path.join(ROOT, 'extras.js')) && cut > 0 && phOut(base[0].slice(cut + 1).trimEnd());
  };
  if (base.every(Boolean)) ok(lot5(), `2 textes des articles (corps, titres, chapôs, « L'essentiel », sources) et données de pratique identiques à main ${BASE}, désormais dans articles/<langue>/<slug>.js (lot 5 de la V3) : aucun texte d'article modifié`);
  else note(`2 historique git absent : comparaison avec main ${BASE} non faite (qa/f5-check.mjs compare le texte rendu aux données)`);
}

/* ====================================================================== 3. labo.css supprimée */
const LABO = /(?<![\w-])(labo|encadres)\.css/;   /* pas tool-labo.css, la feuille de l'outil Labo */
ok(!fs.existsSync(path.join(ROOT, 'labo.css')) && !fs.existsSync(path.join(ROOT, 'encadres.css')) && !LABO.test(html) && !LABO.test(rd('tools/static/build.mjs')), '3 labo.css et encadres.css supprimées (lot F5), citées ni par index.html ni par le générateur des pages statiques');

/* ====================================================================== 5. pages statiques : ancres des sections */
{
  const arts = [], others = [];
  for (const l of ['fr', 'en']) { const dd = path.join(ROOT, l); if (!fs.existsSync(dd)) continue; for (const e of fs.readdirSync(dd, { withFileTypes: true })) { if (!e.isDirectory()) continue; const f = path.join(dd, e.name, 'index.html'); if (!fs.existsSync(f)) continue; (e.name.startsWith('article-') ? arts : others).push([l, e.name, f]); } }
  const anc = []; let baseSeen = 0;
  for (const [l, id, f] of arts) {
    const D = new JSDOM(fs.readFileSync(f, 'utf8')).window.document, hs = [...D.querySelectorAll('#main .c-ar-corps h2[id]')].map(h => h.id);
    const old = atBase(`${l}/${id}/index.html`);
    if (old) { baseSeen++; const oh = [...old.matchAll(/<h2 id="(s-[^"]+)"/g)].map(m => m[1]); if (JSON.stringify(oh) !== JSON.stringify(hs)) anc.push(`${l}/${id}`); }
  }
  if (baseSeen) ok(anc.length === 0, `5 ancres de sections des ${baseSeen} pages statiques d'article identiques à main ${BASE} (liens partagés toujours valides) ${anc.join(' ')}`);
  else note(`5 historique git absent : ancres statiques non comparées à main ${BASE}`);
  const leak = [...arts, ...others].filter(([, , f]) => LABO.test(fs.readFileSync(f, 'utf8')));
  ok(arts.length >= 32 && leak.length === 0, `5 ${arts.length + others.length} pages statiques : aucune ne lie labo.css ni encadres.css ${leak.map(x => x[0] + '/' + x[1]).join(' ')}`);
}

/* ====================================================================== 6. poids */
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const js = [...html.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  const cssT = css.reduce((t, f) => t + gz(f), 0), tot = gz('index.html') + cssT + js.reduce((t, f) => t + gz(f), 0);
  /* modules d'article chargés pour UNE langue : ceux sans data-lang, plus ceux de cette langue (lot R5-b) */
  const artOf = l => { let n = 0; for (const m of html.matchAll(/<script src="([^"?]+)[^>]*>/g)) if (/text\/x-lazy/.test(m[0]) && /data-routes="[^"]*article-\*/.test(m[0]) && [undefined, l].includes((/data-lang="([^"]*)"/.exec(m[0]) || [])[1])) { n += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) n += gz(c); } return n; };
  const artFr = tot + artOf('fr'), artEn = tot + artOf('en') + gz('data-en.js');
  ok(cssT <= 32224, `6 CSS chargé sur l'accueil : ${cssT} o gzip ≤ 32 224 (avant le lot, main ${BASE})`);
  ok(tot <= 157395, `6 poids de l'accueil (HTML + scripts non différés + CSS) : ${tot} o gzip ≤ 157 395 (avant le lot)`);
  ok(artFr <= 210616, `6 ouverture d'un article en français (accueil + modules article-* de cette langue + leurs feuilles ; lot F5 : v2/lire.css et v2/article.css au lieu de labo.css) : ${artFr} o gzip ≤ 210 616 (avant le lot R4 : 222 805 ; après R4 : 223 372 ; lot R5-b, quiz et glossaire par langue : 210 416 + 200 de marge)`);
  ok(artEn <= 240627, `6 ouverture d'un article en anglais (même chose + data-en.js) : ${artEn} o gzip ≤ 240 627 (après R4 : 254 703 ; lot R5-b : 240 427 + 200 de marge)`);
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
