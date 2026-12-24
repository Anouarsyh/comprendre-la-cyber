/* Contrôle du lot F1 de la refonte (socle du nouveau système de design : v2/tokens.css, v2/composants.css, page #kit).
   Usage : node qa/f1-check.mjs <dossier du site>
   1. contrastes WCAG 2.x des jetons, calculés sur les valeurs de v2/tokens.css (aucune valeur recopiée ici), thème clair
      et thème sombre, espace principal (violet) et espace pratique (sarcelle) : textes ≥ 4,5:1, bordures de champ, focus
      et repères ≥ 3:1 ; les couleurs translucides sont composées sur leur fond réel (surface et page)
   2. jetons : 9 tailles de police exactement, 4 élévations (aucune + 3 ombres), rayons 12 et 8 px séparés, grille de 8 px,
      dégradés avec couleur unie de secours ; tokens.css ne déclare que des propriétés --… (et color-scheme) ;
      le thème sombre ne crée aucun jeton absent du clair ; toute var(--…) des fichiers v2 existe
   3. aucune valeur hors jeton dans les NOUVEAUX fichiers v2 (CSS hors tokens.css, et kit.js) : couleur, taille de police,
      rayon, ombre, marge / retrait / écart ; kit.js sans attribut style ni couleur écrite
   4. composants isolés : toutes les règles de v2/*.css visent .v2 ou une classe c-… / kit-… (rien ne touche les pages actuelles)
   5. thème : clair au premier affichage sans choix (index.html, 404.html, pages statiques, theme.js, app.js) ; Clair /
      Sombre / Auto / Terminal mémorisés dans cyber-theme et appliqués avant l'affichage par theme.js (externe, en tête)
   6. #kit (FR et EN) rendu dans jsdom par le vrai chargement à la demande (lazy.js charge kit.js et ses 3 feuilles) : aucune
      erreur JS, un h1, deux cadres (clair, sombre) dont les jetons valent ceux de tokens.css, tous les composants présents,
      onglets au clavier, choix du thème du site enregistré ; aucune requête hors du site ; #kit absent de l'accueil,
      de la navigation et du plan du site
   7. polices : JetBrains Mono retirée (fichier, @font-face, mentions), mono du système ; Inter et Instrument Serif gardées
   8. poids (gzip niveau 9) des fichiers chargés au premier affichage de l'accueil (index.html, scripts non différés,
      feuilles, polices préchargées) ≤ celui de main 22bb453 (historique git ; sinon valeur notée ci-dessous)
   9. CSP inchangée (index, 404), aucune nouvelle clé localStorage, aucun service, prix, traceur ni employeur ajouté
   NE MESURE PAS : le rendu réel (mise en page, polices, dégradés), le flash de thème dans un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = '22bb453';
/* poids de l'accueil à 22bb453, même méthode (section 8), si l'historique git manque (intégration continue sans historique) */
const BEFORE_FALLBACK = { code: 130703, fonts: 69400 };
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);

/* ====================================================================== lecture des jetons */
const TOK = rd('v2/tokens.css');
const sheetOf = text => cssom.parse(text);
function decls(rule) { const o = {}; for (let i = 0; i < rule.style.length; i++) { const k = rule.style[i]; o[k] = rule.style.getPropertyValue(k).trim(); } return o; }
const blocks = { base: null, dark: null, pratique: null, principal: null, reduce: null };
const allTokRules = [];
for (const r of sheetOf(TOK).cssRules) {
  if (r.type === 1) {
    const s = r.selectorText.replace(/\s+/g, ' ').trim(); allTokRules.push([s, decls(r)]);
    if (s === '.v2') blocks.base = decls(r);
    else if (/data-theme="dark"/.test(s)) blocks.dark = decls(r);
    else if (/data-space="pratique"/.test(s)) blocks.pratique = decls(r);
    else if (/data-space="principal"/.test(s)) blocks.principal = decls(r);
  } else if (r.type === 4) { for (const x of r.cssRules) allTokRules.push([x.selectorText, decls(x)]); if (/reduced-motion/.test(r.media.mediaText)) blocks.reduce = decls(r.cssRules[0]); }
}
ok(blocks.base && blocks.dark && blocks.pratique && blocks.principal, '2 tokens.css : blocs clair (.v2), sombre, espace pratique et espace principal trouvés');
/* valeurs d'un jeton dans un contexte (thème + espace), var() résolues */
function env(theme, space) { return Object.assign({}, blocks.base, theme === 'dark' ? blocks.dark : {}, space === 'pratique' ? blocks.pratique : {}); }
function resolve(E, v, depth = 0) {
  if (depth > 20) throw new Error('boucle de var()');
  return v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (m, n, fb) => E[n] !== undefined ? resolve(E, E[n], depth + 1) : (fb !== undefined ? fb.trim() : 'MANQUANT(' + n + ')'));
}
/* couleurs */
function parseColor(s) {
  s = s.trim();
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/i.exec(s);
  if (m) { let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return [+m[1], +m[2], +m[3], a]; }
  return null;
}
const over = (fg, bg) => { const a = fg[3]; return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]; };
const lum = c => { const f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const gradStops = s => (s.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) || []);

/* ====================================================================== 1. contrastes */
const keyLines = [];
for (const theme of ['light', 'dark']) {
  for (const space of ['principal', 'pratique']) {
    const E = env(theme, space), C = n => { const v = resolve(E, `var(${n})`); const c = parseColor(v); if (!c) throw new Error(`${theme} ${n} = ${v} : couleur illisible`); return c; };
    const page = C('--bg'), surface = C('--surface');
    /* un fond translucide est composé sur la page et sur la carte : on garde le pire des deux */
    const grounds = n => { const c = C(n); return c[3] < 1 ? [over(c, page), over(c, surface)] : [c]; };
    const check = (fgN, bgN, min, label) => {
      const fg = C(fgN); let worst = Infinity;
      for (const bg of grounds(bgN)) { const f = fg[3] < 1 ? over(fg, bg) : fg; worst = Math.min(worst, ratio(f, bg)); }
      return { fgN, bgN, r: worst, min, label };
    };
    const list = [];
    if (space === 'principal') {
      for (const t of ['--text', '--text-2', '--text-3']) for (const b of ['--bg', '--bg-2', '--bg-3', '--surface']) list.push(check(t, b, 4.5, 'texte'));
      list.push(check('--bg', '--text', 4.5, 'puce choisie (inversée)'));
      for (const [s, b] of [['--ok', '--ok-bg'], ['--warn', '--warn-bg'], ['--danger', '--danger-bg'], ['--neutral', '--neutral-bg']]) {
        list.push(check(s, b, 4.5, 'mot de statut sur son fond')); list.push(check(s, '--surface', 4.5, 'statut sur carte')); list.push(check('--text', b, 4.5, 'texte sur fond de statut'));
        list.push(check('--text-2', b, 4.5, 'texte secondaire sur fond de statut'));
      }
      for (const b of ['--bg', '--bg-2', '--surface']) { list.push(check('--focus', b, 3, 'anneau de focus')); list.push(check('--line-field', b, 3, 'bordure de champ')); }
      list.push(check('--danger', '--surface', 3, 'bordure de champ en erreur'));
    }
    for (const b of ['--bg', '--bg-2', '--surface', '--accent-soft']) list.push(check('--accent', b, 4.5, `accent ${space}`));
    for (const r of list) ok(r.r >= r.min, `1 ${theme} ${space} ${r.fgN} sur ${r.bgN} : ${r.r.toFixed(2)}:1 ≥ ${r.min} (${r.label})`);
    /* texte blanc du bouton principal sur chacune des couleurs du dégradé et sur la couleur unie de secours */
    const onA = C('--on-accent');
    const stops = [...gradStops(resolve(E, 'var(--accent-grad)')), ...gradStops(resolve(E, 'var(--accent-grad-p)')), resolve(E, 'var(--accent-uni)')].map(parseColor);
    const worstGrad = Math.min(...stops.map(s => ratio(onA, s)));
    ok(stops.length >= 5 && worstGrad >= 4.5, `1 ${theme} ${space} texte du bouton principal sur le dégradé et sa couleur de secours : ${worstGrad.toFixed(2)}:1 ≥ 4,5 (${stops.length} couleurs)`);
    if (space === 'principal') keyLines.push(`${theme} : texte ${check('--text', '--bg', 0, '').r.toFixed(1)}, texte-2 ${check('--text-2', '--bg', 0, '').r.toFixed(1)}, méta ${check('--text-3', '--surface', 0, '').r.toFixed(1)}, violet ${check('--accent', '--bg', 0, '').r.toFixed(1)}, champ ${check('--line-field', '--surface', 0, '').r.toFixed(1)}, focus ${check('--focus', '--bg', 0, '').r.toFixed(1)}, bouton ${worstGrad.toFixed(1)}`);
    else keyLines.push(`${theme} : sarcelle ${check('--accent', '--bg', 0, '').r.toFixed(1)} sur la page, ${check('--accent', '--accent-soft', 0, '').r.toFixed(1)} sur son fond doux, bouton ${worstGrad.toFixed(1)}`);
  }
}
keyLines.forEach(l => note('contrastes clés ' + l));

/* ====================================================================== 2. jetons */
const B = blocks.base;
const names = re => Object.keys(B).filter(k => re.test(k));
const fs9 = names(/^--fs-\d+$/);
ok(fs9.length === 9 && fs9.every(k => /^\d+px$/.test(B[k])), `2 neuf tailles de police exactement : ${fs9.map(k => B[k]).join(', ')}`);
const elev = names(/^--e-/);
ok(elev.length === 4 && B['--e-0'] === 'none' && ['--e-survol', '--e-menu', '--e-fenetre'].every(k => /px/.test(B[k] || '')), `2 quatre élévations : ${elev.join(', ')}`);
ok(B['--r'] === '12px' && B['--r-ctl'] === '8px', `2 rayons : --r ${B['--r']} (surfaces), --r-ctl ${B['--r-ctl']} (boutons, champs), réglables séparément`);
const sp = names(/^--s-\d+$/).map(k => parseInt(B[k], 10)).filter(n => n > 0);
ok(sp.every(n => n % 8 === 0 || n === 4) && [8, 16, 24, 32, 48, 64].every(n => sp.includes(n)), `2 espaces sur la grille de 8 px : ${sp.join(', ')} (4 : demi-pas interne)`);
ok(['--grad-violet-uni', '--grad-teal-uni'].every(k => parseColor(B[k])) && /in oklch/.test(B['--grad-violet-p']) && !/in oklch/.test(B['--grad-violet']) && B['--accent-uni'] && B['--accent-grad'] && B['--accent-grad-p'],
  '2 dégradés : couleur unie de secours, dégradé sRGB et dégradé perceptif (oklch) en jetons');
ok(parseColor(B['--focus']) && blocks.dark['--focus'], '2 un seul jeton de focus, dans les deux thèmes');
ok(['--ok', '--warn', '--danger'].every(k => B[k] && blocks.dark[k]), '2 statuts vert, jaune, rouge dans les deux thèmes');
const notCustom = allTokRules.flatMap(([s, o]) => Object.keys(o).filter(k => !k.startsWith('--') && k !== 'color-scheme').map(k => `${s} { ${k} }`));
ok(notCustom.length === 0, `2 tokens.css ne déclare que des jetons (--…) et color-scheme ${notCustom.slice(0, 4).join(' | ')}`);
const newInDark = Object.keys(blocks.dark).filter(k => k.startsWith('--') && !(k in B));
ok(newInDark.length === 0, `2 le thème sombre ne crée aucun jeton absent du thème clair ${newInDark.join(', ')}`);
const v2Files = fs.readdirSync(path.join(ROOT, 'v2')).filter(f => /\.(css|js)$/.test(f)).map(f => 'v2/' + f);
const defined = new Set(allTokRules.flatMap(([, o]) => Object.keys(o)));
const used = new Map();
for (const f of v2Files) for (const m of rd(f).matchAll(/var\(\s*(--[\w-]+)/g)) if (!defined.has(m[1])) used.set(m[1], f);
ok(used.size === 0, `2 toute var(--…) des fichiers v2 existe dans tokens.css ${[...used].map(([k, f]) => k + ' (' + f + ')').join(', ')}`);

/* ====================================================================== 3. aucune valeur hors jeton (nouveaux fichiers v2) */
const NAMED = /\b(white|black|red|green|blue|yellow|orange|purple|violet|teal|cyan|magenta|gray|grey|silver|maroon|navy|olive|lime|aqua|fuchsia|pink|brown|gold|indigo)\b/i;
const COLOR_LIT = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i;
const SIZE_PROPS = /^(margin|padding)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$|^(gap|row-gap|column-gap)$/;
const offenders = [];
function scanValue(file, sel, k, v) {
  const where = `${file} « ${sel} » ${k}: ${v}`;
  const noVar = v.replace(/var\(\s*--[\w-]+\s*\)/g, ' ');
  if (COLOR_LIT.test(noVar) || NAMED.test(noVar.replace(/\b(in oklch|linear|radial|solid|dashed|transparent|currentColor)\b/gi, ''))) offenders.push('couleur ' + where);
  if (k === 'font-size' && !/^(var\(--fs-\d+\)|inherit)$/.test(v)) offenders.push('taille de police ' + where);
  if (k === 'font' && !/var\(--fs-\d+\)/.test(v) && v !== 'inherit') offenders.push('police (raccourci) ' + where);
  if (/^border(-[a-z]+)*-radius$/.test(k) && !v.split(/\s+/).every(p => /^(0|var\(--r(-[\w]+)?\))$/.test(p))) offenders.push('rayon ' + where);
  if (k === 'box-shadow' && !/^(none|var\(--e-[\w]+\))$/.test(v)) offenders.push('ombre ' + where);
  if (SIZE_PROPS.test(k)) {
    const vars = [...v.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]);
    const rest = v.replace(/var\(\s*--[\w-]+\s*\)/g, ' ').replace(/calc\(|\)|[*+/-]|\b-?1\b|\bauto\b|\b0\b/g, ' ').trim();
    if (rest || vars.some(n => !/^--s-\d+$/.test(n))) offenders.push('espace ' + where);
  }
}
function splitTop(sel) { const out = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
const cssV2 = v2Files.filter(f => f.endsWith('.css') && f !== 'v2/tokens.css');
const scopeBad = [];
for (const f of cssV2) {
  const walk = (rules, media) => {
    for (const r of rules) {
      if (r.type === 4 || r.type === 12) walk(r.cssRules, media);
      else if (r.type === 1) {
        const o = decls(r);
        for (const [k, v] of Object.entries(o)) scanValue(f, r.selectorText, k, v);
        for (const s of splitTop(r.selectorText)) if (!/(^|[\s(])\.v2\b|\.(c|kit)-[\w-]+/.test(s)) scopeBad.push(`${f} « ${s} »`);
      }
    }
  };
  walk(sheetOf(rd(f)).cssRules, []);
}
const kitJs = rd('v2/kit.js');
if (/\bstyle\s*=/.test(kitJs.replace(/\/\*[\s\S]*?\*\//g, ''))) offenders.push('v2/kit.js : attribut style');
if (/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?![\w-])/i.test(kitJs.replace(/href="#[^"]*"|`#kit\/[^`]*`|'#[a-z-]+'/g, ''))) offenders.push('v2/kit.js : couleur écrite');
ok(offenders.length === 0, `3 aucune valeur hors jeton (couleur, police, rayon, ombre, espace) dans ${[...cssV2, 'v2/kit.js'].join(', ')} ${offenders.slice(0, 6).join(' | ')}`);

/* ====================================================================== 4. isolation */
ok(scopeBad.length === 0, `4 chaque règle des feuilles v2 vise .v2 ou une classe c-… / kit-… ${scopeBad.slice(0, 5).join(' | ')}`);
const oldCss = ['tokens.css', 'ui.css', 'style.css', 'pro.css', 'retours.css', 'pwa.css'].map(rd).join('\n');
const clash = [...new Set([...cssV2.map(rd).join('\n').matchAll(/\.((?:c|kit)-[\w-]+)/g)].map(m => m[1]))].filter(c => new RegExp('\\.' + c + '(?![\\w-])').test(oldCss));
ok(clash.length === 0, `4 aucune classe c-… / kit-… déjà employée par l'ancien CSS ${clash.join(', ')}`);

/* ====================================================================== 5. thème */
const idx = rd('index.html'), nf = rd('404.html');
ok([idx, nf].every(h => /<html lang="fr" data-theme="light">/.test(h) && /<meta name="theme-color" content="#f6f4ef">/.test(h)), '5 index.html et 404.html : data-theme="light" et barre du navigateur claire sans choix');
const statics = execFileSync('bash', ['-c', 'ls "$1"/fr/*/index.html "$1"/en/*/index.html "$1"/fr/index.html "$1"/en/index.html 2>/dev/null', '_', ROOT], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
ok(statics.length > 50 && statics.every(f => /<html lang="(fr|en)" data-theme="light">/.test(fs.readFileSync(f, 'utf8'))), `5 pages statiques (${statics.length}) : data-theme="light"`);
const headPart = idx.slice(0, idx.indexOf('</head>'));
ok(/<script src="theme\.js\?v=\d+"><\/script>/.test(headPart) && !/<script>(?!<\/script>)/.test(idx) && headPart.indexOf('theme.js') > headPart.lastIndexOf('rel="stylesheet"'), '5 theme.js externe, en tête, après les feuilles, aucun script en ligne');
const TJ = rd('theme.js');
ok(/localStorage\.getItem\('cyber-theme'\)/.test(TJ) && /auto/.test(TJ), '5 theme.js lit le choix mémorisé (cyber-theme), Auto compris');
/* theme.js exécuté seul : sans choix → clair ; choix sombre / auto / terminal → appliqués */
for (const [stored, scheme, want] of [[null, 'dark', 'light'], ['dark', 'light', 'dark'], ['light', 'dark', 'light'], ['auto', 'dark', 'dark'], ['auto', 'light', 'light'], ['terminal', 'light', 'terminal'], ['n’importe', 'dark', 'light']]) {
  const dom = new JSDOM(idx.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://x.test/' });
  const w = dom.window; w.matchMedia = q => ({ matches: q.includes(scheme) });
  if (stored) w.localStorage.setItem('cyber-theme', stored);
  w.eval(TJ);
  ok(w.document.documentElement.dataset.theme === want, `5 theme.js : choix ${stored === null ? 'absent' : stored}, appareil ${scheme} → ${want}`);
  w.close();
}

/* ====================================================================== 6. #kit dans jsdom, par le vrai chargement à la demande */
async function bootFile(lang, hash, stored) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  /* le site est servi depuis le dossier, sous une adresse fictive (localStorage exige une vraie origine) ; toute autre adresse est notée et refusée */
  const ORIGIN = 'https://site.test/';
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(rd('index.html'), { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      /* canevas factice (animation de l'accueil), repris de qa/r8-check.mjs */
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      if (stored) w.localStorage.setItem('cyber-theme', stored);
    } });
  const w = dom.window;
  for (let i = 0; i < 60 && !(w.document.getElementById('kit') || hash !== 'kit' && w.CY && w.document.querySelector('#main h1')); i++) await sleep(100);
  await sleep(150);
  return { w, d: w.document, errors, net };
}
const KIT_TX = {};
for (const lang of ['fr', 'en']) {
  const { w, d, errors, net } = await bootFile(lang, 'kit');
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const kit = $('#kit');
  ok(kit && errors.length === 0, `6 ${lang} #kit rendu sans erreur JS ${errors.slice(0, 3).join(' | ')}`);
  if (!kit) { w.close(); continue; }
  KIT_TX[lang] = w.CY.KIT && w.CY.KIT.TX[lang];
  const lazyCss = $$('link[data-lazy-css]').map(l => l.getAttribute('data-lazy-css'));
  /* lot F2 : v2/tokens.css est chargée en tête sur toutes les pages (coque v2) ; le kit n'ajoute plus que ses deux feuilles */
  ok(['v2/composants.css', 'v2/kit.css'].every(c => lazyCss.includes(c)) && !lazyCss.includes('v2/tokens.css') && $$('link[rel="stylesheet"][href^="v2/tokens.css"]').length === 1 && $$('script[src*="v2/kit.js"]:not([type])').length === 1, `6 ${lang} kit.js et ses feuilles chargés à la demande par lazy.js (${lazyCss.join(', ')}), jetons v2 déjà en tête`);
  ok($$('#main h1').length === 1 && $('#main h1').textContent === (lang === 'fr' ? 'Kit de design' : 'Design kit') && d.documentElement.lang === lang, `6 ${lang} un seul h1 « ${$('#main h1').textContent} », html lang=${d.documentElement.lang}`);
  ok(d.title.startsWith(lang === 'fr' ? 'Kit de design · ' : 'Design kit · '), `6 ${lang} titre de l'onglet : ${d.title}`);
  const frames = $$('.kit-frame');
  ok(frames.length === 2 && frames[0].dataset.theme === 'light' && frames[1].dataset.theme === 'dark', `6 ${lang} deux cadres : clair puis sombre`);
  /* les jetons des cadres valent ceux de tokens.css, thème par thème */
  const want = { light: env('light', 'principal'), dark: env('dark', 'principal') };
  const bad = [];
  /* jsdom garde var(--x) tel quel dans une propriété personnalisée : on la résout avec les valeurs calculées du même élément */
  const own = (el, k) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const v = w.getComputedStyle(e).getPropertyValue(k).trim(); if (v) return v; } return ''; };   /* héritage, que jsdom ne fait pas pour les propriétés personnalisées */
  const cv = (el, k, n = 0) => { const v = own(el, k); return n > 10 ? v : v.replace(/var\(\s*(--[\w-]+)\s*\)/g, (m, x) => cv(el, x, n + 1)).toLowerCase(); };
  for (const fr of frames) { const E = want[fr.dataset.theme]; for (const k of ['--bg', '--surface', '--text', '--text-2', '--accent', '--accent-soft', '--focus', '--line-field', '--ok', '--danger']) { const got = cv(fr, k), exp = resolve(E, E[k]).toLowerCase(); if (got !== exp) bad.push(`${fr.dataset.theme} ${k} ${got} ≠ ${exp}`); } }
  const pr = frames[1].querySelector('[data-space="pratique"]');
  if (pr) { const got = cv(pr, '--accent'), exp = resolve(env('dark', 'pratique'), 'var(--accent)').toLowerCase(); if (got !== exp) bad.push(`dark pratique --accent ${got} ≠ ${exp}`); }
  ok(bad.length === 0, `6 ${lang} jetons effectifs des cadres (cascade jsdom) = tokens.css, clair, sombre et sarcelle ${bad.slice(0, 4).join(' | ')}`);
  const vals = frames.map(f => [...f.querySelectorAll('.kit-v[data-v]')].filter(s => s.textContent).length);
  ok(vals.every(n => n >= 15), `6 ${lang} valeurs des pastilles lues dans la feuille (${vals.join(' et ')} par cadre)`);
  /* composants présents dans chaque cadre */
  const need = { 'bouton plein': '.c-btn-primary', 'bouton secondaire': '.c-btn-secondary', 'bouton discret': '.c-btn-ghost', 'bouton désactivé': '.c-btn[disabled]', 'carte standard': '.c-card:not(.c-card-row):not(.c-card-une)',
    'carte ligne': '.c-card-row', 'carte mise en avant': '.c-card-une', 'badge format': '.c-badge-format', 'badge multijoueur': '.c-badge-multi', 'niveau': '.c-level', 'durée': '.c-badge .c-i', 'puce': '.c-chip[aria-pressed]',
    'champ': '.c-input', 'champ en erreur': '.c-input[aria-invalid="true"][aria-describedby]', 'liste': '.c-select select', 'verdict critique': '.c-verdict-danger .c-verdict-word', 'verdict à surveiller': '.c-verdict-warn', 'verdict correct': '.c-verdict-ok',
    'verdict neutre': '.c-verdict-neutral', 'statut': '.c-status-ok', 'onglets': '[role="tablist"] [role="tab"]', 'accordéon': 'details.c-acc > summary', 'fil d’Ariane': 'nav.c-crumbs [aria-current="page"]', 'vide': '.c-empty', 'chargement': '.c-loading[aria-busy="true"] .c-skel', 'erreur': '.c-error .c-btn' };
  const miss = frames.flatMap(f => Object.entries(need).filter(([, s]) => !f.querySelector(s)).map(([n]) => f.dataset.theme + ' ' + n));
  ok(miss.length === 0, `6 ${lang} tous les composants dans les deux cadres (${Object.keys(need).length} × 2) ${miss.join(', ')}`);
  ok(frames.every(f => [...f.querySelectorAll('.c-verdict')].every(v => v.querySelector('.c-verdict-word').textContent.trim() && v.querySelector('.c-verdict-ico svg'))), `6 ${lang} chaque verdict a un mot et une icône`);
  ok(frames.every(f => f.querySelectorAll('.c-btn-primary').length === 2 && f.querySelector('[data-space="pratique"] .c-btn-primary')), `6 ${lang} bouton plein : un par espace de démonstration (violet, sarcelle)`);
  const ids = $$('[id]').map(e => e.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(dup.length === 0, `6 ${lang} aucun id en double (${ids.length} id) ${[...new Set(dup)].slice(0, 5).join(', ')}`);
  const unl = frames.flatMap(f => [...f.querySelectorAll('input, select')].filter(i => !f.querySelector(`label[for="${i.id}"]`)).map(i => i.id));
  ok(unl.length === 0, `6 ${lang} chaque champ a son étiquette ${unl.join(', ')}`);
  const hs = $$('#main h1, #main h2, #main h3, #main h4').map(h => +h.tagName[1]); let jump = 0; hs.reduce((a, b) => { if (b > a + 1) jump++; return b; }, 1);
  ok(jump === 0, `6 ${lang} titres sans saut de niveau (${hs.length} titres)`);
  const jumps = $$('.kit-jump a').filter(a => !d.getElementById(a.getAttribute('href').split('/')[1]));
  ok(jumps.length === 0 && $$('.kit-jump a').length === 24, `6 ${lang} liens de section (#kit/…) vers des sections présentes (${$$('.kit-jump a').length})`);
  /* onglets au clavier */
  const tl = frames[0].querySelector('[role="tablist"]'), tabs = [...tl.querySelectorAll('[role="tab"]')];
  tabs[0].focus(); tabs[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  const p1 = d.getElementById(tabs[1].getAttribute('aria-controls')), p0 = d.getElementById(tabs[0].getAttribute('aria-controls'));
  const r1 = tabs[1].getAttribute('aria-selected') === 'true' && d.activeElement === tabs[1] && !p1.hidden && p0.hidden && tabs[0].tabIndex === -1;
  tabs[1].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  const r2 = tabs[2].getAttribute('aria-selected') === 'true' && d.activeElement === tabs[2];
  tabs[2].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  ok(r1 && r2 && tabs[0].getAttribute('aria-selected') === 'true', `6 ${lang} onglets : flèche droite, Fin, retour au premier`);
  /* choix du thème du site : appliqué, coché, mémorisé, et le menu de l'en-tête suit */
  const seg = () => $$('[data-kit-theme]');
  ok(seg().map(b => b.dataset.kitTheme).join() === 'light,dark,auto,terminal' && seg().find(b => b.getAttribute('aria-pressed') === 'true').dataset.kitTheme === 'light', `6 ${lang} réglage du thème : Clair / Sombre / Auto / Terminal, « Clair » coché sans choix`);
  seg()[1].click(); await sleep(20);
  const st1 = w.localStorage.getItem('cyber-theme');
  ok(d.documentElement.dataset.theme === 'dark' && st1 === 'dark' && seg()[1].getAttribute('aria-pressed') === 'true' && $('#th-menu [aria-checked="true"]').dataset.th === 'dark', `6 ${lang} Sombre : appliqué, mémorisé (cyber-theme=${st1}), menu de l'en-tête à jour`);
  /* le cadre clair reste clair quand le site passe en sombre (thème forcé) ; le haut de page suit le site */
  ok(w.getComputedStyle(frames[0]).getPropertyValue('--bg').trim().toUpperCase() === resolve(want.light, want.light['--bg']).toUpperCase() && w.getComputedStyle(kit).getPropertyValue('--bg').trim().toUpperCase() === resolve(want.dark, want.dark['--bg']).toUpperCase(), `6 ${lang} site en sombre : le cadre clair reste clair, l'en-tête du kit suit le site`);
  seg()[2].click(); await sleep(20);
  ok(w.localStorage.getItem('cyber-theme') === 'auto' && d.documentElement.dataset.theme === 'dark', `6 ${lang} Auto : mémorisé, résolu selon l'appareil (sombre ici, appareil sans préférence claire)`);
  $('#th-menu [data-th="light"]').click(); await sleep(20);
  ok(seg()[0].getAttribute('aria-pressed') === 'true' && w.localStorage.getItem('cyber-theme') === 'light', `6 ${lang} choix fait dans le menu de l'en-tête : le réglage du kit suit`);
  /* puces de filtre */
  const chips = frames[0].querySelectorAll('.c-chip[aria-pressed]'); chips[2].click();
  ok(chips[2].getAttribute('aria-pressed') === 'true' && chips[0].getAttribute('aria-pressed') === 'false', `6 ${lang} puce de filtre : un seul choix coché`);
  const ext = net.filter(u => !u.startsWith('local '));
  ok(ext.length === 0, `6 ${lang} aucune requête hors du site ${ext.slice(0, 3).join(', ')}`);
  w.close();
}
/* textes FR / EN à égalité */
const shape = o => Array.isArray(o) ? o.map(shape) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : typeof o;
ok(KIT_TX.fr && KIT_TX.en && JSON.stringify(shape(KIT_TX.fr)) === JSON.stringify(shape(KIT_TX.en)), '6 textes du kit : mêmes clés et même forme en français et en anglais');
/* accueil : kit.js et les feuilles v2 ne sont pas chargés ; aucun lien vers #kit dans la navigation ni le plan du site */
{
  const { w, d, errors } = await bootFile('fr', 'accueil');
  /* lot F2 : la coque (v2/tokens.css, v2/coque.css) est chargée partout ; le kit (kit.js, composants.css, kit.css) jamais sur l'accueil */
  ok(errors.length === 0 && !d.querySelector('script[src*="v2/kit.js"]:not([type])') && !d.querySelector('link[href*="v2/composants.css"], link[href*="v2/kit.css"]'), `6 accueil : ni kit.js ni feuilles du kit chargés ${errors.slice(0, 2).join(' | ')}`);
  ok(!d.querySelector('a[href="#kit"], a[href^="#kit/"]'), '6 accueil : aucun lien vers #kit (page non liée)');
  w.close();
}
ok(!/kit/.test(rd('sitemap.xml')) && !/href="#kit/.test(rd('app.js') + rd('ui-text.js') + rd('search.js')), '6 #kit absent du plan du site et des menus');
ok(/<script src="v2\/kit\.js\?v=\d+" type="text\/x-lazy" data-routes="kit" data-css="v2\/composants\.css v2\/kit\.css" data-ready="CY\.KIT"><\/script>/.test(idx), '6 index.html : balise à la demande de #kit (data-routes, data-css, data-ready)');

/* ====================================================================== 7. polices */
ok(!fs.existsSync(path.join(ROOT, 'fonts/jetbrains-mono-latin-var.woff2')), '7 fichier JetBrains Mono retiré');
const fontRefs = execFileSync('bash', ['-c', 'grep -rIl --exclude-dir=node_modules --exclude-dir=qa --exclude-dir=.git --exclude=*.md -i "jetbrains" "$1" || true', '_', ROOT], { encoding: 'utf8' }).trim();
ok(fontRefs === '', `7 aucune mention de JetBrains Mono dans le site (hors historique .md) ${fontRefs.split('\n').slice(0, 4).join(', ')}`);
ok(/--font-lab:\s*ui-monospace/.test(rd('tokens.css')) && /--font-mono:\s*ui-monospace/.test(TOK), '7 mono du système dans les deux jeux de jetons');
ok(/inter-latin-var\.woff2/.test(idx) && /instrument-serif-latin-normal\.woff2/.test(idx) && /"Instrument Serif"/.test(B['--font-titre']) && /"Inter"/.test(B['--font-ui']), '7 Inter et Instrument Serif gardées (préchargées, jetons --font-ui et --font-titre)');

/* ====================================================================== 8. poids de l'accueil */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  const fonts = [...H.matchAll(/<link rel="preload" href="([^"?]+)" as="font"/g)].map(m => m[1]);
  const code = gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0);
  return { code, fonts: fonts.reduce((t, f) => t + fs.statSync(path.join(dir, f)).size, 0), files: 1 + css.length + js.length };
}
let base = null, tmp = null;
try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f1-base-')); execFileSync('bash', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, '_', ROOT, BASE, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); base = weigh(tmp); }
catch { base = null; } finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
if (!base) { note(`historique git (main ${BASE}) indisponible : comparaison avec la valeur notée`); base = BEFORE_FALLBACK; }
const now = weigh(ROOT);
ok(now.code <= base.code, `8 accueil, code (HTML + scripts non différés + feuilles, ${now.files} fichiers) : ${now.code} o gzip ≤ ${base.code} (main ${BASE}), écart ${now.code - base.code} o`);
ok(now.fonts <= base.fonts, `8 accueil, polices préchargées : ${now.fonts} o ≤ ${base.fonts}`);
const kitOpen = ['v2/kit.js', 'v2/composants.css', 'v2/kit.css'].reduce((t, f) => t + zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length, 0);
note(`ouverture de #kit : accueil + ${kitOpen} o gzip (kit.js et ses deux feuilles ; jetons v2 en tête depuis le lot F2), jamais chargés ailleurs`);
note(`JetBrains Mono retirée : ${base === BEFORE_FALLBACK ? '≈ 40 Ko' : (() => { try { return execFileSync('git', ['-C', ROOT, 'cat-file', '-s', `${BASE}:fonts/jetbrains-mono-latin-var.woff2`], { encoding: 'utf8' }).trim() + ' o'; } catch { return '≈ 40 Ko'; } })()} de moins à télécharger sur les pages qui affichaient du texte mono`);

/* ====================================================================== 9. règles fixes */
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
ok(idx.includes(`content="${CSP}"`), '9 CSP de index.html inchangée');
let diff = null;
try { diff = execFileSync('git', ['-C', ROOT, 'diff', '-U0', BASE, '--', '.', ':(exclude)fr', ':(exclude)en', ':(exclude)qa', ':(exclude)tests', ':(exclude)apercu', ':(exclude)sitemap.xml', ':(exclude)feed.xml', ':(exclude)feed-en.xml', ':(exclude)*.md'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { diff = null; }
if (diff === null) note(`historique git indisponible : contrôle des lignes ajoutées non fait`);
else {
  /* lot F3 : une ligne déplacée telle quelle d'un fichier à un autre (données des jeux sorties de data.js dans data-pratique.js, registre
     des risques sorti d'app.js dans outil-risques.js) n'est pas une ligne nouvelle (même règle que qa/r6-check.mjs depuis le lot R8) */
  const rem = new Set(diff.split('\n').filter(l => l.startsWith('-') && !l.startsWith('---')).map(l => l.slice(1).trim()));
  const added = diff.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++') && !rem.has(l.slice(1).trim())).join('\n');
  ok(!/(€|\$(?!\{)\s?\d|\d\s?\$(?!\{)|\bprix\b|\btarif|\bfactur|\bdevis\b|\bprice\b|\bpricing\b|\binvoice\b)/i.test(added), '9 lignes ajoutées : ni prix, ni tarif, ni offre');
  ok(!/(google-analytics|googletagmanager|gtag\(|plausible|matomo|hotjar|facebook\.net|doubleclick|segment\.io|mixpanel)/i.test(added), '9 lignes ajoutées : aucun traceur');
  ok(!/https?:\/\/(?!anouarsyh\.github\.io)/.test(added.replace(/https?:\/\/www\.w3\.org\/2000\/svg/g, '')), '9 lignes ajoutées : aucune adresse externe');
  ok(!/supabase/i.test(execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE], { encoding: 'utf8' })), '9 dossier supabase intact');
  ok(!/localStorage\.setItem\('(?!cyber-theme')/.test(added) && !/store\.set\('(?!cyber-)/.test(added), '9 aucune nouvelle clé de stockage (le kit réutilise cyber-theme)');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
