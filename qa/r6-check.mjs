/* Contrôle du lot R6 (refonte M5, suite : pages-carrefours #articles, #outils, #jeux et sous-pages #jeux-pedagogiques,
   #jeux-detente ; maquettes 02, 04, 06 du design system Fusion ; correction des portes de l'accueil).
   Usage : node qa/r6-check.mjs <dossier du site>
   1. structure FR et EN de chaque page : un seul h1 dans toute la page, titres sans saut de niveau, fil d'Ariane, surtitre avec
      le mot d'orientation (Comprendre pour les articles, Pratiquer pour les outils et les jeux) ; TOUTES les entrées des données
      présentes (articles, outils, jeux pédagogiques et de détente, comptés dans les données du site) ; chaque carte porte le mot
      d'orientation et son titre est son seul lien ; jeux de détente en lignes sans image ; sous-pages ouvertes sur leur famille
   2. filtres : pastilles = vrais boutons avec aria-pressed (un seul enfoncé), groupe nommé, champ de recherche étiqueté, compteur
      en role=status mis à jour ; un clic change la liste sans redessiner la page (le focus reste sur la commande) ; liste vide :
      message et bouton « Effacer les filtres » qui remet tout à zéro et rend le focus au champ. jsdom ne simule pas l'activation
      au clavier (Entrée, Espace) : elle est garantie par l'usage de <button> et <input> natifs, sans tabindex négatif.
   3. au plus UNE action principale orange par page (aucune sur ces catalogues) : par les classes et par le fond effectif
      (cascade réelle) dans Nuit, Jour, Terminal et Auto, à 1280 et 390 px
   4. contrastes effectifs de tous les textes de ces pages (Nuit, Jour, Terminal, Auto clair et sombre ; 1280 et 390 px) ≥ 4,5:1 ;
      bord des pastilles et du champ, filet d'orientation des cartes, contour de focus des cartes et des lignes ≥ 3:1
   5. débordement horizontal à 320, 360 et 390 px : ESTIMATION sur la cascade réelle (largeurs déclarées, texte insécable, mot le
      plus long) comme qa/r5-check.mjs. NE MESURE PAS : la mise en page réelle (jsdom n'en calcule aucune), les métriques des
      polices, les grilles et les images ; body a overflow-x: clip, un débordement serait coupé, pas défilable
   6. aucune italique, Instrument Serif jamais sous 22 px (320 à 1280 px) ; mouvement : la règle « réduire les animations »
      de style.css coupe transitions et animations, le bloc du lot n'en déclare aucune ; sous-page ouverte sans erreur
   7. pages statiques fr/ et en/ (articles, outils, jeux) : lisibles sans JavaScript (un h1, toutes les entrées en liens statiques,
      ni champ, ni bouton, ni script de page), liens de l'en-tête vers ces pages, familles de jeux ancrées (#g-edu, #g-fun)
   8. poids (zlib niveau 9, comme qa/r4-check.mjs section 6) : accueil et ouverture de chaque page (accueil + modules data-routes
      de la langue + leurs data-css ; EN : + data-en.js) ≤ avant le lot (main 794d079)
   9. accueil : aucun mot d'orientation visible identique au titre de sa porte (cascade réelle)
   10. sans offre : aucune ligne ajoutée depuis main 794d079 (code et textes, hors pages générées et tests) ne parle de tarif, prix,
       €, $ suivi d'un chiffre, offre ou services ; CSP de index.html inchangée
   Le moteur CSS (sections marquées « repris de r1-check ») est celui de qa/r5-check.mjs, limité aux feuilles chargées sur ces pages.
   LOT F3 : sections 1 à 7 retirées (les catalogues v2 les remplacent, contrôlés par qa/f3-check.mjs) ; 0, 8, 9 et 10 gardées. */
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
/* ces pages ne chargent aucune feuille de module (aucun data-css sur leurs routes) : seules les feuilles de l’accueil comptent */
for (const f of SHELL) loadSheet(f, ENTRIES, CUSTOM);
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


/* ====================================================================== lot R6 : rendu des pages-carrefours */
import { execFileSync } from 'child_process';
const html = rd('index.html');
const BASE = '794d079';
const ROUTES = ['articles', 'outils', 'jeux', 'jeux-pedagogiques', 'jeux-detente'];
const WORD = { fr: { articles: 'Comprendre', other: 'Pratiquer' }, en: { articles: 'Understand', other: 'Practise' } };
const OFFER = /tarif|prix|€|\$\s?\d|\boffres?\b|\bservices?\b|\bprice|\bpricing|\boffers?\b/i;
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
async function boot(lang, hash, reduce = false) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#' + hash, virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window, scrolls = [];
  w.matchMedia = q => ({ matches: reduce && /reduced-motion:\s*reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function (o) { scrolls.push([this.id, o]); };
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = rd(m[1]); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, d: w.document, errors, go, scrolls };
}
/* données du site (aucune liste écrite en dur dans ce test) */
const DATA = {};
const PAGES = {};      // `${lang}/${route}` -> innerHTML du body rendu
for (const lang of ['fr', 'en']) {
  const { w, d, errors, go } = await boot(lang, 'accueil');
  DATA[lang] = w.eval(`({ art: CY.D().ARTICLES.map(a => ({ slug: a.slug, cat: a.cat, t: a.titre })), tools: CY.t('tools').map(x => x[0]),
    edu: CY.t('games').map(x => x[0]), fun: CY.t('fun').map(x => x[0]), grp: (CY.t('toolGroups') || []).map(g => [g[0], g[2]]) })`);
  ok(errors.length === 0, `0 ${lang} site chargé sans erreur ${errors.slice(0, 2).join(' | ')}`);
  const D0 = DATA[lang];
  ok(D0.art.length >= 16 && D0.tools.length >= 10 && D0.edu.length + D0.fun.length >= 16, `0 ${lang} données : ${D0.art.length} articles, ${D0.tools.length} outils, ${D0.edu.length} + ${D0.fun.length} jeux`);
  for (const r of ROUTES) { await go(r); PAGES[`${lang}/${r}`] = d.body.innerHTML; }
  await go('accueil'); PAGES[`${lang}/accueil`] = d.body.innerHTML;
}

/* lot F3 : les pages-carrefours du lot R6 sont remplacées par les catalogues v2 (v2/catalogue.js, générés depuis les fiches) ;
   leurs contrôles de structure, filtres, contrastes, débordement, typographie et pages statiques (sections 1 à 7) passent dans
   qa/f3-check.mjs. Restent ici : le chargement des données (0), le poids par rapport à main 794d079 (8), les portes de l'accueil (9)
   et « sans offre » (10). */
const F3 = true;
const hiddenAt = (el, width) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || n.matches('[hidden]')) return true; const d = declared(n, 'display', { width, scheme: 'dark' }); if (d && /^none/.test(d.v.trim())) return true; } return false; };
if (!F3) {
/* ====================================================================== 1. structure et entrées */
for (const lang of ['fr', 'en']) {
  const D0 = DATA[lang];
  for (const r of ROUTES) {
    const { w, d, errors, scrolls } = await boot(lang, r); const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
    await sleep(60);
    const main = $('#main'), hub = r.startsWith('jeux') ? 'jeux' : r, word = hub === 'articles' ? WORD[lang].articles : WORD[lang].other;
    ok(errors.length === 0 && !main.querySelector('.oops'), `1 ${lang} #${r} rendu sans erreur ${errors.slice(0, 2).join(' | ')}`);
    const lv = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
    ok(d.querySelectorAll('h1').length === 1 && lv[0] === 1 && lv.every((n, i) => !i || n <= lv[i - 1] + 1), `1 ${lang} #${r} : un seul h1 dans la page, titres sans saut (${lv.join(' ')})`);
    const kick = main.querySelector('.ph .kick .otag');
    ok(main.querySelector('.ph nav.crumbs [aria-current="page"]') && kick && txt(kick.querySelector('b')) === word && kick.getAttribute('data-o') === (hub === 'articles' ? 'comprendre' : 'pratiquer'),
      `1 ${lang} #${r} : fil d'Ariane et surtitre « ${txt(kick)} » (mot d'orientation ${word})`);
    const links = h => $$(`#main a[href="${h}"]`);
    if (hub === 'articles') {
      const hrefs = new Set($$('#main a[href^="#article-"]').map(a => a.getAttribute('href')));
      ok(hrefs.size === D0.art.length && D0.art.every(a => hrefs.has('#article-' + a.slug)), `1 ${lang} #articles : les ${D0.art.length} articles des données présents (${hrefs.size})`);
      const cards = $$('#main .hub-r .card'), une = $$('#main .une > .une-a');
      ok(une.length === 3 && une.every(u => u.querySelectorAll('a').length === 1 && u.querySelector('h3 a')) && cards.length === D0.art.length - 3
        && cards.every(c => c.querySelectorAll('a').length === 1 && c.querySelector('h3 a') && txt(c.querySelector('.otag b')) === word && /^\d+ min$/.test(txt(c.querySelector('.hc-m')).split(' · ').pop())),
        `1 ${lang} #articles : 3 à la une puis ${cards.length} cartes ; titre seul lien, mot « ${word} », durée sur chaque carte`);
    } else if (hub === 'outils') {
      ok(D0.tools.every(id => links('#' + id).length === 1), `1 ${lang} #outils : les ${D0.tools.length} outils des données présents, un lien chacun`);
      const cards = $$('#main .hub-r .card');
      ok(cards.length === D0.tools.length && cards.every(c => c.matches('.o[data-o="pratiquer"]') && c.querySelectorAll('a').length === 1 && txt(c.querySelector('.otag b')) === word),
        `1 ${lang} #outils : ${cards.length} cartes à filet Pratiquer, titre seul lien, mot « ${word} » et famille`);
    } else {
      ok([...D0.edu, ...D0.fun].every(id => links('#' + id).length === 1), `1 ${lang} #${r} : les ${D0.edu.length + D0.fun.length} jeux des données présents, un lien chacun`);
      const cards = $$('#g-edu .card'), rows = $$('#g-fun .fun-l > li');
      ok(cards.length === D0.edu.length && cards.every(c => c.querySelectorAll('a').length === 1 && txt(c.querySelector('.otag b')) === word && D0.edu.includes(c.querySelector('h3 a').getAttribute('href').slice(1)))
        && rows.length === D0.fun.length && rows.every(li => li.querySelectorAll('a').length === 1 && !li.querySelector('img') && D0.fun.includes(li.querySelector('a').getAttribute('href').slice(1))),
        `1 ${lang} #${r} : ${cards.length} cartes de jeux pédagogiques (mot « ${word} »), ${rows.length} lignes de détente sans image (règle 6)`);
      if (r !== 'jeux') {
        const f = r === 'jeux-pedagogiques' ? 'g-edu' : 'g-fun';
        ok(d.activeElement && d.activeElement.id === f && scrolls.some(s => s[0] === f), `1 ${lang} #${r} : page des jeux ouverte sur sa famille (#${f} reçoit le focus)`);
      }
    }
    const chrome = [...main.querySelectorAll('.ph, .hub-f, .hub-sh')].map(txt).join(' ');
    ok(!OFFER.test(chrome), `1 ${lang} #${r} : aucun mot d'offre ni de prix dans l'en-tête, les filtres et les titres ${(OFFER.exec(chrome) || [''])[0]}`);
  }
}

/* ====================================================================== 2. filtres au clavier, état annoncé */
for (const lang of ['fr', 'en']) {
  const D0 = DATA[lang];
  for (const r of ['articles', 'outils', 'jeux']) {
    const { w, d } = await boot(lang, r); const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
    const bar = $('#main .hub-f'), st = bar && bar.querySelector('[role="status"]'), inp = bar && bar.querySelector('input[type="search"]');
    const nameOf = el => el && el.closest('label') ? txt(el.closest('label')) : '';
    ok(inp && nameOf(inp) && !inp.disabled && inp.tabIndex >= 0 && st && txt(st), `2 ${lang} #${r} : champ de recherche étiqueté « ${nameOf(inp)} », compteur annoncé « ${txt(st)} »`);
    const total = r === 'articles' ? D0.art.length : r === 'outils' ? D0.tools.length : D0.edu.length + D0.fun.length;
    const listed = () => new Set($$('#main .hub-r a[href^="#"]').map(a => a.getAttribute('href'))).size;
    const num = () => +(/\d+/.exec(txt(st)) || [-1])[0];
    ok(num() === total && listed() === total, `2 ${lang} #${r} : ${total} entrées annoncées et listées sans filtre`);
    const before = $('#main .ph');
    if (r !== 'jeux') {
      const grp = bar.querySelector('[role="group"][aria-label]'), pills = grp ? [...grp.querySelectorAll('button')] : [];
      ok(pills.length >= 3 && pills.every(b => b.type === 'button' && b.hasAttribute('aria-pressed') && !b.disabled && b.tabIndex >= 0) && pills.filter(b => b.getAttribute('aria-pressed') === 'true').length === 1,
        `2 ${lang} #${r} : groupe « ${grp && grp.getAttribute('aria-label')} » de ${pills.length} boutons à aria-pressed, un seul enfoncé`);
      const b = pills[2]; b.focus(); b.click(); await sleep(10);
      const key = b.getAttribute('data-c');
      const want = r === 'articles' ? D0.art.filter(a => a.cat === key).map(a => '#article-' + a.slug) : (D0.grp.find(g => g[0] === key) || [, []])[1].filter(id => D0.tools.includes(id)).map(id => '#' + id);
      const got = new Set($$('#main .hub-r a[href^="#"]').map(a => a.getAttribute('href')));
      ok(want.length > 0 && got.size === want.length && want.every(h => got.has(h)) && num() === want.length && b.getAttribute('aria-pressed') === 'true' && pills.filter(x => x.getAttribute('aria-pressed') === 'true').length === 1
        && d.activeElement === b && $('#main .ph') === before && txt($('#main .hub-r h2')) === key,
        `2 ${lang} #${r} : clic sur « ${key} » → ${got.size} entrées, compteur « ${txt(st)} », bouton enfoncé, focus gardé, en-tête intact, titre de liste « ${txt($('#main .hub-r h2'))} »`);
      pills[0].click(); await sleep(10);
      ok(num() === total && pills[0].getAttribute('aria-pressed') === 'true', `2 ${lang} #${r} : retour à « ${txt(pills[0])} » → ${num()}`);
    }
    const term = { articles: 'phishing', outils: lang === 'fr' ? 'mot de passe' : 'password', jeux: 'phishing' }[r];
    inp.focus(); inp.value = term; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
    const hit = $$('#main .hub-r :is(.card, .une-a, li)').filter(c => c.querySelector('a'));
    ok(num() > 0 && num() < total && hit.length === num() && hit.every(c => fold(c.textContent).includes(fold(term)) || fold(txt(c.querySelector('.otag'))).includes(fold(term))) && d.activeElement === inp,
      `2 ${lang} #${r} : recherche « ${term} » → ${num()} entrées qui la contiennent, focus resté dans le champ`);
    inp.value = 'zzqx'; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
    const empty = $('#main .hub-r .empty'), clear = empty && empty.querySelector('button[type="button"]');
    ok(num() === 0 && empty && txt(empty.querySelector('b')) && clear && txt(clear), `2 ${lang} #${r} : aucun résultat → « ${txt(empty && empty.querySelector('b'))} » et bouton « ${txt(clear)} », compteur « ${txt(st)} »`);
    if (clear) clear.click(); await sleep(10);
    ok(num() === total && listed() === total && inp.value === '' && d.activeElement === inp && (r === 'jeux' || bar.querySelector('[aria-pressed="true"]') === bar.querySelector('[data-c="all"]')),
      `2 ${lang} #${r} : « Effacer les filtres » → ${num()} entrées, champ vide et focus rendu au champ`);
  }
}
note('2 limite : jsdom ne simule pas Entrée ni Espace ; les commandes sont des <button> et <input> natifs, sans tabindex négatif, activables au clavier');

/* ====================================================================== 3. au plus une action principale orange */
for (const key of Object.keys(PAGES).filter(k => !k.endsWith('/accueil'))) {
  V.body.innerHTML = PAGES[key];
  const cls = [...V.querySelectorAll('.btn.glow, button.glowb')].filter(el => !hiddenAt(el, 1280) || !hiddenAt(el, 390));
  const hits = new Set();
  for (const [theme, , scheme] of THEMES) {
    const T = themeCtx(theme, scheme); const orange = T.col('--primary');
    const same = c => c && c[3] > .5 && Math.abs(c[0] - orange[0]) + Math.abs(c[1] - orange[1]) + Math.abs(c[2] - orange[2]) < 3;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      for (const el of V.querySelectorAll('body *')) {
        if (el.closest('svg')) continue;
        const dd = declared(el, 'background-color', ctx); const b = colorFromDecl(dd, 'bg', varsFor(el, T.vars, ctx));
        if (b && same(b.color) && !hiddenAt(el, width) && txt(el)) hits.add(el);
      }
    }
  }
  ok(cls.length <= 1 && hits.size <= 1 && !V.querySelector('#main .btn.glow, #main button.glowb'), `3 ${key} : au plus une action principale orange (classes : ${cls.length} ; fond orange effectif, 4 thèmes, 1280 et 390 px : ${hits.size}${[...hits].map(e => ` « ${txt(e)} »`).join('')}) ; aucune dans le contenu du catalogue`);
}

/* ====================================================================== 4. contrastes */
const THEMES5 = [...THEMES, ['none', 'Auto (appareil sombre)', 'dark']];
const lineColor = (el, prop, ctx, vars) => { const d = declared(el, prop, ctx); if (!d) return null; const v = resolveVars(d.v, varsFor(el, vars, ctx)); const c = splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); return c || null; };
for (const key of ['fr/articles', 'en/articles', 'fr/outils', 'en/outils', 'fr/jeux', 'en/jeux']) {
  for (const [theme, label, scheme] of THEMES5) {
    const T = themeCtx(theme, scheme); const bad = []; let worst = [99, ''], n = 0, nUi = 0;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      V.body.innerHTML = PAGES[key];
      /* état enfoncé et liste filtrée : la page telle qu'après un clic (2e pastille) est aussi mesurée */
      const variants = [V.body.innerHTML];
      const p2 = V.querySelector('.cats button:nth-child(2)'); if (p2) { V.querySelectorAll('.cats button').forEach(b => b.setAttribute('aria-pressed', String(b === p2))); variants.push(V.body.innerHTML); }
      for (const variant of variants) {
        V.body.innerHTML = variant;
        const main = V.querySelector('#main');
        for (const el of main.querySelectorAll('*')) {
          if (!ownText(el) || el.closest('.sr, svg') || hiddenAt(el, width)) continue;
          const fg0 = effColor(el, T.vars, ctx), bg = effBg(el, T.vars, ctx);
          if (!fg0 || !bg) { bad.push(`${el.className || el.tagName} : couleur introuvable`); continue; }
          const fg = fg0[3] < 1 ? over(fg0, bg) : fg0; const r = ratio(fg, bg); n++;
          if (r < TXT) bad.push(`${el.className || el.tagName} « ${txt(el).slice(0, 24)} » ${hex(fg)}/${hex(bg)} = ${r.toFixed(2)} @${width}`);
          if (r < worst[0]) worst = [r, `${el.className || el.localName} « ${txt(el).slice(0, 24)} »`];
        }
        /* bords des pastilles et du champ (1.4.11), filet d'orientation des cartes, contour de focus des cartes et des lignes */
        for (const el of main.querySelectorAll('.cats button, .hub-f input')) {
          const c = lineColor(el, 'border-color', ctx, T.vars), bg = effBg(el.parentElement, T.vars, ctx); nUi++;
          if (!c || ratio(over(c, bg), bg) < UI) bad.push(`bord de « ${txt(el) || el.localName} » ${c ? ratio(over(c, bg), bg).toFixed(2) : '?'} @${width}`);
        }
        for (const el of main.querySelectorAll('.card.o')) {
          const d = declared(el, 'border-top', ctx) || declared(el, 'border-top-color', ctx); const v = d && resolveVars(d.v, varsFor(el, T.vars, ctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); nUi++;
          const r = c ? Math.min(ratio(c, effBg(el, T.vars, ctx)), ratio(c, effBg(el.parentElement, T.vars, ctx))) : 0;
          if (r < UI) bad.push(`filet de carte ${r.toFixed(2)} @${width}`);
        }
        for (const el of main.querySelectorAll('.card.hc, .fun-l li')) {
          const fctx = { ...ctx, state: ['focus-visible', 'focus-within'] }; const d = declared(el, 'outline', fctx); nUi++;
          const v = d && resolveVars(d.v, varsFor(el, T.vars, fctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop();
          const r = c ? ratio(c, effBg(el.parentElement, T.vars, ctx)) : 0;
          if (r < UI) bad.push(`contour de focus de ${el.className || el.localName} ${r.toFixed(2)} @${width}`);
        }
      }
    }
    ok(bad.length === 0 && n > 0, `4 ${key} ${label} : ${n} textes ≥ 4,5:1 et ${nUi} bords, filets et contours ≥ 3:1 (1280 et 390 px, pastille enfoncée comprise) ; le plus juste : ${worst[1]} ${worst[0].toFixed(2)}:1 ${[...new Set(bad)].slice(0, 5).join(' | ')}`);
  }
}

/* ====================================================================== 5. débordement horizontal (estimation, comme r5-check) */
{
  const T = themeCtx('dark');
  const ctxW = width => ({ width, scheme: 'dark' });
  const fontSize = (el, width, vars) => {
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
  /* une largeur en % suit son conteneur (elle ne déborde que si lui déborde) : seules les largeurs absolues sont comparées */
  const lenOf = (el, prop, width) => { const d = declared(el, prop, ctxW(width)); if (!d) return null; const v = resolveVars(d.v, varsFor(el, T.vars, ctxW(width))); if (/^(auto|none|fit-content|max-content|min-content|0)$/.test(v.trim())) return v.trim() === '0' ? 0 : null; if (/%/.test(v) && /^(width|min-width)$/.test(prop)) return null; try { return evalLen(v, { width, parent: width, cq: width }); } catch { return null; } };
  const padX = (el, width) => { let p = 0; for (const s of ['padding-left', 'padding-right']) { const v = lenOf(el, s, width); if (v) p += v; } const d = declared(el, 'padding', ctxW(width)); if (d && !p) { const parts = splitTop(resolveVars(d.v, T.vars), ' '); const x = parts.length === 1 ? parts[0] : parts[1]; try { p = 2 * evalLen(x, { width, parent: 16, cq: width }); } catch {} } return p; };
  for (const key of ['fr/articles', 'en/articles', 'fr/outils', 'en/outils', 'fr/jeux', 'en/jeux']) {
    V.body.innerHTML = PAGES[key];
    const scope = [...V.querySelectorAll('#main .ph, #main .ph *, #main .hub-f, #main .hub-f *, #main .hub-r, #main .hub-r *')];
    const worst = [];
    for (const theme of ['dark', 'terminal']) {
      const TT = themeCtx(theme, 'dark');
      for (const width of [320, 360, 390]) {
        const gut = evalLen(resolveVars('var(--gutter)', TT.vars), { width, parent: 16, cq: width });
        const avail = width - 2 * gut, bad = []; let big = [0, ''];
        for (const el of scope) {
          if (hiddenAt(el, width) || el.closest('.sr')) continue;
          for (const p of ['width', 'min-width']) { const v = lenOf(el, p, width); if (v && v > avail + .5) bad.push(`${el.className || el.tagName} ${p} ${Math.round(v)} px`); }
          if (!ownText(el)) continue;
          const s = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(' ').replace(/\s+/g, ' ').trim();
          const ws = inh(el, 'white-space', width), ow = inh(el, 'overflow-wrap', width) + inh(el, 'word-break', width);
          /* une pastille est insécable : son texte et celui de son compteur, plus ses marges intérieures */
          const unit = el.closest('.cats button');
          if (/nowrap|pre(?!-wrap|-line)/.test(ws) || (unit && el === unit)) { const e = estW(el, txt(unit || el), width, TT.vars) + padX(unit || el, width); if (e > avail) bad.push(`texte insécable « ${s.slice(0, 30)}… » ≈ ${Math.round(e)} px`); if (e > big[0]) big = [e, txt(unit || el).slice(0, 30)]; }
          const word = s.split(/[\s\u00a0]+/).reduce((a, b) => b.length > a.length ? b : a, '');
          if (!/anywhere|break-word|break-all/.test(ow)) { const e = estW(el, word, width, TT.vars) + (el.closest('.card') ? 2 * 24 : 0); if (e > avail) bad.push(`mot « ${word} » ≈ ${Math.round(e)} px`); if (e > big[0]) big = [e, word]; }
        }
        worst.push(`${theme}/${width}: ${Math.round(big[0])}≤${Math.round(avail)} (${big[1]})`);
        ok(bad.length === 0, `5 ${key} ${theme === 'dark' ? 'Nuit/Jour/Auto' : 'Terminal'} ${width} px : rien de plus large que ${Math.round(avail)} px (fenêtre − 2 × ${Math.round(gut)} px) ${bad.slice(0, 4).join(' | ')}`);
      }
    }
    note(`5 ${key} élément insécable le plus large estimé : ${worst.join(' ; ')}`);
  }
  note('5 limite : estimation sans moteur de mise en page (métriques moyennes, marge intérieure des cartes comptée 2 × 24 px) ; grilles, images et retours à la ligne réels non mesurés : à confirmer sur le site publié à 320 et 390 px');
}

/* ====================================================================== 6. typographie et mouvement */
{
  const fsz = (el, width) => {
    const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
    let px = 16; const T = themeCtx('dark');
    for (const n of chain) { const d = declared(n, 'font-size', { width, scheme: 'dark' }); if (!d) continue; let v = d.p === 'font' ? parseFont(d.v).size : d.v; if (!v || /inherit/.test(v)) continue; v = resolveVars(v, varsFor(n, T.vars, { width })); if (KEYWORD_SIZE[v] != null) { px = KEYWORD_SIZE[v]; continue; } try { px = evalLen(v, { width, parent: px, cq: width }); } catch {} }
    return px;
  };
  for (const key of ['fr/articles', 'en/articles', 'fr/outils', 'en/outils', 'fr/jeux', 'en/jeux']) {
    V.body.innerHTML = PAGES[key];
    const main = V.querySelector('#main'); const ital = [], small = []; let nSerif = 0;
    for (const el of main.querySelectorAll('*')) {
      if (!el.textContent.trim()) continue;
      for (const width of [1280, 390]) {
        const st = (() => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, 'font-style', { width, scheme: 'dark' }); if (d) return d.v.trim(); if (/^(em|i|cite|var|dfn|address)$/i.test(n.localName) && n.textContent.trim()) return 'italic (balise ' + n.localName + ')'; } return 'normal'; })();
        if (!/^normal/.test(st)) ital.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${st}`);
      }
    }
    for (const theme of ['dark', 'light']) {
      const T = themeCtx(theme, theme === 'light' ? 'light' : 'dark');
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr')) continue;
        for (const width of [320, 390, 768, 1280]) {
          let fam = null;
          for (let n = el; n && n.nodeType === 1 && fam === null; n = n.parentElement) { const d = declared(n, 'font-family', { width, scheme: 'dark' }); if (d) { const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (v && !/inherit/.test(v)) fam = resolveVars(v, varsFor(n, T.vars, { width })); } }
          if (!fam || !/Instrument/i.test(fam) || hiddenAt(el, width)) continue;
          nSerif++; const px = fsz(el, width);
          if (px < 22 - .01) small.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${px.toFixed(1)} px @${width}`);
        }
      }
    }
    ok(ital.length === 0, `6 ${key} : aucun texte en italique, à 1280 et 390 px ${[...new Set(ital)].slice(0, 3).join(' | ')}`);
    ok(nSerif > 0 && small.length === 0, `6 ${key} : Instrument Serif jamais sous 22 px (${nSerif} mesures, 320 à 1280 px, Nuit et Jour) ${[...new Set(small)].slice(0, 3).join(' | ')}`);
  }
  const css = rd('style.css'), a = css.indexOf('/* === Pages-carrefours'), b = css.indexOf('/* ===', a + 10), blk = css.slice(a, b);
  ok(a > 0 && !/animation|@keyframes|transition/.test(blk.replace(/\/\*[\s\S]*?\*\//g, '')) && /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\*::before,\*::after\{animation:none!important;transition:none!important/.test(css.replace(/\s+(?=[{*])/g, '')),
    '6 mouvement : le bloc CSS du lot ne déclare ni animation ni transition ; « réduire les animations » coupe toutes les transitions et animations (style.css)');
  for (const r of ['jeux-detente', 'articles']) {
    const { d, errors, scrolls } = await boot('fr', r, true); await sleep(60);
    ok(!errors.length && (r !== 'jeux-detente' || (d.activeElement && d.activeElement.id === 'g-fun' && scrolls.some(s => s[0] === 'g-fun' && s[1] && s[1].behavior === 'auto'))), `6 fr #${r} sous « réduire les animations » : rendu sans erreur${r === 'jeux-detente' ? ', défilement immédiat (behavior auto) vers la famille' : ''}`);
  }
}

/* ====================================================================== 7. pages statiques */
for (const lang of ['fr', 'en']) {
  const D0 = DATA[lang];
  for (const r of ['articles', 'outils', 'jeux']) {
    const f = path.join(ROOT, lang, r, 'index.html');
    if (!fs.existsSync(f)) { ok(false, `7 ${lang}/${r}/index.html absent`); continue; }
    const s = fs.readFileSync(f, 'utf8'), d = new JSDOM(s).window.document, main = d.querySelector('#main');
    const want = r === 'articles' ? D0.art.map(a => `../article-${a.slug}/`) : (r === 'outils' ? D0.tools : [...D0.edu, ...D0.fun]).map(id => `../${id}/`);
    const hrefs = new Set([...main.querySelectorAll('a[href]')].map(a => a.getAttribute('href')));
    const scripts = [...d.querySelectorAll('script')].filter(x => !/theme\.js/.test(x.getAttribute('src') || '') && x.getAttribute('type') !== 'application/ld+json');
    const word = r === 'articles' ? WORD[lang].articles : WORD[lang].other;
    ok(d.querySelectorAll('h1').length === 1 && want.every(h => hrefs.has(h)) && !main.querySelector('input, select, button, textarea, [role="status"], .hub-f') && !scripts.length
      && txt(main.querySelector('.ph .otag b')) === word && [...main.querySelectorAll('.card .otag b')].every(b => txt(b) === word) && !d.querySelector('#main [style]'),
      `7 ${lang}/${r}/ (sans JavaScript) : un h1, les ${want.length} entrées en liens statiques, mot « ${word} », ni champ ni bouton ni script de page`);
    if (r === 'jeux') ok(d.getElementById('g-edu') && d.getElementById('g-fun') && d.querySelectorAll('#g-fun .fun-l li').length === D0.fun.length, `7 ${lang}/jeux/ : familles ancrées #g-edu et #g-fun, ${D0.fun.length} lignes de détente`);
    ok(['articles', 'outils', 'jeux'].every(x => d.querySelector(`header .c-nav a[href="../${x}/"]`) && d.querySelector(`footer a[href="../${x}/"]`)), `7 ${lang}/${r}/ : en-tête et pied de page mènent aux pages statiques des rubriques`);
  }
  const g = fs.readFileSync(path.join(ROOT, lang, D0.edu[0], 'index.html'), 'utf8');
  ok(/href="\.\.\/jeux\/#g-edu"/.test(g), `7 ${lang}/${D0.edu[0]}/ : le fil d'Ariane mène à la famille des jeux pédagogiques de la page statique (../jeux/#g-edu)`);
  const sm = rd('sitemap.xml');
  ok(['articles', 'outils', 'jeux'].every(x => sm.includes(`/${lang}/${x}/</loc>`)), `7 sitemap.xml : ${lang}/articles/, ${lang}/outils/, ${lang}/jeux/`);
}

}
/* ====================================================================== 8. poids */
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const js = [...html.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  const cssT = css.reduce((t, f) => t + gz(f), 0), home = gz('index.html') + cssT + js.reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  /* lot F2 : l'animation de l'accueil (data-after) ne compte que pour l'accueil */
  const AFT = [...html.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const open = (h, l) => { let n = home - (h === 'accueil' ? 0 : AFT); for (const m of html.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue; n += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) n += gz(c); } return n + (l === 'en' ? gz('data-en.js') : 0); };
  /* avant le lot (main 794d079, même méthode) : accueil 153 932 (= 153 382 par /home/claude/qa/poids.sh), CSS 28 452 ;
     #articles fr 160 881, en 192 212 (accueil + glossaire.js) ; #outils, #jeux et sous-pages fr 153 932, en 185 263 */
  const BEFORE = { home: 153932, css: 28452, articles: { fr: 160881, en: 192212 }, other: { fr: 153932, en: 185263 } };
  /* lot F2 : la coque v2 (v2/tokens.css, v2/coque.css) remplace l'ancien en-tête et la recherche chargée d'emblée ; elle est comptée dans le poids total de l'accueil (et contrôlée par qa/f2-check.mjs), ce budget ne porte plus que sur l'ancien CSS */
  const cssOld = css.filter(f => !f.startsWith('v2/')).reduce((t, f) => t + gz(f), 0);
  ok(cssOld <= BEFORE.css, `8 CSS (ancien système) chargé sur l'accueil : ${cssOld} o gzip ≤ ${BEFORE.css} (avant le lot)`);
  ok(home <= BEFORE.home, `8 accueil (HTML + scripts non différés + CSS) : ${home} o gzip ≤ ${BEFORE.home} (avant le lot)`);
  for (const r of ROUTES) for (const l of ['fr', 'en']) { const v = open(r, l), b = (r === 'articles' ? BEFORE.articles : BEFORE.other)[l]; ok(v <= b, `8 ouverture de #${r} en ${l} : ${v} o gzip ≤ ${b} (avant le lot)`); }
}

/* ====================================================================== 9. accueil : pas de mot d'orientation dupliqué visible */
for (const lang of ['fr', 'en']) {
  V.body.innerHTML = PAGES[`${lang}/accueil`];
  const shown = b => [1280, 390].some(width => { const c = declared(b, 'clip-path', { width, scheme: 'dark' }), p = declared(b, 'position', { width, scheme: 'dark' }); return !(c && /inset\(50%\)/.test(c.v) && p && /absolute/.test(p.v)) && !hiddenAt(b, width); });
  /* lot F4 : portes de l'accueil v2 (.c-door) ; elles n'ont plus de mot d'orientation : le titre de la porte (Lire, Outils, Jeux) le dit */
  /* lot 4 de la V3 : les deux univers (.cc-porte) remplacent les portes ; aucun n'a d'étiquette d'orientation */
  const doors = [...V.querySelectorAll('.doors > .door, .c-h-doors > .c-door, .cc-acc-portes > .cc-porte')];
  const dup = doors.filter(s => { const b = s.querySelector('.otag b'); return b && shown(b) && txt(b) === txt(s.querySelector('h3')); });
  /* lot 0 (23 déc.) : la porte dont le titre est déjà le mot n'a plus d'étiquette (le carré seul passait pour une étiquette vide) */
  const lost = doors.filter(s => { const b = s.querySelector('.otag b'); return b && txt(b) !== txt(s.querySelector('h3')) && !shown(b); });
  const empty = doors.filter(s => { const b = s.querySelector('.otag b'); return s.querySelector('.otag') && (!b || !shown(b)); });
  ok(doors.length >= 2 && !dup.length && !lost.length && !empty.length,
    `9 ${lang} accueil : aucun mot d'orientation visible identique au titre de sa porte, aucune étiquette vide (${doors.map(s => `${txt(s.querySelector('h3'))} / ${s.querySelector('.otag b') ? txt(s.querySelector('.otag b')) : 'sans étiquette'}`).join(' ; ')})`);
}

/* ====================================================================== 10. sans offre, CSP */
{
  let diff = null;
  try { diff = execFileSync('git', ['-C', ROOT, 'diff', '-U0', BASE, '--', '.', ':(exclude)fr', ':(exclude)en', ':(exclude)qa', ':(exclude)tests', ':(exclude)apercu', ':(exclude)sitemap.xml', ':(exclude)feed.xml', ':(exclude)feed-en.xml'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { diff = null; }
  if (diff === null) note(`10 historique git (main ${BASE}) indisponible : contrôle « sans offre » des lignes ajoutées non fait`);
  else {
    const added = diff.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++'));
    /* lot R8 : une ligne déplacée telle quelle d'un fichier à un autre (textes d'outils sortis d'ui-text.js) n'est pas une ligne nouvelle */
    const rem = diff.split('\n').filter(l => l.startsWith('-') && !l.startsWith('---')).map(l => l.slice(1)).join('\n');
    const bad = added.filter(l => OFFER.test(l) && !rem.includes(l.slice(1).trim().replace(/,$/, '')));
    ok(added.length > 0 && bad.length === 0, `10 ${added.length} lignes ajoutées depuis ${BASE} (code et textes) : aucune ne parle de tarif, prix, €, $ chiffré, offre ou services ${bad.slice(0, 2).join(' | ')}`);
    let csp0 = null; try { csp0 = execFileSync('git', ['-C', ROOT, 'show', `${BASE}:index.html`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
    const csp = s => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(s || '') || [])[1];
    ok(csp0 && csp(csp0) === csp(html), '10 CSP de index.html identique à main ' + BASE);
  }
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
