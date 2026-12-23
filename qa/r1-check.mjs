/* Contrôle du lot R1 (refonte : M0 jetons + M1 base et typographie).
   Usage : node qa/r1-check.mjs <dossier du site>
   1. chargement : tokens.css avant style.css (index, 404, pages statiques), préchargements (Inter + Serif romain, pas d'italique)
   2. CSP égale à la politique attendue (tout servi par le site, aucun autre domaine), aucune ressource externe
   3. couleurs de la barre du navigateur = --background de chaque thème (theme.js, app.js, balises, manifeste)
   4. contrastes WCAG calculés sur les valeurs EFFECTIVES (cascade des feuilles, alias résolus) pour Nuit, Jour, Terminal, Auto
   5. Instrument Serif jamais sous 22 px : balayage des règles + calcul sur le DOM rendu de toutes les pages, FR et EN, 360 à 1920 px
   6. titres de page sur mobile (390 px) entre 28 et 38 px
   7. FR et EN sans erreur JS ; pages statiques construites
   Lot M2 (composants socle, ui.css) :
   8. ui.css chargé juste après tokens.css et avant style.css (index, 404, pages statiques) ; poids du CSS de l'accueil
   9. contrastes effectifs des composants dans tous leurs états (repos, survol, focus, désactivé) : boutons, pastilles,
      badges, alertes, onglets, options de quiz, accordéons, barres ; règle 3 : l'orange (--primary) réservé au bouton
      principal et au repère Découvrir, plus jamais sur les surtitres, les liens, les étiquettes */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
/* rrweb-cssom est une dépendance directe de jsdom : on la résout depuis jsdom (même version que celle qu'il utilise) */
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');
import fs from 'fs'; import path from 'path';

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

/* ====================================================================== 1. chargement */
const idx = rd('index.html'), nf = rd('404.html');
const linkOrder = (h, name) => { const a = h.search(/<link[^>]+tokens\.css/), b = h.search(/<link[^>]+style\.css/); return a >= 0 && b >= 0 && a < b; };
ok(fs.existsSync(path.join(ROOT, 'tokens.css')), 'tokens.css présent à la racine du site');
ok(linkOrder(idx), 'index.html : tokens.css chargé avant style.css');
ok(/tokens\.css\?v=[a-z0-9]+/.test(idx), 'index.html : tokens.css repérable (?v=[a-z0-9]+)');
ok(linkOrder(nf), '404.html : tokens.css chargé avant style.css');
const uiOrder = h => { const a = h.search(/<link[^>]+tokens\.css/), u = h.search(/<link[^>]+ui\.css/), b = h.search(/<link[^>]+style\.css/); return a >= 0 && u > a && b > u && (h.match(/<link[^>]+ui\.css/g) || []).length === 1; };
ok(uiOrder(idx) && /ui\.css\?v=[a-z0-9]+/.test(idx), 'index.html : ui.css chargé une fois, juste après tokens.css et avant style.css (?v=[a-z0-9]+)');
ok(uiOrder(nf), '404.html : ui.css entre tokens.css et style.css');
{ const zlib = await import('zlib'); const linked = [...idx.matchAll(/<link[^>]+rel="stylesheet"[^>]*href="([^"?]+)/g)].map(m => m[1]);
  const gz = linked.map(f => [f, zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length]); const tot = gz.reduce((t, [, n]) => t + n, 0);
  ok(tot <= 36867, `CSS chargé sur l'accueil : ${tot} o gzip ≤ 36 867 (main dc762bc) ; visé ≤ 34 000 : ${tot <= 34000 ? 'oui' : 'non'} (${gz.map(([f, n]) => f + ' ' + n).join(', ')})`);
  const lazyCss = [...idx.matchAll(/data-css="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/));
  ok(lazyCss.every(f => fs.existsSync(path.join(ROOT, f))) && !lazyCss.some(f => linked.includes(f)), `feuilles chargées à la demande présentes et absentes de l'accueil (${lazyCss.length})`); }
ok(!/rel="preload"[^>]+italic/.test(idx) && !/rel="preload"[^>]+italic/.test(nf), "italique d'Instrument Serif jamais préchargée (index, 404)");
ok(/rel="preload" href="fonts\/inter-latin-var\.woff2"/.test(idx) && /rel="preload" href="fonts\/instrument-serif-latin-normal\.woff2"/.test(idx), 'préchargés : Inter et Instrument Serif romain');
const preloads = [...idx.matchAll(/rel="preload" href="([^"]+)"/g)].map(m => m[1]);
ok(preloads.length === 2, `deux préchargements seulement (${preloads.join(', ')})`);
const fsz = f => fs.statSync(path.join(ROOT, f)).size;
note(`polices préchargées : ${preloads.map(p => `${p} ${fsz(p)} o`).join(' + ')} = ${preloads.reduce((s, p) => s + fsz(p), 0)} o (avant : Inter ${fsz('fonts/inter-latin-var.woff2')} + italique ${fsz('fonts/instrument-serif-latin-italic.woff2')} = ${fsz('fonts/inter-latin-var.woff2') + fsz('fonts/instrument-serif-latin-italic.woff2')} o)`);
/* pages statiques */
const statics = [];
for (const lang of ['fr', 'en']) { const d = path.join(ROOT, lang); if (!fs.existsSync(d)) continue; const w = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) w(q); else if (e.name === 'index.html') statics.push(q); } }; w(d); }
ok(statics.length > 50, `pages statiques construites : ${statics.length}`);
const badSt = statics.filter(f => { const h = fs.readFileSync(f, 'utf8'); return !linkOrder(h) || !uiOrder(h) || /preload[^>]+italic/.test(h) || !/<meta name="theme-color" content="#f6f4ef">/.test(h); });   /* refonte F1 : thème clair par défaut (décision d'Anouar du 23 déc.), la barre suit le fond Jour */
ok(badSt.length === 0, `pages statiques : tokens.css avant style.css, pas d'italique préchargée, barre #f6f4ef (clair par défaut, F1) ${badSt.slice(0, 3).map(f => path.relative(ROOT, f)).join(' ')}`);

/* ====================================================================== 2. CSP, ressources externes */
const cspOf = h => (/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h) || [])[1];
/* Politiques attendues (lot R2, 19 déc. 2026 : classement public retiré, plus aucun domaine tiers) */
const CSP_INDEX = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const CSP_404 = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const CSP_STATIC = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";
ok(cspOf(idx) === CSP_INDEX, `CSP de index.html : politique attendue ${cspOf(idx) === CSP_INDEX ? '' : cspOf(idx)}`);
ok(cspOf(nf) === CSP_404, `CSP de 404.html : politique attendue ${cspOf(nf) === CSP_404 ? '' : cspOf(nf)}`);
const badCspSt = statics.filter(f => cspOf(fs.readFileSync(f, 'utf8')) !== CSP_STATIC);
ok(statics.length && !badCspSt.length, `CSP des ${statics.length} pages statiques : politique attendue ${badCspSt.slice(0, 3).map(f => path.relative(ROOT, f)).join(' ')}`);
ok(![idx, nf].some(h => /https?:\/\/[^\s;"]+/.test(cspOf(h) || '')), 'CSP : aucun domaine tiers autorisé');
const SITE_URL = siteUrl(ROOT);
const extIdx = [...idx.matchAll(/(?:href|src)="(https?:[^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith(SITE_URL));
ok(extIdx.length === 0, `index.html : aucune ressource externe ${extIdx.join(' ')}`);
const cssExt = [...SHELL, ...MODULES, 'static.css'].filter(f => /url\(\s*["']?(https?:|\/\/)|@import/.test(rd(f)));
ok(cssExt.length === 0, `feuilles de style : aucune url() externe ni @import ${cssExt.join(' ')}`);

/* ====================================================================== 3. barre du navigateur */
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
const THEMES = [['dark', 'Nuit', 'dark'], ['light', 'Jour', 'light'], ['terminal', 'Terminal', 'dark'], ['none', 'Auto (appareil clair)', 'light'], ['none', 'Auto (appareil sombre)', 'dark'], ['auto', 'Auto (data-theme=auto, clair)', 'light']];
const BG = {}; for (const t of ['dark', 'light', 'terminal']) BG[t] = themeCtx(t).get('--background');
const tjs = rd('theme.js'), ajs = rd('app.js');
const objOf = s => { const o = {}; for (const m of s.matchAll(/(\w+):'(#[0-9a-f]{6})'/gi)) o[m[1]] = m[2].toLowerCase(); return o; };
const TJ = objOf((/c = \{([^}]+)\}/.exec(tjs) || [])[1] || ''), TA = objOf((/TH_COLOR = \{([^}]+)\}/.exec(ajs) || [])[1] || '');
ok(['dark', 'light', 'terminal'].every(t => TJ[t] === BG[t] && TA[t] === BG[t]), `theme.js et TH_COLOR = --background : Nuit ${BG.dark}, Jour ${BG.light}, Terminal ${BG.terminal} (theme.js ${JSON.stringify(TJ)})`);
ok([idx, nf].every(h => h.includes(`<meta name="theme-color" content="${BG.light}">`)), 'balise theme-color (index, 404) = fond Jour (clair par défaut depuis F1)');
const man = JSON.parse(rd('manifest.webmanifest'));
ok(man.theme_color === BG.light && man.background_color === BG.light, 'manifeste : couleurs = fond Jour (clair par défaut depuis F1)');

/* ====================================================================== 4. contrastes effectifs */
/* jetons : les anciens noms (alias) et les nouveaux, tels que la cascade les donne réellement */
const TXT = 4.5, UI = 3;
const PAIRS = [
  // [avant-plan, fond, seuil, libellé]
  ...['--text-primary', '--ink', '--text-secondary', '--mute', '--faint'].flatMap(f => ['--background', '--bg', '--surface', '--card', '--bg2', '--panel', '--surface-elevated', '--bg3', '--card2'].map(b => [f, b, TXT, 'texte'])),
  ...['--primary', '--a1', '--a2', '--slate', '--secondary', '--accent', '--orient-decouvrir', '--orient-comprendre', '--orient-pratiquer', '--fam-edu', '--fam-fun', '--a3'].flatMap(f => ['--background', '--surface', '--surface-elevated'].map(b => [f, b, TXT, 'couleur en texte'])),
  ...['--success', '--green', '--c1t', '--warning', '--amber', '--c2t', '--c3t', '--danger', '--red', '--c4t'].flatMap(f => ['--background', '--surface', '--surface-elevated'].map(b => [f, b, TXT, 'état en texte'])),
  ['--on-primary', '--primary', TXT, 'texte du bouton principal'],
  ...[['--orient-decouvrir', '--orient-decouvrir-tint'], ['--orient-comprendre', '--orient-comprendre-tint'], ['--orient-pratiquer', '--orient-pratiquer-tint'], ['--success', '--success-tint'], ['--warning', '--warning-tint'], ['--danger', '--danger-tint'],
      ['--c1t', '--c1'], ['--c2t', '--c2'], ['--c3t', '--c3'], ['--c4t', '--c4']].map(([f, b]) => [f, b, TXT, 'sur teinte']),
  ...['--orient-decouvrir-tint', '--orient-comprendre-tint', '--orient-pratiquer-tint', '--success-tint', '--warning-tint', '--danger-tint', '--c1', '--c2', '--c3', '--c4'].flatMap(b => [['--text-primary', b, TXT, 'texte sur teinte'], ['--text-secondary', b, TXT, 'texte secondaire sur teinte']]),
  ...['--border', '--line2', '--focus'].flatMap(f => ['--background', '--surface', '--surface-elevated'].map(b => [f, b, UI, 'bordure, focus (1.4.11)'])),
  ...['--primary', '--secondary', '--accent'].map(f => [f, '--surface', UI, 'filet, élément graphique']),
];
/* fond effectif : un fond semi-transparent est composé sur la surface (cartes) */
const report = {};
for (const [theme, label, scheme] of THEMES) {
  const T = themeCtx(theme, scheme);
  const surf = T.col('--surface'), page = T.col('--background');
  let worstT = [99], worstU = [99], bad = [];
  for (const [f, b, min, kind] of PAIRS) {
    let bc = T.col(b), fc = T.col(f);
    if (!bc || !fc) { bad.push(`${f}/${b} illisible (${T.get(f)} | ${T.get(b)})`); continue; }
    if (bc[3] < 1) bc = over(bc, surf);
    if (fc[3] < 1) fc = over(fc, bc);
    const r = ratio(fc, bc);
    if (r < min) bad.push(`${f} ${hex(fc)} / ${b} ${hex(bc)} = ${r.toFixed(2)} < ${min}`);
    const slot = min === TXT ? worstT : worstU;
    if (r < slot[0]) { slot[0] = r; slot[1] = `${f} / ${b}`; }
  }
  report[label] = { worstT, worstU };
  ok(bad.length === 0, `${label} : ${PAIRS.length} paires de jetons ≥ seuil (pire texte ${worstT[0].toFixed(2)}:1 ${worstT[1]} ; pire bordure/graphique ${worstU[0].toFixed(2)}:1 ${worstU[1]}) ${bad.slice(0, 6).join(' | ')}`);
}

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
const SHORT = { 'border-bottom-color': ['border-bottom-color', 'border-bottom', 'border-color', 'border'], 'background-color': ['background-color', 'background'], color: ['color'], 'border-color': ['border-color', 'border', 'border-top-color', 'border-top'], 'border-top-color': ['border', 'border-color', 'border-top', 'border-top-color'], 'font-family': ['font-family', 'font'], 'font-size': ['font-size', 'font'], 'box-shadow': ['box-shadow'] };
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
  if (d.p === 'background' || d.p === 'border' || d.p === 'border-top' || d.p === 'border-bottom') {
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
const PROBE = `<header class="top"><div class="wrap top-in"><a class="logo" href="#accueil"><span>Comprendre</span></a><nav class="mainnav"><div class="nav-item nav-pro"><a href="#debuter">Débuter</a></div><div class="nav-item"><a href="#articles" class="on">Articles</a></div><div class="nav-item"><a href="#outils" class="on">Outils</a></div></nav></div></header>
<main id="main"><section class="hero home-hero"><div class="wrap hero-g"><div class="hero-txt"><p class="hero-new"><a href="#x"><span class="pill">Nouveau</span><span>Texte</span></a></p><h1 class="hero-h"><span class="ln">La</span><span class="ln hl">clarté</span></h1><p class="lead">Chapô</p>
<div class="btns"><a class="btn btn-2" href="#articles">Lire</a><a class="btn alt" href="#outils">Outils</a></div></div></div></section>
<section class="pc-band-s"><div class="wrap"><aside class="pc-band" data-o="decouvrir"><div><p class="otag"><i></i><b>Découvrir</b> · Parcours</p><p class="pc-band-t">Débuter</p><p>Texte</p></div><a class="btn glow" href="#debuter">Commencer</a></aside></div></section>
<section class="band"><div class="wrap"><div class="sec-h"><div><span class="kicker">Par besoin</span><h2>Titre</h2></div><a class="more" href="#articles">Tous les articles</a></div>
<div class="doors"><section class="door" data-o="decouvrir"><div class="door-h"><div><h3>Me protéger</h3><span class="otag" data-o="decouvrir"><i></i><b>Découvrir</b></span></div></div><div class="door-b"><p>Texte</p><ul><li><a href="#x"><small>Article</small>Lien</a></li></ul><a class="door-all" href="#fiches">Les fiches mémo</a></div></section><section class="door" data-o="comprendre"><div class="door-h"><div><h3>Comprendre</h3><span class="otag" data-o="comprendre"><i></i><b>Comprendre</b></span></div></div><div class="door-b"><a class="door-all" href="#articles">Tous les articles</a></div></section><section class="door" data-o="pratiquer"><div class="door-h"><div><h3>M’entraîner</h3><span class="otag" data-o="pratiquer"><i></i><b>Pratiquer</b></span></div></div><div class="door-b"><a class="door-all" href="#jeux">Tous les jeux</a></div></section></div>
<a class="card" href="#x"><span class="kicker">Méta</span><h3>Carte</h3><p>Description</p></a>
<nav class="hub"><ul><li><a href="#articles">Articles <small>16</small></a></li><li><a href="#outils">Outils <small>10</small></a></li><li><a href="#fiches">Fiches</a></li></ul></nav>
<form class="form"><label>Nom<input type="text"></label><label>Choix<select><option>a</option></select></label><textarea></textarea></form><button type="button">Défaut</button><button type="button" class="glowb">Principal</button><button type="button" class="alt">Secondaire</button><button type="button" class="ghost">Discret</button>
<div class="art"><p class="chapo">Chapô</p><blockquote>Citation</blockquote><p>Texte <a href="#y">lien</a></p></div><ol class="steps"><li>Étape</li></ol><div class="mc"><span class="back">?</span></div><p class="muted small">aide</p><span class="mono">méta</span></div></section></main>
<footer class="foot"><div class="wrap"><p>Pied <a href="#z">lien</a></p></div></footer>`;
V.body.innerHTML = PROBE;
const RULE_PAIRS = [
  // [sélecteur, pseudo, type, libellé]
  ['body', null, 'text', 'texte courant'], ['.lead', null, 'text', 'chapô'], ['.kicker', null, 'text', 'surtitre'], ['.hero-h .hl', null, 'text', 'mot clé du titre'],
  ['.btn.glow', null, 'text', 'bouton principal (lien)'], ['button.glowb', null, 'text', 'bouton principal'], ['.hero-new .pill', null, 'text', 'pastille « Nouveau »'], ['.hero-new a > span:last-child', null, 'text', 'bannière « Nouveau »'], ['.btn.btn-2', null, 'text', 'bouton secondaire (lien)'],
  ['.btn.alt', null, 'text', 'bouton secondaire'], ['button.ghost', null, 'text', 'bouton discret'], ['form button, main > section button', null, 'text', 'bouton par défaut'],
  ['.mainnav a[href="#debuter"]', null, 'text', 'lien « Débuter » (Découvrir)'], ['.mainnav a.on', null, 'text', 'rubrique active'],
  ['.more[href="#articles"]', null, 'text', 'lien de destination Comprendre'], ['.doors .door:nth-child(1) .door-all', null, 'text', 'porte Découvrir'], ['.doors .door:nth-child(2) .door-all', null, 'text', 'porte Comprendre'], ['.doors .door:nth-child(3) .door-all', null, 'text', 'porte Pratiquer'],
  ['.door:nth-child(1) .otag b', null, 'text', 'mot « Découvrir » sur le bandeau teinté'], ['.door:nth-child(2) .otag b', null, 'text', 'mot « Comprendre » sur le bandeau teinté'], ['.door:nth-child(3) .otag b', null, 'text', 'mot « Pratiquer » sur le bandeau teinté'], ['.door:nth-child(1) h3', null, 'text', 'titre de porte sur bandeau teinté'],
  ['.pc-band .otag b', null, 'text', 'mot « Découvrir » du bandeau Débuter'], ['.pc-band p:last-child', null, 'text', 'texte du bandeau Débuter'], ['.door-b small', null, 'text', 'type de contenu (porte)'],
  ['.hub a[href="#articles"] small', null, 'text', 'compteur Articles'], ['.hub a[href="#outils"] small', null, 'text', 'compteur Outils'], 
  ['.card h3', null, 'text', 'titre de carte'], ['.card p', null, 'text', 'texte de carte'], ['.art .chapo', null, 'text', 'chapô d’article'], ['.art blockquote', null, 'text', 'citation'], ['.art p a', null, 'text', 'lien dans le texte'],
  ['.steps li', 'before', 'text', 'numéro d’étape'], ['.mc .back', null, 'text', 'dos de carte mémoire'], ['.muted.small', null, 'text', 'aide'], ['.mono', null, 'text', 'métadonnée'], ['.foot p', null, 'text', 'pied de page'],
  ['input', null, 'border', 'bord de champ'], ['select', null, 'border', 'bord de liste'], ['textarea', null, 'border', 'bord de zone de texte'],
  ['input', null, 'text', 'texte saisi'],
  ['.mainnav a[href="#articles"].on', null, 'shadow', 'soulignement rubrique active Comprendre'], ['.mainnav a[href="#outils"].on', null, 'shadow', 'soulignement rubrique active Pratiquer'],
  ['.doors .door:nth-child(1) .door-h', null, 'bborder', 'filet Découvrir'], ['.doors .door:nth-child(2) .door-h', null, 'bborder', 'filet Comprendre'], ['.doors .door:nth-child(3) .door-h', null, 'bborder', 'filet Pratiquer'],
  ['.pc-band', null, 'tborder', 'filet du bandeau Débuter'], ['.pc-band .btn.glow', null, 'fill', 'bouton principal sur bandeau teinté'],
];
const PROBE_W = 1280;
for (const [theme, label, scheme] of THEMES.slice(0, 4)) {
  const T = themeCtx(theme, scheme); const ctx = { width: PROBE_W, scheme };
  const bad = [], seen = []; let worst = [99, ''], wT = [99, ''], wU = [99, ''];
  for (const [sel, ps, kind, lbl] of RULE_PAIRS) {
    const el = V.querySelector(sel); if (!el) { bad.push(`${lbl} : élément témoin absent (${sel})`); continue; }
    let fg, bg, min;
    if (kind === 'text') { fg = effColor(el, T.vars, ctx, ps); bg = effBg(el, T.vars, ctx, ps); min = TXT; }
    else if (kind === 'border') { const d = declared(el, 'border-color', ctx); const c = colorFromDecl(d, 'border', varsFor(el, T.vars, ctx)); fg = c && c.color; bg = effBg(el.parentElement, T.vars, ctx); min = UI; const own = effBg(el, T.vars, ctx); if (fg && own) { const r2 = ratio(over(fg, own), own); if (r2 < UI) bad.push(`${lbl} sur son propre fond = ${r2.toFixed(2)}`); } }
    else if (kind === 'bborder' || kind === 'tborder') { const d = declared(el, kind === 'bborder' ? 'border-bottom-color' : 'border-top-color', ctx); const c = colorFromDecl(d, 'border', varsFor(el, T.vars, ctx)); fg = c && c.color; const b1 = effBg(el, T.vars, ctx), b2 = effBg(el.parentElement, T.vars, ctx); bg = fg && ratio(over(fg, b1), b1) < ratio(over(fg, b2), b2) ? b1 : b2; min = UI; }
    else if (kind === 'shadow') { const d = declared(el, 'box-shadow', ctx, ps); const v = d && resolveVars(d.v, varsFor(el, T.vars, ctx)); const c = v && splitTop(v.replace(/^inset\s+/, ''), ' ').map(parseColor).filter(Boolean)[0]; fg = c; bg = effBg(el, T.vars, ctx); min = UI; }
    else { const d = declared(el, 'background-color', ctx, ps); const c = colorFromDecl(d, 'bg', varsFor(el, T.vars, ctx)); fg = c && c.color; bg = ps ? effBg(el, T.vars, ctx) : effBg(el.parentElement, T.vars, ctx); min = UI; }
    if (!fg || !bg) { bad.push(`${lbl} : couleur introuvable`); continue; }
    if (fg[3] < 1) fg = over(fg, bg);
    const r = ratio(fg, bg);
    if (r < min) bad.push(`${lbl} ${hex(fg)} sur ${hex(bg)} = ${r.toFixed(2)} < ${min}`);
    if (min === TXT && r < wT[0]) wT = [r, lbl]; if (min === UI && r < wU[0]) wU = [r, lbl];
  }
  report[label].rules = [wT, wU];
  ok(bad.length === 0, `${label} : ${RULE_PAIRS.length} éléments types (couleurs effectives après cascade) ≥ seuil ; texte le plus juste : ${wT[1]} ${wT[0].toFixed(2)}:1 ; bordure/graphique la plus juste : ${wU[1]} ${wU[0].toFixed(2)}:1 ${bad.slice(0, 6).join(' | ')}`);
}

/* ====================================================================== 4c. composants socle (lot M2, ui.css) */
const PROBE2 = `<main id="main"><section class="band"><div class="wrap cmp">
<p><span class="kicker">Surtitre</span></p><p class="lead">Chapô avec <a href="#x" id="lk">un lien</a>.</p>
<a class="btn glow" id="b1" href="#a">Principal (lien)</a><button type="button" class="glowb" id="b2">Principal</button>
<a class="btn" id="b3" href="#b">Secondaire (lien)</a><button type="button" class="alt" id="b4">Secondaire</button><button type="button" id="b5">Défaut</button>
<button type="button" class="ghost" id="b6">Texte</button><button type="button" class="danger" id="b7">Tout effacer</button><a class="vf-btn" id="b11" href="#c">Oui</a>
<button type="button" class="glowb" id="b8" disabled>Désactivé</button><button type="button" class="alt" id="b9" disabled>Désactivé</button><a class="btn glow" id="b10" aria-disabled="true" href="#d">Désactivé</a>
<span class="pill c0" id="p0">neutre</span><span class="pill c1" id="p1">faible</span><span class="pill c2" id="p2">moyen</span><span class="pill c3" id="p3">élevé</span><span class="pill c4" id="p4">critique</span>
<span class="badge ok" id="g1">Bonne réponse</span><span class="badge warn" id="g2">À vérifier</span><span class="badge err" id="g3">Erreur</span><span class="badge neu" id="g4">Proposé</span>
<a class="badge" id="g5" href="#e"><b>Nouveau</b>Article</a><span class="new-tag" id="t1">Nouveau</span><span class="srch-b srch-b-article" id="t2">Article</span><span class="srch-b srch-b-tool" id="t3">Outil</span><span class="srch-b srch-b-page" id="t4">Page</span>
<span class="bc-tag on" id="t5">Exposé</span><span class="bc-tag kev" id="t6">KEV</span><span class="soon" id="t7">à venir</span><span class="otag" data-o="pratiquer" id="t8"><i></i><b>Pratiquer</b> · Outil</span><span class="lvl" id="t9"><i><b class="on"></b><b></b><b></b></i>Découverte</span>
<div class="alert ok" id="a1"><span class="t">Succès</span><p>Texte</p></div><div class="alert warn" id="a2"><span class="t">Attention</span><p>Texte</p></div><div class="alert err" id="a3"><span class="t">Erreur</span><p>Texte</p></div><div class="alert info" id="a4"><span class="t">Info</span><p>Texte</p></div>
<div class="fb" id="f1">Bien vu</div><div class="fb bad" id="f2">Raté</div>
<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" id="tb1">Email</button><button type="button" role="tab" aria-selected="false" id="tb2">SMS</button></div>
<div class="bc-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" id="tb3">CVSS</button><button type="button" role="tab" aria-selected="false" id="tb4">EPSS</button></div>
<div class="chips"><button type="button" aria-pressed="true" id="c1">Tous</button><button type="button" aria-pressed="false" id="c2">Débutant</button></div>
<details class="acc" id="d1"><summary id="d1s">Règles du jeu</summary><div>Texte</div></details><details class="se-how" id="d2"><summary id="d2s">Comment lire</summary></details>
<div class="prog" id="pg"><div id="pgf" style="width:50%"></div></div><div class="pc-bar" id="pb"><i id="pbf"></i></div>
<div class="empty" id="e1"><b id="e1b">Aucun résultat</b>Effacez les filtres.</div><div class="toast" id="to">Données exportées</div>
<div class="card" id="cd"><span class="kicker" id="ck">Méta</span><h3>Carte</h3><p>Description <a href="#y" id="ckl">lien</a></p></div>
<div class="panelbox"><label>Champ<input type="text" id="in1"></label><label>Liste<select id="se1"><option>a</option></select></label><input type="text" aria-invalid="true" id="in2"><input type="checkbox" id="cb1"></div>
<div class="qz"><div class="qz-fb is-ok" id="q1"><b>Bonne réponse.</b> Explication</div><div class="qz-fb is-ko" id="q2"><b>Pas tout à fait.</b> Explication</div><div class="qz-fb is-hint" id="q3">Indice</div>
<label class="qz-o" id="o1"><input type="radio" name="r" checked><span class="qz-ot">Choisie</span></label><label class="qz-o is-good" id="o2"><input type="radio" name="r2"><span class="qz-ot">Bonne</span></label><label class="qz-o is-bad" id="o3"><input type="radio" name="r3"><span class="qz-ot">Mauvaise</span></label></div>
</div></section></main>`;
V.body.innerHTML = PROBE2;
const $ = id => V.getElementById(id);
const CMP_TEXT = [
  ['lk', 'lien dans le texte'], ['b1', 'bouton principal (lien)'], ['b2', 'bouton principal'], ['b3', 'bouton secondaire (lien)'], ['b4', 'bouton secondaire'], ['b5', 'bouton par défaut'],
  ['b6', 'bouton texte'], ['b7', 'bouton destructeur'], ['b11', 'lien en bouton (Oui)'], ['b8', 'principal désactivé'], ['b9', 'secondaire désactivé'], ['b10', 'principal aria-disabled'],
  ['p0', 'pastille c0'], ['p1', 'pastille c1'], ['p2', 'pastille c2'], ['p3', 'pastille c3'], ['p4', 'pastille c4'], ['g1', 'badge ok'], ['g2', 'badge warn'], ['g3', 'badge err'], ['g4', 'badge neu'],
  ['g5', 'badge lien'], ['t1', 'Nouveau'], ['t2', 'type Article'], ['t3', 'type Outil'], ['t4', 'type Page'], ['t5', 'étiquette active'], ['t6', 'étiquette KEV'], ['t7', 'à venir'], ['t8', 'étiquette d’orientation'], ['t9', 'niveau'],
  ['a1', 'alerte succès'], ['a2', 'alerte attention'], ['a3', 'alerte erreur'], ['a4', 'alerte info'], ['f1', 'retour de jeu juste'], ['f2', 'retour de jeu faux'],
  ['tb1', 'onglet actif'], ['tb2', 'onglet inactif'], ['tb3', 'onglet actif (tri)'], ['tb4', 'onglet inactif (tri)'], ['c1', 'pastille filtrante active'], ['c2', 'pastille filtrante'],
  ['d1s', 'résumé d’accordéon'], ['d2s', 'résumé d’accordéon (analyseur)'], ['e1', 'état vide'], ['e1b', 'état vide (titre)'], ['to', 'toast'], ['ck', 'surtitre de carte'], ['ckl', 'lien dans une carte'],
  ['in1', 'texte saisi'], ['q1', 'retour de quiz juste'], ['q2', 'retour de quiz faux'], ['q3', 'indice de quiz'], ['o1', 'option choisie'], ['o2', 'bonne réponse'], ['o3', 'mauvaise réponse'],
];
const sub = (id, q) => q ? $(id).querySelector(q) : $(id);
const TXT_EXTRA = [['a1', '.t', 'titre d’alerte succès'], ['a2', '.t', 'titre d’alerte attention'], ['a3', '.t', 'titre d’alerte erreur'], ['q1', 'b', 'titre de retour juste'], ['q2', 'b', 'titre de retour faux'], ['g5', 'b', 'mot « Nouveau » du badge'], ['t8', 'b', 'rubrique de l’étiquette']];
const STATES = [['repos', null], ['survol', ['hover']], ['focus', ['focus', 'focus-visible', 'focus-within']]];
const CMP_UI = [ // [id, propriété, libellé, fond = parent ?]
  ['b1', 'background-color', 'fond du bouton principal'], ['b2', 'background-color', 'fond du bouton principal'], ['b3', 'border-color', 'bord du bouton secondaire'], ['b4', 'border-color', 'bord du bouton secondaire'],
  ['b5', 'border-color', 'bord du bouton par défaut'], ['b7', 'border-color', 'bord du bouton destructeur'], ['b11', 'border-color', 'bord du lien en bouton'], ['c2', 'border-color', 'bord de pastille filtrante'],
  ['a1', 'border-color', 'filet d’alerte succès'], ['a2', 'border-color', 'filet d’alerte attention'], ['a3', 'border-color', 'filet d’alerte erreur'], ['a4', 'border-color', 'filet d’alerte info'],
  ['tb1', 'border-bottom-color', 'trait de l’onglet actif'], ['tb3', 'border-bottom-color', 'trait de l’onglet actif (tri)'], ['o1', 'border-color', 'bord de l’option choisie'], ['o2', 'border-color', 'bord de la bonne réponse'], ['o3', 'border-color', 'bord de la mauvaise réponse'],
  ['in1', 'border-color', 'bord de champ'], ['se1', 'border-color', 'bord de liste'], ['in2', 'border-color', 'bord de champ invalide'], ['pgf', 'background-color', 'remplissage de barre (sur la piste)', 'track'], ['pbf', 'background-color', 'remplissage de barre du parcours (sur la piste)', 'track'],
];
const ORANGE_OK = new Set(['b1', 'b2', 'pbf']);   // seuls le bouton principal et la barre du parcours (Découvrir) portent l'orange
for (const [theme, label, scheme] of THEMES.slice(0, 4)) {
  const T = themeCtx(theme, scheme); const bad = [], orange = []; let wT = [99, ''], wU = [99, ''];
  const prim = parseColor(T.get('--primary'));
  const same = (a, b) => a && b && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 3;
  for (const [stName, st] of STATES) {
    const ctx = { width: 1280, scheme, state: st };
    const textOf = (el, lbl, id) => {
      const fg0 = effColor(el, T.vars, ctx), bg = effBg(el, T.vars, ctx); if (!fg0 || !bg) { bad.push(`${lbl} (${stName}) : couleur introuvable`); return; }
      const fg = fg0[3] < 1 ? over(fg0, bg) : fg0; const r = ratio(fg, bg);
      if (r < TXT) bad.push(`${lbl} (${stName}) ${hex(fg)} sur ${hex(bg)} = ${r.toFixed(2)}`);
      if (r < wT[0]) wT = [r, `${lbl} (${stName})`];
      if (stName === 'repos' && same(fg, prim) && !ORANGE_OK.has(id)) orange.push(lbl);
    };
    for (const [id, lbl] of CMP_TEXT) { const el = $(id); if (!el) { bad.push(`${lbl} : témoin absent`); continue; } textOf(el, lbl, id); }
    for (const [id, q, lbl] of TXT_EXTRA) { const el = sub(id, q); if (!el) { bad.push(`${lbl} : témoin absent`); continue; } textOf(el, lbl, id); }
    for (const [id, prop, lbl, where] of CMP_UI) {
      const el = $(id); const d = declared(el, prop, ctx); const c = colorFromDecl(d, prop === 'background-color' ? 'bg' : 'border', varsFor(el, T.vars, ctx));
      if (!c || !c.color) { bad.push(`${lbl} (${stName}) : couleur introuvable`); continue; }
      const bg = where === 'track' ? effBg(el.parentElement, T.vars, ctx) : effBg(el.parentElement, T.vars, ctx);
      const fg = c.color[3] < 1 ? over(c.color, bg) : c.color; const r = ratio(fg, bg);
      if (r < UI) bad.push(`${lbl} (${stName}) ${hex(fg)} sur ${hex(bg)} = ${r.toFixed(2)} < 3`);
      if (r < wU[0]) wU = [r, `${lbl} (${stName})`];
      if (stName === 'repos' && prop === 'background-color' && same(fg, prim) && !ORANGE_OK.has(id)) orange.push(lbl);
    }
  }
  /* focus : contour --focus de 3 px sur le fond de la page et sur une carte */
  const foc = declared($('b3'), 'outline', { width: 1280, scheme, state: ['focus-visible'] });
  const fcol = foc && splitTop(resolveVars(foc.v, T.vars), ' ').map(parseColor).filter(Boolean)[0];
  for (const bgk of ['--background', '--surface', '--surface-elevated']) { const r = fcol ? ratio(fcol, T.col(bgk)) : 0; if (r < UI) bad.push(`contour de focus sur ${bgk} = ${r.toFixed(2)}`); if (r < wU[0]) wU = [r, `contour de focus sur ${bgk}`]; }
  if (!foc || !/3px|var\(--stroke-focus\)/.test(foc.v)) bad.push(`contour de focus : ${foc && foc.v}`);
  report[label].cmp = [wT, wU];
  ok(bad.length === 0, `${label} : composants (${CMP_TEXT.length + TXT_EXTRA.length} textes, ${CMP_UI.length} bords et fonds, états repos, survol, focus, désactivé) ≥ seuil ; texte le plus juste : ${wT[1]} ${wT[0].toFixed(2)}:1 ; graphique le plus juste : ${wU[1]} ${wU[0].toFixed(2)}:1 ${bad.slice(0, 8).join(' | ')}`);
  ok(orange.length === 0, `${label} : règle 3, l'orange seulement sur le bouton principal et le repère Découvrir (surtitres, liens, étiquettes, onglets, pastilles à l'encre ou à leur couleur d'état) ${orange.join(', ')}`);
}
/* règle 3 dans le texte des feuilles du socle : plus d'orange sur .kicker ni sur les liens */
{ const T = themeCtx('dark'); const kick = ENTRIES.filter(e => /\.kicker(::before)?$/.test(e.sel.trim()) && (e.props.color || e.props.background));
  const orangeK = kick.filter(e => /var\(--(a1|a2|primary|slate)\)/.test((e.props.color || '') + (e.props.background || '')) && !/--slate/.test(e.props.color || '') ? true : /var\(--(a1|a2|primary)\)/.test((e.props.color || '') + (e.props.background || '')));
  ok(orangeK.length === 0 && resolveVars('var(--slate)', T.vars) === resolveVars('var(--text-primary)', T.vars), `surtitres (.kicker) sans orange, alias --slate à l'encre ${orangeK.map(e => e.file + ' ' + e.sel).join(' | ')}`); }

/* ====================================================================== 5a. Instrument Serif : balayage des règles */
const serifRule = [];
const EDITORIAL = /Instrument Serif|var\(--serif\)|var\(--font-editorial\)/;
{
  const T = themeCtx('dark');
  for (const e of ENTRIES) {
    if (e.media.some(m => /print/.test(m) && !/screen/.test(m))) continue;
    const fam = e.props['font-family'] || (e.props.font && parseFont(e.props.font).family) || '';
    if (!EDITORIAL.test(fam)) continue;
    const sz = e.props['font-size'] || (e.props.font && parseFont(e.props.font).size);
    if (!sz) continue;
    for (const w of [320, 360, 390, 768, 1024, 1440, 1920]) {
      let px; try { px = evalLen(resolveVars(sz, T.vars), { width: w, parent: 16, cq: w * .9 }); } catch { px = NaN; }
      if (/em|%/.test(sz.replace(/rem/g, ''))) continue;
      if (!(px >= 22)) { serifRule.push(`${e.file} « ${e.sel} » ${sz} → ${px && px.toFixed(1)} px à ${w}`); break; }
    }
  }
}
/* règles qui donnent une petite taille à un h1 ou h2 (qui hérite de l'éditorial) sans le repasser en Inter */
{
  const T = themeCtx('dark'); const norm = x => x.replace(/:where\([^)]*\)\s*/g, '').replace(/\s+/g, ' ').trim();
  const nonSerif = new Set();
  for (const e of ENTRIES) {
    const fam = e.props['font-family'] || (e.props.font && parseFont(e.props.font).family) || '';
    if (!fam || EDITORIAL.test(fam) || /inherit/.test(fam)) continue;
    nonSerif.add(norm(e.sel));
    const m = /^:is\((.*)\)$/.exec(e.sel.trim()); if (m) for (const x of splitTop(m[1], ',')) nonSerif.add(norm(x));
  }
  for (const e of ENTRIES) {
    if (e.media.some(m => /print/.test(m) && !/screen/.test(m))) continue;
    const subj = e.sel.replace(/::?[\w-]+(\([^)]*\))?$/, '').trim().split(/[\s>+~]+/).pop();
    if (!/^h[12]\b/.test(subj)) continue;
    const sz = e.props['font-size'] || (e.props.font && parseFont(e.props.font).size); if (!sz || /em|%/.test(sz.replace(/rem/g, ''))) continue;
    const fam = e.props['font-family'] || (e.props.font && parseFont(e.props.font).family) || '';
    if (fam && !EDITORIAL.test(fam)) continue;
    if (nonSerif.has(norm(e.sel))) continue;
    let px; try { px = Math.min(...[320, 360, 390].map(w => evalLen(resolveVars(sz, T.vars), { width: w, parent: 16, cq: w * .9 }))); } catch { px = NaN; }
    if (!(px >= 22)) serifRule.push(`${e.file} « ${e.sel} » ${sz} → ${px && px.toFixed(1)} px (h1/h2 en éditorial)`);
  }
}
ok(serifRule.length === 0, `règles qui posent Instrument Serif avec leur taille : jamais sous 22 px ${serifRule.slice(0, 5).join(' | ')}`);

/* ====================================================================== 5b, 6, 7. rendu FR/EN, toutes les pages */
const html = idx;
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
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = rd(m[1]); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(60); };
  return { w, go, errors };
}
/* taille et famille calculées d'un élément (héritage), à une largeur donnée */
function typo(el, vars, ctx, memo) {
  if (!el || el.nodeType !== 1) return { family: resolveVars('var(--font-text)', vars), size: 16 };
  const k = el; if (memo.has(k)) return memo.get(k);
  const par = typo(el.parentElement, vars, ctx, memo);
  let family = par.family, size = par.size, src = null;
  const fd = declared(el, 'font-family', ctx);
  if (fd) { const v = fd.p === 'font' ? parseFont(fd.v).family : fd.v; if (v && !/^inherit$/.test(v)) family = resolveVars(v, vars); }
  const sd = declared(el, 'font-size', ctx);
  if (sd) {
    const v = sd.p === 'font' ? parseFont(sd.v).size : sd.v;
    if (v && v !== 'inherit') {
      const r = resolveVars(v, vars);
      try { size = KEYWORD_SIZE[r] ?? evalLen(r, { width: ctx.width, parent: par.size, cq: ctx.width - 2 * Math.min(40, Math.max(18, ctx.width * .032)) }); src = `${sd.e.file} « ${sd.e.sel} » ${v}`; } catch { src = 'illisible ' + v; }
    }
  }
  const out = { family, size, src: src || par.src };
  memo.set(k, out); return out;
}
const WIDTHS = [360, 390, 768, 1024, 1440, 1920];
const serifBad = new Map(), h1Bad = new Map(); let pagesSeen = 0, serifEls = 0;
for (const lang of ['fr', 'en']) {
  const { w, go, errors } = await boot(lang); const d = w.document;
  const slugs = (() => { try { return w.eval('ARTICLES').map(a => a.slug); } catch { return []; } })();
  const base = ['accueil', 'articles', 'outils', 'jeux', 'contact', 'a-propos', 'mentions-legales', 'confidentialite'];
  const routes = [...new Set([...base, ...Object.keys(w.CY.ROUTES || {}), ...slugs.map(s => 'article-' + s)])].filter(r => r !== 'services');
  const T = {}; for (const t of ['dark', 'terminal']) { d.documentElement.setAttribute('data-theme', t); T[t] = rootVars(CUSTOM, d.documentElement, { width: 1280, scheme: 'dark' }); }
  for (const r of routes) {
    await go(r); pagesSeen++;
    d.documentElement.setAttribute('data-theme', 'dark');
    const els = [...d.querySelectorAll('h1, h2, h3, blockquote, .serif, em, #main *:not(svg *), .top *, .foot *')];
    for (const width of WIDTHS) {
      const memo = new Map(), ctx = { width, scheme: 'dark' };
      for (const el of els) {
        if (el.closest('svg') || el.closest('[hidden]') || el.closest('noscript')) continue;
        if (!el.textContent.trim()) continue;
        const ty = typo(el, T.dark, ctx, memo);
        if (!/Instrument Serif/.test(ty.family)) continue;
        if (width === 360) serifEls++;
        if (ty.size < 21.95) {
          const key = `${el.localName}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
          const key2 = key + ' ' + ty.src; if (!serifBad.has(key2)) serifBad.set(key2, `${lang} #${r} ${key} ${ty.size.toFixed(1)} px à ${width} (${ty.src})`);
        }
      }
    }
    /* titre de page sur mobile : 28 à 38 px (Nuit et Terminal) */
    const h1 = d.querySelector('#main h1');
    if (h1) for (const t of ['dark', 'terminal']) {
      d.documentElement.setAttribute('data-theme', t);
      const ty = typo(h1, T[t], { width: 390, scheme: 'dark' }, new Map());
      if (ty.size < 28 || ty.size > 38.05) { const k = `${t} ${h1.className}`; if (!h1Bad.has(k)) h1Bad.set(k, `${lang} #${r} ${t} h1${h1.className ? '.' + h1.className : ''} ${ty.size.toFixed(1)} px (${ty.src})`); }
    }
    d.documentElement.setAttribute('data-theme', 'dark');
  }
  ok(errors.length === 0, `${lang} : ${routes.length} pages rendues sans erreur JS ${errors.slice(0, 3).join(' | ')}`);
}
ok(serifBad.size === 0, `Instrument Serif sur le DOM rendu (${pagesSeen} pages, ${serifEls} éléments en serif à 360 px, largeurs ${WIDTHS.join('/')}) : jamais sous 22 px ${[...serifBad.values()].slice(0, 60).join('\n   ')}`);
ok(h1Bad.size === 0, `titres de page h1 à 390 px entre 28 et 38 px (Nuit et Terminal) ${[...h1Bad.values()].slice(0, 6).join(' | ')}`);

/* ====================================================================== bilan */
console.log('\nContrastes, pires paires par thème :');
for (const [k, v] of Object.entries(report)) console.log(`  ${k} : texte ${v.worstT[0].toFixed(2)}:1 (${v.worstT[1]}) ; bordure/graphique ${v.worstU[0].toFixed(2)}:1 (${v.worstU[1]})${v.rules ? ` ; éléments types : texte ${v.rules[0][1]} ${v.rules[0][0].toFixed(2)}:1, graphique ${v.rules[1][1]} ${v.rules[1][0].toFixed(2)}:1` : ''}${v.cmp ? ` ; composants : texte ${v.cmp[0][1]} ${v.cmp[0][0].toFixed(2)}:1, graphique ${v.cmp[1][1]} ${v.cmp[1][0].toFixed(2)}:1` : ''}`);
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK'); process.exit(fail ? 1 : 0);
