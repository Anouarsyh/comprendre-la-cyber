/* Contrôle de la phase 3, partie 3 du schéma (outils : à quoi ça sert, exemple, résultat expliqué, tri par situation), branche
   phase3/outils-usages, base d248be2 (en production).
   Usage : node qa/p3-outils-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne.
   1. chargement : textes et scène de chaque outil dans v3/usages/<outil>-<langue>.js, sur sa seule route et dans sa seule langue ; textes du
      catalogue dans v3/outils-fr.js et v3/outils-en.js (ceux du lot 6 déplacés à l'identique) ; CSP identique à d248be2 ; aucun script ni
      gestionnaire en ligne ; ?v= de 12 chiffres, unique (contrôle souple : au moins 202612250500)
   2. « À quoi ça sert » sur les 10 outils et les 2 labos, FR et EN : dans l'en-tête, avant l'interface ; scène SVG décorative (au moins 4
      formes, ni texte, ni image, ni lien, ni style, classes du jeu de traits seulement) ; cas fictif ; trois repères « Qui s'en sert »,
      « Quand », « Ce que vous obtenez » ; bouton « Essayer avec l'exemple » ; FR et EN équivalents (mêmes clés, mêmes nombres de gestes)
   3. exemple : le bouton remplit l'outil et donne exactement le résultat (verdict, actions, résultat, explication) que les mêmes saisies faites
      à la main sur d248be2 (scénarios fixes, dont ceux de qa/v3-outils-check.mjs) ; la page descend jusqu'au résultat (défilement et focus
      sur « Votre résultat ») ; réponses déjà saisies protégées (deux appuis) sur l'hygiène, la récupération, le diagnostic et le plan
   4. résultat expliqué : « Ce que ça veut dire pour vous » et « Et ensuite ? » (1 à 3 gestes + une lecture liée qui existe) sous le résultat,
      hors du texte comparé (data-cc) ; un texte pour chaque ton de verdict que l'outil peut donner ; masqué sans verdict ou sur une erreur
   5. calculs identiques octet pour octet à d248be2 : tous les fichiers des outils (cœurs de calcul, interfaces, textes, données) inchangés
   6. catalogue #outils FR et EN : « Pour » (public et situation) sur chaque carte, tri par situation (4 situations, chacune mène aux
      bons outils, compteur annoncé, appui de nouveau = tout revoir, combinable avec la recherche) ; page statique sans le tri
   7. mouvement : scènes animées en opacité seulement, nombre de répétitions fini (moins de 5 s), coupé sous prefers-reduced-motion ;
      défilement sans animation sous mouvement réduit
   8. poids à l'ouverture (gzip 9, FR et EN, méthode de qa/v3-outils-check.mjs) : chaque page d'outil au plus +8 % par rapport à d248be2,
      aucune autre des 66 routes de l'audit plus lourde de plus de 1 % ; mesures avant / après
   9. pages statiques des 12 outils : bloc « À quoi ça sert » lisible sans JS (scène, cas, repères), sans bouton
   10. aucune erreur JS, aucune requête hors du site, aucune clé de stockage nouvelle, ni prix, ni service, ni traceur, ni adresse externe,
       aucun domaine réel dans les cas (domaines réservés .example seulement)
   NE MESURE PAS : le rendu réel (mise en page, contrastes à l'écran, animation), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { prodOpener, prodOk, PROD } from './prod-base.mjs';  /* phase 4 : référence de production (budgets de poids, contrôle adapté) */
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';

const BASE = 'd248be2';
const rd = (f, dir = ROOT) => fs.readFileSync(path.join(dir, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'buffer', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const TOOLS = ['outil-risques', 'outil-vulns', 'outil-mdp', 'outil-labo', 'outil-entetes', 'outil-diagnostic', 'outil-email', 'outil-radiographie', 'outil-plan', 'outil-3d', 'outil-hygiene', 'outil-recuperation'];
/* tons de verdict que chaque outil peut donner (appels CY.tverdict de son fichier, hors « vide ») */
const TONS = { 'outil-risques': ['info', 'bad', 'warn', 'ok'], 'outil-vulns': ['bad', 'warn', 'info'], 'outil-mdp': ['bad', 'warn', 'ok'], 'outil-labo': ['info', 'bad', 'ok'], 'outil-entetes': ['ok', 'warn', 'bad'], 'outil-diagnostic': ['bad', 'warn', 'ok'], 'outil-email': ['ok', 'warn', 'bad'], 'outil-radiographie': ['bad', 'warn', 'info'], 'outil-plan': ['warn', 'ok'], 'outil-3d': ['bad', 'ok', 'warn'], 'outil-hygiene': ['warn', 'info', 'ok'], 'outil-recuperation': ['ok', 'warn'] };
const ALL_ERR = [];
let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p3-outils-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, BASEDIR], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);

/* ====================================================================== banc jsdom (site ou d248be2) */
async function boot(dir, lang, hash, { store = {}, reduce = false } = {}) {
  const ORIGIN = 'https://outils.local/', idx = rd('index.html', dir);
  const vc = new VirtualConsole(), errors = [], net = [], scrolls = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push(url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || /max-width:\s*1023/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function (o) { scrolls.push([this.id, o && o.behavior]); };
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.URL.createObjectURL = () => 'blob:' + ORIGIN + 'local'; w.URL.revokeObjectURL = () => {};
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.Worker = undefined; w.print = () => {};
      Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: () => Promise.resolve() }, configurable: true });
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 100 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(80);
  await sleep(150);
  return { w, d, errors, net, scrolls, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const external = net => net.filter(u => !u.startsWith('local '));
const idx = rd('index.html'), v404 = rd('404.html');
const tags = [...idx.matchAll(/<script src="([^"?]+)\?v=[^"]+"[^>]*>/g)].map(m => [m[1], m[0]]);
const tagOf = f => (tags.find(([s]) => s === f) || [, ''])[1];

/* ====================================================================== 1. chargement */
{
  const bad = [];
  for (const id of TOOLS) for (const l of ['fr', 'en']) {
    const f = `v3/usages/${id}-${l}.js`, tg = tagOf(f);
    if (!fs.existsSync(path.join(ROOT, f)) || !/type="text\/x-lazy"/.test(tg) || !tg.includes(`data-routes="${id}"`) || !tg.includes(`data-lang="${l}"`) || !tg.includes(`data-ready="CY.T6U.${l}.${id}"`)) bad.push(f);
  }
  ok(!bad.length, `1 textes et scène de chaque outil : v3/usages/<outil>-<langue>.js (24 fichiers), sur sa seule route, dans sa seule langue ${bad.join(' ')}`);
  ok(['fr', 'en'].every(l => { const tg = tagOf(`v3/outils-${l}.js`); return /data-routes="outils"/.test(tg) && tg.includes(`data-lang="${l}"`); }), '1 textes du catalogue #outils : v3/outils-fr.js et v3/outils-en.js, chacun dans sa langue');
  /* textes du lot 6 déplacés à l'identique (clés ajoutées : pour, A, q, siT, siL, si) */
  const old = gitShow(BASE, 'v3/outils.js');
  if (old) {
    const src = old.toString('utf8'), i = src.indexOf('CY.UNIVERS.P.outils = '), j = src.indexOf('\n};\n', i);
    const O = vm.runInNewContext('(' + src.slice(i + 'CY.UNIVERS.P.outils = '.length, j + 2) + ')');
    const ctx = vm.createContext({ window: {} }); vm.runInContext(rd('v3/outils-fr.js'), ctx); vm.runInContext(rd('v3/outils-en.js'), ctx);
    const N = { fr: ctx.window.CY_TX.outilsFr, en: ctx.window.CY_TX.outilsEn }, diff = [];
    for (const l of ['fr', 'en']) for (const k of Object.keys(O[l])) if (JSON.stringify(O[l][k]) !== JSON.stringify(N[l][k])) diff.push(`${l}.${k}`);
    const add = Object.keys(N.fr).filter(k => !(k in O.fr));
    ok(!diff.length && add.join() === 'pour,A,q,siT,siL,si' && Object.keys(N.en).join() === Object.keys(N.fr).join(), `1 textes du catalogue du lot 6 déplacés à l'identique ; ajouts : ${add.join(', ')} ${diff.join(' ')}`);
  }
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
  const o1 = gitShow(BASE, 'index.html'), o2 = gitShow(BASE, '404.html');
  ok(csp(idx) && (!o1 || csp(o1.toString()) === csp(idx)) && (!o2 || csp(o2.toString()) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}`);
  ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), '1 aucun script ni gestionnaire en ligne');
  const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(vAll.length && vAll.every(v => /^\d{12}$/.test(v) && v === vAll[0]) && +vAll[0] >= 202612250500, `1 ?v= unique à 12 chiffres dans index.html et 404.html, au moins 202612250500 (${vAll[0]})`);
}

/* ====================================================================== 2. « À quoi ça sert » */
const U = { fr: {}, en: {} };
for (const id of TOOLS) for (const l of ['fr', 'en']) { const ctx = vm.createContext({ window: {} }); ctx.window.CY = ctx.CY = {}; vm.runInContext(rd(`v3/usages/${id}-${l}.js`), ctx); U[l][id] = ctx.CY.T6U && ctx.CY.T6U[l] && ctx.CY.T6U[l][id]; }
{
  const bad = [];
  for (const id of TOOLS) {
    const F = U.fr[id], E = U.en[id];
    if (!F || !E) { bad.push(id + ' absent'); continue; }
    if (F.sc !== E.sc) bad.push(id + ' scène différente FR/EN');
    if (F.x.length !== 4 || E.x.length !== 4 || [...F.x, ...E.x].some(s => typeof s !== 'string' || s.length < 5)) bad.push(id + ' repères');
    for (const k of TONS[id]) { const a = F.m[k], b = E.m[k]; if (!a || !b || a.length !== b.length || a.length < 2 || a.length > 4) bad.push(`${id} ton ${k}`); }
    if (Object.keys(F.m).sort().join() !== Object.keys(E.m).sort().join() || Object.keys(F.m).some(k => !TONS[id].includes(k))) bad.push(id + ' tons FR/EN');
    if ([...E.x, ...Object.values(E.m).flat()].some(s => /[éèêàùçœ«»]/.test(s))) bad.push(id + ' texte français dans la version anglaise');
  }
  ok(!bad.length, `2 textes des 12 outils : scène commune, quatre textes (qui, quand, ce que vous obtenez, cas), une explication et 1 à 3 gestes pour chaque ton de verdict possible, FR et EN de même forme ${bad.join(' | ')}`);
}
for (const lang of ['fr', 'en']) {
  const bad = [];
  for (const id of TOOLS) {
    const B = await boot(ROOT, lang, id), { $, $$ } = B, u = $('#t6-u'), hd = $('.c-t6-hd'), X = U[lang][id];
    if (!u || !hd || !hd.contains(u) || !(u.compareDocumentPosition($('#t6-in')) & 4) || (u.compareDocumentPosition($('#t6-ctx')) & 4)) { bad.push(id + ' place'); B.w.close(); continue; }
    const sv = u.querySelector('.c-t6-sc svg'), shapes = sv ? sv.querySelectorAll('rect, path, circle').length : 0;
    if (!sv || sv.getAttribute('aria-hidden') !== 'true' || shapes < 4 || sv.querySelector('text, image, a, use, foreignObject, [style]') || [...sv.querySelectorAll('*')].some(e => e.getAttribute('class') && e.getAttribute('class').split(' ').some(c => !['s', 'f', 'p', 'ef', 'a', 'ft', 'e', 'o', 'd', 'n'].includes(c)))) bad.push(id + ' scène');
    const h = u.querySelector('h2#t6-h-u'), dts = $$('#t6-u dt').map(txt), dds = $$('#t6-u dd').map(txt);
    const R = lang === 'fr' ? ['Qui s’en sert', 'Quand', 'Ce que vous obtenez'] : ['Who uses it', 'When', 'What you get'];
    if (!h || txt(h) !== (lang === 'fr' ? 'À quoi ça sert' : 'What it is for') || u.getAttribute('aria-labelledby') !== 't6-h-u') bad.push(id + ' titre');
    if (dts.join('|') !== R.join('|') || dds.join('|') !== X.x.slice(0, 3).join('|')) bad.push(id + ' repères');
    if (!txt(u.querySelector('.c-t6-cas')).endsWith(X.x[3]) || !/^(Cas fictif|Fictional case)/.test(txt(u.querySelector('.c-t6-cas')))) bad.push(id + ' cas');
    const b = $('#t6-ex');
    if (!b || b.type !== 'button' || b.hidden || txt(b) !== (lang === 'fr' ? 'Essayer avec l’exemple' : 'Try it with the example') || !b.closest('[data-cc]') || b.getAttribute('aria-describedby') !== 't6-ex-n' || !$('#t6-ex-n[role=status]')) bad.push(id + ' bouton');
    if ($$('#t6-in .cc-outil__mode button').length) bad.push(id + ' ancien bouton d\'exemple');
    if ($('details.cc-outil__intro-d') && $('details.cc-outil__intro-d').open) bad.push(id + ' intro détaillée ouverte');
    if (B.errors.length || external(B.net).length) bad.push(`${id} ${B.errors[0] || external(B.net)[0]}`);
    ALL_ERR.push(...B.errors); B.w.close();
  }
  ok(!bad.length, `2 ${lang} 12 pages : « À quoi ça sert » dans l'en-tête après le chapô, avant l'interface (scène SVG décorative, cas fictif, Qui s'en sert / Quand / Ce que vous obtenez, bouton « Essayer avec l'exemple »), intro détaillée repliée ${bad.join(' | ')}`);
}

/* ====================================================================== 3. exemple = scénarios fixes sur d248be2, 4. résultat expliqué */
const norm = s => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, 'hh:mm').replace(/\d[\d\s\u00a0\u202f.,]*\s?(ms|s)(?![a-zà-ÿ])/g, '#$1').replace(/\d[\d\s\u00a0\u202f.,]*\s?(essais par seconde|guesses per second)/g, '').trim();
/* labo : le débit (« essais par seconde ») ne s'affiche que si l'attaque dure assez : retiré, comme les durées, car il dépend de la machine */
function blockText(el) { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('[data-cc], h2, #t6-v, script, style, svg title').forEach(n => n.remove()); return norm(c.textContent); }
function snap(B) {
  const v = B.$('#t6-v');
  return JSON.stringify({ v: v ? v.dataset.v : null, w: norm((v && v.querySelector('.c-t6-vw') || {}).textContent || ''), s: norm((v && v.querySelector('.c-t6-vs') || {}).textContent || ''),
    todo: B.$$('#t6-todo > li').map(li => norm(li.textContent).replace(/\s*→$/, '')), res: blockText(B.$('#t6-res')), int: blockText(B.$('#t6-int')) });
}
const PLAN = JSON.stringify({ a: { org: '', size: 's1', sector: 'com', remote: 'yes', it: 'int', itRole: '', itPhone: '', decider: '', decPhone: '', assets: ['mail'], sensitive: 'yes', downtime: 'h', backup: 'no', mfa: 'no', insur: 'no', contract: 'no' }, step: 3, done: true, saved: null });
/* saisies à la main sur d248be2, équivalentes à chaque exemple (vulns, labo, en-têtes, email, radiographie : exemples existants de l'outil ;
   mot de passe, diagnostic, hygiène, récupération : scénarios fixes de qa/v3-outils-check.mjs ; risques, 3D, plan : saisies du même genre) */
const PW = l => l === 'en' ? 'sunshine2026!' : 'soleil2026!';
const MAIN = {
  'outil-vulns': () => [{}, [['click', '[data-demo="0"]']]],
  'outil-mdp': l => [{}, [['set', '#pw', PW(l)]]],
  'outil-labo': l => [{}, [['set', '#lb-pw', PW(l)], ['click', '#lb-run'], ['wait', 9000]]],
  'outil-entetes': () => [{}, [['click', '[data-ex="mid"]'], ['click', '#se-run']]],
  'outil-email': () => [{}, [['click', '[data-ex="weak"]'], ['click', '#em-run']]],
  'outil-radiographie': () => [{}, [['click', '[data-ex="spoof"]'], ['click', '#rx-run']]],
  'outil-risques': l => [{}, [['set', '#r-nom', l === 'en' ? 'Stolen laptop holding customer files' : 'Ordinateur portable volé avec des fichiers clients'], ['select', '#r-p', '4'], ['select', '#r-i', '5'], ['submit', '#rf']]],
  'outil-diagnostic': () => [{}, [['diag']]],
  'outil-plan': () => [{ 'cyber-plan': PLAN }, []],
  'outil-3d': () => [{}, [['click', '[data-l="5"]']]],
  'outil-hygiene': () => [{}, [['all', '.c-hy-q input[type=radio][value="1"]']]],
  'outil-recuperation': l => [{}, [['set', '[data-k="n"]', l === 'en' ? 'Personal email' : 'Messagerie perso'], ['select', 'select[data-k="rec"]', 'tel']]]
};
async function steps(B, list) {
  const { w, $, $$ } = B;
  for (const [k, s, v] of list) {
    const el = typeof s === 'string' && k !== 'all' ? $(s) : null;
    if (k === 'click') { if (el) click(w, el); await sleep(120); }
    else if (k === 'set') { if (el) { el.value = v; fire(w, el, 'input'); fire(w, el, 'change'); } await sleep(120); }
    else if (k === 'select') { if (el) { el.value = v; fire(w, el, 'change'); } await sleep(80); }
    else if (k === 'submit') { if (el) el.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(120); }
    else if (k === 'all') { for (const e of $$(s)) { e.checked = true; fire(w, e, 'change'); } await sleep(100); }
    else if (k === 'wait') { await waitV(B, s); }
    else if (k === 'diag') { const names = [...new Set($$('.dg-qs input[type=radio]').map(i => i.name))]; names.forEach((n, i) => { const o = $$(`.dg-qs input[name="${n}"]`); const e = o[i % o.length]; e.checked = true; click(w, e); fire(w, e, 'change'); }); await sleep(200); }
  }
}
async function waitV(B, ms) { for (let i = 0; i < ms / 100 && (!B.$('#t6-v') || B.$('#t6-v').dataset.v === 'vide' || B.$('#tp').dataset.st === 'calcul'); i++) await sleep(100); await sleep(200); }
const KEYS = { base: new Set(), site: new Set() };
for (const lang of ['fr', 'en']) {
  const diff = [], scroll = [], sensBad = [], lect = [];
  for (const id of TOOLS) {
    const N = await boot(ROOT, lang, id), b = N.$('#t6-ex');
    if (!b) { diff.push(id + ' sans bouton'); N.w.close(); continue; }
    click(N.w, b); await sleep(150); if (id === 'outil-labo') await waitV(N, 9000); await sleep(150);
    const after = snap(N);
    if (!N.scrolls.some(([e, bh]) => e === 't6-res' && bh === 'smooth') || N.d.activeElement !== N.$('#t6-h-res')) scroll.push(id);
    /* résultat expliqué */
    const S = N.$('#t6-sens'), v = N.$('#t6-v').dataset.v, X = U[lang][id].m[v];
    if (!S || S.hidden || !S.hasAttribute('data-cc') || S.parentElement !== N.$('#t6-res') || S.previousElementSibling !== N.$('#t6-vis') || !X) sensBad.push(`${id} (${v})`);
    else {
      const hs = [...S.querySelectorAll('h3')].map(txt), lis = [...S.querySelectorAll('.c-t6-sg > li')], a = S.querySelector('.c-t6-sg a.c-t6-lnk');
      if (hs.join('|') !== (lang === 'fr' ? 'Ce que ça veut dire pour vous|Et ensuite ?' : 'What it means for you|What next?') || txt(S.querySelector('.c-t6-sp')) !== X[0] || lis.length !== X.length) sensBad.push(`${id} contenu`);
      const r = a && a.getAttribute('href').slice(1);
      if (!a || !fs.existsSync(path.join(ROOT, lang, r || '-', 'index.html')) || !N.w.CY.item(r) || !txt(a).includes(N.w.CY.item(r).t.replace(/[\s\u00a0\u202f]+/g, ' ').trim()) || !/^(article|fiche)-/.test(r)) lect.push(id);
    }
    Object.keys(N.w.localStorage).forEach(k => KEYS.site.add(k));
    ALL_ERR.push(...N.errors); if (N.errors.length || external(N.net).length) diff.push(`${id} ${N.errors[0] || external(N.net)[0]}`);
    N.w.close();
    if (BASEDIR) {
      const [store, list] = MAIN[id](lang), A = await boot(BASEDIR, lang, id, { store });
      await steps(A, list); await sleep(150);
      const before = snap(A); Object.keys(A.w.localStorage).forEach(k => KEYS.base.add(k)); A.w.close();
      if (before !== after) { diff.push(id); const x = JSON.parse(before), y = JSON.parse(after); for (const f in x) if (JSON.stringify(x[f]) !== JSON.stringify(y[f])) { const s1 = String(x[f]), s2 = String(y[f]); let i = 0; while (s1[i] === s2[i]) i++; note(`3 ${lang} ${id} ${f} : ${BASE} « …${s1.slice(Math.max(0, i - 40), i + 60)} » / exemple « …${s2.slice(Math.max(0, i - 40), i + 60)} »`); break; } }
      if (JSON.parse(after).v === 'vide') diff.push(id + ' sans verdict');
    }
  }
  ok(!diff.length, `3 ${lang} 12 outils : « Essayer avec l'exemple » remplit l'outil et donne le même verdict, les mêmes actions, le même résultat et la même explication que les mêmes saisies faites à la main sur ${BASE} ${diff.join(' | ')}`);
  ok(!scroll.length, `3 ${lang} la page descend jusqu'au résultat (défilement doux, focus sur « Votre résultat ») ${scroll.join(' ')}`);
  ok(!sensBad.length, `4 ${lang} résultat expliqué sous le verdict et sa visualisation : « Ce que ça veut dire pour vous » (le texte du ton du verdict), « Et ensuite ? » (gestes + lecture), hors du texte comparé (data-cc) ${sensBad.join(' | ')}`);
  ok(!lect.length, `4 ${lang} chaque résultat expliqué mène à un article ou une fiche qui existe, sous son vrai titre ${lect.join(' ')}`);
}
{
  const extra = [...KEYS.site].filter(k => !KEYS.base.has(k) && k !== 'cyber-lang');
  ok(!extra.length, `10 aucune clé de stockage nouvelle après les exemples (clés : ${[...KEYS.site].join(', ')}) ${extra.join(' ')}`);
}
/* masqué sans verdict et sur une erreur ; réponses déjà saisies protégées */
{
  const bad = [];
  { const B = await boot(ROOT, 'fr', 'outil-email'); if (!B.$('#t6-sens').hidden) bad.push('email : visible sans verdict'); B.w.close(); }
  { const B = await boot(ROOT, 'fr', 'outil-entetes'); click(B.w, B.$('#t6-ex')); await sleep(200); const vis = !B.$('#t6-sens').hidden; click(B.w, B.$('#se-clear')); click(B.w, B.$('#se-run')); await sleep(200); if (!vis || !B.$('#t6-sens').hidden || B.$('#tp').dataset.st !== 'erreur') bad.push('en-têtes : pas masqué sur l\'erreur'); B.w.close(); }
  { const B = await boot(ROOT, 'fr', 'outil-labo'); B.$('#lb-pw').value = 'Zq#8vLp!2mXr9wT-k4'; click(B.w, B.$('#lb-run')); await sleep(150); const busy = B.$('#t6-sens').hidden; click(B.w, B.$('#lb-stop')); await sleep(200); if (!busy || B.$('#t6-sens').hidden || B.$('#t6-v').dataset.v !== 'info') bad.push('labo : calcul / arrêt'); B.w.close(); }
  for (const [id, prep, tag] of [['outil-hygiene', B => { const e = B.$('.c-hy-q input[value="2"]'); e.checked = true; fire(B.w, e, 'change'); }, 'hygiène'], ['outil-recuperation', B => { const e = B.$('select[data-k="rec"]'); e.value = 'mail'; fire(B.w, e, 'change'); }, 'récupération'], ['outil-diagnostic', B => { const e = B.$('.dg-qs input[type=radio]'); click(B.w, e); }, 'diagnostic']]) {
    const B = await boot(ROOT, 'fr', id); prep(B); await sleep(120); const s0 = snap(B), b = B.$('#t6-ex');
    click(B.w, b); await sleep(150);
    const held = snap(B) === s0 && txt(b) === 'Remplacer par l’exemple' && /remplacées/.test(txt(B.$('#t6-ex-n'))) && !B.scrolls.length;
    click(B.w, b); await sleep(200);
    if (!held || snap(B) === s0 || txt(b) !== 'Essayer avec l’exemple' || !B.scrolls.length) bad.push(tag + ' : réponses non protégées');
    ALL_ERR.push(...B.errors); B.w.close();
  }
  { const P2 = JSON.stringify({ a: { org: 'Atelier Exemple', size: 's3', sector: 'sante', remote: 'no', it: 'both', assets: ['mail', 'bank'], sensitive: 'no', downtime: 'w', backup: 'yes', mfa: 'all', insur: 'yes', contract: 'yes' }, step: 3, done: true, saved: null });
    const B = await boot(ROOT, 'en', 'outil-plan', { store: { 'cyber-plan': P2 } }), s0 = snap(B); click(B.w, B.$('#t6-ex')); await sleep(150);
    if (snap(B) !== s0 || txt(B.$('#t6-ex')) !== 'Replace with the example' || !JSON.parse(B.w.localStorage.getItem('cyber-plan')).a.org) bad.push('plan : plan enregistré non protégé');
    click(B.w, B.$('#t6-ex')); await sleep(200); if (snap(B) === s0) bad.push('plan : deuxième appui sans effet'); ALL_ERR.push(...B.errors); B.w.close(); }
  { const B = await boot(ROOT, 'fr', 'outil-risques'); click(B.w, B.$('#t6-ex')); await sleep(200); const n1 = B.$$('#r-table tr, #r-table li').length; click(B.w, B.$('#t6-ex')); await sleep(200); if (B.$$('#r-table tr, #r-table li').length !== n1 || txt(B.$('#t6-ex')) !== 'Essayer avec l’exemple') bad.push('risques : exemple ajouté deux fois'); ALL_ERR.push(...B.errors); B.w.close(); }
  ok(!bad.length, `4 résultat expliqué masqué sans verdict, pendant un calcul et sur une erreur ; 3 réponses déjà saisies protégées (deux appuis, message annoncé) sur l'hygiène, la récupération, le diagnostic et le plan ; exemple des risques jamais ajouté deux fois ${bad.join(' | ')}`);
}

/* ====================================================================== 5. calculs et fichiers des outils inchangés */
{
  const FILES = ['calc-prio.js', 'cvss4.js', 'calc-mdp.js', 'lab.js', 'lab-worker.js', 'scene3d.js', 'outil-vulns.js', 'outil-vulns-fr.js', 'outil-vulns-en.js', 'outil-mdp.js', 'outil-mdp-fr.js', 'outil-mdp-en.js', 'outil-risques.js', 'outil-risques-fr.js', 'outil-risques-en.js',
    'sectest.js', 'sectest-fr.js', 'sectest-en.js', 'diagnostic.js', 'diagnostic-fr.js', 'diagnostic-en.js', 'tool-email.js', 'tool-email-fr.js', 'tool-email-en.js', 'tool-radiographie.js', 'tool-radiographie-fr.js', 'tool-radiographie-en.js', 'tool-plan.js', 'tool-plan-fr.js', 'tool-plan-en.js',
    'outil-3d.js', 'outil-3d-fr.js', 'outil-3d-en.js', 'outil-hygiene.js', 'outil-recuperation.js', 'v3/outil-plus.js', 'v2/fiches.js', 'data.js', 'data-en.js', 'tests/prio.test.mjs'];
  /* partie 4 (nouveaux jeux, qa/p3-jeux-check.mjs) : v2/fiches.js et data-en.js gagnent seulement les lignes des trois jeux et les
     comptes de jeux (thirteen, eight) ; ces ajouts retirés, ils doivent rester identiques à d248be2 (contrôle adapté) */
  /* phase 4, outils animés (qa/p4-outils-check.mjs) : v3/outil-plus.js gagne seulement le bloc « résultat animé » (P4-10) ; ce bloc retiré,
     il doit rester identique à d248be2 (contrôle adapté) */
  const strip4 = (f, b) => f === 'v3/outil-plus.js' ? Buffer.from(b.toString('utf8').replace(/\/\* phase 4 \(P4-10\)[\s\S]*?(?=\/\* animations d'agrément)/, ''))
    : f === 'v2/fiches.js' ? Buffer.from(b.toString('utf8').replace(/^jeu-(lumi|faisceau|crise|maison) .*\n/gm, ''))   /* phase 6 : + la ligne de Ma maison numérique (qa/p6-maison-check.mjs) */
    : f === 'data-en.js' ? Buffer.from(b.toString('utf8').replace(/^EN_UI\.fun\.push\(\['jeu-lumi'.*\n/m, '').replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-maison'\)\).*\n/m, '').replace('nine cyber situations', 'eight cyber situations')   /* phase 6 : liste anglaise et compte (nine) de Ma maison numérique */.replace(/^if \(typeof UI_TEXT !== 'undefined' && !UI_TEXT\.en\.games\.some\(x => x\[0\] === 'jeu-crise'\)\).*\n/m, '').replace('thirteen games', 'eleven games').replace('eight cyber situations', 'seven cyber situations')) : b;
  const changed = FILES.filter(f => { const o = gitShow(BASE, f); return !o || !o.equals(strip4(f, fs.readFileSync(path.join(ROOT, f)))); });
  ok(BASEDIR && !changed.length, `5 calculs identiques octet pour octet à ${BASE} : ${FILES.length} fichiers des outils (cœurs de calcul, interfaces, textes, exemples, fiches, données) inchangés ${changed.join(' ')}`);
}

/* ====================================================================== 6. catalogue */
for (const lang of ['fr', 'en']) {
  const B = await boot(ROOT, lang, 'outils'), { w, $, $$ } = B, bad = [];
  const SIT = { mail: ['outil-radiographie', 'outil-email'], comptes: ['outil-mdp', 'outil-recuperation', 'outil-hygiene', 'outil-labo'], site: ['outil-entetes', 'outil-vulns', 'outil-email'], equipe: ['outil-plan', 'outil-diagnostic', 'outil-risques', 'outil-3d', 'outil-labo'] };
  const lis = $$('.cc-o li[data-id]');
  if (lis.length !== 12 || lis.some(li => !/^Pour : .+ · « .+ »$|^For: .+ · “.+”$/.test(txt(li.querySelector('.cc-o-pour'))))) bad.push('« Pour » sur chaque carte');
  if (lis.some(li => li.querySelectorAll('a').length !== 1)) bad.push('un seul lien par carte');
  if (!TOOLS.every(id => Object.values(SIT).some(L => L.includes(id)))) bad.push('outil sans situation');
  const S = $('.cc-o-sit'), btn = $$('.cc-o-sit [data-si]'), out = $('.cc-u-outils [role=status]');
  if (!S || !S.querySelector('h2#o-si') || btn.length !== 4 || btn.some(b => b.type !== 'button' || b.getAttribute('aria-pressed') !== 'false' || !b.classList.contains('cc-filtre')) || (S.compareDocumentPosition($('.cc-o-phare')) & 4) === 0) bad.push('bloc du tri');
  else {
    const L = lang === 'fr' ? ['J’ai reçu un message douteux', 'Je veux sécuriser mes comptes', 'Je gère un site ou des serveurs', 'Je prépare mon équipe'] : ['I received a doubtful message', 'I want to secure my accounts', 'I run a website or servers', 'I am preparing my team'];
    for (const [i, b] of btn.entries()) {
      if (!txt(b).startsWith(L[i])) bad.push('libellé ' + b.dataset.si);
      click(w, b); await sleep(40);
      const vis = [...new Set($$('.cc-o li[data-id]:not([hidden])').map(l => l.dataset.id))].sort();
      if (vis.join() !== [...SIT[b.dataset.si]].sort().join() || b.getAttribute('aria-pressed') !== 'true' || btn.some(x => x !== b && x.getAttribute('aria-pressed') !== 'false') || !new RegExp(`^${vis.length}\\b`).test(txt(out)) || txt(b.querySelector('.cc-filtre__n')) !== String(SIT[b.dataset.si].length)) bad.push(`situation ${b.dataset.si} : ${vis.join(' ')}`);
    }
    click(w, btn[3]); await sleep(40);
    if ($$('.cc-o li[data-id]:not([hidden])').length !== 12 || btn[3].getAttribute('aria-pressed') !== 'false') bad.push('appui de nouveau : tout revoir');
    click(w, btn[1]); const q = $('.cc-u-outils input[type=search]'); q.value = lang === 'fr' ? 'mot de passe' : 'password'; fire(w, q, 'input'); await sleep(40);
    const v2 = $$('.cc-o li[data-id]:not([hidden])').map(l => l.dataset.id);
    if (!v2.length || v2.some(id => !SIT.comptes.includes(id))) bad.push('situation + recherche ' + v2.join(' '));
  }
  ok(!bad.length, `6 ${lang} catalogue : « Pour » (public · situation) sur les 12 cartes, tri par situation (4 boutons bascule, chacun ne garde que ses outils, compteur annoncé, appui de nouveau = tout revoir, combinable avec la recherche) ${bad.join(' | ')}`);
  ALL_ERR.push(...B.errors); if (external(B.net).length) ok(false, '6 requête hors du site ' + external(B.net)[0]);
  w.close();
}
{
  const bad = [];
  for (const l of ['fr', 'en']) { const D = new JSDOM(rd(`${l}/outils/index.html`)).window.document, M = D.querySelector('main'); if (M.querySelector('.cc-o-sit, button') || M.querySelectorAll('li[data-id]').length !== 12 || M.querySelectorAll('.cc-o-pour').length !== 12) bad.push(l); }
  ok(!bad.length, `6 pages statiques fr/outils et en/outils : 12 cartes avec « Pour », sans le tri (boutons) ${bad.join(' ')}`);
}

/* ====================================================================== 7. mouvement */
{
  const css = rd('v3/outil.css'), bad = [];
  const kf = /@keyframes cc-o-pouls \{([^}]*\})\s*\}?/.exec(css), an = /\.c-t6-sc \.n \{ animation: cc-o-pouls ([\d.]+)s [^;]*? (\d+) alternate; \}/.exec(css);
  /* phase 4, outils animés : le pouls d'opacité des scènes (.n) est remplacé par les mini-animations de v3/scene.js (boucle douce avec
     Pause, arrêts hors écran, onglet caché, survol, focus ; aucune sous mouvement réduit), contrôlées par qa/p4-outils-check.mjs (adapté) */
  const p4 = !kf && !an && fs.existsSync(path.join(ROOT, 'v3/scene.js')) && /iterations: Infinity/.test(rd('v3/scene.js')) && /prefers-reduced-motion: reduce/.test(rd('v3/scene.js'));
  if (!p4 && (!kf || /(^|[{;\s])(?!opacity)[a-z-]+\s*:/.test(kf[1].replace(/\b(from|to|\d+%)\s*\{/g, '{')))) bad.push('images clés hors opacité');
  if (!p4 && (!an || +an[1] * +an[2] >= 5)) bad.push('répétitions : ' + (an ? an[1] + ' s × ' + an[2] : 'absentes'));
  if (!/prefers-reduced-motion: reduce\) \{ \.cc-outil \*, \.cc-outil ::before, \.cc-outil ::after \{ animation: none !important; transition: none !important; \}/.test(css)) bad.push('mouvement réduit');
  if (/transition:[^;]*\b(?!transform|opacity|border-color|background-color|box-shadow|color)\w+/.test(rd('v3/outils.css').split('/* phase 3')[1] || '')) bad.push('outils.css');
  const B = await boot(ROOT, 'fr', 'outil-mdp', { reduce: true }); click(B.w, B.$('#t6-ex')); await sleep(200);
  if (!B.scrolls.some(([e, bh]) => e === 't6-res' && bh === 'auto')) bad.push('défilement animé sous mouvement réduit');
  B.w.close();
  ok(!bad.length, `7 mouvement : scènes animées ${an ? 'en opacité seulement, ' + an[2] + ' répétitions de ' + an[1] + ' s (moins de 5 s)' : 'par v3/scene.js (phase 4, avec Pause)'}, coupé sous « réduire les animations » ; défilement immédiat sous mouvement réduit ${bad.join(' | ')}`);
  const colors = ['v3/outil.css', 'v3/outils.css'].flatMap(f => [...rd(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)].map(m => f + ' ' + m[0])).filter(x => !/#0000$/.test(x));
  ok(!colors.length && /\.c-t6-sens\[hidden\] \{ display: none; \}/.test(css) && /forced-colors: active\) \{ \.cc-outil :is\([^)]*\.c-t6-u, \.c-t6-sens\)/.test(css) && /\.c-t6-exb\) \{ display: none; \}/.test(css), `7 CSS : jetons seulement (scènes en clair et en sombre), bloc masqué respecté, couleurs forcées, bouton masqué à l'impression ${colors.join(' ')}`);
}

/* ====================================================================== 8. poids */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const T = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
  const start = T.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1]);
  const base = gz('index.html') + [...css, ...start].reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base; const seen = new Set();
    for (const t of T) {
      if (!/text\/x-lazy/.test(t)) continue;
      const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
      if (!((rs && fits(rs, h)) || (af && fits(af, h))) || (dl && dl !== l)) continue;
      k += gz(/src="([^"?]+)/.exec(t)[1]);
      for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); }
    }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [], heavyT = [], P = prodOpener(opener) /* phase 4 */;
  const AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
  const R = [...new Set([...AUD, 'comprendre', 'pratiquer', 'jeux-divertissement', 'jeux-reflexion'])];
  for (const r of R) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (prodOk(P, r, l, a)) { /* phase 4 : au plus +2 % qu'en production (141a0b3f, illustrations d'outils du propriétaire comprises) */ } else if (TOOLS.includes(r)) { if (a > b * 1.08) heavyT.push(`${r} ${l} +${((a / b - 1) * 100).toFixed(1)} %`); } else if (/^jeu-/.test(r)) { /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */ } else if (a > b * 1.02 /* partie 4 : +1 % de plus permis aux autres routes, contrôlé par qa/p3-jeux-check.mjs § 7 par rapport à 2ee3674 (contrôle adapté) */) heavy.push(`${r} ${l} +${((a / b - 1) * 100).toFixed(2)} %`); }
  ok(TOOLS.every(r => AUD.includes(r)) && !heavyT.length, `8 chaque page d'outil au plus +8 % (gzip 9) à l'ouverture par rapport à ${BASE}, FR et EN ${heavyT.join(', ')}`);
  ok(R.length >= 66 && !heavy.length, `8 aucune des ${R.length - TOOLS.length} autres routes plus lourde de plus de 1 % qu'à ${BASE} (+1 % de la partie 4) ${heavy.slice(0, 6).join(', ')}`);
  let mx = 0;
  for (const r of ['accueil', 'pratiquer', 'outils', ...TOOLS]) { note(`8 ${r} : ${['fr', 'en'].map(l => { const b = before(r, l), a = after(r, l); if (TOOLS.includes(r)) mx = Math.max(mx, a / b - 1); return `${l.toUpperCase()} ${b} → ${a} (${a - b >= 0 ? '+' : ''}${a - b}, ${((a / b - 1) * 100).toFixed(2)} %)`; }).join(' ; ')}`); }
  note(`8 hausse la plus forte d'une page d'outil : +${(mx * 100).toFixed(2)} %`);
}

/* ====================================================================== 9. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) for (const id of TOOLS) {
    const f = path.join(ROOT, l, id, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${l}/${id} absente`); continue; }
    const H = fs.readFileSync(f, 'utf8'), M = new JSDOM(H).window.document.querySelector('main'), u = M.querySelector('.c-t6-u');
    if (!u || !u.querySelector('.c-t6-sc svg path, .c-t6-sc svg rect') || !txt(u.querySelector('.c-t6-cas')).endsWith(U[l][id].x[3]) || u.querySelectorAll('dd').length !== 3 || u.querySelector('button, .c-t6-exb') || M.querySelector('button')) bad.push(`${l}/${id}`);
  }
  ok(!bad.length, `9 pages statiques FR et EN des 12 outils : « À quoi ça sert » lisible sans JS (scène, cas, trois repères), sans bouton ${bad.slice(0, 6).join(', ')}`);
}

/* ====================================================================== 10. textes, domaines, erreurs */
{
  const NEW = ['v3/outil.js', 'v3/outil-fr.js', 'v3/outil-en.js', 'v3/outil.css', 'v3/outils.js', 'v3/outils-fr.js', 'v3/outils-en.js', 'v3/outils.css', 'v3/univers.js', ...TOOLS.flatMap(id => [`v3/usages/${id}-fr.js`, `v3/usages/${id}-en.js`])];
  const hit = NEW.filter(f => /\bAYS\b|(\d+[,.]\d{2}\s*(\$|€))|\btarifs?\b|\bprix\b|\bprices?\b|\bdevis\b|\bemployeur\b|\bemployer\b|\bmes services\b|\bmy services\b|google-analytics|gtag\(|matomo|hotjar|https?:\/\//i.test(rd(f)));
  ok(!hit.length, `10 ni « AYS », ni prix, ni service, ni employeur, ni traceur, ni adresse externe dans les ${NEW.length} fichiers de la partie ${hit.join(', ')}`);
  const texts = TOOLS.flatMap(id => ['fr', 'en'].flatMap(l => [...U[l][id].x, ...Object.values(U[l][id].m).flat()]));
  const dom = texts.flatMap(s => s.match(/\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|fr|io|eu|be|ch|ca|de|uk|info|biz)\b/gi) || []).filter(x => !/(^|\.)example\.(com|net|org)$/i.test(x));
  const cve = texts.filter(s => /\bCVE-\d{4}-\d+|\d+\s?%/.test(s));
  ok(!dom.length && !cve.length, `10 aucun domaine réel, aucune CVE, aucun pourcentage ni statistique dans les ${texts.length} textes ajoutés ${[...dom, ...cve].slice(0, 3).join(' | ')}`);
  const inl = ['v3/outil.js', 'v3/outils.js', ...TOOLS.map(id => `v3/usages/${id}-fr.js`)].filter(f => /\sstyle="|setAttribute\(\s*'style'|<script/i.test(rd(f)));
  ok(!inl.length, `10 aucun attribut style écrit dans le HTML, aucun script en ligne ${inl.join(', ')}`);
}
ok(!ALL_ERR.length, `10 aucune erreur JS ${ALL_ERR.slice(0, 3).join(' | ')}`);
if (BASEDIR) fs.rmSync(BASEDIR, { recursive: true, force: true });
console.log(fail ? `\n✗ ${fail} contrôle(s) en échec` : '\n✓ TOUT OK');
process.exit(fail ? 1 : 0);
