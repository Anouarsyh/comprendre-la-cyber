/* Aide commune aux contrôles adaptés au lot 3 de la refonte V3 (V3-10) : les jetons v2 (v2/tokens.css) et v1 (tokens.css)
   sont devenus des alias vers v3/tokens.css. v2Env(thème, univers) rend la table des propriétés personnalisées vue par une zone
   .v2 : jetons V3 (clair ou sombre, univers Comprendre ou Pratiquer) puis alias v2 ; les var() se résolvent dans cette table.
   Thème : 'light' | 'clair' | 'dark' | 'sombre'. Univers : 'comprendre' (ou l'ancien 'principal', 'violet') | 'pratiquer'
   (ou l'ancien 'pratique', 'teal'). */
import { ROOT } from './site.mjs';
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');
const decls = rule => { const o = {}; for (let i = 0; i < rule.style.length; i++) { const k = rule.style[i]; o[k] = rule.style.getPropertyValue(k).trim(); } return o; };
let B = null;
function blocks() {
  if (B) return B;
  B = { base: {}, dark: {}, comprendre: {}, pratiquer: {}, v2: {}, v1: {} };
  for (const r of cssom.parse(fs.readFileSync(path.join(ROOT, 'v3/tokens.css'), 'utf8')).cssRules) if (r.type === 1) {
    const s = r.selectorText.replace(/\s+/g, ' ').trim();
    if (s === ':root, .v3') B.base = decls(r); else if (/data-theme="dark"/.test(s)) B.dark = decls(r);
    else if (/data-univers="comprendre"/.test(s)) B.comprendre = decls(r); else if (/data-univers="pratiquer"/.test(s)) B.pratiquer = decls(r);
  }
  for (const r of cssom.parse(fs.readFileSync(path.join(ROOT, 'v2/tokens.css'), 'utf8')).cssRules) if (r.type === 1 && r.selectorText.trim() === '.v2') B.v2 = decls(r);
  for (const r of cssom.parse(fs.readFileSync(path.join(ROOT, 'tokens.css'), 'utf8')).cssRules) if (r.type === 1 && r.selectorText.trim() === ':root') B.v1 = decls(r);
  return B;
}
export function v2Env(th = 'light', sp = 'comprendre') {
  const b = blocks(), dark = /^(dark|sombre|terminal)$/.test(th), prat = /^(pratiquer|pratique|teal)$/.test(sp);
  return Object.assign({}, b.base, dark ? b.dark : {}, prat ? b.pratiquer : b.comprendre, b.v1, b.v2);
}
export function resolveVar(E, v, n = 0) {
  return String(v).replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (m, k, fb) => n > 20 ? m : resolveVar(E, E[k] !== undefined ? E[k] : (fb !== undefined ? fb.trim() : 'MANQUANT(' + k + ')'), n + 1));
}
