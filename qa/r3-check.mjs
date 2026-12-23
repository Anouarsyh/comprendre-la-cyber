/* Contrôle du lot R3 (refonte M3 : en-tête, navigation, pied de page, recherche).
   Usage : node qa/r3-check.mjs <dossier du site>
   1. en-tête FR et EN : rubriques dans l'ordre (Débuter, Articles, Outils, Jeux, Plus), menu « Plus » (pages existantes
      seulement, pas de « Carnet »), recherche visible avec son libellé, langue, thème ; Échap ferme les menus
   2. barre basse mobile : nav nommée, cinq onglets dans l'ordre, rubrique active (aria-current), « Plus » à déroulement
      (aria-expanded, aria-controls), Échap rend le focus au bouton, langue dans le panneau ; corps décalé (padding-bottom)
   3. pied de page léger : liens obligatoires (mentions, confidentialité, contact, LinkedIn, haut de page), mention
      « sans traceur ni cookie », bouton « Installer le site » à sa place, plus de plan complet ; pages statiques aussi
   4. menu des thèmes : descriptions FR et EN de la palette Fusion, plus aucun « violet et cyan »
   5. recherche : résultats groupés par type (role=group nommé), navigation au clavier d'un groupe à l'autre
   6. contrastes effectifs (cascade réelle des feuilles) des éléments de l'en-tête, du menu, de la barre basse et du pied
      dans Nuit, Jour, Terminal et Auto ; cibles ≥ 44 px ; pas d'Instrument Serif dans l'en-tête ni le pied
   7. poids : CSS de l'accueil et poids total de l'accueil pas plus lourds qu'avant le lot (main c9f148a)
   Le moteur CSS (sections marquées « repris de r1-check ») est celui de qa/r1-check.mjs. */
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

/* ====================================================================== lot R3 */
const html = rd('index.html');
const LI_URL = 'https://www.linkedin.com/in/sayahanouar/';
const WANT = {
  fr: { nav: ['Débuter', 'Articles', 'Outils', 'Jeux', 'Plus'], more: [['glossaire', 'Glossaire'], ['fiches', 'Fiches mémo'], ['a-propos', 'À propos'], ['contact', 'Contact'], ['confidentialite', 'Confidentialité']],
        navLbl: 'Rubriques', tabLbl: 'Navigation principale', srch: 'Rechercher', base: 'sans traceur ni cookie', top: 'Haut de page', inst: 'Installer le site',
        themes: { dark: 'Sombre et sobre, accent orange', light: 'Fond clair, texte foncé', terminal: 'Vert sur noir, façon console' }, auto: 'Suit le réglage de l’appareil', thName: 'Clair', /* F1 : clair par défaut, Nuit renommé Sombre et Jour Clair */
        groups: ['Articles', 'Outils', 'Jeux', 'Pages'] },
  en: { nav: ['Start here', 'Articles', 'Tools', 'Games', 'More'], more: [['glossaire', 'Glossary'], ['fiches', 'Cheat sheets'], ['a-propos', 'About'], ['contact', 'Contact'], ['confidentialite', 'Privacy']],
        navLbl: 'Sections', tabLbl: 'Main navigation', srch: 'Search', base: 'no trackers, no cookies', top: 'Back to top', inst: 'Install the site',
        themes: { dark: 'Dark and understated, orange accent', light: 'Light background, dark text', terminal: 'Green on black, console style' }, auto: 'Follows your device setting', thName: 'Light',
        groups: ['Articles', 'Tools', 'Games', 'Pages'] }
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
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const key = (w, el, k) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
let CHROME = null;   // en-tête, barre basse, panneau et pied de la version FR, rubrique Articles active (pour les contrastes)

for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const { w, go, errors } = await boot(lang); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const routes = w.CY.ROUTES;
  /* ---------- 1. en-tête */
  const nav = $('#mainnav');
  ok(nav && nav.tagName === 'NAV' && nav.getAttribute('aria-label') === W.navLbl, `${lang} 1 en-tête : nav nommée « ${W.navLbl} »`);
  const navT = $$('#mainnav .nav-item > a, #mainnav .nav-more-b').map(txt);
  ok(JSON.stringify(navT) === JSON.stringify(W.nav), `${lang} 1 rubriques dans l'ordre : ${navT.join(' · ')}`);
  ok($$('#mainnav .nav-item > a').map(a => a.getAttribute('href')).join() === '#debuter,#articles,#outils,#jeux', `${lang} 1 liens des rubriques : #debuter, #articles, #outils, #jeux`);
  const mb = $('.nav-more-b'), mp = $('#nav-more-p');
  ok(mb && mb.getAttribute('aria-expanded') === 'false' && mb.getAttribute('aria-controls') === 'nav-more-p' && mp.hidden, `${lang} 1 « ${W.nav[4]} » : bouton à déroulement fermé (aria-expanded, aria-controls)`);
  const moreL = $$('#nav-more-p a').map(a => [a.getAttribute('href').slice(1), txt(a)]);
  ok(JSON.stringify(moreL) === JSON.stringify(W.more), `${lang} 1 menu « ${W.nav[4]} » : ${moreL.map(x => x[1]).join(', ')}`);
  ok(W.more.every(([k]) => routes[k]), `${lang} 1 menu « ${W.nav[4]} » : chaque entrée est une page existante`);
  ok(!/carnet|notebook/i.test(txt($('#top')) + txt($('#tabbar')) + txt($('#sheet')) + txt($('#foot'))) && !$('a[href="#carnet"]'), `${lang} 1 pas de « Carnet » (la page n'existe pas encore)`);
  mb.click(); await sleep(10);
  ok(mb.getAttribute('aria-expanded') === 'true' && !mp.hidden, `${lang} 1 clic sur « ${W.nav[4]} » : menu ouvert`);
  mp.querySelector('a').focus(); key(w, d.activeElement, 'Escape'); await sleep(10);
  ok(mb.getAttribute('aria-expanded') === 'false' && mp.hidden && d.activeElement === mb, `${lang} 1 Échap : menu fermé, focus rendu au bouton`);
  mb.click(); d.body.click(); await sleep(10);
  ok(mp.hidden, `${lang} 1 clic ailleurs : menu fermé`);
  const sb = $('#srch-btn');
  ok(sb && sb.closest('.top-t') && txt(sb.querySelector('.srch-v')) === W.srch && sb.querySelector('kbd') && (sb.getAttribute('aria-label') || '').startsWith(W.srch), `${lang} 1 recherche visible : libellé « ${W.srch} », touche /, nom accessible qui commence par le libellé visible`);
  ok($$('#lang button[data-l]').length === 2 && $('#lang').closest('.top-t'), `${lang} 1 langue dans l'en-tête`);
  const th = $('#theme');
  ok(th && (th.getAttribute('aria-label') || '').includes(W.thName), `${lang} 1 bouton thème : annonce le thème courant (« ${th.getAttribute('aria-label')} »)`);
  ok(!$('#menu-btn') && !$('.mega'), `${lang} 1 plus de bouton « Menu » ni de méga-menu`);
  ok(!$$('#top a').some(a => /^#(article|outil|jeu)-/.test(a.getAttribute('href') || '')), `${lang} 1 l'en-tête ne liste plus chaque contenu`);

  /* ---------- 2. barre basse */
  const tb = $('#tabbar');
  ok(tb && tb.tagName === 'NAV' && tb.getAttribute('aria-label') === W.tabLbl, `${lang} 2 barre basse : nav nommée « ${W.tabLbl} »`);
  const tbT = $$('#tabbar > a, #tabbar > button').map(txt);
  ok(JSON.stringify(tbT) === JSON.stringify(W.nav), `${lang} 2 cinq onglets dans l'ordre : ${tbT.join(' · ')}`);
  ok($$('#tabbar svg').every(s => s.getAttribute('aria-hidden') === 'true') && $$('#tabbar svg').length === 5, `${lang} 2 icônes décoratives (aria-hidden), libellé écrit sous chacune`);
  ok(d.body.classList.contains('has-tb'), `${lang} 2 corps marqué (has-tb) : la barre ne masque pas la fin de la page`);
  const tm = $('#tb-more'), sh = $('#sheet');
  ok(tm && tm.tagName === 'BUTTON' && tm.getAttribute('aria-controls') === 'sheet' && tm.getAttribute('aria-expanded') === 'false' && sh.hidden, `${lang} 2 « ${W.nav[4]} » : bouton à déroulement fermé`);
  tm.click(); await sleep(10);
  ok(!sh.hidden && tm.getAttribute('aria-expanded') === 'true', `${lang} 2 clic : panneau ouvert`);
  ok(JSON.stringify($$('#sheet .sheet-more a').map(a => [a.getAttribute('href').slice(1), txt(a)])) === JSON.stringify(W.more) && $$('#sheet .lang button[data-l]').length === 2, `${lang} 2 panneau : mêmes pages que « ${W.nav[4]} » + choix de la langue`);
  ok(sh.compareDocumentPosition(tb) & w.Node.DOCUMENT_POSITION_PRECEDING, `${lang} 2 le panneau suit la barre dans l'ordre du clavier`);
  sh.querySelector('a').focus(); key(w, d.activeElement, 'Escape'); await sleep(10);
  ok(sh.hidden && tm.getAttribute('aria-expanded') === 'false' && d.activeElement === tm, `${lang} 2 Échap : panneau fermé, focus rendu au bouton`);
  tm.click(); await sleep(5); $('#main').click(); await sleep(5);
  ok(sh.hidden, `${lang} 2 clic ailleurs : panneau fermé`);
  await go('outil-mdp');
  ok($('#tabbar a[href="#outils"]').getAttribute('aria-current') === 'true' && $('#mainnav a[href="#outils"]').getAttribute('aria-current') === 'true' && $$('#tabbar [aria-current]').length === 1, `${lang} 2 page d'outil : « ${W.nav[2]} » actif (aria-current), un seul onglet actif`);
  await go('fiches');
  ok(tm.classList.contains('on') && mb.classList.contains('on') && $('#sheet a[href="#fiches"]').getAttribute('aria-current') === 'true', `${lang} 2 page des fiches : « ${W.nav[4]} » marqué actif, lien du panneau en aria-current`);
  await go('fiche-mots-de-passe');
  ok($('#nav-more-p a[href="#fiches"]').getAttribute('aria-current') === 'true', `${lang} 2 une fiche mémo : « ${W.more[1][1]} » reste repéré`);
  await go('articles');
  if (lang === 'fr') CHROME = $('#top').outerHTML + $('#foot').outerHTML + $('#tabbar').outerHTML + $('#sheet').outerHTML;

  /* ---------- 3. pied de page */
  const fa = $$('#foot a');
  ok(fa.length >= 10 && fa.length <= 14, `${lang} 3 pied léger : ${fa.length} liens (référence : environ 12)`);
  ok(!fa.some(a => /^#(article|outil|jeu)-/.test(a.getAttribute('href') || '')), `${lang} 3 plus de plan complet (aucun lien vers un article, un outil ou un jeu précis)`);
  const href = h => fa.find(a => a.getAttribute('href') === h);
  ok(['#mentions-legales', '#confidentialite', '#contact', '#a-propos', '#articles', '#outils', '#jeux', '#debuter', '#glossaire', '#fiches'].every(href), `${lang} 3 liens : mentions légales, confidentialité, contact, à propos, rubriques`);
  const li = $('#foot a[href*="linkedin.com"]');
  ok(li && li.getAttribute('href') === LI_URL && /\bnoopener\b/.test(li.rel) && li.closest('#foot-cols'), `${lang} 3 LinkedIn (${LI_URL}), rel="noopener"`);
  ok(txt($('#foot-base')).includes(W.base), `${lang} 3 mention « ${W.base} »`);
  ok($('#to-top') && txt($('#to-top')).startsWith(W.top) && $('#to-top').closest('.foot-base'), `${lang} 3 « ${W.top} »`);
  ok($$('#foot-cols .foot-col').length === 3 && $$('#foot-cols .foot-col').every(n => n.tagName === 'NAV' && d.getElementById(n.getAttribute('aria-labelledby'))?.tagName === 'H2'), `${lang} 3 trois colonnes, chacune une nav nommée par son titre`);
  const ev = new w.Event('beforeinstallprompt'); ev.prompt = async () => {}; ev.userChoice = Promise.resolve({}); w.dispatchEvent(ev); await sleep(10);
  const pi = $('#pwa-inst');
  ok(pi && !pi.hidden && txt(pi) === W.inst && pi.parentElement.classList.contains('foot-base') && pi.nextElementSibling === $('#to-top'), `${lang} 3 « ${W.inst} » dans le pied, juste avant « ${W.top} »`);

  /* ---------- 4. thèmes */
  const thm = Object.fromEntries($$('#th-menu [data-th]').map(b => [b.dataset.th, txt(b.querySelector('small'))]));
  ok(['dark', 'light', 'terminal'].every(k => thm[k] === W.themes[k]) && (thm.auto || '').startsWith(W.auto), `${lang} 4 descriptions des thèmes : ${Object.values(thm).join(' | ')}`);
  ok(!/violet|cyan/i.test(Object.values(thm).join(' ')), `${lang} 4 plus de « violet » ni de « cyan » dans le menu des thèmes`);
  th.click(); await sleep(5);
  ok(th.getAttribute('aria-expanded') === 'true', `${lang} 4 menu des thèmes ouvert`);
  key(w, d.activeElement, 'Escape'); await sleep(5);
  ok(th.getAttribute('aria-expanded') === 'false' && d.activeElement === th, `${lang} 4 Échap : menu des thèmes fermé, focus rendu`);

  /* ---------- 5. recherche groupée */
  sb.focus(); sb.click(); await sleep(30);
  const q = $('#srch-q'), list = $('#srch-list');
  ok(list && list.getAttribute('role') === 'listbox' && q.getAttribute('aria-controls') === 'srch-list', `${lang} 5 champ combobox relié à la liste (listbox)`);
  q.value = 'phishing'; q.dispatchEvent(new w.Event('input')); await sleep(30);
  const grs = $$('#srch-list [role=group]');
  const names = grs.map(g => txt(d.getElementById(g.getAttribute('aria-labelledby'))));
  ok(grs.length >= 3 && names.every(n => W.groups.includes(n)) && new Set(names).size === names.length, `${lang} 5 résultats groupés et nommés : ${names.join(', ')}`);
  ok(grs.every(g => [...g.children].every(c => ['option', 'presentation'].includes(c.getAttribute('role')))), `${lang} 5 chaque groupe ne contient que ses options et son titre`);
  const opts = $$('#srch-list [role=option]');
  ok(opts.every((o, i) => o.id === 'srch-o' + i && +o.dataset.i === i) && new Set(opts.map(o => o.id)).size === opts.length, `${lang} 5 ${opts.length} options numérotées dans l'ordre affiché, identifiants uniques`);
  ok(q.getAttribute('aria-activedescendant') === 'srch-o0', `${lang} 5 première option active (meilleur résultat)`);
  const n1 = grs[0].querySelectorAll('[role=option]').length;
  for (let i = 0; i < n1; i++) key(w, q, 'ArrowDown');
  await sleep(5);
  const act = d.getElementById(q.getAttribute('aria-activedescendant'));
  ok(act && act.closest('[role=group]') === grs[1], `${lang} 5 flèche bas : passe du groupe « ${names[0]} » au groupe « ${names[1]} »`);
  key(w, q, 'Escape'); await sleep(5);
  ok(!$('#srch').open && d.activeElement === sb, `${lang} 5 Échap : recherche fermée, focus rendu au bouton`);

  /* ---------- langue depuis le panneau mobile */
  tm.click(); await sleep(5);
  const other = lang === 'fr' ? 'en' : 'fr';
  $(`#sheet .lang button[data-l="${other}"]`).click(); await sleep(250);
  ok(d.documentElement.lang === other && JSON.stringify($$('#tabbar > a, #tabbar > button').map(txt)) === JSON.stringify(WANT[other].nav) && d.activeElement === $('#tb-more'), `${lang}→${other} 2 langue changée depuis le panneau : onglets traduits, focus sur « ${WANT[other].nav[4]} »`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0, 3).join(' | ')}`);
}

/* ---------- 4b. sources : plus aucune description de l'ancien système */
const oldTxt = fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).filter(f => /violet et cyan|violet and cyan|Sombre, violet|Phosphor green, console/i.test(rd(f)));
ok(oldTxt.length === 0, `4 aucun fichier .js ne décrit encore Nuit en « violet et cyan » ${oldTxt.join(' ')}`);

/* ---------- 3b. pages statiques : pied léger, liens obligatoires */
{
  const files = []; for (const l of ['fr', 'en']) { const dd = path.join(ROOT, l); if (!fs.existsSync(dd)) continue; const walk = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) walk(q); else if (e.name === 'index.html') files.push(q); } }; walk(dd); }
  const bad = files.filter(f => { const h = fs.readFileSync(f, 'utf8'); const foot = (/<footer class="foot">([\s\S]*?)<\/footer>/.exec(h) || [])[1] || ''; const n = (foot.match(/<a /g) || []).length;
    return n > 15 || !/#mentions-legales"/.test(foot) || !/#confidentialite"/.test(foot) || !/#contact"/.test(foot) || !foot.includes(LI_URL) || !/sans traceur ni cookie|no trackers, no cookies/.test(foot) || /class="tabbar"/.test(h); });
  ok(files.length > 50 && bad.length === 0, `3 ${files.length} pages statiques : pied léger (≤ 15 liens) avec mentions, confidentialité, contact, LinkedIn et « sans traceur » ${bad.slice(0, 3).map(f => path.relative(ROOT, f)).join(' ')}`);
}

/* ====================================================================== 6. contrastes et cibles (cascade réelle) */
V.body.innerHTML = CHROME;
V.body.className = 'has-tb';
/* états ouverts et actifs à mesurer : menu « Plus », panneau, menu des thèmes, un lien du panneau actif */
V.querySelector('#nav-more-p').hidden = false; V.querySelector('#sheet').hidden = false; V.querySelector('#th-menu').classList.add('open');
V.querySelector('#sheet a[href="#glossaire"]').classList.add('on'); V.querySelector('#tb-more').classList.add('on');
V.querySelector('#nav-more-p a[href="#glossaire"]').classList.add('on');
const srchB = V.createElement('button'); srchB.className = 'srch-btn'; srchB.innerHTML = '<svg class="i"></svg><span class="srch-v">Rechercher</span><kbd>/</kbd>'; V.querySelector('.top-t').prepend(srchB);
const CHECKS = [
  // [sélecteur, pseudo, type, libellé, largeur]
  ['.logo', null, 'text', 'nom du site', 1280], ['.mark-s', null, 'stroke', 'logo (contour)', 1280],
  ['#mainnav a[href="#debuter"]', null, 'text', '« Débuter » (orange d’orientation)', 1280], ['#mainnav a[href="#outils"]', null, 'text', 'rubrique au repos', 1280],
  ['#mainnav a.on', null, 'text', 'rubrique active', 1280], ['#mainnav a.on', null, 'shadow', 'soulignement de la rubrique active (Comprendre)', 1280],
  ['.nav-more-b', null, 'text', 'bouton « Plus »', 1280], ['#nav-more-p a', null, 'text', 'lien du menu « Plus »', 1280], ['#nav-more-p a.on', null, 'text', 'page active du menu « Plus »', 1280],
  ['.srch-btn', null, 'text', 'bouton de recherche (libellé)', 1280], ['.srch-btn', null, 'border', 'bord du bouton de recherche', 1280], ['.srch-btn kbd', null, 'text', 'touche « / »', 1280],
  ['#lang button:not(.on)', null, 'text', 'langue non choisie', 1280], ['#lang button.on', null, 'text', 'langue choisie', 1280],
  ['#theme', null, 'text', 'bouton thème (icône)', 1280], ['#th-menu b', null, 'text', 'nom d’un thème', 1280], ['#th-menu small', null, 'text', 'description d’un thème', 1280],
  ['.foot-brand p:not(.foot-logo)', null, 'text', 'phrase du pied', 1280], ['.foot-col h2', null, 'text', 'titre de colonne du pied', 1280], ['.foot-col a', null, 'text', 'lien du pied', 1280],
  ['.foot-legal a', null, 'text', 'mentions et confidentialité', 1280], ['#to-top', null, 'text', '« Haut de page »', 1280], ['.foot-base > span', null, 'text', '« sans traceur ni cookie »', 1280],
  ['#tabbar a:not(.on)', null, 'text', 'onglet au repos', 390], ['#tabbar a.on', null, 'text', 'onglet actif', 390], ['#tabbar a.on', 'before', 'fill', 'trait de l’onglet actif (Comprendre)', 390],
  ['#tabbar a.on .i', null, 'text', 'icône de l’onglet actif (élément graphique, 3:1)', 390, UI], ['#tb-more', null, 'text', 'onglet « Plus »', 390], ['#tb-more', 'before', 'fill', 'trait de « Plus » actif', 390],
  ['#sheet .sheet-more a', null, 'text', 'lien du panneau', 390], ['#sheet .lang button', null, 'text', 'langue dans le panneau', 390], ['.srch-btn', null, 'text', 'bouton de recherche (icône)', 390, UI],
  ['.tabbar', null, 'border-top', 'filet de la barre basse', 390, 0],
];
for (const [theme, label, scheme] of THEMES.slice(0, 4)) {
  const T = themeCtx(theme, scheme);
  const bad = []; let wT = [99, ''], wU = [99, ''];
  for (const [sel, ps, kind, lbl, width, minOver] of CHECKS) {
    const ctx = { width, scheme };
    const el = V.querySelector(sel); if (!el) { bad.push(`${lbl} : élément absent (${sel})`); continue; }
    let fg, bg, min = kind === 'text' ? TXT : UI;
    if (minOver !== undefined) min = minOver;
    if (kind === 'text') { fg = effColor(el, T.vars, ctx, ps); bg = effBg(el, T.vars, ctx, ps); }
    else if (kind === 'border' || kind === 'border-top') { const d = declared(el, 'border-color', ctx); const c = colorFromDecl(d, 'border', varsFor(el, T.vars, ctx)); fg = c && c.color; bg = effBg(el.parentElement, T.vars, ctx); }
    else if (kind === 'shadow') { const d = declared(el, 'box-shadow', ctx, ps); const v = d && resolveVars(d.v, varsFor(el, T.vars, ctx)); fg = v && splitTop(v.replace(/^inset\s+/, ''), ' ').map(parseColor).filter(Boolean)[0]; bg = effBg(el, T.vars, ctx); }
    else if (kind === 'stroke') { fg = effColor(el, T.vars, ctx); bg = effBg(el, T.vars, ctx); }
    else { const d = declared(el, 'background-color', ctx, ps); const c = colorFromDecl(d, 'bg', varsFor(el, T.vars, ctx)); fg = c && c.color; bg = effBg(el, T.vars, ctx); }
    if (!fg || !bg) { if (min) bad.push(`${lbl} : couleur introuvable`); continue; }
    if (fg[3] < 1) fg = over(fg, bg);
    const r = ratio(fg, bg);
    if (r < min) bad.push(`${lbl} ${hex(fg)} sur ${hex(bg)} = ${r.toFixed(2)} < ${min}`);
    if (min === TXT && r < wT[0]) wT = [r, lbl]; if (min === UI && r < wU[0]) wU = [r, lbl];
  }
  ok(bad.length === 0, `6 ${label} : ${CHECKS.length} éléments de l'en-tête, du menu, de la barre basse et du pied ≥ seuil ; texte le plus juste : ${wT[1]} ${wT[0].toFixed(2)}:1 ; graphique le plus juste : ${wU[1]} ${wU[0].toFixed(2)}:1 ${bad.slice(0, 6).join(' | ')}`);
}
/* orange : seulement « Débuter » (orientation Découvrir), le coin du logo et le trait de l'onglet Débuter actif */
{
  const T = themeCtx('dark'); const orange = parseColor(T.get('--primary'));
  const same = c => c && Math.abs(c[0] - orange[0]) + Math.abs(c[1] - orange[1]) + Math.abs(c[2] - orange[2]) < 3;
  const hits = [];
  for (const el of V.querySelectorAll('#top *, #foot *, #tabbar *, #sheet *')) {
    if ((el.closest('svg') && !el.matches('.mark-c')) || el.matches('.sw')) continue;   // .sw : aperçu des couleurs de chaque thème dans le menu des thèmes
    const ctx = { width: el.closest('#tabbar, #sheet') ? 390 : 1280, scheme: 'dark' };
    const c = effColor(el, T.vars, ctx); const d = declared(el, 'background-color', ctx); const b = colorFromDecl(d, 'bg', varsFor(el, T.vars, ctx));
    if ((same(c) && el.childNodes.length && [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim())) || (b && same(b.color))) hits.push(el.matches('.mark-c') ? 'mark-c' : (el.getAttribute('href') || el.className || el.tagName));
  }
  const allowed = h => h === '#debuter' || h === 'mark-c';
  ok(hits.every(allowed), `6 orange réservé : seulement « Débuter » et le coin du logo dans le chrome (${[...new Set(hits)].join(', ')})`);
}
/* cibles ≥ 44 px, affichage selon la largeur, pas d'Instrument Serif */
{
  const T = themeCtx('dark');
  const len = (el, prop, width) => { const d = declared(el, prop, { width, scheme: 'dark' }); if (!d) return null; const v = resolveVars(d.v, varsFor(el, T.vars, { width })); try { return evalLen(v, { width, parent: 16, cq: width }); } catch { return v; } };
  const dsp = (sel, width) => { const el = V.querySelector(sel); const d = el && declared(el, 'display', { width, scheme: 'dark' }); return d ? d.v.trim() : null; };
  const T44 = [['#tabbar a', 390], ['#tb-more', 390], ['#sheet .sheet-more a', 390], ['#sheet .lang button', 390], ['.srch-btn', 390], ['#theme', 390], ['.logo', 390], ['.foot-col a', 390], ['.foot-legal a', 390], ['#to-top', 390],
    ['#mainnav .nav-item > a', 1280], ['.nav-more-b', 1280], ['#nav-more-p a', 1280], ['#lang button', 1280], ['.srch-btn', 1280]];
  const small = T44.filter(([s, w]) => { const el = V.querySelector(s); const h = Math.max(len(el, 'min-height', w) || 0, len(el, 'height', w) || 0); return !(h >= 44); }).map(([s, w]) => `${s}@${w}`);
  ok(small.length === 0, `6 cibles ≥ 44 px (mobile : barre basse, panneau, en-tête, pied ; ordinateur : rubriques, menu, langue, recherche) ${small.join(' ')}`);
  const deskFoot = ['.foot-col a', '.foot-legal a'].filter(s => !(len(V.querySelector(s), 'min-height', 1280) >= 24));
  ok(deskFoot.length === 0, `6 liens du pied ≥ 24 px de haut sur ordinateur (WCAG 2.5.8) ${deskFoot.join(' ')}`);
  ok(dsp('#tabbar', 390) === 'grid' && /none/.test(dsp('#tabbar', 1280)) && dsp('#mainnav', 390) === 'none' && dsp('#mainnav', 1280) === 'flex' && dsp('#lang', 390) === 'none' && dsp('#lang', 1280) === 'flex',
    `6 barre basse sous 1024 px, rubriques et langue dans l'en-tête à partir de 1024 px (${dsp('#tabbar', 390)}/${dsp('#tabbar', 1280)}, ${dsp('#mainnav', 390)}/${dsp('#mainnav', 1280)})`);
  const pb = declared(V.body, 'padding-bottom', { width: 390, scheme: 'dark' }), pbD = declared(V.body, 'padding-bottom', { width: 1280, scheme: 'dark' });
  ok(pb && /58px/.test(pb.v) && len(V.querySelector('#tabbar a'), 'min-height', 390) === 58 && pbD && /^0/.test(pbD.v.trim()), `6 corps décalé de la hauteur de la barre (${pb && pb.v}) sur mobile, 0 sur ordinateur`);
  const serif = [...V.querySelectorAll('#top *, #foot *, #tabbar *, #sheet *')].filter(el => { let n = el; while (n && n.nodeType === 1) { const d = declared(n, 'font-family', { width: 1280, scheme: 'dark' }); if (d) { const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (v && !/inherit/.test(v)) return /editorial|Instrument/i.test(v); } n = n.parentElement; } return false; });
  ok(serif.length === 0, `6 aucune Instrument Serif dans l'en-tête, la barre basse, le panneau ni le pied ${serif.slice(0, 3).map(e => e.tagName + '.' + e.className).join(' ')}`);
  const rm = ENTRIES.filter(e => /prefers-reduced-motion/.test(e.media.join(' ')) && /animation:none/.test(Object.entries(e.props).map(([k, v]) => k + ':' + v).join(';')));
  ok(rm.length > 0, '6 mouvement réduit : les animations et transitions sont coupées (règle globale de style.css)');
}

/* ====================================================================== 7. poids de l'accueil */
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  const css = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const js = [...html.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0])).map(m => m[1]);
  const cssT = css.reduce((t, f) => t + gz(f), 0), tot = gz('index.html') + cssT + js.reduce((t, f) => t + gz(f), 0);
  ok(cssT <= 33672, `7 CSS chargé sur l'accueil : ${cssT} o gzip ≤ 33 672 (avant le lot, main c9f148a)`);
  ok(tot <= 158857, `7 poids de l'accueil (HTML + scripts non différés + CSS) : ${tot} o gzip ≤ 158 857 (avant le lot)`);
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
