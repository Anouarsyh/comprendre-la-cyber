/* Contrôle du lot R5 (refonte M5, première page : l'accueil, maquette 01 du design system Fusion).
   Usage : node qa/r5-check.mjs <dossier du site>
   1. structure FR et EN : un seul h1 dans toute la page, titres sans saut de niveau ; bannière « Nouveau » avec son texte
      complet ; bandeau « Débuter » ; trois portes Me protéger / Comprendre / M'entraîner, chacune avec son mot d'orientation
      (Découvrir, Comprendre, Pratiquer), masqué à l'écran et pour les lecteurs d'écran quand il est identique au titre de la
      porte (lot R6), le carré de couleur restant ; trois articles à la une ; sommaire court ; bouton Pause de l'animation
      (libellé qui change au clic, masqué sous « réduire les animations ») ; aucun mot d'offre ni de prix
   2. UNE seule action principale orange sur toute la page (en-tête, contenu, pied, barre basse) : comptée par les classes
      ET par la couleur de fond effective (cascade réelle) dans Nuit, Jour, Terminal et Auto ; c'est « Commencer le parcours »
   3. débordement horizontal à 320, 360, 390 et 500 px (bannière, hero, bandeau « Débuter ») : ESTIMATION sur la cascade
      réelle, jsdom ne calculant aucune mise en page. Pour chaque élément : largeur et largeur minimale déclarées ; texte
      insécable (white-space: nowrap) estimé en entier ; mot le plus long estimé (sauf coupure permise) ; ligne de la
      bannière (pastille + écart + mot le plus long). Largeur disponible = fenêtre − 2 × marge (--gutter).
      Largeur moyenne d'un caractère, volontairement large : Inter 0,56 em, Instrument Serif 0,50 em, JetBrains Mono 0,60 em
      (+6 % en gras). NE MESURE PAS : les vraies métriques des polices, le crénage, les images, le canvas, les retours à la
      ligne réels ni le rendu d'un navigateur (body a overflow-x: clip : un débordement serait coupé, pas défilable).
   4. contrastes effectifs de tous les textes de l'accueil (cascade réelle) dans Nuit, Jour, Terminal et Auto, à 1280 et 390 px,
      plus le bord des boutons secondaires et les filets d'orientation ; les textes posés sur le canvas animé sont mesurés
      sur le fond de la page (le dessin n'est pas connu)
   5. aucune italique : pas de police italique déclarée ni préchargée sur l'accueil, aucun élément de texte en italique
      (em, i, cite… ou font-style déclaré) ; Instrument Serif jamais sous 22 px, de 320 à 1280 px (hors Terminal, en Mono)
   6. pages statiques fr/ et en/ : un h1, le bandeau « Débuter » (seule action principale) et les trois portes, sans <em>
   7. poids : accueil (HTML + scripts non différés + CSS) ≤ 154 582 o gzip, CSS de l'accueil ≤ 29 854, hero.js ≤ 8 039
      (avant le lot, main 29886c8, mesurés par /home/claude/qa/poids.sh ; zlib niveau 9 donne ici environ 500 o de plus
      au total pour les mêmes fichiers, le seuil est donc plus strict que la mesure d'avant)
   Le moteur CSS (sections marquées « repris de r1-check ») est celui de qa/r3-check.mjs.
   Lot F4 : l'accueil du lot R5 est remplacé (promesse, portes Lire / Outils / Jeux, « Par où commencer ? », sans animation) ; ses
   contrôles propres (bannière, bandeau « Débuter », portes et mots d'orientation, à la une, sommaire, bouton Pause, action principale
   orange, débordements et contrastes de ses éléments) sont repris par qa/f4-check.mjs. Restent ici : rendu, un h1, titres, aucun mot
   d'offre (1), aucune italique et Instrument Serif ≥ 22 px (5), page statique (6, adaptée), poids (7). */
const OLD_HOME = false;   /* lot F4 */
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
for (const f of [...SHELL, ...MODULES]) loadSheet(f, ENTRIES, CUSTOM);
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

/* ====================================================================== lot R5 : rendu de l'accueil */
const html = rd('index.html');
const WANT = {
  fr: { doors: ['Me protéger', 'Comprendre', 'M’entraîner'], words: ['Découvrir', 'Comprendre', 'Pratiquer'], go: 'Commencer le parcours',
        banner: 'Repérez la ligne de configuration qui laisse la porte ouverte', pause: ['Mettre l’animation en pause', 'Relancer l’animation'] },
  en: { doors: ['Protect myself', 'Understand', 'Practise'], words: ['Discover', 'Understand', 'Practise'], go: 'Start the path',
        banner: 'Spot the config line that leaves the door open', pause: ['Pause the animation', 'Play the animation'] }
};
const ORIENT = ['decouvrir', 'comprendre', 'pratiquer'];
async function boot(lang, reduce = false) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = q => ({ matches: reduce && /reduced-motion:\s*reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {} });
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
  return { w, errors };
}
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const PAGES = {};      // lang -> innerHTML du body rendu (accueil)
const OFFER = /tarif|prix|€|\$\s?\d|\boffres?\b|\bservices?\b|\bprice|\bpricing|\boffers?\b/i;

/* ====================================================================== 1. structure */
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const { w, errors } = await boot(lang); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const main = $('#main');
  ok(errors.length === 0, `1 ${lang} accueil rendu sans erreur ${errors.slice(0, 2).join(' | ')}`);
  ok(d.querySelectorAll('h1').length === 1 && main.querySelector('h1.c-h-h1, h1.cc-display') /* lot 4 de la V3 : titre du héros V3 */, `1 ${lang} un seul h1 dans toute la page (${d.querySelectorAll('h1').length})`);
  const lv = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
  const jump = lv.findIndex((n, i) => i && n > lv[i - 1] + 1);
  ok(lv[0] === 1 && jump < 0, `1 ${lang} titres sans saut de niveau (${lv.join(' ')})`);
  if (OLD_HOME) {
  const nb = $('.hero-new a');
  ok(nb && txt(nb).includes(W.banner) && nb.getAttribute('href') === '#jeu-config' && !nb.querySelector('[hidden]'), `1 ${lang} bannière « Nouveau » : texte complet dans le lien (« ${txt(nb)} »)`);
  const band = $('#main .pc-band');
  ok(band && band.getAttribute('data-o') === 'decouvrir' && txt(band.querySelector('.otag b')) === W.words[0] && txt(band.querySelector('a.btn.glow')).startsWith(W.go) && band.querySelector('a.btn.glow').getAttribute('href') === '#debuter'
    && band.closest('section').nextElementSibling === main.querySelector('.doors').closest('.band'), `1 ${lang} bandeau « Débuter » entre le titre et les portes, repère Découvrir avec son mot, bouton « ${W.go} »`);
  const doors = $$('#main .doors > .door');
  /* lot 0 (23 déc.) : une porte dont le titre est déjà le mot d'orientation n'a plus d'étiquette (le carré seul passait pour une étiquette vide) */
  const tagOk = (s, k) => W.doors[k] === W.words[k] ? !s.querySelector('.otag') : txt(s.querySelector('.otag b')) === W.words[k] && s.querySelector('.otag').getAttribute('data-o') === ORIENT[k];
  ok(doors.length === 3 && doors.every((s, k) => s.getAttribute('data-o') === ORIENT[k] && txt(s.querySelector('h3')) === W.doors[k] && tagOk(s, k)
    && s.querySelectorAll('.door-b li a').length === 3 && s.querySelector('a.door-all')),
    `1 ${lang} trois portes ${doors.map(s => `${txt(s.querySelector('h3'))} (${txt(s.querySelector('.otag b'))})`).join(', ')}`);
  /* lot R6 : un mot d'orientation identique au titre de sa porte (FR « Comprendre » ; EN « Understand », « Practise ») n'est pas
     affiché une deuxième fois : le carré de couleur reste, le mot est masqué à l'écran (classe sr) et pour les lecteurs d'écran
     (aria-hidden sur l'étiquette, le titre le dit déjà) ; les autres mots restent affichés et lus */
  const same = s => !s.querySelector('.otag');
  ok(doors.filter(same).length === (lang === 'fr' ? 1 : 2) && doors.every(s => same(s) || (!s.querySelector('.otag').hasAttribute('aria-hidden') && !s.querySelector('.otag b.sr') && txt(s.querySelector('.otag b')) !== txt(s.querySelector('h3')))),
    `1 ${lang} mot d'orientation identique au titre : pas d'étiquette du tout (lot 0, ${doors.filter(same).map(s => txt(s.querySelector('h3'))).join(', ')}) ; les autres mots affichés`);
  const une = $$('#main .une > .une-a');
  const okLinks = une.every(a => { const l = a.querySelector('h3 a'); return l && a.querySelectorAll('a').length === 1 && /^#article-/.test(l.getAttribute('href')); });
  ok(une.length === 3 && une[0].matches('.une-1') && une[0].querySelector('.cover img[alt=""][width][height]') && okLinks, `1 ${lang} trois articles à la une, le titre est le seul lien, illustration dimensionnée sur le premier`);
  ok($$('#main nav.hub a').length === 5, `1 ${lang} sommaire court (${$$('#main nav.hub a').length} liens)`);
  const pb = $('.hs-pause');
  const l0 = txt(pb); if (pb) pb.click(); const l1 = txt(pb); if (pb) pb.click();
  ok(pb && pb.tagName === 'BUTTON' && l0 === W.pause[0] && l1 === W.pause[1] && txt(pb) === W.pause[0] && !pb.hidden, `1 ${lang} bouton Pause de l'animation : « ${l0} » → « ${l1} » → « ${txt(pb)} »`);
  }
  const visible = [...main.querySelectorAll('*')].filter(ownText).map(txt).join(' ') + ' ' + [...main.querySelectorAll('[aria-label],[alt]')].map(e => e.getAttribute('aria-label') || e.getAttribute('alt')).join(' ');
  ok(!OFFER.test(visible), `1 ${lang} aucun mot d'offre, de prix ni de service dans l'accueil ${(OFFER.exec(visible) || [''])[0]}`);
  PAGES[lang] = d.body.innerHTML;
}
if (OLD_HOME) {
  const { w } = await boot('fr', true); const pb = w.document.querySelector('.hs-pause');
  ok(pb && pb.hidden, '1 fr réduire les animations : image fixe, bouton Pause masqué');
}
else note('1 lot F4 : bannière, bandeau, portes, à la une, sommaire et animation de l\'accueil R5 remplacés : contrôles dans qa/f4-check.mjs');

/* ====================================================================== 2. une seule action principale orange */
const hiddenAt = (el, width) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || n.matches('[hidden]')) return true; const d = declared(n, 'display', { width, scheme: 'dark' }); if (d && /^none/.test(d.v.trim())) return true; } return false; };
if (OLD_HOME) {
V.body.innerHTML = PAGES.fr;
for (const lang of ['fr', 'en']) {
  V.body.innerHTML = PAGES[lang];
  /* lot R6 : par la cascade réelle, aucun mot d'orientation visible n'est identique au titre de sa porte, à 1280 et 390 px */
  const shown = b => [1280, 390].some(width => { const c = declared(b, 'clip-path', { width, scheme: 'dark' }), p = declared(b, 'position', { width, scheme: 'dark' }); return !(c && /inset\(50%\)/.test(c.v) && p && /absolute/.test(p.v)) && !hiddenAt(b, width); });
  const doorsV = [...V.querySelectorAll('.doors > .door')];
  ok(doorsV.length === 3 && doorsV.every(s => { const b = s.querySelector('.otag b'); return !b || (txt(b) !== txt(s.querySelector('h3')) && shown(b)); }),
    `2 ${lang} portes, cascade réelle : mot d'orientation affiché quand il diffère du titre, absent sinon (${doorsV.map(s => `${txt(s.querySelector('h3'))} : ${s.querySelector('.otag b') ? (shown(s.querySelector('.otag b')) ? 'mot affiché' : 'mot masqué') : 'pas d’étiquette'}`).join(' ; ')})`);
  const cls = [...V.querySelectorAll('.btn.glow, button.glowb')].filter(el => !hiddenAt(el, 1280) || !hiddenAt(el, 390));
  ok(cls.length === 1 && cls[0].getAttribute('href') === '#debuter', `2 ${lang} une seule action principale par les classes (.btn.glow, button.glowb) : ${cls.map(e => txt(e)).join(', ')}`);
  for (const [theme, label, scheme] of THEMES) {
    const T = themeCtx(theme, scheme); const orange = T.col('--primary');
    const same = c => c && c[3] > .5 && Math.abs(c[0] - orange[0]) + Math.abs(c[1] - orange[1]) + Math.abs(c[2] - orange[2]) < 3;
    const hits = new Set();
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      for (const el of V.querySelectorAll('body *')) {
        if (el.closest('svg')) continue;
        const dd = declared(el, 'background-color', ctx); const b = colorFromDecl(dd, 'bg', varsFor(el, T.vars, ctx));
        if (b && same(b.color) && !hiddenAt(el, width) && txt(el)) hits.add(el);
      }
    }
    const list = [...hits];
    ok(list.length === 1 && list[0].matches('a.btn.glow[href="#debuter"]'), `2 ${lang} ${label} : un seul élément à fond orange avec du texte, à 1280 et 390 px (${list.map(e => `« ${txt(e)} »`).join(', ')})`);
  }
}

/* ====================================================================== 3. débordement horizontal (estimation) */
{
  const T = themeCtx('dark');
  const ctxW = width => ({ width, scheme: 'dark' });
  const fontSize = (el, width, vars) => {   // taille effective en px (héritée), dans le thème donné
    const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
    let px = 16;
    for (const n of chain) {
      const d = declared(n, 'font-size', ctxW(width)); if (!d) continue;
      let v = d.p === 'font' ? parseFont(d.v).size : d.v; if (!v || /inherit/.test(v)) continue;
      v = resolveVars(v, varsFor(n, vars || T.vars, ctxW(width)));
      if (KEYWORD_SIZE[v] !== undefined) { if (KEYWORD_SIZE[v] !== null) px = KEYWORD_SIZE[v]; continue; }
      try { px = evalLen(v, { width, parent: px, cq: width }); } catch {}
    }
    return px;
  };
  const family = (el, width, vars) => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const d = declared(n, 'font-family', ctxW(width)); if (!d) continue;
      const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (!v || /inherit/.test(v)) continue;
      return resolveVars(v, varsFor(n, vars || T.vars, ctxW(width)));
    }
    return resolveVars('var(--font-text)', vars || T.vars);
  };
  const weight = (el, width) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, 'font-weight', ctxW(width)) || (() => { const f = declared(n, 'font', ctxW(width)); const m = f && /(^|\s)([1-9]00|650|550)\s/.exec(f.v); return m ? { v: m[2] } : null; })(); if (d) return parseInt(resolveVars(d.v, T.vars)) || 400; } return 400; };
  const inh = (el, prop, width) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, prop, ctxW(width)); if (d && !/inherit/.test(d.v)) return d.v.trim(); } return 'normal'; };
  const em = (el, width, vars) => { const f = family(el, width, vars); return /JetBrains|monospace/i.test(f) ? .6 : /Instrument/i.test(f) ? .5 : .56; };
  const estW = (el, s, width, vars) => s.length * em(el, width, vars) * fontSize(el, width, vars) * (weight(el, width) >= 600 ? 1.06 : 1);
  const lenOf = (el, prop, width) => { const d = declared(el, prop, ctxW(width)); if (!d) return null; const v = resolveVars(d.v, varsFor(el, T.vars, ctxW(width))); if (/^(auto|none|fit-content|max-content|min-content|0)$/.test(v.trim())) return v.trim() === '0' ? 0 : null; try { return evalLen(v, { width, parent: width, cq: width }); } catch { return null; } };
  const padX = (el, width) => { let p = 0; for (const s of ['padding-left', 'padding-right']) { const v = lenOf(el, s, width); if (v) p += v; } const d = declared(el, 'padding', ctxW(width)); if (d && !p) { const parts = splitTop(resolveVars(d.v, T.vars), ' '); const x = parts.length === 1 ? parts[0] : parts[1]; try { p = 2 * evalLen(x, { width, parent: 16, cq: width }); } catch {} } return p; };
  const rows = [];
  for (const lang of ['fr', 'en']) {
    V.body.innerHTML = PAGES[lang];
    const scope = [...V.querySelectorAll('.hero-txt, .hero-txt *, .pc-band, .pc-band *')];
    for (const theme of ['dark', 'terminal']) {
      const TT = themeCtx(theme, 'dark');
      for (const width of [320, 360, 390, 500]) {
        const gut = evalLen(resolveVars('var(--gutter)', TT.vars), { width, parent: 16, cq: width });
        const avail = width - 2 * gut, bad = [];
        for (const el of scope) {
          if (hiddenAt(el, width)) continue;
          for (const p of ['width', 'min-width']) { const v = lenOf(el, p, width); if (v && v > avail + .5) bad.push(`${el.className || el.tagName} ${p} ${Math.round(v)} px`); }
          if (!ownText(el)) continue;
          const s = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(' ').replace(/\s+/g, ' ').trim();
          const ws = inh(el, 'white-space', width), ow = inh(el, 'overflow-wrap', width) + inh(el, 'word-break', width);
          if (/nowrap|pre(?!-wrap|-line)/.test(ws)) { const e = estW(el, s, width, TT.vars) + padX(el, width); if (e > avail) bad.push(`texte insécable « ${s.slice(0, 30)}… » ≈ ${Math.round(e)} px`); }
          const word = s.split(/[\s\u00a0]+/).reduce((a, b) => b.length > a.length ? b : a, '');
          if (!/anywhere|break-word|break-all/.test(ow)) { const e = estW(el, word, width, TT.vars); if (e > avail) bad.push(`mot « ${word} » ≈ ${Math.round(e)} px`); }
        }
        /* bannière : ligne flexible = pastille (insécable) + écart + mot le plus long du texte */
        const a = V.querySelector('.hero-new a'), pill = a && a.querySelector('.pill'), span = a && a.querySelector(':scope > span:last-child');
        if (a && pill && span) {
          if (/nowrap/.test(inh(span, 'white-space', width))) bad.push('texte de la bannière insécable');
          const gap = lenOf(a, 'gap', width) || 0;
          const word = txt(span).split(/\s+/).reduce((x, y) => y.length > x.length ? y : x, '');
          const line = estW(pill, txt(pill), width, TT.vars) + padX(pill, width) + 2 + gap + estW(span, word, width, TT.vars);
          rows.push(`${lang}/${theme}/${width}:${Math.round(line)}≤${Math.round(avail)}`);
          if (line > avail) bad.push(`bannière : pastille + mot le plus long ≈ ${Math.round(line)} px`);
        } else bad.push('bannière absente');
        ok(bad.length === 0, `3 ${lang} ${theme === 'dark' ? 'Nuit/Jour/Auto' : 'Terminal'} ${width} px : rien de plus large que ${Math.round(avail)} px (fenêtre − 2 × ${Math.round(gut)} px) dans la bannière, le hero et le bandeau ${bad.slice(0, 4).join(' | ')}`);
      }
    }
  }
  note(`3 largeur estimée de la ligne de la bannière (pastille + mot le plus long) / disponible : ${rows.join(' ')}`);
  note('3 limite : estimation sans moteur de mise en page (métriques moyennes, pas de rendu réel) ; à confirmer sur le site publié à 320, 360, 390 et 500 px');
}

/* ====================================================================== 4. contrastes de l'accueil */
for (const lang of ['fr', 'en']) {
  V.body.innerHTML = PAGES[lang];
  const main = V.querySelector('#main');
  for (const [theme, label, scheme] of THEMES) {
    const T = themeCtx(theme, scheme); const bad = []; let worst = [99, ''], n = 0;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr, svg') || hiddenAt(el, width)) continue;
        const fg0 = effColor(el, T.vars, ctx), bg = effBg(el, T.vars, ctx);
        if (!fg0 || !bg) { bad.push(`${el.className || el.tagName} : couleur introuvable`); continue; }
        const fg = fg0[3] < 1 ? over(fg0, bg) : fg0; const r = ratio(fg, bg); n++;
        if (r < TXT) bad.push(`${el.className || el.tagName} « ${txt(el).slice(0, 24)} » ${hex(fg)}/${hex(bg)} = ${r.toFixed(2)} @${width}`);
        if (r < worst[0]) worst = [r, `${el.className || el.tagName} « ${txt(el).slice(0, 24)} »`];
      }
      for (const el of main.querySelectorAll('.btn-2, .hs-pause')) {
        if (hiddenAt(el, width)) continue;
        const d = declared(el, 'border-color', ctx); const c = colorFromDecl(d, 'border', varsFor(el, T.vars, ctx)); const bg = effBg(el.parentElement, T.vars, ctx);
        if (el.matches('.btn-2') && (!c || ratio(over(c.color, bg), bg) < UI)) bad.push(`bord du bouton secondaire « ${txt(el)} » ${c ? ratio(over(c.color, bg), bg).toFixed(2) : '?'} @${width}`);
      }
      for (const el of main.querySelectorAll('.door-h')) {
        const d = declared(el, 'border-bottom-color', ctx); const v = d && resolveVars(d.v, varsFor(el, T.vars, ctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop();
        const r = c ? Math.min(ratio(c, effBg(el, T.vars, ctx)), ratio(c, effBg(el.parentElement, T.vars, ctx))) : 0;
        if (r < UI) bad.push(`filet de porte ${el.parentElement.getAttribute('data-o')} = ${r.toFixed(2)} @${width}`);
      }
    }
    ok(bad.length === 0, `4 ${lang} ${label} : ${n} textes de l'accueil ≥ 4,5:1, bords des boutons secondaires et filets des portes ≥ 3:1 ; le plus juste : ${worst[1]} ${worst[0].toFixed(2)}:1 ${bad.slice(0, 5).join(' | ')}`);
  }
}
note('4 limite : les libellés posés sur le canvas animé (réseau de démonstration, légende) sont mesurés sur le fond de la page, pas sur le dessin');

}
else note('2-4 lot F4 : action principale, débordements et contrastes de l\'accueil : qa/f4-check.mjs (sections 1, 2, 8)');

/* ====================================================================== 5. aucune italique, Instrument Serif ≥ 22 px */
{
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const italCss = css.filter(f => /font-style\s*:\s*(italic|oblique)|italic\.woff2/i.test(rd(f).replace(/\/\*[\s\S]*?\*\//g, '')));
  ok(italCss.length === 0 && !/italic/i.test(html.replace(/<!--[\s\S]*?-->/g, '')), `5 aucune police ni règle italique dans les feuilles de l'accueil (${css.join(', ')}) ni dans index.html ${italCss.join(' ')}`);
  for (const lang of ['fr', 'en']) {
    V.body.innerHTML = PAGES[lang];
    const main = V.querySelector('#main'); const bad = [], small = [];
    for (const el of main.querySelectorAll('*')) {
      if (!el.textContent.trim()) continue;
      for (const width of [1280, 390]) {
        const fs2 = (() => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, 'font-style', { width, scheme: 'dark' }); if (d) return d.v.trim(); if (/^(em|i|cite|var|dfn|address)$/i.test(n.localName)) return 'italic (balise ' + n.localName + ')'; } return 'normal'; })();
        if (!/^normal/.test(fs2)) bad.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${fs2}`);
      }
    }
    ok(bad.length === 0, `5 ${lang} aucun texte en italique dans l'accueil, à 1280 et 390 px ${[...new Set(bad)].slice(0, 4).join(' | ')}`);
    /* Instrument Serif : seulement pour les titres d'au moins 22 px (Terminal : tout en Mono) */
    const fsz = (el, width) => {
      const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
      let px = 16; const T = themeCtx('dark');
      for (const n of chain) { const d = declared(n, 'font-size', { width, scheme: 'dark' }); if (!d) continue; let v = d.p === 'font' ? parseFont(d.v).size : d.v; if (!v || /inherit/.test(v)) continue; v = resolveVars(v, varsFor(n, T.vars, { width })); if (KEYWORD_SIZE[v] != null) { px = KEYWORD_SIZE[v]; continue; } try { px = evalLen(v, { width, parent: px, cq: width }); } catch {} }
      return px;
    };
    let nSerif = 0;
    for (const theme of ['dark', 'light']) {
      const T = themeCtx(theme, theme === 'light' ? 'light' : 'dark');
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr')) continue;
        for (const width of [320, 360, 390, 768, 1280]) {
          let fam = null;
          for (let n = el; n && n.nodeType === 1 && fam === null; n = n.parentElement) { const d = declared(n, 'font-family', { width, scheme: 'dark' }); if (d) { const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (v && !/inherit/.test(v)) fam = resolveVars(v, varsFor(n, T.vars, { width })); } }
          if (!fam || !/Instrument/i.test(fam) || hiddenAt(el, width)) continue;
          nSerif++; const px = fsz(el, width);
          if (px < 22 - .01) small.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${px.toFixed(1)} px @${width}`);
        }
      }
    }
    ok(nSerif > 0 && small.length === 0, `5 ${lang} Instrument Serif jamais sous 22 px (${nSerif} mesures, 320 à 1280 px, Nuit et Jour) ${[...new Set(small)].slice(0, 4).join(' | ')}`);
  }
}

/* ====================================================================== 6. pages statiques */
for (const lang of ['fr', 'en']) {
  const f = path.join(ROOT, lang, 'index.html');
  if (!fs.existsSync(f)) { ok(false, `6 ${lang}/index.html absent`); continue; }
  const s = fs.readFileSync(f, 'utf8'); const d = new JSDOM(s).window.document; const W = WANT[lang];
  /* lot F4 : promesse, action principale (lien statique debuter/), trois portes Lire / Outils / Jeux */
  /* lot 4 de la V3 : l'accueil repris dans le sommaire a deux univers (.cc-porte) au lieu des trois portes, et un seul bouton principal V3 */
  const doors = [...d.querySelectorAll('#main .c-door, #main .cc-porte')];
  const glow = [...d.querySelectorAll('.btn.glow, button.glowb, .c-cta, .cc-btn--primaire')];
  ok(d.querySelectorAll('h1').length === 1 && glow.length === 1 && glow[0].getAttribute('href') === 'debuter/' && txt(glow[0]).startsWith(W.go)
    && doors.length === 2 && doors.every(x => txt(x.querySelector('h2, h3')) && x.querySelectorAll('a[href]').length >= 3)
    && !d.querySelector('#main em, #main i:not(:empty), script:not([type]):not([src])'),
    `6 ${lang}/index.html (sans JavaScript) : un h1, une seule action principale (lien statique debuter/), deux univers, sans italique`);
}

/* ====================================================================== 7. poids de l'accueil */
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const js = [...html.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  const cssT = css.reduce((t, f) => t + gz(f), 0), tot = gz('index.html') + cssT + js.reduce((t, f) => t + gz(f), 0);
  /* lot F2 : la coque v2 (v2/tokens.css, v2/coque.css) remplace l'ancien en-tête et la recherche chargée d'emblée ; elle est comptée dans le poids total de l'accueil (et contrôlée par qa/f2-check.mjs), ce budget ne porte plus que sur l'ancien CSS */
  const cssOld = css.filter(f => !f.startsWith('v2/')).reduce((t, f) => t + gz(f), 0);
  ok(cssOld <= 29854, `7 CSS (ancien système) chargé sur l'accueil : ${cssOld} o gzip ≤ 29 854 (avant le lot, main 29886c8)`);
  ok(tot <= 154582, `7 poids de l'accueil (HTML + scripts non différés + CSS) : ${tot} o gzip ≤ 154 582 (avant le lot)`);
  /* lot F4 : hero.js supprimé (illustration statique) */
  ok(!fs.existsSync(path.join(ROOT, 'hero.js')) || gz('hero.js') <= 8039, `7 animation hero.js : ${fs.existsSync(path.join(ROOT, 'hero.js')) ? gz('hero.js') + ' o gzip ≤ 8 039 (avant le lot)' : 'supprimée (lot F4)'}`);
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
