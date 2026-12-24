/* Contrôle du lot R8 (refonte M6, première partie : page-outil commune et ses cinq premiers outils).
   Usage : node qa/r8-check.mjs <dossier du site>
   Outils du lot : #outil-vulns, #outil-mdp, #outil-entetes, #outil-email, #outil-radiographie (gabarit outil.js / outil.css).
   0. rendu FR et EN des dix outils sans erreur ; textes du gabarit à égalité FR/EN
   1. structure (FR, EN ; avant et après un exemple) : un seul h1, titres sans saut, en-tête commun .ph (fil d'Ariane, surtitre
      « Pratiquer · Outil », h1, chapô), puis les six blocs CONTEXTE → SAISIE → ANALYSE → RÉSULTAT → INTERPRÉTATION → ACTION,
      dans l'ordre, rail d'étapes vers des ancres présentes ; identifiants (ancres) de main c983631 toujours présents
   2. états atteignables avec les exemples fictifs existants : vide, résultat, erreur (message relié au champ par
      aria-describedby, aria-invalid), donnée manquante (Vulnérabilités) ; rail : étape en cours ; résultats annoncés
   3. mêmes résultats qu'à c983631 pour les mêmes entrées (sorties des calculs : priorités, scores, délais, file, tri, vecteurs
      CVSS, entropie et temps de cassage, motifs, normes, notes A+ à F, verdicts, signaux…), seule exception voulue : CVSS vide
   4. CVSS vide = donnée manquante (hypothèse prudente de calc-prio.js, signalée) ; jamais lu comme 0 ; injection refusée
   5. aucune requête réseau (fetch, XHR, sendBeacon, WebSocket, EventSource, ressource externe) ; sources des modules
   6. au plus une action principale orange (classes et fond orange effectif, 4 thèmes, 1280 et 390 px), dans chaque état
   7. contrastes effectifs (Nuit, Jour, Terminal, Auto clair et sombre ; 1280 et 390 px) : textes ≥ 4,5:1 ; bords des champs
      et boutons, champ en erreur, repère du rail, contour de focus ≥ 3:1
   8. typographie et mouvement : aucune italique ajoutée (comparée à c983631), Instrument Serif jamais sous 22 px ;
      outil.css sans animation ni transition ; rendu sous « réduire les animations » sans erreur
   9. pages statiques fr/ et en/ des cinq outils : un h1, en-tête commun, blocs lisibles sans JavaScript (contexte, interprétation,
      action), ni champ, ni bouton, ni région annoncée, ni script de page, aucune feuille de plus que les autres pages
  10. poids (zlib 9, méthode de qa/r6-check section 8, même calcul sur c983631) : accueil, CSS de l'accueil, ouverture
      de chacun des dix outils en FR et EN ≤ avant
  11. sans offre (lignes ajoutées depuis c983631), CSP inchangée, aucune nouvelle clé localStorage
  12. les cinq autres outils : rendu et comportement identiques à c983631 (HTML initial, puis après des clics)
   Le moteur CSS est celui de qa/r7-check.mjs (repris tel quel), avec en plus les feuilles des cinq outils.
   NE MESURE PAS : la mise en page réelle, le rendu des polices, le défilement collant du rail. */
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
      if (p === 'all') return true;
      if (p === 'screen') return !ctx.print;
      if (p === 'print') return !!ctx.print;
      if (p === 'speech') return false;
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
/* feuilles de l'accueil, puis celles chargées à la demande avec les cinq outils du lot (data-css de index.html) :
   leurs classes sont propres à chaque outil, une seule cascade sert aux cinq pages */
const TOOLCSS = ['outil.css', 'outil-vulns.css', 'outil-mdp.css', 'tool-entetes.css', 'tool-email.css', 'tool-radiographie.css', 'anim-outils.css', 'anim-pros.css'];
for (const f of [...SHELL, ...TOOLCSS]) loadSheet(f, ENTRIES, CUSTOM);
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




/* ====================================================================== lot R8 : rendu des pages */
import { execFileSync } from 'child_process';
import os from 'os';
const html = rd('index.html');
const BASE = 'c983631';
const TOOLS = ['outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-radiographie'];
const OTHERS = ['outil-risques', 'outil-labo', 'outil-diagnostic', 'outil-plan', 'outil-3d'];
const STEPS = { fr: ['Contexte', 'Saisie', 'Analyse', 'Résultat', 'Interprétation', 'Action'], en: ['Context', 'Input', 'Analysis', 'Result', 'Interpretation', 'Action'] };
const WORD = { fr: ['Pratiquer', 'Outil'], en: ['Practise', 'Tool'] };
const OFFER = /tarif|prix|€|\$\s?\d|\boffres?\b|\bservices?\b|\bprice|\bpricing|\boffers?\b/i;
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
async function boot(dir, lang, hash = 'accueil', reduce = false) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(H.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#' + hash, virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = q => ({ matches: reduce && /reduced-motion:\s*reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  /* toute tentative de requête est notée (section 5) */
  w.fetch = u => { net.push('fetch ' + String(u && u.url || u)); return Promise.reject(new Error('offline')); };
  w.XMLHttpRequest = class { open(m, u) { net.push('xhr ' + u); } send() {} setRequestHeader() {} abort() {} };
  w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
  w.WebSocket = class { constructor(u) { net.push('ws ' + u); } send() {} close() {} };
  w.EventSource = class { constructor(u) { net.push('sse ' + u); } close() {} };
  w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {};
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of H.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(dir, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(90); };
  const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const setv = (sel, v, ev = 'input') => { const el = $(sel); el.value = v; fire(w, el, ev); };
  return { w, d, $, $$, errors, net, go, setv };
}
let baseDir = null;
try { baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r8-base-')); execFileSync('bash', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, '_', ROOT, BASE, baseDir], { stdio: ['ignore', 'ignore', 'ignore'] }); }
catch { if (baseDir) fs.rmSync(baseDir, { recursive: true, force: true }); baseDir = null; }
if (!baseDir) note(`historique git (main ${BASE}) indisponible : comparaisons avec l'avant-lot non faites`);

/* exemples fictifs de chaque outil (boutons existants) ; « run » : le bouton d'analyse */
const EX = { 'outil-entetes': ['.se-ex [data-ex]', '#se-run', '#se-in', '#se-clear'], 'outil-email': ['.em-ex [data-ex]', '#em-run', '#em-spf', '#em-clear'], 'outil-radiographie': ['.rx-ex [data-ex]', '#rx-run', '#rx-in', '#rx-clear'] };
const PAGES = {};
/* ====================================================================== 0. rendu, textes du gabarit */
const ALL = {};
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang); ALL[lang] = B;
  for (const r of [...TOOLS, ...OTHERS]) { await B.go(r); PAGES[`${lang}/${r}`] = B.d.body.innerHTML; }
  ok(B.errors.length === 0 && !B.$('#main .oops'), `0 ${lang} : les dix outils rendus sans erreur ${B.errors.slice(0, 2).join(' | ')}`);
}
{
  const UI = ALL.fr.w.CY.UI, keys = ['tpS', 'tpRail', 'tpE', 'tpErr', 'tpMiss'];   /* lot 0 (23 déc.) : tpN (« Étape n sur 6 ») retiré, il contredisait le rail */
  ok(keys.every(k => UI.fr[k] && UI.en[k] && typeof UI.fr[k] === typeof UI.en[k] && (!Array.isArray(UI.fr[k]) || UI.fr[k].length === UI.en[k].length)), '0 textes du gabarit (outil.js) présents en FR et en EN, de même forme');
  /* textes déplacés d'ui-text.js et d'app.js dans outil-vulns.js et outil-mdp.js : mêmes clés dans les deux langues */
  const fr = Object.keys(UI.fr), en = Object.keys(UI.en);
  ok(fr.every(k => k in UI.en) && en.every(k => k in UI.fr), `0 UI.fr et UI.en ont les mêmes clés une fois les outils chargés (${fr.length})`);
}

/* ====================================================================== 1. structure */
const ids = h => { const V2 = new JSDOM('<main id="main">' + h + '</main>').window.document; return new Set([...V2.querySelectorAll('#main [id]')].map(e => e.id)); };
const BASEP = {};
if (baseDir) for (const lang of ['fr', 'en']) {
  const B = await boot(baseDir, lang);
  for (const r of [...TOOLS, ...OTHERS]) { await B.go(r); BASEP[`${lang}/${r}`] = B.d.querySelector('#main').innerHTML; }
  for (const r of TOOLS.filter(r => EX[r])) { await B.go(r); B.$(EX[r][0]).click(); await sleep(60); BASEP[`${lang}/${r} (exemple)`] = B.d.querySelector('#main').innerHTML; }
  BASEP[lang + '/keys'] = Object.keys(B.w.CY.ROUTES);
}
function structure(key, lang, r, main) {
  const lv = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
  ok(main.ownerDocument.querySelectorAll('h1').length === 1 && lv[0] === 1 && lv.every((n, i) => !i || n <= lv[i - 1] + 1), `1 ${key} : un seul h1, titres sans saut (${lv.join('')})`);
  const ph = main.querySelector('.ph'), kids = ph ? [...ph.children] : [], tag = ph && ph.querySelector(':scope > .kick > .otag');
  ok(ph && ph.matches('.wrap.page-h') && kids[0].matches('nav.crumbs') && kids[1].matches('p.kick') && kids[2].matches('h1') && kids[3] && kids[3].matches('p.lead') && txt(kids[0].querySelector('[aria-current="page"]')) === txt(kids[2]) && kids[0].querySelector('a[href="#outils"]')
    && tag && tag.getAttribute('data-o') === 'pratiquer' && txt(tag.querySelector('b')) === WORD[lang][0] && txt(tag) === `${WORD[lang][0]} · ${WORD[lang][1]}`, `1 ${key} : en-tête commun (fil d'Ariane par les outils, surtitre « ${txt(tag)} », h1 « ${txt(kids[2])} », chapô)`);
  const secs = [...main.querySelectorAll('.tp > .tp-b > section.tp-s')];
  ok(secs.length === 6 && secs.every((s, k) => s.id === 'tp-' + k && s.getAttribute('aria-labelledby') === 'tp-h' + k && txt(s.querySelector(':scope > h2')) === STEPS[lang][k] && !s.querySelector(':scope > .tp-n')) && ph.nextElementSibling === main.querySelector('.tp'),
    `1 ${key} : six blocs dans l'ordre ${secs.map(s => txt(s.querySelector('h2'))).join(' → ')}`);
  const rail = [...main.querySelectorAll('.tp-rail a')];
  ok(rail.length === 6 && rail.every((a, k) => a.getAttribute('href') === `#${r}/tp-${k}` && main.querySelector('#tp-' + k) && txt(a) === STEPS[lang][k]) && main.querySelectorAll('.tp-rail [aria-current="step"]').length === 1, `1 ${key} : rail des six étapes vers les ancres #${r}/tp-n, une étape en cours`);
}
for (const lang of ['fr', 'en']) {
  for (const r of TOOLS) {
    V.body.innerHTML = PAGES[`${lang}/${r}`]; const main = V.querySelector('#main');
    structure(`${lang} #${r}`, lang, r, main);
    if (baseDir) { const b = ids(BASEP[`${lang}/${r}`]), n = ids(main.innerHTML), lost = [...b].filter(x => !n.has(x)); ok(!lost.length, `1 ${lang} #${r} : les ${b.size} identifiants (ancres) d'avant le lot sont toujours là ${lost.join(' ')}`); }
  }
  /* après un exemple (état résultat) */
  const B = ALL[lang];
  for (const r of TOOLS.filter(r => EX[r])) {
    await B.go(r); B.$(EX[r][0]).click(); await sleep(60);
    PAGES[`${lang}/${r} (exemple)`] = B.d.body.innerHTML;
    structure(`${lang} #${r} (exemple)`, lang, r, B.$('#main'));
    if (baseDir) { const b = ids(BASEP[`${lang}/${r} (exemple)`]), n = ids(B.$('#main').innerHTML), lost = [...b].filter(x => !n.has(x)); ok(!lost.length, `1 ${lang} #${r} (exemple) : les ${b.size} identifiants d'avant le lot sont toujours là ${lost.join(' ')}`); }
  }
  if (baseDir) ok(BASEP[lang + '/keys'].every(k => B.w.CY.ROUTES[k] !== undefined), `1 ${lang} : toutes les routes de ${BASE} existent encore (${BASEP[lang + '/keys'].length})`);
}

/* ====================================================================== 2. états */
const cur = $ => { const a = $('.tp-rail [aria-current="step"]'); return a ? [...a.closest('ol').querySelectorAll('a')].indexOf(a) : -1; };
const linked = (el, id) => !!el && el.getAttribute('aria-invalid') === 'true' && (el.getAttribute('aria-describedby') || '').split(/\s+/).includes(id);
for (const lang of ['fr', 'en']) {
  const S2 = ALL[lang + '2'] = await boot(ROOT, lang), { w, $, $$, go, setv } = S2;   /* nouvelle session : aucun état gardé en mémoire */
  const st = () => $('#tp').dataset.st;
  /* Vulnérabilités : résultat, donnée manquante, erreur (vecteur, injection) */
  await go('outil-vulns');
  ok(st() === 'ok' && cur($) === 3 && $('#v-res').getAttribute('role') === 'status' && txt($('#v-res .pill')), `2 ${lang} #outil-vulns : état résultat au départ (exemple du formulaire, « ${txt($('#v-res .pill'))} »), annoncé (role=status), rail sur Résultat`);
  setv('#v-cvss', '');
  ok(st() === 'manque' && cur($) === 3 && $('#v-res .badge.warn') && $('#v-miss.alert.warn') && linked($('#v-cvss'), 'v-miss'), `2 ${lang} #outil-vulns : CVSS vide → état « donnée manquante » (« ${txt($('#v-res .badge'))} », alerte reliée au champ : ${txt($('#v-miss p'))})`);
  setv('#v-cvss', '8.1');
  ok(st() === 'ok' && !$('#v-res .badge') && $('#v-cvss').getAttribute('aria-invalid') === null, `2 ${lang} #outil-vulns : score saisi → retour à l'état résultat, champ sans erreur`);
  setv('#v-vec', 'CVSS:3.1/AV:N/AC:L');
  ok(st() === 'erreur' && cur($) === 1 && $('#v-vec-out .cv-err') && linked($('#v-vec'), 'v-vec-out'), `2 ${lang} #outil-vulns : vecteur invalide → état erreur, message relié au champ (« ${txt($('#v-vec-out .cv-err strong'))} »)`);
  setv('#v-vec', '');
  ok(st() === 'ok' && $('#v-vec').getAttribute('aria-invalid') === null, `2 ${lang} #outil-vulns : vecteur effacé → erreur levée`);
  const rows0 = $$('#backlog tbody tr').length, k0 = w.localStorage.getItem('cyber-vulns-injectees');
  setv('#i-cvss', ''); $('#i-go').click();
  ok(st() === 'erreur' && $('#i-err-m.alert.err') && linked($('#i-cvss'), 'i-err-m') && $$('#backlog tbody tr').length === rows0 && w.localStorage.getItem('cyber-vulns-injectees') === k0, `2 ${lang} #outil-vulns : injection avec CVSS vide → erreur reliée au champ (« ${txt($('#i-err-m p'))} »), rien d'enregistré`);
  setv('#i-cvss', '7.5'); $('#i-id').value = 'DEMO-2026-0099'; $('#i-go').click();
  ok(st() === 'ok' && !$('#i-err-m') && $('#i-cvss').getAttribute('aria-invalid') === null && !$('#i-walk').hidden && $$('#backlog tbody tr').length === rows0 + 1, `2 ${lang} #outil-vulns : injection corrigée → faille ajoutée, parcours affiché`);
  $('#i-clear').click();
  /* Mot de passe : vide, résultat */
  await go('outil-mdp');
  ok(st() === 'ok' && $('#pw-res').getAttribute('role') === 'status' && $('#pw-res .big'), `2 ${lang} #outil-mdp : état résultat au départ (mot de passe d'exemple), annoncé`);
  setv('#pw', '');
  ok(st() === 'vide' && cur($) === 1 && $('#pw-res .empty'), `2 ${lang} #outil-mdp : saisie vide → état vide (« ${txt($('#pw-res .empty'))} ») ; aucune saisie n'est invalide : pas d'état erreur dans cet outil`);
  setv('#pw', lang === 'en' ? 'sunshine2026!' : 'soleil2026!');
  ok(st() === 'ok' && cur($) === 3, `2 ${lang} #outil-mdp : retour à l'état résultat`);
  /* En-têtes, email, radiographie : vide, résultat, erreur, réinitialisation */
  for (const r of ['outil-entetes', 'outil-email', 'outil-radiographie']) {
    const [ex, run, field, clear] = EX[r], p = { 'outil-entetes': 'se', 'outil-email': 'em', 'outil-radiographie': 'rx' }[r];
    await go(r);
    const none = $(`#${p}-none`), live = $(`#${p}-live`);
    ok(st() === 'vide' && cur($) === 1 && none && !none.hidden && none.querySelector('.empty') && live && live.getAttribute('role') === 'status', `2 ${lang} #${r} : état vide au départ (« ${txt(none)} »), zone d'annonce présente`);
    $$(ex)[0].click(); await sleep(80);
    ok(st() === 'ok' && cur($) === 3 && none.hidden && txt($('#tp-3')).length > 40 && txt($('#tp-2')).length > 20, `2 ${lang} #${r} : exemple → état résultat (blocs Analyse et Résultat remplis), annonce « ${txt(live).slice(0, 60)} »`);
    $(clear).click(); await sleep(80);
    ok(st() === 'vide' && !none.hidden, `2 ${lang} #${r} : Effacer → retour à l'état vide`);
    $(run).click(); await sleep(80);
    const err = $(`#${p}-err`);
    ok(st() === 'erreur' && cur($) === 1 && err && err.matches('.alert.err') && linked($(field), `${p}-err`) && txt(live), `2 ${lang} #${r} : analyse sans saisie → état erreur, message relié au champ (« ${txt(err && err.querySelector('p'))} »), annoncé`);
    $$(ex)[0].click(); await sleep(80);
    ok(st() === 'ok' && !$(`#${p}-err`) && $(field).getAttribute('aria-invalid') === null, `2 ${lang} #${r} : exemple après l'erreur → erreur levée, résultat`);
    PAGES[`${lang}/${r} (erreur)`] = (await (async () => { $(clear).click(); await sleep(40); $(run).click(); await sleep(60); return S2.d.body.innerHTML; })());
  }
}

/* ====================================================================== 3. mêmes résultats qu'avant le lot */
const strip = (el, sels) => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll(sels).forEach(x => x.remove()); return txt(c); };
const SIG = {
  'outil-vulns': $ => [txt($('#v-res .pill')), txt($('#v-res .big')), txt($('#v-res strong')), txt($('#v-res .v-why'))].join(' | '),
  /* lot 0 (23 déc.) : verdict en un mot ajouté (.pw-vd) et ligne NIST « absent des listes » corrigée (3e ligne) : hors comparaison, vérifiés par qa/lot0-check.mjs */
  'outil-mdp': $ => [strip($('#pw-res'), '.pw-vd'), txt($('#pw-finds')), txt($('#pw-bars')), strip($('#pw-std'), 'tbody tr:nth-child(3)')].join(' | '),
  'outil-entetes': ($, $$) => [txt($('.se-grade')), txt($('.se-score')), txt($('.se-line')), $$('.se-sum-t .note').map(txt).join(' '), $$('.se-notes li').map(txt).join(' / '), txt($('#se-list'))].join(' | '),
  'outil-email': ($, $$) => [txt($('.em-grade')), txt($('.em-line')), $$('.em-sum-t .note').map(txt).join(' '), txt($('.em-recs'))].join(' | '),
  'outil-radiographie': ($, $$) => [strip($('.rx-ess'), '.rx-do, .rx-h4'), $$('.rx-res > .note').map(txt).join(' '), txt($('.rx-grid')), strip($('.rx-route'), '.ap-tl'), txt($('.rx-sigs'))].join(' | ')
};
const PW = ['a', 'soleil2026!', 'sunshine2026!', 'P@ssw0rd', 'correct horse battery staple', 'Tr0ub4dor&3', 'azerty123', '12/05/1998', 'qwertyuiop', 'Xk9#mQ2$vL7!pR4&', 'lune vélo orange piano', 'aaaaaaaa', 'Le petit chat est mort', 'marrakech2024', 'Motdepasse!2026', 'été-hiver-printemps-automne-x'];
/* lot 0 (23 déc.) : un seul en-tête reconnu ne reçoit plus de note ; la première saisie en a donc deux */
const HDR = ['x-frame-options: DENY\nx-content-type-options: nosniff', 'HTTP/1.1 301 Moved Permanently\nlocation: https://example.com/\nstrict-transport-security: max-age=31536000', 'set-cookie: a=b\nset-cookie: c=d; Secure; HttpOnly; SameSite=Strict\ncontent-security-policy: default-src *', 'pas un en-tête'];
const MAIL = [{ domain: 'example.com', spf: 'v=spf1 +all', dmarc: '', dkim: '' }, { domain: '', spf: 'v=spf1 include:_spf.example.net ~all', dmarc: 'v=DMARC1; p=quarantine; pct=50', dkim: 'v=DKIM1; k=rsa; p=' }, { domain: 'example.org', spf: '', dmarc: 'v=DMARC1; p=none; rua=mailto:x@example.org', dkim: '' }];
const XR = ['From: "Banque" <alerte@banque.example>\nReturn-Path: <bounce@autre.example>\nAuthentication-Results: mx.example; spf=fail smtp.mailfrom=autre.example; dkim=none; dmarc=fail header.from=banque.example\nSubject: Urgent\nReceived: from a.example ([192.0.2.1]) by mx.example; Tue, 15 Dec 2026 09:00:00 +0000', 'Subject: rien'];
async function runAll(dir, lang) {
  const B = await boot(dir, lang), { $, $$, go, setv } = B, out = {};
  await go('outil-vulns');
  const EXPL = ['aucun', 'public', 'actif'], EXPO = ['internet', 'interne', 'isole'], CRIT = ['critique', 'important', 'standard'];
  const v = [];
  for (const c of ['0', '2.1', '5', '7.5', '8.1', '9.8', '10', '15', '-3']) for (const x of EXPL) for (const e of EXPO) for (const k of CRIT) { $('#v-expl').value = x; $('#v-expo').value = e; $('#v-crit').value = k; setv('#v-cvss', c); v.push(SIG['outil-vulns']($)); }
  out.prio = v;
  out.queue = txt($('#backlog'));
  const bc = []; for (const b of $$('.bc-tabs [role=tab]')) { b.click(); bc.push(txt($('#bc-why')) + ' :: ' + strip($('#bc-list'), '.bc-shift')); } out.bc = bc;
  /* lot 0 (23 déc.) : « Étape n sur 6 » de la roue devient « Phase n du cycle, sur 6 » ; numéro ramené à n/6 pour comparer */
  const ph6 = x => x.replace(/^(?:Étape|Step|Phase|Lifecycle phase) (\d+)(?: du cycle,)? (?:sur|of) (\d+)/, '$1/$2');
  const st = []; for (let i = 0; i < 6; i++) { const seg = $(`#ring-box [data-i="${i}"]`); seg.dispatchEvent(new B.w.MouseEvent('click', { bubbles: true })); st.push(ph6(txt($('#stage')))); } out.stage = st;
  const vec = []; for (const b of $$('#pf [data-cv]')) { b.click(); await sleep(30); vec.push(txt($('#v-vec-out')) + ' :: ' + SIG['outil-vulns']($) + ' :: ' + $('#v-expl').value); }
  setv('#v-vec', 'CVSS:3.1/AV:N/AC:L'); vec.push(txt($('#v-vec-out'))); setv('#v-vec', 'CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N/E:U'); vec.push(txt($('#v-vec-out')) + ' :: ' + SIG['outil-vulns']($)); out.vec = vec;
  const inj = [];
  for (const k of ['sql', 'log', 'tls']) { $('#i-pre').value = k; fire(B.w, $('#i-pre'), 'change'); $('#i-id').value = 'DEMO-2026-00' + k.length; $('#i-go').click(); await sleep(10); inj.push(strip($('#i-walk'), '.vp-sr') + ' :: ' + txt($('#backlog'))); }
  $('#i-clear').click(); out.inj = inj;
  await go('outil-mdp');
  out.mdp = PW.map(p => { setv('#pw', p); return SIG['outil-mdp']($); });
  setv('#pw', ''); out.mdpEmpty = txt($('#pw-res'));
  for (const r of ['outil-entetes', 'outil-email', 'outil-radiographie']) {
    await go(r); const [ex, run] = EX[r], res = [];
    for (let i = 0; i < $$(ex).length; i++) { $$(ex)[i].click(); await sleep(60); res.push(SIG[r]($, $$)); }
    if (r === 'outil-entetes') for (const h of HDR) { $('#se-in').value = h; $(run).click(); await sleep(40); res.push(SIG[r]($, $$)); }
    if (r === 'outil-email') for (const m of MAIL) { for (const k in m) $('#em-' + k).value = m[k]; $(run).click(); await sleep(40); res.push(SIG[r]($, $$)); }
    if (r === 'outil-radiographie') for (const h of XR) { $('#rx-in').value = h; $(run).click(); await sleep(40); res.push(SIG[r]($, $$)); }
    /* saisie vide : le même message, dans le résultat avant le lot, relié au champ depuis */
    const f = { 'outil-entetes': ['#se-in'], 'outil-email': ['#em-domain', '#em-spf', '#em-dmarc', '#em-dkim'], 'outil-radiographie': ['#rx-in'] }[r];
    f.forEach(s => { $(s).value = ''; }); $(run).click(); await sleep(40);
    out[r] = res; out[r + ' vide'] = txt($('#se-err p, #em-err p, #rx-err p')) || txt($('.se-res .result, .em-res .result, .rx-res .result'));
  }
  out.net = B.net; out.errors = B.errors;
  return out;
}
const NOW = {};
for (const lang of ['fr', 'en']) {
  const N = NOW[lang] = await runAll(ROOT, lang);
  const O = baseDir ? await runAll(baseDir, lang) : null;
  ok(!N.errors.length, `3 ${lang} : scénarios joués sans erreur ${N.errors.slice(0, 2).join(' | ')}`);
  if (!O) continue;
  const same = (k, label) => { const a = O[k], b = N[k], A = [].concat(a), B2 = [].concat(b); const i = A.findIndex((x, j) => x !== B2[j]); ok(A.length === B2.length && i < 0 && A.length > 0, `3 ${lang} ${label} : ${A.length} sortie(s) identiques à ${BASE}${i >= 0 ? ` ; écart n° ${i} : « ${String(A[i]).slice(0, 140)} » ≠ « ${String(B2[i]).slice(0, 140)} »` : ''}`); };
  same('prio', 'Vulnérabilités, priorité (9 scores × exploitation × exposition × criticité : pastille, score calculé, délai, explication)');
  same('queue', 'Vulnérabilités, file d’exemple'); same('bc', 'Vulnérabilités, au-delà du CVSS (4 tris)'); same('stage', 'Vulnérabilités, étapes du cycle');
  same('vec', 'Vulnérabilités, lecteur CVSS 4.0 (exemples du FIRST, vecteurs invalide et E:U)'); same('inj', 'Vulnérabilités, bac à sable (3 failles d’exemple, parcours et file)');
  same('mdp', `Mot de passe (${PW.length} mots de passe : entropie, temps, motifs, comparaison, normes)`); same('mdpEmpty', 'Mot de passe, saisie vide');
  same('outil-entetes', 'En-têtes (3 exemples et 4 saisies : note, score, synthèse, notes de lecture, détail par en-tête)'); same('outil-entetes vide', 'En-têtes, message de saisie vide');
  same('outil-email', 'Email (2 exemples et 3 saisies : note, synthèse, verdicts, cartes SPF, DMARC, DKIM)'); same('outil-email vide', 'Email, message de saisie vide');
  same('outil-radiographie', 'Radiographie (3 exemples et 2 saisies : l’essentiel, identité, authentification, trajet, signaux)'); same('outil-radiographie vide', 'Radiographie, message de saisie vide');
}

/* ====================================================================== 4. CVSS vide = donnée manquante */
for (const lang of ['fr', 'en']) {
  const { w, $, go, setv } = ALL[lang], P = w.CYPrio;
  await go('outil-vulns');
  const cases = [['actif', 'interne', 'standard'], ['aucun', 'interne', 'standard'], ['public', 'internet', 'critique'], ['actif', 'internet', 'important']];
  const bad = [];
  for (const [x, e, k] of cases) {
    $('#v-expl').value = x; $('#v-expo').value = e; $('#v-crit').value = k; setv('#v-cvss', '');
    const r = P.prio({ cvss: '', expl: x, expo: e, crit: k }), r10 = P.prio({ cvss: 10, expl: x, expo: e, crit: k }), r0 = P.prio({ cvss: 0, expl: x, expo: e, crit: k });
    const pill = txt($('#v-res .pill')), want = r.p === 0 ? w.CY.t('vUrgent') : w.CY.t('vPrio') + ' ' + r.p;
    if (!(r.missing.includes('cvss') && r.p === r10.p && r.s === r10.s && pill === want && txt($('#v-res .big')) === w.CY.fmt(r10.s) && $('#v-res .badge.warn') && $('#v-miss') && $('#tp').dataset.st === 'manque')) bad.push(`${x}/${e}/${k} : « ${pill} » ${txt($('#v-res .big'))}`);
    if (x === 'actif' && r.p > 1) bad.push(`${x}/${e}/${k} : plancher P1 non tenu`);
    if (r0.s !== r.s && txt($('#v-res .big')) === w.CY.fmt(r0.s) && r0.s !== r10.s) bad.push(`${x}/${e}/${k} : lu comme 0`);
  }
  ok(!bad.length, `4 ${lang} CVSS vide : calcul sur l'hypothèse prudente de calc-prio.js (CVSS 10), priorité affichée avec « ${txt($('#v-res .badge'))} » et l'alerte « ${txt($('#v-miss .t'))} » ; une faille exploitée reste en P1 au moins ${bad.join(' | ')}`);
  ok(txt($('#v-eq span')).startsWith(w.CY.fmt(10)) && txt($('#v-eq')).includes(txt($('#v-res .badge'))), `4 ${lang} bloc Analyse : le calcul montre la valeur retenue (« ${txt($('#v-eq')).slice(0, 80)} »)`);
  setv('#v-cvss', '8.1');
}

/* ====================================================================== 5. aucune requête réseau */
for (const lang of ['fr', 'en']) {
  const net = [...ALL[lang].net, ...ALL[lang + '2'].net, ...NOW[lang].net];
  ok(!net.length, `5 ${lang} : aucune requête réseau pendant tous les scénarios (fetch, XHR, sendBeacon, WebSocket, EventSource) ${net.slice(0, 3).join(' ')}`);
  const ext = []; for (const k of Object.keys(PAGES).filter(k => k.startsWith(lang + '/'))) { V.body.innerHTML = PAGES[k]; V.querySelectorAll('#main [src], #main link[href], #main iframe, #main object, #main embed').forEach(e => { const u = e.getAttribute('src') || e.getAttribute('href') || ''; if (/^(https?:)?\/\//i.test(u)) ext.push(`${k} ${u}`); }); }
  ok(!ext.length, `5 ${lang} : aucune ressource externe dans les pages rendues ${ext.slice(0, 2).join(' ')}`);
}
{
  const files = ['outil.js', 'outil-vulns.js', 'outil-mdp.js', 'sectest.js', 'tool-email.js', 'tool-radiographie.js', 'calc-prio.js', 'calc-mdp.js'];
  const hits = files.filter(f => /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts)\s*\(|new\s+(WebSocket|EventSource|XMLHttpRequest)/.test(rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')));
  ok(!hits.length, `5 sources des modules (${files.length} fichiers) : aucun appel réseau ${hits.join(' ')}`);
}

/* ====================================================================== 6. au plus une action principale orange */
const hiddenAt = (el, width, print) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || n.matches('[hidden]')) return true; const d = declared(n, 'display', { width, scheme: 'dark', print }); if (d && /^none/.test(d.v.trim())) return true; } return false; };
const KEYS = Object.keys(PAGES).filter(k => TOOLS.some(r => k.includes('/' + r)));
for (const key of KEYS) {
  V.body.innerHTML = PAGES[key];
  const cls = [...V.querySelectorAll('#main .btn.glow, #main button.glowb')].filter(el => !hiddenAt(el, 1280) || !hiddenAt(el, 390));
  const hits = new Set();
  for (const [theme, , scheme] of THEMES) {
    const Tt = themeCtx(theme, scheme); const orange = Tt.col('--primary');
    const same = c => c && c[3] > .5 && Math.abs(c[0] - orange[0]) + Math.abs(c[1] - orange[1]) + Math.abs(c[2] - orange[2]) < 3;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      for (const el of V.querySelectorAll('#main *')) {
        if (el.closest('svg')) continue;
        const dd = declared(el, 'background-color', ctx); const b = colorFromDecl(dd, 'bg', varsFor(el, Tt.vars, ctx));
        if (b && same(b.color) && !hiddenAt(el, width) && txt(el) && el.closest('a, button')) hits.add(el.closest('a, button'));
      }
    }
  }
  ok(cls.length <= 1 && hits.size <= 1, `6 ${key} : au plus une action principale orange (classes : ${cls.length} ; fond orange effectif, 4 thèmes, 1280 et 390 px : ${hits.size}${[...hits].map(e => ` « ${txt(e)} »`).join('')})`);
}

/* ====================================================================== 7. contrastes */
const THEMES5 = [...THEMES, ['none', 'Auto (appareil sombre)', 'dark']];
const lineColor = (el, prop, ctx, vars) => { const d = declared(el, prop, ctx); if (!d) return null; const v = resolveVars(d.v, varsFor(el, vars, ctx)); const c = splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); return c || null; };
const C7 = KEYS.filter(k => !/\(erreur\)/.test(k) || /outil-email/.test(k));
for (const key of C7) {
  for (const [theme, label, scheme] of THEMES5) {
    const Tt = themeCtx(theme, scheme); const bad = []; let worst = [99, ''], n = 0, nUi = 0;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      V.body.innerHTML = PAGES[key];
      const main = V.querySelector('#main .tp');
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr, .vp-sr, .se-sr, .em-sr, .rx-sr, svg, [aria-hidden="true"], textarea, option') || hiddenAt(el, width)) continue;
        const fg0 = effColor(el, Tt.vars, ctx), bg = effBg(el, Tt.vars, ctx);
        if (!fg0 || !bg) { bad.push(`${el.className || el.tagName} : couleur introuvable`); continue; }
        const fg = fg0[3] < 1 ? over(fg0, bg) : fg0; const rr = ratio(fg, bg); n++;
        if (rr < TXT) bad.push(`${el.className || el.tagName} « ${txt(el).slice(0, 24)} » ${hex(fg)}/${hex(bg)} = ${rr.toFixed(2)} @${width}`);
        if (rr < worst[0]) worst = [rr, `${el.className || el.localName} « ${txt(el).slice(0, 24)} »`];
      }
      /* bords des champs et des boutons (1.4.11), champ en erreur, repère du rail */
      /* boutons texte (.tl, button.ghost : soulignés) et onglets (trait sous l'onglet choisi) : sans bord, par conception (ui.css) */
      for (const el of main.querySelectorAll('input:not([type=checkbox]), select, textarea, button, .btn, .btn-2')) {
        if (hiddenAt(el, width) || el.closest('svg') || el.matches('.tl, .ghost, [role=tab]')) continue;
        const c = lineColor(el, 'border-color', ctx, Tt.vars), bg = effBg(el.parentElement, Tt.vars, ctx); nUi++;
        if (!c || ratio(over(c, bg), bg) < UI) bad.push(`bord de « ${txt(el).slice(0, 20) || el.id || el.localName} » ${c ? ratio(over(c, bg), bg).toFixed(2) : '?'} @${width}`);
      }
      for (const el of main.querySelectorAll('.tp-rail a[aria-current]')) {
        if (hiddenAt(el, width)) continue;
        const d = declared(el, 'border-left', ctx) || declared(el, 'border-left-color', ctx); const v = d && resolveVars(d.v, varsFor(el, Tt.vars, ctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); nUi++;
        if (!c || ratio(c, effBg(el, Tt.vars, ctx)) < UI) bad.push(`repère du rail ${c ? ratio(c, effBg(el, Tt.vars, ctx)).toFixed(2) : '?'} @${width}`);
      }
      /* contour de focus de tout ce qui se touche */
      /* hors de l'ordre de tabulation (tabindex=-1 : onglets non choisis, que la flèche choisit en même temps qu'elle les focalise) : exclus */
      for (const el of main.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex="0"]')) {
        if (hiddenAt(el, width) || el.closest('svg') || el.getAttribute('tabindex') === '-1') continue;
        const fctx = { ...ctx, state: ['focus-visible', 'focus-within', 'focus'] }; const ix = /^(input|select|textarea)$/.test(el.localName); const d = declared(el, ix ? 'box-shadow' : 'outline', fctx) || (ix ? declared(el, 'outline', fctx) : null); nUi++;
        const v = d && resolveVars(d.v, varsFor(el, Tt.vars, fctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop();
        const rr = c ? ratio(c, effBg(el.parentElement, Tt.vars, ctx)) : 0;
        if (rr < UI) bad.push(`contour de focus de ${el.className || el.localName} « ${txt(el).slice(0, 16)} » ${rr.toFixed(2)} @${width}`);
      }
    }
    ok(bad.length === 0 && n > 0, `7 ${key} ${label} : ${n} textes ≥ 4,5:1 et ${nUi} bords, repères et contours ≥ 3:1 (1280 et 390 px) ; le plus juste : ${worst[1]} ${worst[0].toFixed(2)}:1 ${[...new Set(bad)].slice(0, 5).join(' | ')}`);
  }
}
for (const key of KEYS.filter(k => /\(erreur\)/.test(k))) {
  V.body.innerHTML = PAGES[key]; const f = V.querySelector('#main [aria-invalid="true"]'); const bad = [];
  for (const [theme, label, scheme] of THEMES5) { const Tt = themeCtx(theme, scheme); for (const width of [1280, 390]) { const ctx = { width, scheme }, c = lineColor(f, 'border-color', ctx, Tt.vars), bg = effBg(f.parentElement, Tt.vars, ctx); if (!c || ratio(c, bg) < UI || !/danger/.test((declared(f, 'border-color', ctx) || {}).v || '')) bad.push(`${label} @${width}`); } }
  ok(f && !bad.length, `7 ${key} : champ en erreur bordé de la couleur danger, ≥ 3:1 dans les 5 thèmes ${bad.join(' ')}`);
}

/* ====================================================================== 8. typographie et mouvement */
const italics = (h, width) => { V.body.innerHTML = h; const out = []; for (const el of V.querySelectorAll('#main *')) { if (!ownText(el)) continue; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, 'font-style', { width, scheme: 'dark' }); if (d) { if (!/^normal/.test(d.v.trim())) out.push(txt(el)); break; } if (/^(em|i|cite|var|dfn|address)$/i.test(n.localName)) { out.push(txt(el)); break; } } } return out; };
const fsz = (el, width) => { const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n); let px = 16; const Tt = themeCtx('dark'); for (const n of chain) { const d = declared(n, 'font-size', { width, scheme: 'dark' }); if (!d) continue; let v = d.p === 'font' ? parseFont(d.v).size : d.v; if (!v || /inherit/.test(v)) continue; v = resolveVars(v, varsFor(n, Tt.vars, { width })); if (KEYWORD_SIZE[v] != null) { px = KEYWORD_SIZE[v]; continue; } try { px = evalLen(v, { width, parent: px, cq: width }); } catch {} } return px; };
for (const key of KEYS.filter(k => !/\(erreur\)/.test(k))) {
  const base = baseDir && BASEP[key] ? italics('<main id="main">' + BASEP[key] + '</main>', 1280) : null;
  const now = italics(PAGES[key], 1280), added = base ? now.filter(x => !base.includes(x)) : now.filter(x => true);
  /* sans l'historique (copie de travail réduite, comme sur GitHub Actions), la comparaison est impossible : contrôle signalé, pas compté en échec */
  if (!base) console.log(`· 8 ${key} : italique non comparée (${BASE} absent de l'historique), ${now.length} passage(s) en italique`);
  else ok(!added.length, `8 ${key} : aucune italique ajoutée (${now.length} passage(s) en italique, tous déjà là à ${BASE}) ${added.slice(0, 2).join(' | ')}`);
  V.body.innerHTML = PAGES[key]; const small = []; let nSerif = 0;
  for (const theme of ['dark', 'light', 'terminal']) {
    const Tt = themeCtx(theme, theme === 'light' ? 'light' : 'dark');
    for (const el of V.querySelectorAll('#main *')) {
      if (!ownText(el) || el.closest('.sr, .vp-sr')) continue;
      for (const width of [320, 390, 768, 1280]) {
        let fam = null;
        for (let n = el; n && n.nodeType === 1 && fam === null; n = n.parentElement) { const d = declared(n, 'font-family', { width, scheme: 'dark' }); if (d) { const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (v && !/inherit/.test(v)) fam = resolveVars(v, varsFor(n, Tt.vars, { width })); } }
        if (!fam || !/Instrument/i.test(fam) || hiddenAt(el, width)) continue;
        nSerif++; const px = fsz(el, width);
        if (px < 22 - .01) small.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${px.toFixed(1)} px @${width}`);
      }
    }
  }
  ok(nSerif > 0 && small.length === 0, `8 ${key} : Instrument Serif jamais sous 22 px (${nSerif} mesures, 320 à 1280 px, Nuit, Jour, Terminal) ${[...new Set(small)].slice(0, 3).join(' | ')}`);
}
ok(!/animation|@keyframes|transition/.test(rd('outil.css').replace(/\/\*[\s\S]*?\*\//g, '')) && /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\*::before,\*::after\{animation:none!important;transition:none!important/.test(rd('style.css').replace(/\s+(?=[{*])/g, '')), '8 mouvement : outil.css ne déclare ni animation ni transition ; « réduire les animations » coupe tout le reste (style.css)');
for (const r of TOOLS) { const B = await boot(ROOT, 'fr', r, true); await sleep(60); const ex = B.$('[data-ex], [data-cv]'); if (ex) { ex.click(); await sleep(60); } ok(!B.errors.length && B.$('#tp'), `8 fr #${r} sous « réduire les animations » : rendu et exemple sans erreur ${B.errors.slice(0, 2).join(' | ')}`); }

/* ====================================================================== 9. pages statiques */
for (const lang of ['fr', 'en']) for (const r of TOOLS) {
  const f = path.join(ROOT, lang, r, 'index.html');
  if (!fs.existsSync(f)) { ok(false, `9 ${lang}/${r}/index.html absent`); continue; }
  const s = fs.readFileSync(f, 'utf8'), d = new JSDOM(s).window.document, main = d.querySelector('#main'), ph = main.querySelector('.ph');
  const scripts = [...d.querySelectorAll('script')].filter(x => !/theme\.js/.test(x.getAttribute('src') || '') && x.getAttribute('type') !== 'application/ld+json');
  const blocks = [...main.querySelectorAll('.tp-st > section.tp-s')].map(x => txt(x.querySelector('h2')));
  const css = [...d.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute('href').split('?')[0].replace(/^(\.\.\/)+/, ''));
  ok(d.querySelectorAll('h1').length === 1 && ph && ph.querySelector('nav.crumbs') && txt(ph.querySelector('.kick .otag b')) === WORD[lang][0] && txt(ph.querySelector('.lead')) && main.querySelector('.st-cta a[href*="#' + r + '"]')
    && blocks.includes(STEPS[lang][4]) && blocks.includes(STEPS[lang][5]) && blocks.every(b => [STEPS[lang][0], STEPS[lang][4], STEPS[lang][5]].includes(b))
    && !main.querySelector('input, select, button, textarea, form, [role="status"], [aria-live], [role="tablist"], [data-dyn], .tp-rail, .tp-n, [aria-invalid]') && !scripts.length && !/\bundefined\b|NaN/.test(main.textContent)
    && css.every(c => fs.existsSync(path.join(ROOT, c))) && !css.some(c => /^(outil|tool-|anim-)/.test(c)),
    `9 ${lang}/${r}/ (sans JavaScript) : un h1, en-tête « ${WORD[lang][0]} », lien vers l'outil, blocs ${blocks.join(', ')} ; ni champ, ni bouton, ni région annoncée, ni script ; aucune feuille de plus (${css.join(', ')})`);
}

/* ====================================================================== 10. poids */
{
  const measure = dir => {
    const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
    const css = [...H.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
    const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
    const cssT = css.reduce((t, f) => t + gz(f), 0), home = gz('index.html') + cssT + js.reduce((t, f) => t + gz(f), 0);
    const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
    const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);   /* lot F2 : animation de l'accueil, après son affichage */
    const open = (h, l) => { let n = home - (h === 'accueil' ? 0 : AFT); for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue; n += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) n += gz(c); } return n + (l === 'en' ? gz('data-en.js') : 0); };
    const o = { home, css: css.filter(f => !f.startsWith('v2/')).reduce((t, f) => t + gz(f), 0) };   /* lot F2 : la coque v2 (v2/tokens.css, v2/coque.css) remplace l'ancien en-tête et la recherche chargée d'emblée ; elle est comptée dans le poids total de l'accueil (et contrôlée par qa/f2-check.mjs), ce budget ne porte plus que sur l'ancien CSS */ for (const r of [...TOOLS, ...OTHERS]) for (const l of ['fr', 'en']) o[`${r} ${l}`] = open(r, l); return o;
  };
  const now = measure(ROOT), before = baseDir ? measure(baseDir) : null;
  if (!before) note('10 poids d’avant le lot indisponibles (pas d’historique git)');
  else {
    ok(now.home <= before.home, `10 accueil (HTML + scripts non différés + CSS) : ${now.home} o gzip ≤ ${before.home} (avant le lot)`);
    ok(now.css <= before.css, `10 CSS (ancien système, hors coque v2) chargé sur l'accueil : ${now.css} o gzip ≤ ${before.css}`);
    for (const k of Object.keys(now).filter(k => / (fr|en)$/.test(k))) ok(now[k] <= before[k], `10 ouverture de #${k} : ${now[k]} o gzip ≤ ${before[k]} (avant le lot, ${now[k] - before[k]} o)`);
  }
}

/* ====================================================================== 11. sans offre, CSP, stockage local */
{
  let diff = null;
  try { diff = execFileSync('git', ['-C', ROOT, 'diff', '-U0', BASE, '--', '.', ':(exclude)fr', ':(exclude)en', ':(exclude)qa', ':(exclude)tests', ':(exclude)apercu', ':(exclude)sitemap.xml', ':(exclude)feed.xml', ':(exclude)feed-en.xml'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { diff = null; }
  /* lignes déplacées telles quelles (textes et code des outils sortis d'app.js et d'ui-text.js) : on ne contrôle que les lignes vraiment nouvelles */
  if (diff === null) note(`11 historique git (main ${BASE}) indisponible : contrôle « sans offre » non fait`);
  else {
    const rem = diff.split('\n').filter(l => l.startsWith('-') && !l.startsWith('---')).map(l => l.slice(1)).join('\n');
    const moved = l => { const c = l.slice(1).trim().replace(/,$/, ''); return c.length > 0 && rem.includes(c); };
    const added = diff.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')), fresh = added.filter(l => !moved(l));
    const bad = fresh.filter(l => OFFER.test(l));
    ok(added.length > 0 && bad.length === 0, `11 ${added.length} lignes ajoutées depuis ${BASE} (dont ${fresh.length} nouvelles, le reste déplacé tel quel) : aucune nouvelle ne parle de tarif, prix, €, $ chiffré, offre ou services ${bad.slice(0, 2).join(' | ')}`);
    const csp = s => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(s || '') || [])[1];
    let h0 = null; try { h0 = execFileSync('git', ['-C', ROOT, 'show', `${BASE}:index.html`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
    ok(h0 && csp(h0) === csp(html), '11 CSP de index.html identique à main ' + BASE);
  }
  if (baseDir) {
    const keysIn = dir => new Set(fs.readdirSync(dir).filter(f => f.endsWith('.js')).flatMap(f => [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)].map(m => m[1])));
    const k0 = keysIn(baseDir), k1 = keysIn(ROOT), extra = [...k1].filter(k => !k0.has(k) && !(k === 'cyber-nav' && /'cyber-nav': '/.test(fs.readFileSync(path.join(ROOT, 'pro.js'), 'utf8'))));   /* lot F2 : cyber-nav (barre latérale repliée, sujet), versionnée et décrite dans la page Confidentialité */
    ok(!extra.length, `11 clés localStorage : aucune nouvelle (${k1.size} noms « cyber-… », tous déjà présents à ${BASE}) ${extra.join(' ')}`);
  }
}

/* ====================================================================== 12. les cinq autres outils : inchangés */
if (baseDir) {
  const play = async (dir, lang, r) => {
    /* lot 0 (23 déc.) : le labo prend l'exemple de l'outil Mot de passe et n'affiche plus de temps avant l'attaque ; empreinte et tableau hors comparaison */
    const B = await boot(dir, lang); await B.go(r); const cut = () => { ['#lb-est', '#lb-hash'].forEach(q => { const e = B.$(q); if (e) e.innerHTML = ''; }); B.$$('#main .pager, #main section.related').forEach(e => e.remove()); };   /* lot F2 : « Contenu suivant » (bas de page) suit désormais le thème ; lot F3 : « Pour aller plus loin » est calculé par thème (v2/fiches.js) : hors comparaison */
    cut(); const snaps = [B.$('#main').innerHTML];
    /* labo : l'attaque chronométrée (#lb-run, #lb-slow) dépend de l'horloge, elle n'est pas rejouée */
    const pick = () => B.$$('#main button:not([disabled])').filter(x => !x.closest('.related, .crumbs') && !/^lb-(run|slow)$/.test(x.id));
    const n = Math.min(6, pick().length);
    for (let i = 0; i < n; i++) { const b = pick()[i]; if (!b) break; b.click(); await sleep(40); cut(); snaps.push(txt(B.$('#main'))); }
    return { snaps, errors: B.errors, net: B.net };
  };
  for (const lang of ['fr', 'en']) for (const r of OTHERS) {
    const a = await play(baseDir, lang, r), b = await play(ROOT, lang, r);
    /* lot 0 : description du jeu Phishing corrigée (13 et 9 messages) et exemple du labo : ramenés au texte d'avant */
    const L0 = [['Treize messages en niveau Débutant (emails, SMS, QR code), neuf en niveau Pro&nbsp;: à vous de démasquer les faux.', 'Huit emails, à vous de démasquer les faux.'], ['Treize messages en niveau Débutant (emails, SMS, QR code), neuf en niveau Pro\u00a0: à vous de démasquer les faux.', 'Huit emails, à vous de démasquer les faux.'], ['Treize messages en niveau Débutant (emails, SMS, QR code), neuf en niveau Pro : à vous de démasquer les faux.', 'Huit emails, à vous de démasquer les faux.'],
      ['Thirteen messages at Beginner level (emails, texts, a QR code), nine at Pro: spot the fakes.', 'Eight emails: spot the fakes.'], ['value="soleil2026!"', 'value="Soleil2024!"'], ['value="sunshine2026!"', 'value="Sunshine2024!"']];
    b.snaps = b.snaps.map(x => L0.reduce((t, [n, o]) => t.split(n).join(o), x));
    const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]);
    /* jsdom n'a ni window.print ni import() dynamique (vue 3D) : ces erreurs d'environnement doivent être les mêmes qu'avant */
    const norm = e => e.map(x => x.replace(/https:\/\/x\.test\/#\S*:\d+:\d+/g, '')).join('\n');
    ok(i < 0 && a.snaps.length === b.snaps.length && norm(a.errors) === norm(b.errors) && !b.net.length, `12 ${lang} #${r} : HTML initial et ${a.snaps.length - 1} clic(s) identiques à ${BASE}, mêmes messages d'environnement (${b.errors.length}), aucune requête${i >= 0 ? ` ; écart à l'étape ${i}` : ''}`);
  }
  fs.rmSync(baseDir, { recursive: true, force: true });
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
