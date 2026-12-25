/* Contrôle du lot 2 de la refonte V3 (fondations visuelles : v3/tokens.css, v3/base.css, v3/components.css, v3/motion.js, #kit-v3).
   Usage : node qa/v3-tokens-check.mjs <dossier du site>
   1. tokens.css : blocs clair (.v3), sombre (dark + terminal), auto-sombre (@media prefers-color-scheme: dark), univers
      Comprendre et Pratiquer, mouvement réduit ; le sombre et l'auto-sombre déclarent exactement les mêmes valeurs ;
      le sombre ne crée aucun jeton absent du clair
   2. contrastes WCAG 2.x de TOUTES les paires déclarées (lignes « @contraste A / B seuil » de qa/v3-contrastes.txt depuis le lot 4), calculés sur les
      valeurs du fichier (var() résolues, couleurs translucides composées sur --bg), en clair, en sombre et en auto-sombre,
      dans l'univers Comprendre et dans l'univers Pratiquer
   3. mouvement : jetons de durée et de courbe présents ; sous prefers-reduced-motion toutes les durées valent 0 et le
      déplacement 0 ; base.css et components.css ont un bloc prefers-reduced-motion ; motion.js lit prefers-reduced-motion,
      emploie document.startViewTransition avec un repli et IntersectionObserver avec un repli
   4. aucune URL externe dans v3/ (http, https, //hôte, @import), aucune police externe ; polices du dépôt présentes
   5. isolation : chaque règle de v3/*.css vise .v3, une classe cc- / kit3- ou html[data-vt] (rien ne touche les pages
      actuelles) ; toute var(--…) employée dans v3/ existe dans tokens.css ; aucune couleur écrite hors de tokens.css
      (sauf impression et couleurs forcées) ; aucun attribut style ni script en ligne dans kit.js et motion.js
   6. #kit-v3 (FR et EN) rendu dans jsdom par le vrai chargement à la demande : aucune erreur JS, un h1, deux cadres
      (clair, sombre), feuilles V3 et motion.js chargées, aucune requête hors du site. Lot 3 (V3-10) : le socle V3 est
      désormais chargé par l'accueil comme par toute page ; tokens.css est aussi déclaré sur :root et [data-univers]
   7. aucun service, prix, traceur, « AYS » ni mention d'employeur dans v3/
   NE MESURE PAS : le rendu réel (polices, mise en page, animations), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);

/* ====================================================================== 1. blocs de tokens.css */
const TOK = rd('v3/tokens.css');
function decls(rule) { const o = {}; for (let i = 0; i < rule.style.length; i++) { const k = rule.style[i]; o[k] = rule.style.getPropertyValue(k).trim(); } return o; }
const B = { base: null, dark: null, auto: null, comprendre: null, pratiquer: null, reduce: null, contrast: null };
let darkSel = '';
for (const r of cssom.parse(TOK).cssRules) {
  if (r.type === 1) {
    const s = r.selectorText.replace(/\s+/g, ' ').trim();
    if (s === '.v3' || s === ':root, .v3') B.base = decls(r);   /* lot 3 : déclaré aussi sur :root (coque branchée sur tout le site) */
    else if (/data-theme="dark"/.test(s)) { B.dark = decls(r); darkSel = s; }
    else if (/data-univers="comprendre"/.test(s)) B.comprendre = decls(r);
    else if (/data-univers="pratiquer"/.test(s)) B.pratiquer = decls(r);
  } else if (r.type === 4) {
    const m = r.media.mediaText;
    if (/prefers-color-scheme:\s*dark/.test(m)) B.auto = decls(r.cssRules[0]);
    else if (/prefers-reduced-motion/.test(m)) B.reduce = decls(r.cssRules[0]);
    else if (/prefers-contrast/.test(m)) B.contrast = decls(r.cssRules[0]);
  }
}
ok(Object.entries(B).every(([, v]) => v), `1 tokens.css : blocs clair, sombre, auto-sombre, Comprendre, Pratiquer, mouvement réduit et contraste renforcé trouvés (${Object.entries(B).filter(([, v]) => !v).map(([k]) => k).join(', ') || 'tous'})`);
ok(/terminal/.test(darkSel), '1 une valeur « terminal » encore enregistrée prend le thème sombre (P-1)');
const same = JSON.stringify(Object.entries(B.dark || {}).sort()) === JSON.stringify(Object.entries(B.auto || {}).sort());
ok(same, `1 auto-sombre = sombre, jeton par jeton (${Object.keys(B.dark || {}).length} déclarations)`);
const extra = Object.keys(B.dark || {}).filter(k => k !== 'color-scheme' && !(k in (B.base || {})));
ok(!extra.length, `1 le sombre ne crée aucun jeton absent du clair ${extra.join(', ')}`);

/* ====================================================================== 2. contrastes */
function env(theme, univers) { return Object.assign({}, B.base, theme === 'clair' ? {} : theme === 'sombre' ? B.dark : B.auto, univers === 'pratiquer' ? B.pratiquer : B.comprendre); }
function resolve(E, v, depth = 0) {
  if (depth > 20) throw new Error('boucle de var()');
  return v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (m, n, fb) => E[n] !== undefined ? resolve(E, E[n], depth + 1) : (fb !== undefined ? fb.trim() : 'MANQUANT(' + n + ')'));
}
function color(s) {
  s = s.trim(); let m;
  if ((m = /^#([0-9a-f]{6})$/i.exec(s))) return [...[0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)), 1];
  if ((m = /^#([0-9a-f]{3})$/i.exec(s))) return [...[...m[1]].map(c => parseInt(c + c, 16)), 1];
  if ((m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[\/,]\s*([\d.]+%?))?\s*\)$/i.exec(s))) { const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]; return [+m[1], +m[2], +m[3], a]; }
  return null;
}
const over = (fg, bg) => fg[3] >= 1 ? fg : [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1);
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* lot 4 de la V3 (V3-22) : la liste des paires a quitté v3/tokens.css (servi à chaque visite) pour qa/v3-contrastes.txt */
const PAIRS = [...rd('qa/v3-contrastes.txt').matchAll(/@contraste\s+(--[\w-]+)\s*\/\s*(--[\w-]+)\s+([\d.]+)/g)].map(m => [m[1], m[2], +m[3]]);
ok(PAIRS.length >= 40 && !/@contraste/.test(TOK), `2 ${PAIRS.length} paires de contraste déclarées dans qa/v3-contrastes.txt (plus dans tokens.css)`);
const rows = [], bad = [];
for (const th of ['clair', 'sombre', 'auto-sombre']) for (const u of ['comprendre', 'pratiquer']) {
  const E = env(th, u), page = color(resolve(E, E['--bg']));
  for (const [f, b, min] of PAIRS) {
    const bv = color(resolve(E, `var(${b})`)), fv = color(resolve(E, `var(${f})`));
    if (!bv || !fv || !page) { bad.push(`${th}/${u} ${f} sur ${b} : valeur illisible`); continue; }
    const bg = over(bv, page), fg = over(fv, bg), r = ratio(fg, bg);
    if (r < min) bad.push(`${th}/${u} ${f} sur ${b} ${r.toFixed(2)} < ${min}`);
    rows.push([th, u, f, b, r, min]);
  }
}
ok(!bad.length, `2 ${rows.length} contrastes calculés (3 thèmes × 2 univers × ${PAIRS.length} paires), tous au seuil AA ${bad.slice(0, 12).join(' | ')}`);
const KEY = [['--text', '--bg'], ['--text-2', '--bg'], ['--text-3', '--bg-creux'], ['--u-accent-texte', '--bg'], ['--u-accent-texte', '--u-surface'], ['--on-accent', '--u-accent'], ['--line-strong', '--surface'], ['--focus', '--bg']];
for (const th of ['clair', 'sombre']) for (const u of ['comprendre', 'pratiquer'])
  note(`2 ${th}/${u} : ` + KEY.map(([f, b]) => { const r = rows.find(x => x[0] === th && x[1] === u && x[2] === f && x[3] === b); return r ? `${f.slice(2)}/${b.slice(2)} ${r[4].toFixed(2)}` : `${f}/${b} ?`; }).join(' · '));
{ /* la palette de départ de la mission, telle quelle */
  const E = env('clair', 'comprendre');
  note(`2 palette de départ : bleu ${E['--bleu']} sur ivoire ${E['--bg']} ${ratio(color(E['--bleu']), color(E['--bg'])).toFixed(2)} (texte réservé à --bleu-texte ${E['--bleu-texte']} : ${ratio(color(E['--bleu-texte']), color(E['--bg'])).toFixed(2)}) ; encre sur ivoire ${ratio(color(E['--text']), color(E['--bg'])).toFixed(2)}`);
}

/* ====================================================================== 3. mouvement */
const DUR = ['--d-micro', '--d-court', '--d-moyen', '--d-entree', '--d-decalage'], EASE = ['--ease-sortie', '--ease-entree', '--ease-standard'];
ok(DUR.every(k => /^\d+ms$/.test(B.base[k] || '')) && EASE.every(k => /^cubic-bezier\(/.test(B.base[k] || '')) && /^\d+px$/.test(B.base['--deplacement'] || ''),
  `3 jetons de mouvement : ${DUR.map(k => k + ' ' + B.base[k]).join(', ')} ; ${EASE.length} courbes ; déplacement ${B.base['--deplacement']}`);
ok(DUR.every(k => /^0(ms|s)?$/.test(B.reduce[k] || '')) && /^0(px)?$/.test(B.reduce['--deplacement'] || ''), '3 mouvement réduit : toutes les durées à 0, déplacement à 0');
ok(DUR.every(k => +B.base[k].replace('ms', '') <= 600), '3 aucune durée au-delà de 600 ms');
const BASE = rd('v3/base.css'), COMP = rd('v3/components.css') + '\n' + rd('v3/components-plus.css'), /* lot 4 de la V3 (V3-22) : composants rares dans components-plus.css */ MOT = rd('v3/motion.js'), KIT = rd('v3/kit.js'), KCSS = rd('v3/kit.css');
ok(/prefers-reduced-motion:\s*reduce/.test(BASE) && /prefers-reduced-motion:\s*reduce/.test(COMP), '3 base.css et components.css : bloc prefers-reduced-motion');
ok(/prefers-reduced-motion: reduce/.test(MOT) && /startViewTransition/.test(MOT) && /typeof document\.startViewTransition === 'function'/.test(MOT) && /IntersectionObserver/.test(MOT) && /typeof window\.IntersectionObserver !== 'function'/.test(MOT),
  '3 motion.js : mouvement réduit lu, View Transitions avec repli, IntersectionObserver avec repli');
const anims = [...COMP.matchAll(/animation:\s*[^;]*?\binfinite\b/g)].length + [...BASE.matchAll(/\binfinite\b/g)].length;
ok(!anims, `3 aucune animation infinie (${anims})`);
const kf = [...COMP.matchAll(/@keyframes\s+([\w-]+)\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g)];
const badKf = kf.filter(([, n, body]) => [...body.matchAll(/([\w-]+)\s*:/g)].map(m => m[1]).some(p => !['opacity', 'transform', 'stroke-dashoffset', 'clip-path'].includes(p))).map(m => m[1]);
ok(kf.length >= 8 && !badKf.length, `3 ${kf.length} animations, seulement transform / opacity (et tracé de trait, découpe d'univers) ${badKf.join(', ')}`);

/* ====================================================================== 4. URL externes, polices */
/* phase 3, partie 3 (P3-11) : sous-dossier v3/usages/ (textes de chaque outil) parcouru aussi ; contrôle adapté */
const V3 = (function ls(d) { return fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? ls(d + '/' + e.name) : [d + '/' + e.name]); })('v3');
const ext = V3.filter(f => { const s = rd(f).replace(/\/\*[\s\S]*?\*\//g, ''); return /https?:\/\/|url\(\s*["']?\/\/|@import|src=["']\/\//i.test(s); });
ok(!ext.length, `4 aucune URL externe ni @import dans v3/ (${V3.length} fichiers) ${ext.join(', ')}`);
const fonts = [...BASE.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/["']/g, ''));
ok(fonts.length === 2 && fonts.every(u => u.startsWith('../fonts/') && fs.existsSync(path.join(ROOT, 'v3', u))), `4 polices du dépôt seulement : ${fonts.join(', ')}`);
ok(!/font-family:[^;]*(JetBrains|Roboto Mono|Fira)/.test(BASE + COMP + TOK) && /--font-mono:\s*ui-monospace/.test(TOK), '4 mono du système pour le technique (aucun fichier de police mono)');

/* ====================================================================== 5. isolation, jetons, couleurs */
const outScope = [], colours = [];
/* découpe d'une liste de sélecteurs aux virgules de premier niveau (pas dans :is(), :where()…) */
const splitTop = sel => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } return out.concat(cur.trim()).filter(Boolean); };
for (const f of ['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/components-plus.css', 'v3/kit.css']) {
  (function walk(list, media) {
    for (const r of list) {
      if (r.type === 4) { walk(r.cssRules, media + ' ' + r.media.mediaText); continue; }
      if (r.type === 12) { walk(r.cssRules, media); continue; }
      if (r.type !== 1) continue;
      for (const sel of splitTop(r.selectorText)) if (!/^(:is\(\[data-theme[^)]*\)\s+)?\.v3\b|^\[data-theme="auto"\] \.v3\b|^html\[data-vt/.test(sel) && !(f === 'v3/tokens.css' && /^(:root\b|\[data-univers="\w+"\]$|:where\(\[data-univers="\w+"\]\) \.v3:not\(\[data-univers\]\)$)/.test(sel))) outScope.push(`${f} ${sel}`);
      if (f !== 'v3/tokens.css' && !/print|forced-colors/.test(media)) for (let i = 0; i < r.style.length; i++) { const k = r.style[i], v = r.style.getPropertyValue(k); if (!k.startsWith('--') && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v)) colours.push(`${f} ${r.selectorText} ${k}: ${v}`); }
    }
  })(cssom.parse(rd(f)).cssRules, '');
}
ok(!outScope.length, `5 toutes les règles de v3/*.css visent .v3 (ou html[data-vt]) ; tokens.css aussi :root et [data-univers] (jetons seulement, lot 3) ${outScope.slice(0, 6).join(' | ')}`);
ok(!colours.length, `5 aucune couleur écrite hors de tokens.css (hors impression et couleurs forcées) ${colours.slice(0, 6).join(' | ')}`);
const defined = new Set([...TOK.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
const local = new Set([...(BASE + COMP + KCSS).matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));   // variables locales de composant (--btn-bg, --i…)
/* var(--x, repli) : paramètre facultatif d'un composant (--i, --v, --long), toujours avec une valeur de repli */
const used = new Set([...(BASE + COMP + KCSS + KIT).matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map(m => m[1]));
const missing = [...used].filter(v => !defined.has(v) && !local.has(v));
ok(!missing.length, `5 ${used.size} var(--…) employées dans v3/, toutes définies ${missing.join(', ')}`);
ok(!/\sstyle=|\.style\.|setAttribute\(\s*'style'/.test(KIT + MOT) && !/<script/i.test(KIT), '5 kit.js et motion.js : aucun attribut style, aucun script en ligne');

/* ====================================================================== 6. #kit-v3 dans jsdom */
const idx = rd('index.html');
const ORIGIN = 'https://kit.local/';
/* lot 3 : le socle V3 (tokens, base, composants, coque, motion.js) est chargé par toutes les pages ; #kit-v3 n'ajoute que sa vitrine */
/* lot 4 : la vitrine charge aussi les composants rares (v3/components-plus.css, V3-22) */
ok(/<script src="v3\/kit\.js\?v=\d+" type="text\/x-lazy" data-routes="kit-v3" data-css="v3\/components-plus\.css v3\/kit\.css" data-ready="CY\.KIT3"><\/script>/.test(idx)
  && ['tokens', 'base', 'components', 'coque'].every(f => new RegExp(`<link rel="stylesheet" href="v3/${f}\\.css\\?v=\\d+">`).test(idx)) && /<script src="v3\/motion\.js\?v=\d+"><\/script>/.test(idx), '6 index.html : socle V3 chargé au démarrage (lot 3), vitrine #kit-v3 seule à la demande');
async function boot(lang, hash) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(200);
  return { w, d, errors, net };
}
for (const lang of ['fr', 'en']) {
  const H = await boot(lang, 'accueil');
  ok(['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/coque.css', 'v3/motion.js'].every(f => H.net.some(u => u.startsWith('local ' + f))) && !H.net.some(u => /v3\/kit/.test(u)), `6 ${lang} accueil : socle V3 chargé (lot 3), rien de la vitrine`);
  H.w.close();
  const K = await boot(lang, 'kit-v3'), d = K.d, main = d.getElementById('main');
  const frames = [...d.querySelectorAll('#kit3 .v3.kit3-cadre')].map(f => f.getAttribute('data-theme'));
  const loaded = ['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/components-plus.css', 'v3/kit.css', 'v3/motion.js', 'v3/kit.js'].filter(f => K.net.some(u => u.startsWith('local ' + f)));
  ok(!K.errors.length && main.querySelectorAll('h1').length === 1 && frames.join() === 'light,dark' && loaded.length === 7 && K.w.CYMotion && typeof K.w.CYMotion.transition === 'function',
    `6 ${lang} #kit-v3 : ${K.errors.length} erreur JS, ${main.querySelectorAll('h1').length} h1, cadres ${frames.join(' + ')}, ${loaded.length}/7 fichiers V3 chargés, CYMotion exposé ${K.errors.slice(0, 3).join(' | ')}`);
  const comp = ['.cc-btn--primaire', '.cc-btn--secondaire', '.cc-btn--discret', '.cc-btn--danger', '.cc-btn[aria-busy="true"]', '.cc-btn:disabled', '.cc-input[aria-invalid="true"]', '.cc-segment', '.cc-choix',
    '.cc-card-edito', '.cc-card-outil', '.cc-card-jeu', '.cc-topbar', '.cc-panneau', '.cc-menu', '.cc-tiroir', '.cc-modale', '.cc-tip', '.cc-notice--erreur', '.cc-toast', '.cc-tabs', '.cc-filtre', '.cc-ariane', '.cc-lecture', '.cc-etapes', '.cc-verdict', '.cc-details', '.cc-fiche', '.cc-objectifs', '.cc-toc', '.cc-essentiel', '.cc-essayez', '.cc-pager', '.cc-vide', '.cc-chargement', '.cc-entree'];
  const absent = comp.filter(s => d.querySelectorAll('#kit3 .kit3-cadre ' + s).length < 2);
  ok(!absent.length, `6 ${lang} #kit-v3 : ${comp.length} composants présents dans chaque cadre ${absent.join(', ')}`);
  const tabs = d.querySelectorAll('.kit3-cadre[data-theme="light"] [role="tab"]');
  tabs[0].dispatchEvent(new K.w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await sleep(20);
  ok(tabs[1].getAttribute('aria-selected') === 'true' && !d.getElementById(tabs[1].getAttribute('aria-controls')).hidden, `6 ${lang} onglets au clavier (flèche droite)`);
  const ext2 = K.net.filter(u => !u.startsWith('local '));
  ok(!ext2.length, `6 ${lang} aucune requête hors du site ${ext2.join(', ')}`);
  ok(!d.querySelector('#mainnav a[href="#kit-v3"], #foot-cols a[href="#kit-v3"]'), `6 ${lang} #kit-v3 liée depuis aucun menu`);
  K.w.close();
}

/* ====================================================================== 7. contenu */
const ALL = V3.map(rd).join('\n');
ok(!/\bAYS\b/.test(ALL) && !/\d+[,.]\d{2}\s*(\$|€)|\b(tarif|prix|price|offre|devis)\b/i.test(ALL) && !/google-analytics|gtag\(|matomo|plausible|hotjar|sendBeacon\(/i.test(ALL) && !/employeur|employer/i.test(ALL),
  '7 v3/ : ni « AYS », ni prix, ni offre, ni traceur, ni mention d’employeur');
ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(KIT + MOT), '7 kit.js et motion.js : aucun stockage');

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
