/* Contrôle du lot R4 (refonte M4 : gabarit de lecture et registre labo, labo.css).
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
const SHELL = ['tokens.css', 'ui.css', 'style.css', 'pro.css', 'retours.css', 'pwa.css'];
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
/* lot R4 : cascade d'une page d'article = feuilles de l'accueil + labo.css (aucune autre feuille de module) */
const READING = [...SHELL, 'labo.css', 'encadres.css'];   /* encadres.css : encadrés éditoriaux, pas encore chargée, testée d'avance */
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

/* ====================================================================== 1 et 2. articles rendus, FR et EN */
const IDS = { fr: {}, en: {} };
let PROBE_SRC = null;
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const { w, go, errors } = await boot(lang); const d = w.document;
  const A = lang === 'fr' ? w.eval('ARTICLES') : w.eval('EN.ARTICLES'), X = w.eval('EXTRAS')[lang];
  const bad = { h1: [], lvl: [], head: [], toc: [], ess: [], src: [], try: [], qz: [], gl: [], btn: [], style: [], text: [], tbl: [] };
  for (const a of A) {
    const slug = a.slug, id = 'article-' + slug, x = X[slug] || {};
    await go(id);
    const main = d.querySelector('#main'), art = main.querySelector('.art-lay > article.art');
    if (!art) { bad.head.push(slug + ' (pas de .art-lay > article.art)'); continue; }
    /* titres */
    if (d.querySelectorAll('h1').length !== 1 || !art.querySelector(':scope > header.ah > h1')) bad.h1.push(slug);
    let prev = 1; for (const h of main.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (n > prev + 1) bad.lvl.push(`${slug} (${h.tagName} après h${prev} : « ${txt(h).slice(0, 30)} »)`); prev = n; }
    /* en-tête */
    const ah = art.querySelector(':scope > header.ah'), meta = ah && ah.querySelector('ul.meta');
    const crumbs = ah && ah.querySelector('nav.crumbs[aria-label] ol');
    const otag = meta && meta.querySelector('.otag[data-o="comprendre"]');
    const rt = meta && meta.querySelector('li.pill.art-rt');
    const headOk = ah && crumbs && crumbs.lastElementChild.querySelector('[aria-current="page"]') && otag && txt(otag) === `${W.oC} · ${W.type}`
      && meta.querySelector('li.pill svg.i[aria-hidden="true"]') && txt(meta).includes(norm(a.cat)) && rt && new RegExp(`^\\d+ ${W.minRead}$`).test(txt(rt))
      && (!a.pub || meta.querySelector(`time[datetime="${a.pub}"]`)) && ah.querySelector('h1 + p.chapo') && norm(ah.querySelector('h1').textContent) === norm(a.titre)
      && [...meta.children].every(li => li.tagName === 'LI');
    if (!headOk) bad.head.push(slug);
    /* sommaire */
    const hs = [...art.querySelectorAll(':scope > h2')];
    IDS[lang][slug] = hs.map(h => h.id);
    const toc = art.querySelector(':scope > details.toc');
    if (hs.length >= 3) {
      const links = toc ? [...toc.querySelectorAll('nav[aria-label] ol > li > a')] : [];
      const okToc = toc && !toc.open && toc.previousElementSibling && toc.previousElementSibling.matches('figure.art-cover') && txt(toc.querySelector('summary')).startsWith(W.toc)
        && links.length === hs.length && links.every((l, i) => l.getAttribute('href') === `#${id}/${hs[i].id}` && l.dataset.to === hs[i].id && /^s-[a-z0-9-]+$/.test(hs[i].id));
      if (!okToc) bad.toc.push(slug);
    } else if (toc) bad.toc.push(slug + ' (sommaire sous 3 intertitres)');
    /* L'essentiel, À essayer, sources */
    const ess = art.querySelector(':scope > section.co.keep.essentials');
    const essH = ess && d.getElementById(ess.getAttribute('aria-labelledby'));
    if (x.pts ? !(ess && essH && essH.tagName === 'H2' && ess.contains(essH) && ess.querySelectorAll('ol > li').length === x.pts.length) : ess) bad.ess.push(slug);
    const src = art.querySelector(':scope > section.srcs.sources');
    const srcH = src && d.getElementById(src.getAttribute('aria-labelledby'));
    if (x.src ? !(src && srcH && srcH.tagName === 'H2' && src.querySelectorAll('ul > li').length === x.src.length) : src) bad.src.push(slug);
    const tr = art.querySelector(':scope > section.co.prat.lab');
    if (a.outil ? !(tr && txt(tr.querySelector('.lab-k')) === W.prat && tr.querySelector('h2.co-t') && tr.querySelector(`a.btn.glow[href="${a.outil[0]}"]`) && w.CY.ROUTES[a.outil[0].slice(1)]) : tr) bad.try.push(slug);
    if (main.querySelectorAll('.btn.glow, button.glowb').length !== (a.outil ? 1 : 0)) bad.btn.push(`${slug} (${main.querySelectorAll('.btn.glow, button.glowb').length})`);
    /* quiz, glossaire, styles en ligne, tableaux */
    if (w.CY.QUIZ.count(slug) > 0 && !(art.querySelector(':scope > section.qz[aria-labelledby="qz-h"] h2#qz-h') && art.querySelectorAll('.qz fieldset.qz-q').length === w.CY.QUIZ.count(slug))) bad.qz.push(slug);
    const gl = art.querySelectorAll('.gl-term[data-gl][role="button"][tabindex="0"]');
    if (!gl.length) bad.gl.push(slug);
    if (art.querySelector('[style]') || (art.parentElement.querySelector(':scope > .toc[style]'))) bad.style.push(slug);
    for (const t of main.querySelectorAll('table')) if (!t.querySelector('th') || [...t.querySelectorAll('thead th')].some(th => !th.getAttribute('scope'))) bad.tbl.push(slug);
    /* texte : corps, « L'essentiel », sources et titre tels que dans les données */
    const plain = h => { const t = d.createElement('template'); t.innerHTML = h; return norm(t.content.textContent); };
    const body = art.cloneNode(true);
    body.querySelectorAll(':scope > :is(header.ah, figure.art-cover, details.toc, section.co.keep, section.co.prat, section.srcs, section.qz, aside.mm-art, aside.pc-art, section.art-share)').forEach(n => n.remove());
    const parts = [['corps', norm(body.textContent), plain(a.corps)], ['chapô', norm(ah.querySelector('.chapo').textContent), plain(a.chapo)]];
    const lis = (box, sel) => [...box.querySelectorAll(sel)].map(li => norm(li.textContent)).join(' | ');
    if (x.pts) parts.push(['essentiel', lis(ess, 'ol > li'), x.pts.map(plain).join(' | ')]);
    if (x.src) parts.push(['sources', lis(src, 'ul > li'), x.src.map(plain).join(' | ')]);
    const diff = parts.filter(p => p[1] !== p[2]);
    if (diff.length) { bad.text.push(`${slug} (${diff.map(p => p[0]).join(', ')})`); if (process.env.R4_DEBUG) for (const [k, A1, B1] of diff) { let i = 0; while (A1[i] === B1[i] && i < A1.length) i++; console.log('· écart', k, JSON.stringify(A1.slice(Math.max(0, i - 50), i + 50)), '≠', JSON.stringify(B1.slice(Math.max(0, i - 50), i + 50))); } }
    if (lang === 'fr' && slug === 'passkeys-mfa') PROBE_SRC = main.querySelector('.art-lay').outerHTML;
  }
  const n = A.length;
  ok(bad.h1.length === 0, `${lang} 1 ${n} articles : un seul h1, dans l'en-tête de l'article ${bad.h1.join(', ')}`);
  ok(bad.lvl.length === 0, `${lang} 1 niveaux de titres sans saut (h1 → h2 → h3) ${bad.lvl.slice(0, 4).join(' | ')}`);
  ok(bad.head.length === 0, `${lang} 1 en-tête : fil d'Ariane, « ${W.oC} · ${W.type} », catégorie et icône, temps de lecture, date <time>, titre, chapô ${bad.head.join(', ')}`);
  ok(bad.toc.length === 0, `${lang} 1 sommaire : repliable sous l'illustration (mobile), une entrée par intertitre, ancres #article-…/s-… ${bad.toc.join(', ')}`);
  ok(bad.ess.length === 0, `${lang} 1 « L'essentiel » : encadré À retenir nommé par son h2, points de extras.js ${bad.ess.join(', ')}`);
  ok(bad.src.length === 0, `${lang} 1 sources : section nommée par son h2, toutes les sources ${bad.src.join(', ')}`);
  ok(bad.try.length === 0, `${lang} 1 « ${W.prat} » : encadré Pratique avec son bouton vers une route existante ${bad.try.join(', ')}`);
  ok(bad.btn.length === 0, `${lang} 1 un seul bouton principal (orange) par article ${bad.btn.join(', ')}`);
  ok(bad.qz.length === 0, `${lang} 1 quiz présent dans l'article, toutes ses questions ${bad.qz.join(', ')}`);
  ok(bad.gl.length === 0, `${lang} 1 termes du glossaire cliquables (rôle bouton, au clavier) dans chaque article ${bad.gl.join(', ')}`);
  ok(bad.style.length === 0 && bad.tbl.length === 0, `${lang} 1 aucun style en ligne dans le gabarit ; tableaux avec en-têtes (th, scope) ${[...bad.style, ...bad.tbl].join(', ')}`);
  ok(bad.text.length === 0, `${lang} 2 texte affiché identique aux données (corps, « L'essentiel », sources, chapô) pour les ${n} articles ${bad.text.join(', ')}`);
  /* le glossaire s'ouvre et se ferme au clavier, le quiz se corrige */
  await go('article-passkeys-mfa');
  const term = d.querySelector('#main .gl-term[data-gl]');
  term.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(10);
  const pop = d.querySelector('.gl-pop[role="dialog"]');
  ok(pop && term.getAttribute('aria-expanded') === 'true' && d.activeElement === pop.querySelector('.gl-x'), `${lang} 1 terme du glossaire : Entrée ouvre la définition (dialog), focus sur Fermer`);
  d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(10);
  ok(!d.querySelector('.gl-pop') && d.activeElement === term, `${lang} 1 Échap ferme la définition, focus rendu au terme`);
  const q = d.querySelector('#main .qz .qz-q'); q.querySelector('input[type=radio]').click(); q.querySelector('.qz-go').click(); await sleep(10);
  ok(!q.querySelector('.qz-fb').hidden && /is-(ok|ko)/.test(q.querySelector('.qz-fb').className), `${lang} 1 quiz : une réponse validée affiche sa correction`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0, 3).join(' | ')}`);
}
{
  const diff = Object.keys(IDS.fr).filter(s => JSON.stringify(IDS.fr[s]) !== JSON.stringify(IDS.en[s]));
  ok(Object.keys(IDS.fr).length > 0 && diff.length === 0, `1 ancres de sections identiques en FR et EN (${Object.keys(IDS.fr).length} articles) ${diff.join(', ')}`);
  const files = ['data.js', 'data-en.js', 'extras.js'], base = files.map(atBase);
  /* lot F3 : les données des pages de pratique (CYCLE, BACKLOG, PHISH, CHAIN) sont sorties telles quelles de data.js dans data-pratique.js ;
     data.js doit être le début exact de l'ancien fichier (articles inchangés) et ces données s'y retrouver mot pour mot */
  const same = (f, i) => f !== 'data.js' ? rd(f) === base[i] : (() => { const cut = base[i].indexOf('\nconst CYCLE = ['); return cut > 0 && rd(f) === base[i].slice(0, cut + 1) && rd('data-pratique.js').includes(base[i].slice(cut + 1).trimEnd()); })();
  if (base.every(Boolean)) ok(files.every(same), `2 data.js (articles), data-pratique.js, data-en.js et extras.js identiques à main ${BASE} : aucun texte d'article modifié`);
  else note(`2 historique git absent : comparaison avec main ${BASE} non faite (le contrôle du texte rendu ci-dessus reste fait)`);
}

/* ====================================================================== 3. où labo.css est chargée, ce qu'elle contient */
const labo = rd('labo.css') + '\n' + rd('encadres.css'), LABO = /(?<![\w-])labo\.css/;   /* pas tool-labo.css, la feuille de l'outil Labo */
{
  const links = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(m => m[0]);
  const tags = [...html.matchAll(/<script\b[^>]*>/g)].map(m => m[0]).filter(t => LABO.test(t));
  ok(!links.some(l => LABO.test(l)) && !/rel="preload"[^>]+(?<![\w-])labo\.css/.test(html), '3 accueil : labo.css ni liée ni préchargée par index.html');
  ok(tags.length === 1 && /src="article\.js\?v=[^"]+"/.test(tags[0]) && /type="text\/x-lazy"/.test(tags[0]) && /data-routes="article-\*"/.test(tags[0]) && /data-css="labo\.css"/.test(tags[0]) && /data-ready="CY\.ARTICLE"/.test(tags[0]),
    '3 labo.css chargée seulement avec article.js, sur les routes article-* (lazy.js attend la feuille avant d\'afficher)');
  ok(!LABO.test(rd('404.html')), '3 404.html : pas de labo.css');
  ok(!/@font-face/.test(labo) && ![...['index.html', '404.html'], ...fs.readdirSync(ROOT).filter(f => /\.css$/.test(f))].some(f => /instrument-serif-latin-italic/.test(rd(f))), '3 italique d\'Instrument Serif ni déclarée ni chargée (citation en romain : pas de 22 Ko de police en plus)');
  ok(!/url\(\s*["']?(https?:|\/\/)|@import/.test(labo), '3 labo.css : aucune adresse externe, aucun @import');
  ok(!/outline\s*:\s*(none|0)\b/.test(labo), '3 labo.css : aucun contour de focus retiré');
  const tr = [...labo.matchAll(/transition\s*:([^;}]+)/g)].map(m => m[1]), an = [...labo.matchAll(/animation\s*:([^;}]+)/g)].map(m => m[1].trim());
  ok(tr.every(v => !/\d+m?s\b/.test(v.replace(/var\([^)]*\)/g, ''))) && an.every(v => v === 'none') && /prefers-reduced-motion:\s*reduce/.test(rd('tokens.css')),
    `3 mouvement : ${tr.length} transition(s) par les jetons de durée (ramenés à 1 ms sous prefers-reduced-motion), aucune animation`);
  ok(!/tarif|prix|€|\$\s?\d|\boffres?\b|\bservices?\b/i.test(labo), '3 labo.css : rien sur des offres, prix ou services');
  /* Instrument Serif : chaque règle de labo.css qui pose la police éditoriale ou une taille de titre reste ≥ 22 px dès 320 px */
  const T = themeCtx('dark'); const small = [];
  for (const e of ENTRIES.filter(e => (e.file === 'labo.css' || e.file === 'encadres.css') && !e.media.some(m => /print/.test(m)))) {
    const f = e.props.font || '', fam = e.props['font-family'] || '';
    const serif = /var\(--font-editorial\)/.test(f + fam) || (/--fs-(h1|h2|h2-article|quote|display|feature)\b/.test(e.props['font-size'] || '') && !/font-lab|font-text/.test(f + fam));
    if (!serif) continue;
    const size = e.props['font-size'] || parseFont(f).size;
    const px = evalLen(resolveVars(size, T.vars), { width: 320, parent: 16, cq: 320 });
    if (!(px >= 22)) small.push(`${e.sel} ${px}px`);
  }
  ok(small.length === 0, `3 labo.css : Instrument Serif jamais sous 22 px (titres d'article, citation, terme défini, calculé à 320 px) ${small.join(' | ')}`);
}

/* ====================================================================== 4. contrastes du gabarit et des encadrés */
const PROBE = `<div class="art-lay"><details class="toc" open><summary><svg class="i"></svg><span>Sommaire</span><span class="toc-n">5</span></summary><nav aria-label="Sommaire"><ol><li><a href="#a" aria-current="location">Section en cours</a></li><li><a href="#b">Autre section</a></li></ol></nav></details>
<article class="art"><header class="ah"><nav class="crumbs" aria-label="Fil"><ol><li><a href="#accueil">Accueil</a></li><li><span aria-current="page">Titre</span></li></ol></nav>
<ul class="meta pills"><li><span class="otag" data-o="comprendre"><i></i><b>Comprendre</b> · Article</span></li><li class="pill"><svg class="i"></svg> Catégorie</li><li class="pill art-rt">4 min de lecture</li><li class="pill"><span class="art-pub"><time datetime="2026-12-15">Publié le 15 déc. 2026</time></span></li></ul>
<h1>Titre de l'article</h1><p class="chapo">Chapô <span class="gl-term" data-gl="t" role="button">terme du chapô</span></p></header>
<figure class="art-cover"><img alt=""></figure>
<section class="co keep essentials"><h2 class="co-t">L’essentiel en 3 points</h2><ol><li>Point à retenir</li></ol></section>
<p>Texte courant <a href="#z">lien</a> <span class="gl-term" data-gl="mfa" role="button">MFA</span> <strong>gras</strong> <code>code en ligne</code></p>
<h2 id="s-a">Intertitre</h2><ul><li>Élément de liste</li></ul><ol class="steps"><li><div><strong>Étape.</strong> Texte</div></li></ol>
<blockquote>Citation de l'article</blockquote>
<aside class="co info-x"><p class="co-h">Info</p><p>Texte de l'encadré info</p></aside>
<aside class="co def"><p class="co-h">Définition</p><p><dfn>Terme</dfn> : définition <a href="#glossaire">Voir le glossaire</a></p></aside>
<aside class="co warn"><p class="co-h">Attention</p><p>Texte de l'encadré attention</p></aside>
<aside class="co ex lab"><p class="lab-k">Exemple · deux adresses</p><p class="ex-r"><span class="badge ok">Vrai</span><code>banque.example</code></p><p class="ex-r"><span class="badge err">Piège</span><code>banque<mark>-verif</mark>.example</code></p><p class="fict">Domaines fictifs.</p></aside>
<aside class="co lab au"><p class="lab-k">Au labo · Radiographie</p><p>Texte au labo</p><a class="btn" href="#o">Ouvrir l'outil</a></aside>
<div class="spec lab"><p>Spécimen <span class="pin">1</span></p><ol class="spec-l"><li><span class="pin">2</span> Légende du repère</li></ol></div>
<pre class="code"><code>Strict-Transport-Security: <mark>max-age=60</mark> <span class="k"># trop court</span></code></pre>
<div class="tbl-w" role="region" aria-label="Tableau" tabindex="0"><table class="tbl"><caption>Légende du tableau</caption><thead><tr><th scope="col">Méthode</th><th scope="col">Résiste</th></tr></thead><tbody><tr><th scope="row">SMS</th><td>Non</td></tr></tbody></table></div>
<figure class="chart"><figcaption>Légende du graphique</figcaption><ul><li><span>Libellé</span><svg viewBox="0 0 100 8"><rect width="62" height="8"/></svg><b>62 %</b></li></ul></figure>
<section class="co prat lab"><p class="lab-k"><svg class="i"></svg>Pratiquer · À essayer</p><h2 class="co-t">Passez à la pratique</h2><a class="btn glow" href="#jeu">Jouer</a></section>
<section class="srcs sources"><h2 class="co-t">Sources et pour aller plus loin</h2><ul><li>Source <a href="https://x.test/">lien</a></li></ul></section>
<aside class="mm-art"><div><p class="mm-art-k">Fiche mémo de cet article</p><p>Texte de la fiche</p></div><a class="link-arrow" href="#fiche">Fiche</a></aside>
<aside class="pc-art"><p class="pc-art-k"><svg></svg><span>Étape 3 sur 8</span></p><p>Étape suivante : <a href="#x">article</a></p></aside>
<section class="qz"><p class="kicker">Quiz</p><h2 id="qz-h">Avez-vous retenu l’essentiel ?</h2><p class="qz-lead">Trois questions</p><p class="qz-best">Meilleur score : 2 sur 3</p>
<fieldset class="qz-q"><legend><span class="qz-n">Question 1 sur 3</span><span class="qz-t">Question ?</span></legend><div class="qz-opts"><label class="qz-o is-good"><input type="radio"><span class="qz-ot">Bonne option</span><span class="qz-tag">Bonne réponse</span></label><label class="qz-o is-bad"><input type="radio"><span class="qz-ot">Mauvaise option</span><span class="qz-tag">Votre réponse</span></label><label class="qz-o"><input type="radio"><span class="qz-ot">Option</span></label></div><p class="qz-act"><button type="button" class="btn alt qz-go">Valider</button></p><p class="qz-fb is-ok"><b>Oui.</b> Explication</p></fieldset>
<div class="qz-res is-ok"><p class="qz-score">Votre score : <b>3 sur 3</b></p><p>Bravo</p></div><div class="qz-end"><div class="qz-pc"><p>Marquer l’étape ?</p></div></div></section>
<section class="art-share"><p class="kicker">Partager cet article</p><div class="sh-btns"><button type="button" class="alt">Copier le lien</button></div><p class="sh-msg ok">Lien copié</p><p class="sh-msg msg2">Message</p></section>
</article></div>
<div class="gl-pop" role="dialog"><div class="gl-pop-h"><strong>Terme</strong><button type="button" class="gl-x">x</button></div><p>Définition du terme</p><a class="link-arrow" href="#glossaire">Voir</a></div>`;
V.body.innerHTML = PROBE;
const LAB_ZONE = el => el.closest('.lab, .qz');
const CHECKS = [
  ['.toc summary', 'summary du sommaire'], ['.toc a[aria-current]', 'section en cours'], ['.toc a:not([aria-current])', 'autre section'], ['.toc-n', 'nombre de sections'],
  ['.ah .crumbs a', "fil d'Ariane"], ['.ah .crumbs [aria-current]', "fil d'Ariane, page"], ['.meta .otag', '« · Article »'], ['.meta .otag b', '« Comprendre » (violet)'],
  ['.meta li.pill:nth-child(2)', 'catégorie'], ['.meta .art-rt', 'temps de lecture'], ['.meta .art-pub time', 'date'], ['.ah h1', 'titre'], ['.ah .chapo', 'chapô'], ['.ah .chapo .gl-term', 'terme dans le chapô'],
  ['.keep .co-t', '« L’essentiel » (titre)'], ['.keep li', '« L’essentiel » (point)'], ['.art > p', 'texte courant'], ['.art > p > a', 'lien du texte'], ['.art > p .gl-term', 'terme du glossaire'], ['.art > p strong', 'gras'], ['.art > p code', 'code en ligne'],
  ['.art > h2', 'intertitre'], ['.art > ul li', 'liste'], ['.steps li div', 'étape'], ['.steps li', 'numéro d’étape', 'before'], ['.art blockquote', 'citation'],
  ['.co.info-x .co-h', 'Callout : étiquette'], ['.co.info-x p:not(.co-h)', 'Callout : texte'], ['.co.def .co-h', 'Définition : étiquette (violet)'], ['.co.def dfn', 'Définition : terme'], ['.co.def a', 'Définition : lien'],
  ['.co.warn .co-h', 'Attention : étiquette'], ['.co.warn p:not(.co-h)', 'Attention : texte'],
  ['.co.ex .lab-k', 'Exemple : étiquette (sarcelle)'], ['.ex-r .badge.ok', 'Exemple : badge vrai'], ['.ex-r .badge.err', 'Exemple : badge piège'], ['.ex-r code', 'Exemple : adresse'], ['.ex-r mark', 'Exemple : partie repérée'], ['.fict', 'Exemple : mention fictif'],
  ['.co.au .lab-k', 'Au labo : étiquette'], ['.co.au p:not(.lab-k)', 'Au labo : texte'], ['.co.au .btn', 'Au labo : bouton secondaire'],
  ['.spec > p', 'Specimen : texte'], ['.spec .pin', 'repère numéroté'], ['.spec-l li', 'Specimen : légende'],
  ['.code code', 'CodeBlock'], ['.code mark', 'CodeBlock : ligne repérée'], ['.code .k', 'CodeBlock : commentaire'],
  ['.tbl caption', 'Table : légende'], ['.tbl thead th', 'Table : en-tête de colonne'], ['.tbl tbody th', 'Table : en-tête de ligne'], ['.tbl td', 'Table : cellule'],
  ['.chart figcaption', 'Chart : légende'], ['.chart li > span', 'Chart : libellé'], ['.chart b', 'Chart : valeur écrite'],
  ['.co.prat .lab-k', '« Pratiquer · À essayer » (sarcelle)'], ['.co.prat .co-t', 'Pratique : titre'], ['.co.prat .btn.glow', 'bouton principal'],
  ['.srcs .co-t', 'Sources : titre'], ['.srcs li', 'Sources : texte'], ['.srcs a', 'Sources : lien'],
  ['.mm-art-k', 'fiche mémo : titre'], ['.mm-art p:not(.mm-art-k)', 'fiche mémo : texte'], ['.pc-art-k', 'parcours : étape'], ['.pc-art p:not(.pc-art-k)', 'parcours : texte'],
  ['.qz .kicker', 'quiz : étiquette (sarcelle)'], ['.qz h2', 'quiz : titre'], ['.qz-lead', 'quiz : présentation'], ['.qz-best', 'quiz : meilleur score'], ['.qz-n', 'quiz : numéro'], ['.qz-t', 'quiz : question'],
  ['.qz-o:not(.is-good):not(.is-bad) .qz-ot', 'quiz : option'], ['.qz-o.is-good .qz-ot', 'quiz : bonne option'], ['.qz-o.is-good .qz-tag', 'quiz : « Bonne réponse »'], ['.qz-o.is-bad .qz-tag', 'quiz : « Votre réponse »'],
  ['.qz-go', 'quiz : Valider'], ['.qz-fb b', 'quiz : correction (titre)'], ['.qz-fb', 'quiz : correction'], ['.qz-score b', 'quiz : score'], ['.qz-res p:not(.qz-score)', 'quiz : message'], ['.qz-pc p', 'quiz : parcours'],
  ['.art-share .kicker', 'partage : titre'], ['.sh-btns button', 'partage : bouton'], ['.sh-msg.ok', 'partage : « Lien copié »'], ['.sh-msg.msg2', 'partage : message'],
  ['.gl-pop strong', 'définition : terme'], ['.gl-pop p', 'définition : texte'], ['.gl-pop a', 'définition : lien'], ['.gl-x', 'définition : Fermer']
];
/* éléments graphiques porteurs de sens (1.4.11, 3:1) : [sélecteur, propriété, libellé] */
const GRAPH = [
  ['.co.def', 'border-left', 'filet violet de la Définition'], ['.co.warn', 'border-left', 'filet de l’encadré Attention'], ['.co.keep', 'border-top', 'filet d’encre de « L’essentiel »'],
  ['.co.prat', 'border-top', 'filet sarcelle de Pratique'], ['.co.lab', 'border', 'bord d’une zone labo'], ['.toc a[aria-current]', 'border-left', 'repère de la section en cours'],
  ['.art > p .gl-term', 'text-decoration', 'soulignement d’un terme du glossaire'], ['.chart rect', 'fill', 'barre du graphique (contre sa piste)'], ['.spec .pin', 'background-color', 'pastille du repère'],
  ['.art blockquote', 'border-left', 'filet de la citation'], ['.tbl thead th', 'border-bottom', 'filet sous les en-têtes']
];
const colorIn = (v, vars) => { const r = resolveVars(v, vars); for (const tok of splitTop(r, ' ').reverse()) { const c = parseColor(tok); if (c) return c; } return null; };
function declVal(el, props, ctx) {   // valeur gagnante parmi plusieurs propriétés (raccourcis compris)
  let best = null;
  for (const e of candidates(el)) {
    if (e.pseudo) continue;
    const p = props.find(p => e.props[p] !== undefined); if (!p) continue;
    if (!medOk(e, ctx)) continue;
    let m = false; try { m = el.matches(e.bare); } catch {} if (!m) continue;
    const rank = [/!important/.test(e.props[p]) ? 1 : 0, ...e.spec, e.order];
    if (!best || better(rank, best.rank)) best = { rank, v: e.props[p].replace(/\s*!important/, ''), p };
  }
  return best;
}
const PROPS = { 'border-left': ['border-left-color', 'border-left', 'border-color', 'border'], 'border-top': ['border-top-color', 'border-top', 'border-color', 'border'], 'border-bottom': ['border-bottom-color', 'border-bottom', 'border-color', 'border'], border: ['border-color', 'border'], 'text-decoration': ['text-decoration-color', 'text-decoration'], fill: ['fill'], 'background-color': ['background-color', 'background'] };
const THEMES4 = [['dark', 'Nuit', 'dark'], ['light', 'Jour', 'light'], ['terminal', 'Terminal', 'dark'], ['none', 'Auto (appareil clair)', 'light'], ['none', 'Auto (appareil sombre)', 'dark']];
for (const [theme, label, scheme] of THEMES4) {
  const T = themeCtx(theme, scheme); const orange = parseColor(T.get('--primary'));
  for (const width of [390, 1280]) {
    const ctx = { width, scheme }; const bad = []; let worst = [99, ''];
    for (const [sel, lbl, ps] of CHECKS) {
      const el = V.querySelector(sel); if (!el) { bad.push(`${lbl} : absent (${sel})`); continue; }
      let fg = effColor(el, T.vars, ctx, ps || null), bg = effBg(el, T.vars, ctx, ps || null);
      if (!fg || !bg) { bad.push(`${lbl} : couleur introuvable`); continue; }
      if (fg[3] < 1) fg = over(fg, bg);
      let r = ratio(fg, bg), extra = '';
      if (LAB_ZONE(el)) {   // texte posé sur le quadrillage : aussi contre la couleur des lignes, si aucun fond opaque ne s'interpose
        let n = el, own = false; for (; n && n !== LAB_ZONE(el); n = n.parentElement) { const c = colorFromDecl(declared(n, 'background-color', ctx), 'bg', varsFor(n, T.vars, ctx)); if (c && c.color && c.color[3] >= 1) { own = true; break; } }
        if (!own) { const g = parseColor(T.get('--lab-grid')); const rg = ratio(fg, g); if (rg < r) { r = rg; extra = ' (contre le quadrillage)'; } }
      }
      if (r < TXT) bad.push(`${lbl} ${hex(fg)} sur ${hex(bg)}${extra} = ${r.toFixed(2)}`);
      if (r < worst[0]) worst = [r, lbl + extra];
      if (!el.closest('.btn.glow') && orange && Math.abs(fg[0] - orange[0]) + Math.abs(fg[1] - orange[1]) + Math.abs(fg[2] - orange[2]) < 3) bad.push(`${lbl} : texte orange hors bouton principal`);
    }
    ok(bad.length === 0, `4 ${label} ${width} px : ${CHECKS.length} textes du gabarit et des encadrés ≥ 4,5:1 ; le plus juste : ${worst[1]} ${worst[0].toFixed(2)}:1 ${bad.slice(0, 6).join(' | ')}`);
    const gbad = []; let gw = [99, ''];
    for (const [sel, prop, lbl] of GRAPH) {
      const el = V.querySelector(sel); const dv = el && declVal(el, PROPS[prop], ctx);
      const fg = dv && colorIn(dv.v, varsFor(el, T.vars, ctx));
      const bg = prop === 'fill' ? effBg(el.closest('svg'), T.vars, ctx) : prop === 'background-color' ? effBg(el.parentElement, T.vars, ctx) : effBg(el, T.vars, ctx);
      if (!fg) { gbad.push(`${lbl} : couleur introuvable`); continue; }
      const r = ratio(fg[3] < 1 ? over(fg, bg) : fg, bg);
      if (r < UI) gbad.push(`${lbl} ${hex(fg)} sur ${hex(bg)} = ${r.toFixed(2)}`);
      if (r < gw[0]) gw = [r, lbl];
      if (orange && Math.abs(fg[0] - orange[0]) + Math.abs(fg[1] - orange[1]) + Math.abs(fg[2] - orange[2]) < 3) gbad.push(`${lbl} : orange`);
    }
    ok(gbad.length === 0, `4 ${label} ${width} px : ${GRAPH.length} filets et repères porteurs de sens ≥ 3:1, aucun en orange ; le plus juste : ${gw[1]} ${gw[0].toFixed(2)}:1 ${gbad.join(' | ')}`);
  }
}
/* contour de focus : jamais masqué dans le gabarit */
{
  const T = themeCtx('light', 'light'); const f = parseColor(T.get('--focus')); const worst = Math.min(...['--background', '--surface', '--surface-elevated'].map(k => ratio(f, parseColor(T.get(k)))));
  ok(worst >= UI, `4 contour de focus (--focus) ≥ 3:1 sur les fonds du gabarit (Jour, le plus juste) : ${worst.toFixed(2)}:1`);
}
/* le gabarit réel (article « Passkeys », FR) passe aussi : mêmes contrôles de texte sur ses éléments rendus */
{
  V.body.innerHTML = PROBE_SRC || '';
  const els = [...V.querySelectorAll('.art :is(h1, h2, p, li, a, time, blockquote, summary, .otag b, .co-t, .lab-k)')].filter(e => e.textContent.trim());
  for (const [theme, label, scheme] of THEMES4) {
    const T = themeCtx(theme, scheme); const bad = new Set();
    for (const width of [390, 1280]) for (const el of els) {
      const ctx = { width, scheme }; let fg = effColor(el, T.vars, ctx), bg = effBg(el, T.vars, ctx);
      if (!fg || !bg) continue; if (fg[3] < 1) fg = over(fg, bg);
      const r = ratio(fg, bg); if (r < TXT) bad.add(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${r.toFixed(2)} (${width})`);
    }
    ok(els.length > 40 && bad.size === 0, `4 ${label} : ${els.length} éléments de texte de l'article rendu (Passkeys, FR) ≥ 4,5:1 ${[...bad].slice(0, 5).join(' | ')}`);
  }
}
ok(/\.tbl caption\{/.test(labo) && /\.tbl thead th\{/.test(labo) && /\.tbl-w\{[^}]*overflow-x:auto/.test(labo), '4 Table : légende, en-têtes et défilement horizontal sur mobile prévus dans labo.css');

/* ====================================================================== 5. pages statiques */
{
  const arts = [], others = [];
  for (const l of ['fr', 'en']) { const dd = path.join(ROOT, l); if (!fs.existsSync(dd)) continue; for (const e of fs.readdirSync(dd, { withFileTypes: true })) { if (!e.isDirectory()) continue; const f = path.join(dd, e.name, 'index.html'); if (!fs.existsSync(f)) continue; (e.name.startsWith('article-') ? arts : others).push([l, e.name, f]); } }
  const bad = [], anc = [];
  let baseSeen = 0;
  for (const [l, id, f] of arts) {
    const s = fs.readFileSync(f, 'utf8'), D = new JSDOM(s).window.document;
    const art = D.querySelector('#main > .art-lay > article.art');
    const hs = art ? [...art.querySelectorAll(':scope > h2')].map(h => h.id) : [];
    const tocL = art ? [...art.querySelectorAll(':scope > details.toc nav ol a')].map(a => a.getAttribute('href').slice(1)) : [];
    const links = (s.match(/<link rel="stylesheet" href="[^"]+">/g) || []).map(x => /href="(?:\.\.\/)*([^"?]+)/.exec(x)[1]);
    const prat = art && art.querySelector(':scope > section.co.prat a.btn[href]');
    const okP = art && D.querySelectorAll('h1').length === 1 && art.querySelector(':scope > header.ah > h1') && art.querySelector(':scope > header.ah .meta .otag')
      && (hs.length < 3 || JSON.stringify(tocL) === JSON.stringify(hs)) && hs.every(h => /^s-/.test(h))
      && art.querySelector(':scope > section.co.keep.essentials li') && art.querySelector(':scope > section.srcs.sources li')
      && (!prat || fs.existsSync(path.join(path.dirname(f), prat.getAttribute('href').replace(/#.*$/, ''), 'index.html')))
      && links.filter(x => x === 'labo.css').length === 1 && links.indexOf('labo.css') > links.indexOf('pro.css') && links.indexOf('labo.css') < links.indexOf('static.css')
      && !/<script(?![^>]*(theme\.js|ld\+json))/.test(s) && !/<button/.test(s) && !/class="qz"|class="art-share"/.test(s) && !D.querySelector('.gl-term[data-gl], [role="button"]') && !art.querySelector('[style]');
    if (!okP) bad.push(`${l}/${id}`);
    const old = atBase(`${l}/${id}/index.html`);
    if (old) { baseSeen++; const oh = [...old.matchAll(/<h2 id="(s-[^"]+)"/g)].map(m => m[1]); if (JSON.stringify(oh) !== JSON.stringify(hs)) anc.push(`${l}/${id}`); }
  }
  ok(arts.length >= 32 && bad.length === 0, `5 ${arts.length} pages statiques d'article : un h1, en-tête, sommaire <details> fidèle aux intertitres, « L'essentiel », sources, lien « À essayer » valide, labo.css liée une fois (après pro.css, avant static.css), ni script ni bouton ni quiz ${bad.slice(0, 4).join(' ')}`);
  if (baseSeen) ok(anc.length === 0, `5 ancres de sections des ${baseSeen} pages statiques identiques à main ${BASE} ${anc.join(' ')}`);
  else note(`5 historique git absent : ancres statiques non comparées à main ${BASE}`);
  const leak = others.filter(([, , f]) => LABO.test(fs.readFileSync(f, 'utf8')));
  ok(others.length > 0 && leak.length === 0, `5 ${others.length} autres pages statiques (outils, jeux, glossaire, fiches…) : pas de labo.css ${leak.map(x => x[0] + '/' + x[1]).join(' ')}`);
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
  ok(artFr <= 210616, `6 ouverture d'un article en français (accueil + modules article-* de cette langue + labo.css) : ${artFr} o gzip ≤ 210 616 (avant le lot R4 : 222 805 ; après R4 : 223 372 ; lot R5-b, quiz et glossaire par langue : 210 416 + 200 de marge)`);
  ok(artEn <= 240627, `6 ouverture d'un article en anglais (même chose + data-en.js) : ${artEn} o gzip ≤ 240 627 (après R4 : 254 703 ; lot R5-b : 240 427 + 200 de marge)`);
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
