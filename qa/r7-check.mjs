/* Contrôle du lot R7 (refonte M5, fin des pages : #debuter, #glossaire, #fiches et #fiche-…, #a-propos, #contact,
   Lot 3 de la V3 (V3-10) : la coque est V3 (impression masquée par v3/coque.css, en-tête statique par univers) ; pro.css
   n'est plus chargée qu'avec ses pages ; « cyber-theme » décrit Clair, Sombre, Auto (Terminal retiré).
   #mentions-legales, #confidentialite ; maquette 08 du design system Fusion pour le parcours).
   Usage : node qa/r7-check.mjs <dossier du site>
   1. structure FR et EN de chaque page : rendu sans erreur, un seul h1 dans toute la page, titres sans saut de niveau,
      en-tête commun (.ph : fil d'Ariane, surtitre .kick avec l'étiquette d'orientation, h1, chapô, dans cet ordre) ;
      mot d'orientation : Découvrir pour Débuter et les fiches (DESIGN-SYSTEM.md § 3), Comprendre pour le glossaire,
      « Le site » à l'encre (sans couleur d'orientation) pour À propos, Contact et les pages légales ; cartes des fiches :
      titre seul lien, mot Découvrir ; ressources du parcours : mot de leur rubrique ; À propos sans nom, sans photo, sans
      bio, lien « Me contacter » secondaire ; Contact : adresse absente avant le clic, affichée au clic (mailto:), LinkedIn
      inchangé ; routes et identifiants (ancres) d'avant le lot toujours présents
   2. contenu inchangé : textes du glossaire (HTML des entrées), des fiches, du parcours, de À propos, de Contact et des
      pages légales identiques au rendu de main 5710cef (même méthode : site rendu dans jsdom, FR et EN)
   3. au plus UNE action principale orange par page (classes et fond orange effectif, 4 thèmes, 1280 et 390 px), parcours
      terminé compris
   4. contrastes effectifs (Nuit, Jour, Terminal, Auto clair et sombre ; 1280 et 390 px) : textes ≥ 4,5:1 ; bords des
      champs, des lettres de l'index et des liens-boutons, filets d'orientation, pastilles et barre du parcours, contour
      de focus ≥ 3:1
   5. aucune italique, Instrument Serif jamais sous 22 px (320 à 1280 px) ; le bloc CSS du lot ne déclare ni animation ni
      transition et « réduire les animations » coupe tout (style.css)
   6. impression : règles @media print présentes et effectives sur une fiche (cascade réelle en mode impression) : A4,
      en-tête, pied, barre basse, fil d'Ariane et bouton d'impression masqués, en-tête imprimé (nom et adresse) en tête,
      noir sur blanc, adresses des liens imprimées ; parcours et glossaire : commandes masquées
   7. pages statiques fr/ et en/ (debuter, glossaire, fiches, fiche-…) : un h1, en-tête commun avec le bon mot, ni champ,
      ni bouton, ni script de page, ni progression ; 8 étapes, tous les termes, 6 fiches ; liens statiques
   8. poids (zlib niveau 9, méthode de qa/r6-check.mjs section 8) : accueil, CSS de l'accueil et ouverture de chaque page
      en FR et EN ≤ avant le lot (main 5710cef)
   9. sans offre : aucune ligne ajoutée depuis 5710cef (hors pages générées et tests) ne parle de tarif, prix, €, $
      chiffré, offre ou services ; CSP de index.html inchangée ; clés localStorage : aucune nouvelle
   Le moteur CSS (sections « repris de r1-check ») est celui de qa/r6-check.mjs ; mediaOk sait en plus simuler l'impression.
   Lot F4 : #debuter est refait sur le modèle v2 (en-tête v2, durées et formats des fiches F3, jetons v2) ; sa structure, ses
   contrastes et sa page statique sont contrôlés par qa/f4-check.mjs et qa/pc-check.mjs. Ici restent : un h1 et titres (1), textes
   des étapes inchangés (2), au plus une action principale orange (3), impression (6), 8 étapes en statique (7).
   NE MESURE PAS : la mise en page réelle, le rendu des polices, l'aperçu d'impression d'un vrai navigateur. */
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
        /* lot F5 : la priorité !important est gardée (declared() la compare ; getPropertyValue seule la perdait) */
        for (let i = 0; i < r.style.length; i++) { const k = r.style[i]; props[k] = r.style.getPropertyValue(k).trim() + (r.style.getPropertyPriority(k) ? ' !important' : ''); }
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
/* ces pages ne chargent aucune feuille de module (aucun data-css sur leurs routes) : seules les feuilles de l’accueil comptent ;
   lot F5 : sauf #glossaire et les fiches, qui chargent v2/lire.css (et v2/fiche.css pour les fiches), au modèle v2 */
for (const f of [...SHELL, 'v2/tokens.css', 'v2/coque.css', 'v2/lire.css', 'v2/fiche.css', 'v3/lire.css']) loadSheet(f, ENTRIES, CUSTOM);   /* lot 5 de la V3 : fiches, glossaire et parcours sur v3/lire.css (impression des fiches comprise) */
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




/* ====================================================================== lot R7 : rendu des pages */
import { execFileSync } from 'child_process';
import os from 'os';
const html = rd('index.html');
const BASE = '5710cef';
const SHEETS = () => DATA.fr.sheets;
const ORIENT_OF = r => /^(debuter|fiches|fiche-)/.test(r) ? 'decouvrir' : r === 'glossaire' ? 'comprendre' : '';
const WORD = { fr: { decouvrir: 'Découvrir', comprendre: 'Comprendre', '': 'Le site', pratiquer: 'Pratiquer' }, en: { decouvrir: 'Discover', comprendre: 'Understand', '': 'The site', pratiquer: 'Practise' } };
const OFFER = /tarif|prix|€|\$\s?\d|\boffres?\b|\bservices?\b|\bprice|\bpricing|\boffers?\b/i;
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
async function boot(dir, lang, hash = 'accueil', reduce = false) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(H.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#' + hash, virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window, prints = [];
  w.matchMedia = q => ({ matches: reduce && /reduced-motion:\s*reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {}; w.print = () => prints.push(1);
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of H.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(dir, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(90); };
  return { w, d: w.document, errors, go, prints };
}
/* données du site (aucune liste écrite en dur) */
const DATA = {}, PAGES = {};
let ROUTES = [];
for (const lang of ['fr', 'en']) {
  const { w, d, errors, go } = await boot(ROOT, lang);
  DATA[lang] = w.eval(`({ sheets: CY.MEMO.ids(), steps: CY.PATH.steps(), terms: CY.GLOSSARY.count(), email: SITE.email, li: SITE.linkedin, nom: SITE.nom, keys: Object.keys(CY.ROUTES), site: CY.t('fSite') })`);
  ROUTES = ['debuter', 'glossaire', 'fiches', ...DATA[lang].sheets, 'a-propos', 'contact', 'mentions-legales', 'confidentialite'];
  for (const r of ROUTES) { await go(r); PAGES[`${lang}/${r}`] = d.body.innerHTML; }
  ok(errors.length === 0, `0 ${lang} : ${ROUTES.length} pages rendues sans erreur ${errors.slice(0, 2).join(' | ')}`);
}
ok(DATA.fr.sheets.length === 6 && DATA.fr.steps.length === 8 && DATA.fr.terms >= 60, `0 données : ${DATA.fr.sheets.length} fiches, ${DATA.fr.steps.length} étapes, ${DATA.fr.terms} termes`);

/* ====================================================================== 1. structure, en-tête commun, orientation */
let baseDir = null;
try { baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'r7-base-')); execFileSync('bash', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, '_', ROOT, BASE, baseDir], { stdio: ['ignore', 'ignore', 'ignore'] }); }
catch { if (baseDir) fs.rmSync(baseDir, { recursive: true, force: true }); baseDir = null; }
const BASEPAGES = {};
if (baseDir) for (const lang of ['fr', 'en']) {
  const { d, go, w } = await boot(baseDir, lang);
  BASEPAGES[lang + '/keys'] = Object.keys(w.CY.ROUTES);
  for (const r of ROUTES) { await go(r); BASEPAGES[`${lang}/${r}`] = d.querySelector('#main').innerHTML; }
}
const ids = h => { const V2 = new JSDOM('<main id="main">' + h + '</main>').window.document; return new Set([...V2.querySelectorAll('#main [id]')].map(e => e.id).filter(x => !/^pm-[oh]-\d+$/.test(x))); };
/* lot F3 : #fiches (la liste) devient le catalogue « Fiches mémo » de Lire (v2/catalogue.js) ; sa structure, son contenu, ses contrastes
   et sa page statique sont contrôlés par qa/f3-check.mjs. Ici : les fiches elles-mêmes (#fiche-…) et les autres pages du lot R7. */
const F3CAT = r => r === 'fiches';
/* lot F4 : #debuter refait sur le modèle v2 (qa/f4-check.mjs) : ici, seulement un h1 et les niveaux de titres */
const F4PAGE = r => r === 'debuter';
/* lot F5 : #glossaire et les fiches (#fiche-…) refaits sur le modèle v2 de Lire (en-tête v2 : fil d'Ariane, puces, titre serif, chapô ;
   jetons v2) : structure, contenu, contrastes et pages statiques contrôlés par qa/f5-check.mjs. Ici : un h1 et les niveaux de titres. */
const F5PAGE = r => r === 'glossaire' || r.startsWith('fiche-');
for (const lang of ['fr', 'en']) {
  const W = WORD[lang], D0 = DATA[lang];
  for (const r of ROUTES) {
    if (F3CAT(r)) continue;
    V.body.innerHTML = PAGES[`${lang}/${r}`]; const main = V.querySelector('#main'), $$ = s => [...main.querySelectorAll(s)];
    const lv = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
    ok(V.querySelectorAll('h1').length === 1 && lv[0] === 1 && lv.every((n, i) => !i || n <= lv[i - 1] + 1) && !main.querySelector('.oops'), `1 ${lang} #${r} : un seul h1 dans la page, titres sans saut (${lv.join(' ')})`);
    if (F4PAGE(r) || F5PAGE(r)) continue;
    /* phase 9 (27 déc. 2026) : À propos, Contact et les pages légales passent à l'en-tête V3 des autres pages (.v3.cc-page >
       header.cc-page__tete : fil d'Ariane, étiquette .cc-label, h1, chapô .cc-chapo ; qa/p9-entetes-check.mjs) ; l'étiquette « Le site »
       reste neutre (.cc-label sans couleur d'univers, au lieu de .otag sans data-o) */
    const ph = main.querySelector('.cc-page > .cc-page__tete > .cc-container'), kids = ph ? [...ph.children] : [];
    const o = ORIENT_OF(r), tag = ph && ph.querySelector(':scope > p.cc-label');
    ok(ph && kids[0].matches('nav.crumbs.cc-ariane') && kids[1].matches('p.cc-label') && kids[2].matches('h1') && kids[3] && kids[3].matches('p.cc-chapo') && txt(kids[3])
      && txt(kids[0].querySelector('[aria-current="page"]')) === txt(kids[2]) && kids[0].querySelector('a[href="#accueil"]'),
      `1 ${lang} #${r} : en-tête commun (fil d'Ariane « ${txt(kids[0])} », surtitre, h1 « ${txt(kids[2])} », chapô)`);
    ok(tag && txt(tag).split(' · ')[0] === W[o] && !o && !tag.matches('.cc-label--univers') && !tag.querySelector('[data-o]'), `1 ${lang} #${r} : surtitre « ${txt(tag)} » (${o || 'neutre, à l’encre'})`);
    if (r.startsWith('fiche-')) ok(kids[0].querySelector('a[href="#fiches"]') && main.querySelector('article.mm-fiche[aria-labelledby="mm-title"] h1#mm-title') && main.querySelector('.mm-top .mm-ph'), `1 ${lang} #${r} : fil d'Ariane par les fiches, fiche dans un article titré par le h1, en-tête imprimé présent`);
    if (r === 'fiches') {
      const cards = $$('.mm-list > li.card');
      ok(cards.length === D0.sheets.length && cards.every((c, k) => c.matches('.o[data-o="decouvrir"]') && c.querySelectorAll('a').length === 1 && c.querySelector('h2 a').getAttribute('href') === '#' + D0.sheets[k] && txt(c.querySelector('.otag b')) === W.decouvrir && txt(c.querySelector('.hc-m'))),
        `1 ${lang} #fiches : ${cards.length} cartes à filet Découvrir, titre seul lien vers sa fiche, mot « ${W.decouvrir} », métadonnées`);
    }
    if (r === 'debuter') {
      const steps = $$('.pc-steps > li.pc-step'), res = $$('.pc-res a');
      ok(steps.length === D0.steps.length && steps.every((s, k) => s.id === 'pc-' + D0.steps[k] && s.querySelector('input[type="checkbox"][data-pc]') && s.querySelector('.pc-num[aria-hidden="true"]')) && main.querySelector('.pc-page[data-o="decouvrir"] .pc-prog [role="progressbar"]') && main.querySelector('#pc-count[role="status"]'),
        `1 ${lang} #debuter : ${steps.length} étapes numérotées dans l'ordre, case à cocher, progression (barre et compteur annoncé) à côté`);
      ok(res.length >= 8 && res.every(a => { const b = txt(a.querySelector('.otag b')); return b === (/#(outil|jeu)-/.test(a.getAttribute('href')) ? W.pratiquer : W.comprendre); }), `1 ${lang} #debuter : ${res.length} ressources, chacune avec le mot de sa rubrique (Comprendre ou Pratiquer)`);
      ok(steps.filter(s => s.matches('.is-cur')).length === 1 && steps[0].matches('.is-cur') && !steps.some(s => s.matches('.is-done')), `1 ${lang} #debuter : sans progression, l'étape 1 est l'étape en cours et aucune n'est faite`);
    }
    if (r === 'a-propos') {
      const a = main.querySelector('a[href="#contact"]');
      ok(!main.querySelector('img, .photo') && !(D0.nom && main.textContent.includes(D0.nom)) && a && a.matches('.cc-btn.cc-btn--secondaire') && !a.matches('.cc-btn--primaire'), `1 ${lang} #a-propos : ni photo ni nom, lien « ${txt(a)} » secondaire (neutre)`);
    }
    if (r === 'contact') {
      const li = main.querySelector('a[href*="linkedin.com"]'), user = D0.email.split('@')[0];
      ok(li && li.getAttribute('href') === 'https://www.linkedin.com/in/sayahanouar/' && /\bnoopener\b/.test(li.rel) && ![main, V.querySelector('footer')].some(x => x && x.innerHTML.includes(user)) && main.querySelector('[data-mail] button.pm-show'),
        `1 ${lang} #contact : LinkedIn ${li && li.getAttribute('href')} (noopener), adresse absente avant le clic, bouton d'affichage présent`);
    }
    if (baseDir) {
      const before = ids(BASEPAGES[`${lang}/${r}`]), now = ids(main.innerHTML), lost = [...before].filter(x => !now.has(x));
      ok(!lost.length, `1 ${lang} #${r} : les ${before.size} identifiants (ancres) d'avant le lot sont toujours là ${lost.slice(0, 5).join(' ')}`);
    }
  }
  /* phase 3 : #jeux-pedagogiques et #jeux-detente deviennent des alias (app.js) de #jeux-reflexion et #jeux-divertissement : qa/p3-nav-check.mjs, section 6 */
  if (baseDir) ok(BASEPAGES[lang + '/keys'].every(k => D0.keys.includes(k) || /^jeux-(pedagogiques|detente)$/.test(k)), `1 ${lang} : toutes les routes de ${BASE} existent encore (${BASEPAGES[lang + '/keys'].length}, dont 2 en alias depuis la phase 3)`);
}
/* contact : l'adresse s'affiche au clic seulement, en lien mailto: */
for (const lang of ['fr', 'en']) {
  const { d, go } = await boot(ROOT, lang); await go('contact');
  const btn = d.querySelector('#main [data-mail] button.pm-show'), before = !d.querySelector('#main a[href^="mailto:"]');
  btn.click(); await sleep(20); const a = d.querySelector('#main a[href^="mailto:"]');
  ok(before && a && a.getAttribute('href') === 'mailto:' + DATA[lang].email && d.activeElement === a && btn.hidden, `1 ${lang} #contact : aucun lien mailto: avant le clic ; après le clic, lien vers l'adresse configurée, focus dessus`);
}

/* ====================================================================== 2. contenu inchangé (rendu de main 5710cef) */
const T = e => txt(e).replace(/\s*·\s*/g, ' · ').replace(/\s*→\s*$/, '');
const bare = a => { if (!a) return null; const c = a.cloneNode(true); c.querySelectorAll('.otag, small, .arrow, svg').forEach(x => x.remove()); return [a.getAttribute('href'), T(c)]; };
function sig(r, h) {
  const D2 = new JSDOM('<main id="main">' + h + '</main>').window.document, m = D2.querySelector('#main'), q = s => m.querySelector(s), qa = s => [...m.querySelectorAll(s)];
  const out = { h1: T(q('h1')) };
  /* lot F5 : glossaire et fiches au modèle v2 : on compare les textes (termes, définitions, autres noms, liens ; blocs, gestes, « À retenir »),
     plus le balisage. La fiche « Compte piraté » change volontairement (CISO, ciso-f5.md : mêmes 8 gestes que l'article) : qa/f5-check.mjs, section 6 */
  const item = li => { const c = li.cloneNode(true); c.querySelectorAll('.mm-no, .mm-ic').forEach(x => x.remove()); return T(c); };
  if (r === 'glossaire') return Object.assign(out, { terms: qa('.gl-e').map(e => [e.id, T(e.querySelector('dt')), T(e.querySelector('dd > p:not(.gl-also):not(.gl-more):not(.c-gl-th)')), T(e.querySelector('.gl-also')), [...e.querySelectorAll('.gl-more a')].map(x => x.getAttribute('href')).filter(h => h !== '#jeu-maison' /* phase 6 : lien « En pratique » vers Ma maison numérique (correctif, règle 3-2-1) */).sort()]), note: T(q('.gl-note')) });   /* lot 5 de la V3 : liens rangés en « À lire » puis « En pratique » : on compare l'ensemble */
  if (r.startsWith('fiche-')) return r === 'fiche-compte-pirate' ? out : Object.assign(out, { sub: T(q('.mm-sub')), intro: T(q('.mm-intro') || q('.ph .lead')), print: T(q('.mm-print')),
    blocks: qa('.mm-b').map(b => [T(b.querySelector('h2')), [...b.querySelectorAll('li')].map(item)]), key: T(q('.mm-key')), more: qa('.mm-more li a').map(x => x.getAttribute('href')) });
  if (r === 'glossaire') Object.assign(out, { lead: T(q('.lead')), label: T(q('.gl-search')), idx: T(q('.gl-idx')), count: T(q('#gl-count')), none: T(q('#gl-none')), note: T(q('.gl-note')), terms: qa('.gl-g').map(g => g.outerHTML) });
  /* lot F4 : chapô et note de confidentialité dans l'en-tête et le panneau v2 ; la méta des étapes (durée tirée des fiches F3, thème)
     et le libellé des ressources (format et durée de la fiche) changent volontairement : on compare titres, textes et liens */
  else if (r === 'debuter') Object.assign(out, { lead: T(q('.lead') || q('.c-pc-l')), reset: T(q('#pc-reset')), count: T(q('#pc-count')), end: qa('#pc-end p:not(.cc-label), #pc-end a').map(T) /* lot 5 de la V3 : surtitre « Bilan » ajouté */,
    privacy: T(q('.pc-foot .note') || q('.pc-prog > p:not(.pc-count)') || q('.c-pc-priv')),
    steps: qa('.pc-step').map(s => { const why = q('#' + s.id + ' .pc-why'), todo = q('#' + s.id + ' .pc-todo'), dd = [...s.querySelectorAll('dd')], cut = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelector('b') && c.querySelector('b').remove(); return T(c); };
      const meta = s.querySelector('.pc-meta').cloneNode(true); meta.querySelectorAll('.badge, b').forEach(x => x.remove());
      const lab = why ? [T(why.querySelector('b')), T(todo.querySelector('b'))] : [...s.querySelectorAll('dt')].map(T);
      return [s.id, T(s.querySelector('h2')), lab, why ? cut(why) : T(dd[0]), todo ? cut(todo) : T(dd[1]), [...s.querySelectorAll('.pc-res a')].map(a => a.getAttribute('href')), T(s.querySelector('label.pc-check'))]; }) });
  else if (r === 'fiches') Object.assign(out, { lead: T(q('.lead')), how: T(q('.mm-how')), cards: qa('.mm-list > li').map(c => [T(c.querySelector('h2')), T(c.querySelector('h2 + p')), T(c.querySelector('.mm-meta, .hc-m')), (c.querySelector('a[href]') || {}).getAttribute('href')]) });
  else if (r.startsWith('fiche-')) Object.assign(out, { sub: T(q('.mm-sub')), intro: T(q('.mm-intro') || q('.ph .lead')), print: T(q('.mm-print')), all: T(q('.mm-act a')), ph: T(q('.mm-ph')),
    blocks: q('.mm-blocks').innerHTML.replace(/ class="mm-items mm-warn"/g, ' class="mm-items"'),   /* lot 0 (23 déc.) : repère d'alerte sur les listes de signaux d'alerte, contenu inchangé */ key: q('.mm-key').innerHTML, pf: T(q('.mm-pf')), moreH: T(q('.mm-more h2')), more: qa('.mm-more li').map(li => [...bare(li.querySelector('a')), T(li.querySelector('.mm-u'))]) });
  else if (r === 'a-propos') Object.assign(out, { note: T(q('.note') || q('.ph .lead') || q('.cc-page__tete .cc-chapo')), dom: T(q('h2')), list: qa('h2 + ul li').map(T), contact: bare(q('a[href="#contact"]')) });
  else if (r === 'contact') Object.assign(out, { lead: T(q('.lead') || q('.cc-page__tete .cc-chapo')), labels: qa('.three h3, .co-l h2').map(T), mail: T(q('.pm-show')), hint: T(q('.pm-h')), li: q('a[href*="linkedin.com"]').outerHTML, tipsH: T(q('.box h3, .co-tips h2')), tips: qa('.box li, .co-tips li').map(T) });
  else Object.assign(out, { lead: T(q('.lead') || q('.cc-page__tete .cc-chapo')), upd: T(q('.lg-upd')), sum: qa('.lg-sum li').map(li => [T(li.querySelector('h2')), T(li.querySelector('p'))]), toc: q('.lg-toc').innerHTML, secs: qa('.lg-s').map(s => s.innerHTML.replace(/class="(alt|btn-2|cc-btn cc-btn--secondaire) pm-show"/g, 'class="pm-show"').replace(/class="cc-btn cc-btn--secondaire" id="pk-clear"/g, 'class="alt" id="pk-clear"').replace('<div class="pk-b" id="pk-b">', '<div class="btns pk-b" id="pk-b">')   /* phase 9 : boutons V3 (.cc-btn) */.replace(/pm-([oh])-\d+/g, 'pm-$1-N').replace(/Inter, Instrument Serif et JetBrains Mono/g, 'Inter et Instrument Serif').replace(/The Inter, Instrument Serif and JetBrains Mono fonts/g, 'The Inter and Instrument Serif fonts')
      /* lot F2 : la clé cyber-nav (barre latérale repliée, sujet) s'ajoute au tableau, et les thèmes portent leurs nouveaux noms ;
         lot F6 : cyber-hygiene et cyber-recup (seulement si le visiteur le choisit) s'ajoutent, cyber-vulns-injectees n'est plus écrite */
      .replace(/<tr><td[^>]*><code>cyber-(?:nav|hygiene|recup|vulns-injectees|menu|lumi|faisceau|crise|morpion-4|cassecode-5|memoire-chrono|maison|bits-masque)<\/code><\/td>[\s\S]*?<\/tr>/g, '')   /* phase 3 : cyber-menu (barre latérale repliée) ; partie 4 : records des trois nouveaux jeux (qa/p3-jeux-check.mjs) ; phase 4, jeux (P4-25) : records des trois nouveaux modes */.replace(/Affichage choisi \(Clair, Sombre ou Auto\)/g, 'Thème choisi (Clair, Sombre, Auto ou Terminal)').replace(/Chosen display \(Light, Dark or Auto\)/g, 'Chosen theme (Light, Dark, Auto or Terminal)')   /* lot 3 de la V3 : Terminal retiré, « Affichage » */
      .replace(/Clair, Sombre, Auto ou Terminal/g, 'Nuit, Jour, Terminal ou Auto').replace(/Light, Dark, Auto or Terminal/g, 'Night, Day, Terminal or Auto')),   /* F1 : JetBrains Mono retirée des polices du site */   /* seul changement voulu : le bouton de l'email passe de .alt à .btn-2 (même composant secondaire) */ note: T(q('.lg-note')) });
  return out;
}
if (!baseDir) note(`2 historique git (main ${BASE}) indisponible : contenu non comparé`);
else for (const lang of ['fr', 'en']) for (const r of ROUTES) {
  if (F3CAT(r)) continue;
  if (r === 'fiche-compte-pirate') { note(`2 ${lang} #${r} : titre et gestes changés volontairement au lot F5 (8 gestes comme l'article, ciso-f5.md) : qa/f5-check.mjs, section 6`); continue; }
  const a = sig(r, BASEPAGES[`${lang}/${r}`]), V2 = new JSDOM(PAGES[`${lang}/${r}`]).window.document, b = sig(r, V2.querySelector('#main').innerHTML);
  const keys = Object.keys(a), diff = keys.filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
  const empty = keys.filter(k => !(k === 'sum' && r === 'mentions-legales')).filter(k => a[k] === '' || a[k] === null || (Array.isArray(a[k]) && !a[k].length));
  ok(!diff.length && !empty.length, `2 ${lang} #${r} : contenu identique à ${BASE} (${keys.join(', ')}) ${diff.map(k => `${k} : « ${JSON.stringify(a[k]).slice(0, 80)} » ≠ « ${JSON.stringify(b[k]).slice(0, 80)} »`).slice(0, 2).join(' | ')}${empty.length ? ' champs vides : ' + empty.join(', ') : ''}`);
}

/* ====================================================================== 3. au plus une action principale orange */
const hiddenAt = (el, width, print) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { if (n.hidden || n.matches('[hidden]')) return true; const d = declared(n, 'display', { width, scheme: 'dark', print }); if (d && /^none/.test(d.v.trim())) return true; } return false; };
{
  /* parcours terminé : le message de fin et son bouton sont visibles */
  for (const lang of ['fr', 'en']) {
    const { w, d, go } = await boot(ROOT, lang); w.localStorage.setItem('cyber-parcours', JSON.stringify({ v: 1, done: DATA[lang].steps }));
    await go('debuter'); PAGES[`${lang}/debuter (terminé)`] = d.body.innerHTML;
    ok(!d.querySelector('#pc-end').hidden && d.querySelectorAll('#main .pc-step.is-done').length === DATA[lang].steps.length && !d.querySelector('#main .is-cur'), `3 ${lang} #debuter terminé : message de fin affiché, ${DATA[lang].steps.length} étapes faites, plus d'étape en cours`);
  }
}
for (const key of Object.keys(PAGES)) {
  V.body.innerHTML = PAGES[key];
  const cls = [...V.querySelectorAll('#main .btn.glow, #main button.glowb')].filter(el => !hiddenAt(el, 1280) || !hiddenAt(el, 390));
  const hits = new Set(), deco = new Set();
  for (const [theme, , scheme] of THEMES) {
    const Tt = themeCtx(theme, scheme); const orange = Tt.col('--primary');
    const same = c => c && c[3] > .5 && Math.abs(c[0] - orange[0]) + Math.abs(c[1] - orange[1]) + Math.abs(c[2] - orange[2]) < 3;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      for (const el of V.querySelectorAll('#main *')) {
        if (el.closest('svg')) continue;
        const dd = declared(el, 'background-color', ctx); const b = colorFromDecl(dd, 'bg', varsFor(el, Tt.vars, ctx));
        /* une action = un lien ou un bouton ; les pastilles d'étapes faites (décor aria-hidden, § 3 point 6) sont comptées à part */
        if (b && same(b.color) && !hiddenAt(el, width) && txt(el)) (el.closest('a, button') ? hits : deco).add(el);
      }
    }
  }
  ok(cls.length <= 1 && hits.size <= 1 && [...deco].every(e => e.matches('.is-done .pc-num[aria-hidden="true"]')) /* lot 5 de la V3 : pastille d'étape faite à l'accent (frise du parcours V3), toujours un décor aria-hidden */, `3 ${key} : au plus une action principale orange (classes : ${cls.length} ; lien ou bouton à fond orange effectif, 4 thèmes, 1280 et 390 px : ${hits.size}${[...hits].map(e => ` « ${txt(e)} »`).join('')}) ; autres fonds orange : ${deco.size} pastille(s) d'étape faite ${[...deco].filter(e => !e.matches('.pc-num')).map(e => e.className).join(' ')}`);
}

/* ====================================================================== 4. contrastes */
const THEMES5 = [...THEMES, ['none', 'Auto (appareil sombre)', 'dark']];
const lineColor = (el, prop, ctx, vars) => { const d = declared(el, prop, ctx); if (!d) return null; const v = resolveVars(d.v, varsFor(el, vars, ctx)); const c = splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); return c || null; };
/* lot F4 : #debuter (terminé ou non) passe aux jetons v2, contrastes contrôlés par qa/f4-check.mjs, section 8 */
/* lot F5 : #glossaire et les fiches passent aux jetons v2, contrastes contrôlés par qa/f5-check.mjs, section 9, et qa/f1-check.mjs */
const C4 = ['a-propos', 'contact', 'mentions-legales', 'confidentialite'];
for (const lang of ['fr', 'en']) for (const r of C4) {
  const key = `${lang}/${r}`;
  for (const [theme, label, scheme] of THEMES5) {
    const Tt = themeCtx(theme, scheme); const bad = []; let worst = [99, ''], n = 0, nUi = 0;
    for (const width of [1280, 390]) {
      const ctx = { width, scheme };
      V.body.innerHTML = PAGES[key];
      const main = V.querySelector('#main');
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr, svg, [aria-hidden="true"]') || hiddenAt(el, width)) continue;
        const fg0 = effColor(el, Tt.vars, ctx), bg = effBg(el, Tt.vars, ctx);
        if (!fg0 || !bg) { bad.push(`${el.className || el.tagName} : couleur introuvable`); continue; }
        const fg = fg0[3] < 1 ? over(fg0, bg) : fg0; const rr = ratio(fg, bg); n++;
        if (rr < TXT) bad.push(`${el.className || el.tagName} « ${txt(el).slice(0, 24)} » ${hex(fg)}/${hex(bg)} = ${rr.toFixed(2)} @${width}`);
        if (rr < worst[0]) worst = [rr, `${el.className || el.localName} « ${txt(el).slice(0, 24)} »`];
      }
      /* pastilles d'étape (chiffre aria-hidden : son contraste est mesuré ici, avec le cercle) */
      for (const el of main.querySelectorAll('.pc-num')) {
        const fg = effColor(el, Tt.vars, ctx), bg = effBg(el, Tt.vars, ctx), ring = lineColor(el, 'border-color', ctx, Tt.vars), pb = effBg(el.parentElement, Tt.vars, ctx); nUi += 2;
        if (el.closest('.is-done')) { const dk = declared(el, 'color', ctx, 'after'), ck = dk ? colorFromDecl(dk, 'color', varsFor(el, Tt.vars, ctx)).color : fg; if (!ck || ratio(ck, bg) < TXT) bad.push(`coche de l'étape faite ${ck ? ratio(ck, bg).toFixed(2) : '?'} @${width}`); }
        else if (ratio(fg, bg) < TXT) bad.push(`chiffre d'étape ${ratio(fg, bg).toFixed(2)} @${width}`);
        if (!ring || ratio(ring, pb) < UI) bad.push(`cercle d'étape ${ring ? ratio(ring, pb).toFixed(2) : '?'} @${width}`);
      }
      /* bords des champs et des liens-boutons (1.4.11), filets d'orientation, remplissage de la barre de progression */
      for (const el of main.querySelectorAll('.gl-search input, .gl-idx a, .pc-res a, .mm-more a, .pc-bar, .pm-show, .btn-2, #pk-clear')) {
        const c = lineColor(el, 'border-color', ctx, Tt.vars), bg = effBg(el.parentElement, Tt.vars, ctx); nUi++;
        if (!c || ratio(over(c, bg), bg) < UI) bad.push(`bord de « ${txt(el).slice(0, 20) || el.localName} » ${c ? ratio(over(c, bg), bg).toFixed(2) : '?'} @${width}`);
      }
      for (const el of main.querySelectorAll('.card.o, .pc-prog')) {
        const d = declared(el, 'border-top', ctx) || declared(el, 'border-top-color', ctx); const v = d && resolveVars(d.v, varsFor(el, Tt.vars, ctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop(); nUi++;
        const rr = c ? Math.min(ratio(c, effBg(el, Tt.vars, ctx)), ratio(c, effBg(el.parentElement, Tt.vars, ctx))) : 0;
        if (rr < UI) bad.push(`filet d'orientation de ${el.className} ${rr.toFixed(2)} @${width}`);
      }
      for (const el of main.querySelectorAll('.pc-bar > i')) {
        const d = declared(el, 'background-color', ctx), c = colorFromDecl(d, 'bg', varsFor(el, Tt.vars, ctx)), tr = effBg(el.parentElement, Tt.vars, ctx); nUi++;
        if (!c || !c.color || ratio(c.color, tr) < UI) bad.push(`remplissage de la barre ${c && c.color ? ratio(c.color, tr).toFixed(2) : '?'} @${width}`);
      }
      /* contour de focus de tout ce qui se touche */
      /* liens des cartes : le contour est porté par la carte entière (.card.hc) ; champs et cases : bord et halo --focus */
      for (const el of main.querySelectorAll('a[href]:not(.hc a), button, input, .card.hc')) {
        if (hiddenAt(el, width)) continue;
        const fctx = { ...ctx, state: ['focus-visible', 'focus-within', 'focus'] }; const d = declared(el, el.localName === 'input' ? 'box-shadow' : 'outline', fctx); nUi++;
        const v = d && resolveVars(d.v, varsFor(el, Tt.vars, fctx)); const c = v && splitTop(v, ' ').map(parseColor).filter(Boolean).pop();
        const rr = c ? ratio(c, effBg(el.parentElement, Tt.vars, ctx)) : 0;
        if (rr < UI) bad.push(`contour de focus de ${el.className || el.localName} « ${txt(el).slice(0, 16)} » ${rr.toFixed(2)} @${width}`);
      }
    }
    ok(bad.length === 0 && n > 0, `4 ${key} ${label} : ${n} textes ≥ 4,5:1 et ${nUi} bords, filets, pastilles, barres et contours ≥ 3:1 (1280 et 390 px) ; le plus juste : ${worst[1]} ${worst[0].toFixed(2)}:1 ${[...new Set(bad)].slice(0, 5).join(' | ')}`);
  }
}

/* ====================================================================== 5. typographie et mouvement */
{
  const fsz = (el, width) => {
    const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
    let px = 16; const Tt = themeCtx('dark');
    for (const n of chain) { const d = declared(n, 'font-size', { width, scheme: 'dark' }); if (!d) continue; let v = d.p === 'font' ? parseFont(d.v).size : d.v; if (!v || /inherit/.test(v)) continue; v = resolveVars(v, varsFor(n, Tt.vars, { width })); if (KEYWORD_SIZE[v] != null) { px = KEYWORD_SIZE[v]; continue; } try { px = evalLen(v, { width, parent: px, cq: width }); } catch {} }
    return px;
  };
  for (const lang of ['fr', 'en']) for (const r of ROUTES.filter(x => !/^fiche-(?!faux|compte)/.test(x))) {
    const key = `${lang}/${r}`; V.body.innerHTML = PAGES[key];
    const main = V.querySelector('#main'); const ital = [], small = []; let nSerif = 0;
    for (const el of main.querySelectorAll('*')) {
      if (!el.textContent.trim()) continue;
      for (const width of [1280, 390]) {
        const st = (() => { for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const d = declared(n, 'font-style', { width, scheme: 'dark' }); if (d) return d.v.trim(); if (/^(em|i|cite|var|dfn|address)$/i.test(n.localName) && n.textContent.trim()) return 'italic (balise ' + n.localName + ')'; } return 'normal'; })();
        if (!/^normal/.test(st)) ital.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${st}`);
      }
    }
    for (const theme of ['dark', 'light', 'terminal']) {
      const Tt = themeCtx(theme, theme === 'light' ? 'light' : 'dark');
      for (const el of main.querySelectorAll('*')) {
        if (!ownText(el) || el.closest('.sr')) continue;
        for (const width of [320, 390, 768, 1280]) {
          let fam = null;
          for (let n = el; n && n.nodeType === 1 && fam === null; n = n.parentElement) { const d = declared(n, 'font-family', { width, scheme: 'dark' }); if (d) { const v = d.p === 'font' ? parseFont(d.v).family : d.v; if (v && !/inherit/.test(v)) fam = resolveVars(v, varsFor(n, Tt.vars, { width })); } }
          if (!fam || !/Instrument/i.test(fam) || hiddenAt(el, width)) continue;
          nSerif++; const px = fsz(el, width);
          if (px < 22 - .01) small.push(`${el.localName}.${el.className} « ${txt(el).slice(0, 20)} » ${px.toFixed(1)} px @${width}`);
        }
      }
    }
    ok(ital.length === 0, `5 ${key} : aucun texte en italique, à 1280 et 390 px ${[...new Set(ital)].slice(0, 3).join(' | ')}`);
    ok(nSerif > 0 && small.length === 0, `5 ${key} : Instrument Serif jamais sous 22 px (${nSerif} mesures, 320 à 1280 px, Nuit, Jour et Terminal) ${[...new Set(small)].slice(0, 3).join(' | ')}`);
  }
  /* lot 3 de la V3 : pro.css ne porte plus que ces pages et l'impression des fiches (chargée avec elles) : contrôlée en entier */
  const blk = rd('pro.css');
  ok(!/animation|@keyframes|transition/.test(blk.replace(/\/\*[\s\S]*?\*\//g, '')) && /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\*::before,\*::after\{animation:none!important;transition:none!important/.test(rd('style.css').replace(/\s+(?=[{*])/g, '')),
    '5 mouvement : le bloc CSS du lot (pro.css) ne déclare ni animation ni transition ; « réduire les animations » coupe toutes les transitions et animations (style.css)');
  for (const r of ['glossaire', 'debuter']) { const { errors } = await boot(ROOT, 'fr', r, true); await sleep(60); ok(!errors.length, `5 fr #${r} sous « réduire les animations » : rendu sans erreur ${errors.slice(0, 2).join(' | ')}`); }
}

/* ====================================================================== 6. impression */
{
  const P = { width: 794, scheme: 'light', print: true };
  const css = rd('v3/lire.css');   /* lot 5 de la V3 : l'impression A4 des fiches est dans v3/lire.css (plus dans pro.css) */
  ok(/@page\s+mm-a4\s*\{\s*size:\s*A4\s+portrait/.test(css), '6 @page mm-a4 : format A4 portrait déclaré');
  for (const lang of ['fr', 'en']) for (const r of ['fiche-faux-message', 'fiche-compte-pirate']) {
    V.body.innerHTML = PAGES[`${lang}/${r}`];
    const $ = s => V.querySelector(s), shown = s => { const e = $(s); return e && !hiddenAt(e, P.width, true); };
    /* lot F2 : barre du haut, barre latérale et barre du bas sont la coque v2, masquée à l'impression par v2/coque.css (contrôlée plus bas) */
    const gone = ['footer', '.mm-top .crumbs', '.mm-act', '.mm-print'].filter(s => $(s) && !hiddenAt($(s), P.width, true))
      .concat(/@media print \{ \.v3 :is\(\.cc-topbar, \.cc-barre-bas, \.cc-barre-bas__espace, \.cc-tiroir, \.cc-voile, \.cc-pied\)/.test(rd('v3/coque.css')) ? [] : ['coque V3 (v3/coque.css, @media print)']);   /* lot 3 de la V3 : coque V3 */
    /* lot F5 : le chapô de la fiche est .mm-intro (en-tête v2) */
    const kept = ['.mm-ph', '.mm-top h1', '.mm-sub', '.mm-top .mm-intro', '.mm-blocks', '.mm-key', '.mm-pf', '.mm-more', '.mm-u'].filter(s => !shown(s));
    const fiche = $('.mm-fiche'), pg = declared(fiche, 'page', P), ph = declared($('.mm-ph'), 'order', P), top = declared($('.mm-top'), 'flex-direction', P);
    const black = ['.mm-top h1', '.mm-items li', '.mm-key', '.mm-pf'].every(s => { const d = declared($(s), 'color', P); return d && /^#000/.test(d.v); });
    const scr = !hiddenAt($('.mm-ph'), 1280) || !hiddenAt($('.mm-u'), 1280) || hiddenAt($('.mm-act'), 1280);
    ok(!gone.length && !kept.length && pg && pg.v === 'mm-a4' && ph && +ph.v < 0 && top && /column/.test(top.v) && black && !scr,
      `6 ${lang} #${r} à l'impression : en-tête, pied, barre basse, fil d'Ariane et bouton d'impression masqués ; nom du site et adresse en tête (order ${ph && ph.v}), titre, blocs, « À retenir », liens avec leur adresse et note imprimés ; page A4, noir sur blanc ; à l'écran, en-tête imprimé et adresses masqués ${gone.join(' ')} ${kept.join(' ')}`);
  }
  for (const lang of ['fr', 'en']) {
    V.body.innerHTML = PAGES[`${lang}/debuter`];
    const hid = ['.pc-side', '.pc-check'].every(s => [...V.querySelectorAll(s)].every(e => hiddenAt(e, 794, true)));
    V.body.innerHTML = PAGES[`${lang}/glossaire`];
    const hid2 = ['.gl-idx', '.gl-tools'].every(s => hiddenAt(V.querySelector(s), 794, true)) && !hiddenAt(V.querySelector('.gl-g'), 794, true);
    ok(hid && hid2, `6 ${lang} impression du parcours (progression et cases masquées) et du glossaire (index et recherche masqués, termes imprimés)`);
  }
}

/* ====================================================================== 7. pages statiques */
for (const lang of ['fr', 'en']) {
  const D0 = DATA[lang], W = WORD[lang];
  for (const r of ['debuter', 'glossaire', ...D0.sheets]) {
    const f = path.join(ROOT, lang, r, 'index.html');
    if (!fs.existsSync(f)) { ok(false, `7 ${lang}/${r}/index.html absent`); continue; }
    const s = fs.readFileSync(f, 'utf8'), d = new JSDOM(s).window.document, main = d.querySelector('#main'), ph = main.querySelector('.ph');
    const scripts = [...d.querySelectorAll('script')].filter(x => !/theme\.js/.test(x.getAttribute('src') || '') && x.getAttribute('type') !== 'application/ld+json');
    const o = ORIENT_OF(r);
    /* lot F4 : #debuter a l'en-tête v2 (fil d'Ariane, surtitre, h1, chapô) au lieu de .ph */
    /* lot F5 : le glossaire et les fiches ont l'en-tête v2 de Lire (.c-ar-hd : fil d'Ariane, h1, chapô) */
    const v2l = (r === 'glossaire' || r.startsWith('fiche-')) && main.querySelector('.c-ar-hd');
    const v2h = r === 'debuter' && main.querySelector('.c-pc-hd'), okHead = v2l ? v2l.querySelector('nav.crumbs') && txt(v2l.querySelector('h1')) && txt(v2l.querySelector('.c-ar-chapo')) : v2h ? v2h.querySelector('nav.crumbs') && txt(v2h.querySelector('.c-pc-k')) && txt(v2h.querySelector('.c-pc-l')) : ph && ph.querySelector('nav.crumbs') && txt(ph.querySelector('.kick .otag b')) === W[o] && txt(ph.querySelector('.lead'));
    ok(d.querySelectorAll('h1').length === 1 && okHead
      && !main.querySelector('input, select, button, textarea, [role="status"], [role="progressbar"], .pc-side, .is-cur, .gl-tools') && !scripts.length && !d.querySelector('#main [style]') && !/Vous êtes ici|You are here/.test(main.textContent),
      `7 ${lang}/${r}/ (sans JavaScript) : un h1, en-tête commun${r === 'debuter' || v2l ? ' (v2)' : ` avec « ${W[o]} »`}, ni champ, ni bouton, ni progression, ni script de page`);
    if (r === 'debuter') ok(main.querySelectorAll('.pc-step').length === D0.steps.length && [...main.querySelectorAll('.pc-res a')].every(a => /^\.\.\/[a-z0-9-]+\/$/.test(a.getAttribute('href'))), `7 ${lang}/debuter/ : ${D0.steps.length} étapes, ressources en liens statiques`);
    if (r === 'glossaire') ok(main.querySelectorAll('.gl-e[id^="gl-"]').length === D0.terms && main.querySelector('.gl-idx a[href^="#gl-l-"]'), `7 ${lang}/glossaire/ : ${main.querySelectorAll('.gl-e').length} termes ancrés, index des lettres`);
    if (r === 'fiches') ok(D0.sheets.every(id => main.querySelector(`.mm-list a[href="../${id}/"]`)) && main.querySelectorAll('.mm-list > li.card').length === D0.sheets.length, `7 ${lang}/fiches/ : ${D0.sheets.length} cartes vers les pages statiques des fiches`);
    if (r.startsWith('fiche-')) ok((v2l || ph).querySelector('a[href="../fiches/"]') && main.querySelector('.mm-blocks .mm-items li') && main.querySelector('.mm-key') && main.querySelector('.mm-ph'), `7 ${lang}/${r}/ : fil d'Ariane vers les fiches statiques, blocs, « À retenir », en-tête imprimé`);
    /* lot 4 de la V3 : l'univers Comprendre a sa page statique (../comprendre/) */
    ok(d.querySelector('header .cc-nav a[href*="#comprendre"], header .cc-nav a[href="../comprendre/"]') && d.querySelector('footer a[href="../debuter/"]') && d.querySelector('footer a[href="../glossaire/"]') && d.querySelector('footer a[href="../fiches/"]'), `7 ${lang}/${r}/ : en-tête vers l'univers Comprendre, pied vers les pages statiques Débuter, Glossaire, Fiches (lot 3 de la V3)`);
  }
}
const sm = rd('sitemap.xml');
ok(['fr', 'en'].every(l => ['debuter', 'glossaire', 'fiches', ...DATA.fr.sheets].every(r => sm.includes(`/${l}/${r}/</loc>`))), '7 sitemap.xml : parcours, glossaire, fiches et les 6 fiches, en FR et EN');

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
  /* avant le lot (main 5710cef, même méthode) : accueil 153 719 (= 153 174 par /home/claude/qa/poids.sh), CSS 28 174 ;
     #debuter et #a-propos = accueil ; #glossaire + glossaire.js et ses termes ; #fiches et #fiche-… + memo.js ; #contact et pages légales + pro.js */
  const BEFORE = { home: 153719, css: 28174, debuter: { fr: 153719, en: 185050 }, 'a-propos': { fr: 153719, en: 185050 }, glossaire: { fr: 167167, en: 197917 }, fiches: { fr: 164050, en: 195381 }, fiche: { fr: 164050, en: 195381 }, pro: { fr: 165757, en: 197088 } };
  /* lot F2 : la coque v2 (v2/tokens.css, v2/coque.css) remplace l'ancien en-tête et la recherche chargée d'emblée ; elle est comptée dans le poids total de l'accueil (et contrôlée par qa/f2-check.mjs), ce budget ne porte plus que sur l'ancien CSS */
  const cssOld = css.filter(f => !f.startsWith('v2/')).reduce((t, f) => t + gz(f), 0);
  ok(cssOld <= BEFORE.css, `8 CSS (ancien système) chargé sur l'accueil : ${cssOld} o gzip ≤ ${BEFORE.css} (avant le lot)`);
  ok(home <= BEFORE.home, `8 accueil (HTML + scripts non différés + CSS) : ${home} o gzip ≤ ${BEFORE.home} (avant le lot)`);
  for (const r of ROUTES) for (const l of ['fr', 'en']) { const b = (BEFORE[r] || BEFORE[r.startsWith('fiche-') ? 'fiche' : 'pro'])[l], v = open(r, l); ok(v <= b, `8 ouverture de #${r} en ${l} : ${v} o gzip ≤ ${b} (avant le lot)`); }
}

/* ====================================================================== 9. sans offre, CSP, stockage local */
{
  let diff = null;
  try { diff = execFileSync('git', ['-C', ROOT, 'diff', '-U0', BASE, '--', '.', ':(exclude)fr', ':(exclude)en', ':(exclude)qa', ':(exclude)tests', ':(exclude)apercu', ':(exclude)sitemap.xml', ':(exclude)feed.xml', ':(exclude)feed-en.xml'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { diff = null; }
  if (diff === null) note(`9 historique git (main ${BASE}) indisponible : contrôle « sans offre » des lignes ajoutées non fait`);
  else {
    const added = diff.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++'));
    /* lot R8 : une ligne déplacée telle quelle d'un fichier à un autre (textes d'outils sortis d'ui-text.js) n'est pas une ligne nouvelle */
    const rem = diff.split('\n').filter(l => l.startsWith('-') && !l.startsWith('---')).map(l => l.slice(1)).join('\n');
    const bad = added.filter(l => OFFER.test(l) && !rem.includes(l.slice(1).trim().replace(/,$/, '')));
    ok(added.length > 0 && bad.length === 0, `9 ${added.length} lignes ajoutées depuis ${BASE} (code et textes) : aucune ne parle de tarif, prix, €, $ chiffré, offre ou services ${bad.slice(0, 2).join(' | ')}`);
    const csp = s => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(s || '') || [])[1];
    let h0 = null; try { h0 = execFileSync('git', ['-C', ROOT, 'show', `${BASE}:index.html`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
    ok(h0 && csp(h0) === csp(html), '9 CSP de index.html identique à main ' + BASE);
  }
  if (baseDir) {
    const keysIn = dir => new Set(fs.readdirSync(dir).filter(f => f.endsWith('.js')).flatMap(f => [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)].map(m => m[1])));
    const k0 = keysIn(baseDir), k1 = keysIn(ROOT), extra = [...k1].filter(k => !k0.has(k) && !(['cyber-nav', 'cyber-hygiene', 'cyber-recup', 'cyber-menu', 'cyber-lumi', 'cyber-faisceau', 'cyber-crise', 'cyber-morpion-4', 'cyber-cassecode-5', 'cyber-memoire-chrono' /* phase 4, jeux (P4-25) : records des nouveaux modes */, 'cyber-bits-masque', 'cyber-maison' /* phase 6 : record de Ma maison numérique (qa/p6-maison-check.mjs) */].includes(k) && new RegExp(`'${k}': '`).test(fs.readFileSync(path.join(ROOT, 'pro.js'), 'utf8'))));   /* lot F6 : cyber-hygiene et cyber-recup, déclarées dans la page Confidentialité ; partie 4 de la phase 3 : cyber-lumi, cyber-faisceau, cyber-crise, décrites aussi */   /* lot F2 : cyber-nav (barre latérale repliée, sujet), versionnée et décrite dans la page Confidentialité */
    ok(!extra.length, `9 clés localStorage : aucune nouvelle (${k1.size} noms « cyber-… » dans le code, tous déjà présents à ${BASE}) ${extra.join(' ')}`);
    fs.rmSync(baseDir, { recursive: true, force: true });
  }
}

console.log(fail ? `${fail} ÉCHEC(S)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
