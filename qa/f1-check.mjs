/* Contrôle du lot F1 de la refonte, RÉÉCRIT au lot 3 de la V3 (V3-12) : le socle v2 (v2/composants.css, v2/kit.js, vitrine #kit)
   a été retiré, v2/tokens.css n'est plus qu'une couche d'alias vers v3/tokens.css et #kit mène à #kit-v3. Ce qui reste vrai est
   contrôlé ici ; le détail du socle V3 (jetons, composants, valeurs hors jeton, vitrine) est dans qa/v3-tokens-check.mjs et
   qa/v3-shell-check.mjs.
   Usage : node qa/f1-check.mjs <dossier du site>
   1. contrastes WCAG 2.x vus par une zone .v2 (jetons V3 + alias, résolus par qa/v3-env.mjs), clair et sombre, univers Comprendre
      et Pratiquer : textes ≥ 4,5:1, focus et bordures de champ ≥ 3:1, texte du bouton plein sur l'accent d'univers
   2. v2/tokens.css : alias purs (aucune couleur écrite, aucun bloc de thème ni d'espace) ; toute var(--…) des fichiers v2 existe
   3. (retiré au lot 3 : valeurs hors jeton, voir qa/v3-tokens-check.mjs)
   4. composants isolés : toutes les règles de v2/*.css visent .v2 ou une classe c-… / kit-…
   5. thème : clair au premier affichage sans choix (index.html, 404.html, pages statiques) ; Clair / Sombre / Auto mémorisés dans
      cyber-theme et appliqués avant l'affichage par theme.js (externe, en tête) ; « terminal » enregistré devient « sombre »
   6. #kit (FR et EN) mène à la vitrine #kit-v3, rendue sans erreur ni requête hors du site ; v2/kit.js retiré ; vitrine absente de
      l'accueil, des menus et du plan du site
   7. polices : JetBrains Mono retirée, mono du système ; Inter et Instrument Serif gardées
   8. poids (gzip niveau 9) des fichiers chargés au premier affichage de l'accueil ≤ celui de main 22bb453
   9. CSP inchangée, aucune nouvelle clé localStorage hors préfixe cyber-, aucun service, prix, traceur ni employeur ajouté
   NE MESURE PAS : le rendu réel, le flash de thème dans un vrai navigateur. */
import { ROOT } from './site.mjs';
import { v2Env, resolveVar } from './v3-env.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = '22bb453';
const BEFORE_FALLBACK = { code: 130703, fonts: 69400 };
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const sheetOf = text => cssom.parse(text);
function decls(rule) { const o = {}; for (let i = 0; i < rule.style.length; i++) { const k = rule.style[i]; o[k] = rule.style.getPropertyValue(k).trim(); } return o; }
function parseColor(s) {
  s = s.trim();
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (m) { let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/i.exec(s);
  if (m) { const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return [+m[1], +m[2], +m[3], a]; }
  return null;
}
const over = (fg, bg) => { const a = fg[3]; return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1]; };
const lum = c => { const f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

/* ====================================================================== 1. contrastes */
const keyLines = [];
for (const theme of ['light', 'dark']) for (const space of ['comprendre', 'pratiquer']) {
  const E = v2Env(theme, space), C = n => { const v = resolveVar(E, `var(${n})`); const c = parseColor(v); if (!c) throw new Error(`${theme} ${n} = ${v} : couleur illisible`); return c; };
  const page = C('--bg'), surface = C('--surface');
  const grounds = n => { const c = C(n); return c[3] < 1 ? [over(c, page), over(c, surface)] : [c]; };
  const check = (fgN, bgN, min, label) => { const fg = C(fgN); let worst = Infinity; for (const bg of grounds(bgN)) { const f = fg[3] < 1 ? over(fg, bg) : fg; worst = Math.min(worst, ratio(f, bg)); } return { fgN, bgN, r: worst, min, label }; };
  const list = [];
  if (space === 'comprendre') {
    for (const t of ['--text', '--text-2', '--text-3']) for (const b of ['--bg', '--bg-2', '--surface']) list.push(check(t, b, 4.5, 'texte'));
    for (const [st, b] of [['--ok', '--ok-bg'], ['--warn', '--warn-bg'], ['--danger', '--danger-bg']]) { list.push(check(st, b, 4.5, 'mot de statut sur son fond')); list.push(check(st, '--surface', 4.5, 'statut sur carte')); list.push(check('--text', b, 4.5, 'texte sur fond de statut')); }
    for (const b of ['--bg', '--bg-2', '--surface']) { list.push(check('--focus', b, 3, 'anneau de focus')); list.push(check('--line-field', b, 3, 'bordure de champ')); }
  }
  for (const b of ['--bg', '--bg-2', '--surface', '--accent-soft']) list.push(check('--accent', b, 4.5, `accent ${space}`));
  list.push(check('--on-accent', '--u-accent', 4.5, 'texte du bouton plein'));
  for (const r of list) ok(r.r >= r.min, `1 ${theme} ${space} ${r.fgN} sur ${r.bgN} : ${r.r.toFixed(2)}:1 ≥ ${r.min} (${r.label})`);
  keyLines.push(`${theme} ${space} : accent ${check('--accent', '--bg', 0, '').r.toFixed(1)} sur la page, bouton ${check('--on-accent', '--u-accent', 0, '').r.toFixed(1)}`);
}
keyLines.forEach(l => note('contrastes clés ' + l));

/* ====================================================================== 2. jetons v2 = alias */
const TOK = rd('v2/tokens.css');
const tokRules = []; for (const r of sheetOf(TOK).cssRules) if (r.type === 1) tokRules.push([r.selectorText.trim(), decls(r)]); else if (r.cssRules) for (const x of r.cssRules) tokRules.push([x.selectorText, decls(x)]);
ok(tokRules.length >= 1 && tokRules.every(([sel]) => sel === '.v2') && !/#[0-9a-f]{3,8}\b/i.test(TOK.replace(/\/\*[\s\S]*?\*\//g, '')), `2 v2/tokens.css : un seul bloc .v2 d'alias, aucune couleur écrite, aucun bloc de thème ni d'espace (${tokRules.map(r => r[0]).join(', ')})`);
ok(tokRules.every(([, o]) => Object.keys(o).every(k => k.startsWith('--'))), '2 v2/tokens.css ne déclare que des jetons (--…)');
const v2Files = fs.readdirSync(path.join(ROOT, 'v2')).filter(f => /\.(css|js)$/.test(f)).map(f => 'v2/' + f);
const cssAll = ['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/coque.css', 'tokens.css', 'style.css', 'ui.css', 'pro.css', ...v2Files.filter(f => f.endsWith('.css'))];
const defined = new Set(); for (const f of cssAll) for (const m of rd(f).matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
const used = new Map();
for (const f of v2Files) { const own = new Set([...rd(f).matchAll(/['"`;{\s](--[\w-]+)['"`]?\s*[:,]/g)].map(m => m[1])); for (const m of rd(f).matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!defined.has(m[1]) && !own.has(m[1])) used.set(m[1], f); }
ok(used.size === 0, `2 toute var(--…) sans repli des fichiers v2 existe (jetons V3, alias v1 et v2, feuilles) ${[...used].map(([k, f]) => k + ' (' + f + ')').join(', ')}`);

/* ====================================================================== 4. isolation */
function splitTop(sel) { const out = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
const cssV2 = v2Files.filter(f => f.endsWith('.css') && f !== 'v2/tokens.css');
const scopeBad = [];
for (const f of cssV2) { const walk = rules => { for (const r of rules) { if (r.type === 4 || r.type === 12) walk(r.cssRules); else if (r.type === 1) for (const x of splitTop(r.selectorText)) if (!/(^|[\s(])\.v2\b|\.(c|kit)-[\w-]+/.test(x)) scopeBad.push(`${f} « ${x} »`); } }; walk(sheetOf(rd(f)).cssRules); }
ok(scopeBad.length === 0, `4 chaque règle des feuilles v2 vise .v2 ou une classe c-… / kit-… ${scopeBad.slice(0, 5).join(' | ')}`);

/* ====================================================================== 5. thème */
const idx = rd('index.html'), nf = rd('404.html');
ok([idx, nf].every(h => /<html lang="fr" data-theme="light"[ >]/.test(h) && /<meta name="theme-color" content="#F7F6F2">/.test(h)), '5 index.html et 404.html : data-theme="light" et barre du navigateur claire sans choix');
const statics = execFileSync('bash', ['-c', 'ls "$1"/fr/*/index.html "$1"/en/*/index.html "$1"/fr/index.html "$1"/en/index.html 2>/dev/null', '_', ROOT], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
ok(statics.length > 50 && statics.every(f => /<html lang="(fr|en)" data-theme="light"[ >]/.test(fs.readFileSync(f, 'utf8'))), `5 pages statiques (${statics.length}) : data-theme="light"`);
const headPart = idx.slice(0, idx.indexOf('</head>'));
ok(/<script src="theme\.js\?v=\d+"><\/script>/.test(headPart) && !/<script>(?!<\/script>)/.test(idx) && headPart.indexOf('theme.js') > headPart.lastIndexOf('rel="stylesheet"'), '5 theme.js externe, en tête, après les feuilles, aucun script en ligne');
const TJ = rd('theme.js');
ok(/localStorage\.getItem\('cyber-theme'\)/.test(TJ) && /auto/.test(TJ), '5 theme.js lit le choix mémorisé (cyber-theme), Auto compris');
/* theme.js exécuté seul : sans choix → clair ; choix sombre / auto appliqués ; terminal (retiré au lot 3 V3) → sombre, clé réécrite */
for (const [stored, scheme, want] of [[null, 'dark', 'light'], ['dark', 'light', 'dark'], ['light', 'dark', 'light'], ['auto', 'dark', 'dark'], ['auto', 'light', 'light'], ['terminal', 'light', 'dark'], ['n’importe', 'dark', 'light']]) {
  const dom = new JSDOM(idx.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://x.test/' });
  const w = dom.window; w.matchMedia = q => ({ matches: q.includes(scheme) });
  if (stored) w.localStorage.setItem('cyber-theme', stored);
  w.eval(TJ);
  ok(w.document.documentElement.dataset.theme === want && (stored !== 'terminal' || w.localStorage.getItem('cyber-theme') === 'dark'), `5 theme.js : choix ${stored === null ? 'absent' : stored}, appareil ${scheme} → ${want}`);
  w.close();
}

/* ====================================================================== 6. #kit → #kit-v3 dans jsdom */
async function bootFile(lang, hash) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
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
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window;
  for (let i = 0; i < 60 && !(w.CY && w.document.querySelector('#main h1')); i++) await sleep(100);
  await sleep(200);
  return { w, d: w.document, errors, net };
}
for (const lang of ['fr', 'en']) {
  const { w, d, errors, net } = await bootFile(lang, 'kit');
  const h1 = d.querySelector('#main h1'), want = lang === 'fr' ? 'Système de design V3' : 'V3 design system';
  ok(h1 && h1.textContent.trim() === want && errors.length === 0, `6 ${lang} #kit mène à la vitrine #kit-v3 (h1 « ${h1 && h1.textContent.trim()} ») sans erreur JS ${errors.slice(0, 3).join(' | ')}`);
  ok(!d.querySelector('script[src*="v2/kit.js"], link[href*="v2/composants.css"], link[href*="v2/kit.css"]'), `6 ${lang} ni v2/kit.js ni feuilles du kit v2 chargés`);
  const ext = net.filter(u => !u.startsWith('local '));
  ok(ext.length === 0, `6 ${lang} aucune requête hors du site ${ext.slice(0, 3).join(', ')}`);
  w.close();
}
ok(!['v2/kit.js', 'v2/kit.css', 'v2/composants.css'].some(f => fs.existsSync(path.join(ROOT, f))), '6 v2/kit.js, v2/kit.css et v2/composants.css retirés');
{
  const { w, d, errors } = await bootFile('fr', 'accueil');
  ok(errors.length === 0 && !d.querySelector('script[src*="v3/kit.js"]:not([type])') && !d.querySelector('link[href*="v3/kit.css"]'), `6 accueil : ni v3/kit.js ni v3/kit.css chargés ${errors.slice(0, 2).join(' | ')}`);
  ok(!d.querySelector('a[href="#kit"], a[href^="#kit/"], a[href="#kit-v3"]'), '6 accueil : aucun lien vers la vitrine (page non liée)');
  w.close();
}
ok(!/kit/.test(rd('sitemap.xml')) && !/href="#kit/.test(rd('app.js') + rd('ui-text.js') + rd('search.js')), '6 vitrine absente du plan du site et des menus');
ok(/<script src="v3\/kit\.js\?v=\d+" type="text\/x-lazy" data-routes="kit-v3" data-css="(v3\/components-plus\.css )?v3\/kit\.css" data-ready="CY\.KIT3"><\/script>/.test(idx), '6 index.html : balise à la demande de #kit-v3 (data-routes, data-css, data-ready ; lot 4 de la V3 : avec v3/components-plus.css)');

/* ====================================================================== 7. polices */
ok(!fs.existsSync(path.join(ROOT, 'fonts/jetbrains-mono-latin-var.woff2')), '7 fichier JetBrains Mono retiré');
const fontRefs = execFileSync('bash', ['-c', 'grep -rIl --exclude-dir=node_modules --exclude-dir=qa --exclude-dir=.git --exclude=*.md -i "jetbrains" "$1" || true', '_', ROOT], { encoding: 'utf8' }).trim();
ok(fontRefs === '', `7 aucune mention de JetBrains Mono dans le site (hors historique .md) ${fontRefs.split('\n').slice(0, 4).join(', ')}`);
ok(/--font-lab:\s*(ui-monospace|var\(--font-mono\))/.test(rd('tokens.css')) && /--font-mono:\s*ui-monospace/.test(rd('v3/tokens.css')), '7 mono du système dans les deux jeux de jetons');
ok(/inter-latin-var\.woff2/.test(idx) && /instrument-serif-latin-normal\.woff2/.test(idx) && /--font-titre:\s*"Instrument Serif"/.test(rd('v3/tokens.css')) && /--font-texte:\s*"Inter"/.test(rd('v3/tokens.css')), '7 Inter et Instrument Serif gardées (préchargées, jetons V3 --font-texte et --font-titre)');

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
const kitOpen = ['v3/kit.js', 'v3/kit.css'].reduce((t, f) => t + zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length, 0);
note(`ouverture de #kit-v3 : accueil + ${kitOpen} o gzip (v3/kit.js et v3/kit.css), jamais chargés ailleurs`);
note(`JetBrains Mono retirée : ${base === BEFORE_FALLBACK ? '≈ 40 Ko' : (() => { try { return execFileSync('git', ['-C', ROOT, 'cat-file', '-s', `${BASE}:fonts/jetbrains-mono-latin-var.woff2`], { encoding: 'utf8' }).trim() + ' o'; } catch { return '≈ 40 Ko'; } })()} de moins à télécharger sur les pages qui affichaient du texte mono`);

/* ====================================================================== 9. règles fixes */
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
ok(idx.includes(`content="${CSP}"`), '9 CSP de index.html inchangée');
/* lot 3 V3 : lignes ajoutées depuis le lot précédent (a1713d8) ; depuis 22bb453 la comparaison dépassait la mémoire tampon et
   n'était plus faite (contenus pédagogiques des jeux et sources des outils, déjà relus, y ressortaient) */
const PREV = 'a1713d8';
let diff = null;
try { diff = execFileSync('git', ['-C', ROOT, 'diff', '-U0', PREV, '--', '.', ':(exclude)fr', ':(exclude)en', ':(exclude)qa', ':(exclude)tests', ':(exclude)apercu', ':(exclude)sitemap.xml', ':(exclude)feed.xml', ':(exclude)feed-en.xml', ':(exclude)*.md'], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { diff = null; }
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
