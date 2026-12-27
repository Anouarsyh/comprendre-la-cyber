/* Contrôle de la phase 4 : « monde animé » (globe de l'accueil, Cyber Atlas en quatre séquences, déclinaisons des en-têtes).
   Usage : node qa/p4-monde-check.mjs <dossier du site>
   1. index.html : moteur v3/monde.js (+ v3/monde.css) à la demande (data-need="monde"), jamais à l'ouverture ; ?v= unique et récent ;
      CSP identique à origin/main ; aucun script en ligne
   2. sources du moteur : une seule boucle requestAnimationFrame, aucun écouteur de défilement, aucune requête ni image, aucune couleur
      écrite en dur (jetons lus sur l'hôte), plafonds de nœuds (220 ordinateur, 110 mobile), 30 i/s sur mobile, netteté (devicePixelRatio
      borné à 2), arrêt hors écran (IntersectionObserver), onglet caché (visibilitychange), départ de la route (isConnected), mouvement
      réduit ; dessin sans allocation (ni new, ni tableau, ni objet, ni fonction fléchée dans draw()) ; réglages de toutes les scènes
   3. accueil (jsdom, FR et EN, ordinateur) : scène principale du bandeau (boîte réservée, texte alternatif, légende en 4 repères,
      compteur), moteur absent à l'ouverture ; chargé à l'approche ; canevas ajouté, nœuds ≤ 220, images dessinées ; Pause commune
      (libellé qui change, boucle arrêtée, relance) ; hors écran : arrêt ; onglet caché : arrêt ; changement de route : scène détruite
   4. mouvement réduit : image fixe (aucune boucle), pas de bouton Pause, une menace isolée affichée au compteur
   5. Cyber Atlas : globe en 4 séquences (data-monde="atlas") ; l'étape vient de l'IntersectionObserver des chapitres et passe au moteur ;
      réglages interpolés (pas de saut) vers ceux du chapitre ; aucun écouteur de défilement global ; mobile : une scène par chapitre,
      chacune dans son état, au plus 110 nœuds et 30 i/s ; mouvement réduit : images fixes, changement d'étape = nouvelle image
   6. déclinaisons : #comprendre, #pratiquer, #outils, #jeux (en-tête et deux tuiles), #jeux-divertissement, #jeux-reflexion :
      une scène [data-monde] par en-tête, décrite en FR et en EN, plus d'illustration SVG d'en-tête ; chargement à l'approche
   7. pages statiques : accueil avec la scène décrite et les 4 chapitres de l'Atlas lisibles sans script ; aucun canevas
   8. poids : moteur (script ≤ 9 Ko gzip, feuille ≤ 1 Ko) ; accueil à l'ouverture ≤ origin/main + 6 Ko ; aucune autre page plus lourde de plus de 2 %
   NE MESURE PAS : le rendu réel (beauté du globe, fluidité, netteté), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gz = (f, dir = ROOT) => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const tag = src => (new RegExp(`<script src="${src.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];
const tm = tag('v3/monde.js');
ok(/type="text\/x-lazy"/.test(tm) && /data-need="monde"/.test(tm) && /data-css="v3\/monde\.css"/.test(tm) && /data-ready="CY\.MONDE"/.test(tm) && !/data-routes=|data-after=/.test(tm) && !/monde\.css/.test(idx.replace(tm, '')),
  '1 moteur v3/monde.js (+ v3/monde.css) à la demande (data-need="monde"), ni à l\'ouverture ni après chaque route');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1], vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
ok(+VER >= 202612262100 && vAll.every(v => v === VER), `1 ?v=${VER} partout dans index.html et 404.html (${vAll.length}), au moins celle de la phase 4`);
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1], oldIdx = gitShow('origin/main', 'index.html');
ok(csp(idx) && (!oldIdx || csp(oldIdx) === csp(idx)) && !/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx),
  `1 CSP identique à origin/main${oldIdx ? '' : ' (historique absent)'}, aucun script ni gestionnaire en ligne`);

/* ====================================================================== 2. sources */
const MJS = rd('v3/monde.js'), MCSS = rd('v3/monde.css'), code = MJS.replace(/\/\*[\s\S]*?\*\//g, '');
ok((code.match(/requestAnimationFrame\(/g) || []).length === 2 && /function loop\(/.test(code) && !/addEventListener\(\s*'scroll'|onscroll|scrollY|pageYOffset/.test(code),
  '2 une seule boucle requestAnimationFrame pour toutes les scènes ; aucun écouteur ni lecture du défilement');
ok(!/fetch\(|XMLHttpRequest|new Image|<img|url\(|https?:\/\/|import\(/.test(code) && !/#[0-9a-f]{3,8}\b(?!['"]?\))/i.test(code.replace(/\/\^#\?\(\[0-9a-f\]\{6\}\)\$\/i/, '')) && /getPropertyValue/.test(code) && /'--u-accent'/.test(code) && /'--erreur'/.test(code),
  '2 aucune requête, aucune image, aucune couleur écrite en dur : jetons V3 lus sur l\'hôte (accent d\'univers, erreur, succès, alerte)');
ok(/mob \? 110 : 220/.test(code) && /cap = mob \? 1 \/ 30 : 0/.test(code) && /M\.min\(2, window\.devicePixelRatio/.test(code),
  '2 nœuds selon la taille : au plus 220 sur ordinateur, 110 sur mobile ; 30 i/s sur mobile ; netteté haute densité (devicePixelRatio, borné à 2)');
ok(/new IntersectionObserver\(/.test(code) && /'visibilitychange'/.test(code) && /isConnected/.test(code) && /prefers-reduced-motion: reduce/.test(code) && /ResizeObserver/.test(code) && /function still\(/.test(code),
  '2 arrêt hors écran, onglet caché, départ de la route ; image fixe sous mouvement réduit ; redimensionnement suivi');
const drawBody = (() => { const i = code.indexOf('function draw() {'); let d = 0, j = code.indexOf('{', i); for (; j < code.length; j++) { if (code[j] === '{') d++; else if (code[j] === '}' && !--d) break; } return code.slice(i, j); })();
ok(drawBody.length > 2000 && !/\bnew\b|=>|= \[|\(\[|= \{ |\.map\(|\.filter\(|\.slice\(|\.concat\(/.test(drawBody), `2 dessin d'une image sans allocation : ni new, ni tableau, ni objet, ni fonction créée dans draw() (${drawBody.length} caractères)`);
const PRE = new Function('return ' + (/const PRE = (\{[\s\S]*?\n\});/.exec(MJS) || [])[1])(), KN = (/const K = '([^']+)'/.exec(MJS) || [])[1].split(' ');
ok(['accueil', 'a1', 'a2', 'a3', 'a4', 'comprendre', 'pratiquer', 'jeux', 'jeux-r'].every(k => PRE[k] && PRE[k].length === KN.length) && /PRE\.outils = PRE\.pratiquer; PRE\['jeux-d'\] = PRE\.jeux; PRE\.atlas = PRE\.accueil;/.test(MJS),
  `2 réglages (${KN.length} paramètres) : accueil, 4 états de l'Atlas, Comprendre, Pratiquer et Outils, Jeux (divertissement, réflexion)`);
const P = (k, n) => PRE[k][KN.indexOf(n)];
ok(P('a1', 'id') === 1 && P('a2', 'enc') === 1 && P('a3', 'threat') === 1 && P('a3', 'vuln') === 1 && P('a4', 'ring') === 1 && P('a4', 'rec') === 1 && P('comprendre', 'page') === 1 && P('pratiquer', 'scan') === 1 && P('jeux', 'spark') === 1 && P('accueil', 'ring') === 1 && P('accueil', 'threat') > .5,
  '2 chaque séquence a son trait : identités (1), flux chiffrés (2), menaces et vulnérables (3), défense et reprise (4), pages (Comprendre), faisceau (Pratiquer), particules (Jeux)');
ok(/\.cc-monde__pause[^{]*\{[^}]*min-block-size: var\(--cible\)/.test(MCSS) && /\.cc-monde__pause--icone \{[^}]*inline-size: var\(--cible\)/.test(MCSS) && /:focus-visible/.test(MCSS) && !/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(MCSS),
  '2 bouton Pause : cible de 44 px, focus visible, couleurs des jetons');
const ACC = rd('v3/accueil.css');
ok(/\.cc-monde__scene \{[^}]*aspect-ratio: 4 \/ 3;[^}]*radial-gradient\(closest-side, var\(--u-teinte\)/.test(ACC) && /\.cc-acc-monde \.cc-monde__scene \{ aspect-ratio: 1; \}/.test(ACC) && !/cc-acc-ill/.test(ACC),
  '2 boîte réservée dans une feuille chargée à l\'ouverture (aucun décalage à l\'arrivée du moteur), disque d\'attente sans image ; ancienne illustration supprimée');

/* ====================================================================== jsdom */
const ORIGIN = 'https://monde.local/';
async function boot(lang, { wide = true, reduce = false, hash = 'accueil' } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [], ios = [], scrollL = [], stat = { clear: 0, fills: 0 };
  vc.on('jsdomError', e => { if (!/navigation|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push(rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /reduced-motion/.test(q) ? reduce : /min-width:\s*(900|1024|768)px/.test(q) ? wide : /max-width:\s*767px/.test(q) ? !wide : /hover: hover/.test(q) ? wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800; w.devicePixelRatio = 2;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb, o) { this.cb = cb; this.o = o || {}; this.els = new Set(); this.off = false; ios.push(this); } observe(el) { this.els.add(el); } unobserve(el) { this.els.delete(el); } disconnect() { this.off = true; this.els.clear(); } };
      for (const t of [w, w.document]) { const add = t.addEventListener.bind(t); t.addEventListener = (ty, f, o) => { if (ty === 'scroll') scrollL.push(f); return add(ty, f, o); }; }
      const box = el => el.classList && el.classList.contains('cc-monde__scene') && !el.closest('[hidden]');
      Object.defineProperty(w.HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return box(this) ? (wide ? 560 : 340) : 0; } });
      Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return box(this) ? (wide ? 520 : 220) : 0; } });
      /* contexte 2D factice : compte les images (clearRect) et ce qui est rempli */
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined;
        if (k === 'clearRect') return () => { stat.clear++; }; if (k === 'fill') return () => { stat.fills++; };
        if (/^create(Linear|Radial)Gradient$/.test(k)) return () => ({ addColorStop() {} }); return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (ty) { return /^2d$/i.test(ty) ? (this.__ctx ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 160 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(50);
  await sleep(150);
  const fire = (io, el, inter, top = 100) => io.cb([{ target: el, isIntersecting: inter, boundingClientRect: { top } }], io);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && !d.querySelector('#main[aria-busy]')) break; } await sleep(150); };
  /* approche d'une scène : l'observateur d'app.js (marge 25 %) puis celui du moteur (visibilité) */
  const near = async el => { const io = ios.find(o => !o.off && o.els.has(el) && /25%/.test(o.o.rootMargin || '')); if (!io) return false; fire(io, el, true);
    for (let i = 0; i < 100 && !el.__monde; i++) await sleep(30); if (!el.__monde) return false;
    const box = el.querySelector('.cc-monde__scene'), v = ios.find(o => !o.off && o.els.has(box)); if (v) fire(v, box, true); await sleep(120); return true; };
  const visIO = el => ios.find(o => !o.off && o.els.has(el.querySelector('.cc-monde__scene')));
  return { w, d, errors, net, ios, scrollL, stat, fire, go, near, visIO, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}

/* ====================================================================== 3. accueil */
const EN = { alt: /Animated illustration: a globe turns/, n: 'Threats isolated (fictional demo):' }, FR = { alt: /Illustration animée : un globe tourne/, n: 'Menaces isolées (démonstration fictive) :' };
for (const lang of ['fr', 'en']) {
  const B = await boot(lang), { $, $$, w } = B, L = lang === 'fr' ? FR : EN;
  const fig = $('#main .cc-acc-hero figure.cc-monde[data-monde="accueil"]'), sc = fig && fig.querySelector('.cc-monde__scene[role="img"]');
  ok(fig && sc && L.alt.test(sc.getAttribute('aria-label')) && sc.getAttribute('aria-label').length > 120 && fig.querySelectorAll('.cc-monde__leg li i[data-k]').length === 4 && txt(fig.querySelector('.cc-monde__n')).startsWith(L.n) && fig.querySelector('[data-monde-n]'),
    `3 ${lang} scène principale du bandeau : figure décrite (${(sc && sc.getAttribute('aria-label') || '').length} car.), légende en 4 repères, compteur « ${txt(fig && fig.querySelector('.cc-monde__n'))} »`);
  ok(!B.net.some(u => /monde\.(js|css)/.test(u)) && !$('#main canvas') && !w.CY.MONDE && !$('#main svg.cc-ill[role="img"]'), `3 ${lang} ouverture : moteur ni téléchargé ni exécuté, aucun canevas ; plus d'illustration SVG au bandeau`);
  const scroll0 = B.scrollL.length;
  ok(await B.near(fig), `3 ${lang} à l'approche : moteur chargé (${B.net.filter(u => /monde\./.test(u)).join(', ')}), scène montée`);
  const S = fig.__monde, cv = sc.querySelector('canvas'), pb = fig.querySelector('.cc-monde__pause');
  ok(cv && cv.getAttribute('aria-hidden') === 'true' && cv.width === 1120 && S.nodes >= 40 && S.nodes <= 220 && fig.hasAttribute('data-monde-pret'), `3 ${lang} canevas décoratif, net (1120 px pour 560 px, densité 2), ${S.nodes} nœuds (≤ 220)`);
  const c0 = B.stat.clear; await sleep(300);
  ok(B.stat.clear - c0 >= 5 && w.CY.MONDE.running, `3 ${lang} boucle en marche : ${B.stat.clear - c0} images en 300 ms`);
  const lab = () => txt(pb);
  const l0 = lab(); pb.click(); await sleep(80); const c1 = B.stat.clear; await sleep(200);
  ok(pb && !pb.hidden && l0 !== lab() && w.CY.MONDE.paused && !w.CY.MONDE.running && B.stat.clear === c1, `3 ${lang} Pause (WCAG 2.2.2) : « ${l0} » → « ${lab()} », boucle arrêtée, plus aucune image`);
  pb.click(); await sleep(150);
  ok(!w.CY.MONDE.paused && w.CY.MONDE.running && lab() === l0, `3 ${lang} relance : « ${lab()} », boucle repartie`);
  B.fire(B.visIO(fig), sc, false); await sleep(80);
  ok(!w.CY.MONDE.running, `3 ${lang} scène hors écran : boucle arrêtée`);
  B.fire(B.visIO(fig), sc, true); await sleep(80);
  Object.defineProperty(B.d, 'hidden', { configurable: true, get: () => true }); B.d.dispatchEvent(new w.Event('visibilitychange')); await sleep(80);
  ok(!w.CY.MONDE.running, `3 ${lang} onglet caché : boucle arrêtée`);
  Object.defineProperty(B.d, 'hidden', { configurable: true, get: () => false }); B.d.dispatchEvent(new w.Event('visibilitychange')); await sleep(80);
  ok(w.CY.MONDE.running, `3 ${lang} onglet de nouveau visible : boucle repartie`);
  await sleep(1500);
  ok(B.scrollL.length === scroll0, `3 ${lang} aucun écouteur de défilement ajouté par le moteur`);
  await B.go('articles');
  ok(w.CY.MONDE.live === 0 && !w.CY.MONDE.running, `3 ${lang} départ de l'accueil : scène détruite, boucle arrêtée`);
  ok(!B.errors.length && !B.net.some(u => /^https?:/i.test(u)), `3 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  w.close();
}

/* ====================================================================== 4. mouvement réduit */
{
  const B = await boot('fr', { reduce: true }), fig = B.$('#main figure[data-monde="accueil"]');
  await B.near(fig); await sleep(200);
  const pb = fig.querySelector('.cc-monde__pause'), c0 = B.stat.clear; await sleep(250);
  ok(fig.__monde && c0 >= 1 && B.stat.clear === c0 && !B.w.CY.MONDE.running && pb && pb.hidden && txt(fig.querySelector('[data-monde-n]')) === '1',
    `4 mouvement réduit : une image fixe (${c0} dessin${c0 > 1 ? 's' : ''}, aucun ensuite), aucune boucle, pas de Pause, compteur à 1 (une menace isolée visible)`);
  ok(!B.errors.length, '4 aucune erreur JS');
  B.w.close();
}

/* ====================================================================== 5. Cyber Atlas */
const AJS = rd('v3/cyber-atlas.js'), ACSS = rd('v3/cyber-atlas.css'), AT = new Function('return ' + (/const TX = (\{[\s\S]*?\n\});/.exec(AJS) || [])[1])();
ok(!/<svg class="at|const T = \[|const R = \[|const VB =/.test(AJS) && !/\.at-|data-t=|cc-atlas__art/.test(ACSS + AJS) && ['fr', 'en'].every(l => AT[l].a.length === 5 && AT[l].a.every(a => a.length > 60) && AT[l].c.length === 4),
  '5 carte au trait supprimée (territoires, liaisons, caméra) ; 5 textes alternatifs du globe par langue (vue d\'ensemble + 4 séquences) ; 4 chapitres gardés');
const AOLD = gitShow('141a0b3f', 'v3/cyber-atlas.js');
if (AOLD) { const O = new Function('return ' + (/const TX = (\{[\s\S]*?\n\});/.exec(AOLD) || [])[1])(); ok(['fr', 'en'].every(l => JSON.stringify(O[l].c) === JSON.stringify(AT[l].c)), '5 textes et liens des 4 chapitres inchangés (validés par le CISO)'); }
for (const lang of ['fr', 'en']) {
  const B = await boot(lang), { $, $$, w } = B;
  const at = $('#main [data-cyber-atlas]'), io0 = B.ios.find(o => !o.off && o.els.has(at));
  B.fire(io0, at, true);
  for (let i = 0; i < 100 && !(w.CY.ATLAS && $('#main .cc-atlas__chapters')); i++) await sleep(30); await sleep(80);
  const host = $('#main .cc-atlas__visual [data-monde="atlas"]'), steps = $$('#main [data-atlas-step]'), sc = host && host.querySelector('.cc-monde__scene');
  ok(host && host.dataset.mondeEtat === '0' && sc.getAttribute('role') === 'img' && sc.getAttribute('aria-label') === AT[lang].a[0] && steps.length === 4 && !$('#main .cc-atlas svg:not(.cc-i)'),
    `5 ${lang} scène collante du globe (vue d'ensemble, décrite) ; 4 chapitres ; plus aucun SVG de carte`);
  const scroll0 = B.scrollL.length;
  const sio = B.ios.find(o => !o.off && [...o.els].some(e => e.matches && e.matches('[data-atlas-step]')));
  B.fire(sio, steps[1], true);
  ok(host.dataset.mondeEtat === '2' && sc.getAttribute('aria-label') === AT[lang].a[2], `5 ${lang} avant le moteur : l'étape 2 est notée sur l'hôte (data-monde-etat="2"), texte alternatif de la séquence`);
  ok(await B.near(host), `5 ${lang} à l'approche de la scène : moteur monté dans l'état de l'étape`);
  const S = host.__monde, pv = n => S.params[KN.indexOf(n)];
  ok(Math.abs(pv('enc') - P('a2', 'enc')) < .01, `5 ${lang} montée directement dans la séquence 2 (flux chiffrés : ${pv('enc').toFixed(2)})`);
  B.fire(sio, steps[2], true); await sleep(50);
  const mid = pv('threat');
  ok(host.dataset.mondeEtat === '3' && mid > P('a2', 'threat') && mid < P('a3', 'threat') - .05, `5 ${lang} chapitre 3 : transition interpolée, sans coupure (menaces ${P('a2', 'threat')} → ${mid.toFixed(2)} → ${P('a3', 'threat')})`);
  await sleep(2500);
  ok(Math.abs(pv('threat') - P('a3', 'threat')) < .05 && Math.abs(pv('vuln') - 1) < .05, `5 ${lang} après la transition : réglages de la séquence 3 atteints (menaces ${pv('threat').toFixed(2)}, vulnérables ${pv('vuln').toFixed(2)})`);
  let writes = 0; const mo = new w.MutationObserver(r => { writes += r.filter(x => x.type !== 'attributes' || !/^(width|height)$/.test(x.attributeName)).length; }); mo.observe($('#main .cc-atlas'), { attributes: true, subtree: true, childList: true, characterData: true, attributeFilter: ['data-monde-etat', 'aria-label', 'aria-current', 'data-stage'] });
  B.fire(sio, steps[2], true); await sleep(5); mo.disconnect();
  ok(writes === 0, `5 ${lang} même étape signalée deux fois : aucune écriture (${writes})`);
  steps[3].querySelector('a').dispatchEvent(new w.FocusEvent('focusin', { bubbles: true }));
  ok(host.dataset.mondeEtat === '4' && steps[3].getAttribute('aria-current') === 'step', `5 ${lang} clavier : le focus sur le chapitre 4 en fait l'étape du globe`);
  ok(B.scrollL.length === scroll0, `5 ${lang} aucun écouteur de défilement global (Atlas et moteur)`);
  await B.go('articles');
  ok(sio.off && w.CY.MONDE.live === 0, `5 ${lang} départ de l'accueil : observateur des chapitres déconnecté, scènes détruites`);
  ok(!B.errors.length, `5 ${lang} aucune erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
  w.close();
}
{
  const B = await boot('fr', { wide: false }), at = B.$('#main [data-cyber-atlas]');
  B.fire(B.ios.find(o => !o.off && o.els.has(at)), at, true);
  for (let i = 0; i < 100 && !B.$('#main .cc-atlas__chapters'); i++) await sleep(30); await sleep(80);
  const minis = B.$$('#main .cc-atlas__vignette [data-monde="atlas"]');
  ok(minis.length === 4 && minis.every((m, i) => m.dataset.mondeEtat === String(i + 1) && m.querySelector('.cc-monde__scene[role="img"]').getAttribute('aria-label') === AT.fr.a[i + 1]) && !B.$('#main .cc-atlas[data-atlas-pret]'),
    '5 mobile : une scène par chapitre, chacune dans sa séquence et décrite ; aucun contrôleur de défilement');
  await B.near(minis[2]);
  const S = minis[2].__monde;
  ok(S && S.nodes <= 110 && Math.abs(S.params[KN.indexOf('vuln')] - 1) < .01 && !minis[0].__monde, `5 mobile : seule la scène approchée est montée (séquence 3), ${S && S.nodes} nœuds (≤ 110)`);
  const c0 = B.stat.clear; await sleep(500); const n = B.stat.clear - c0;
  ok(n >= 6 && n <= 18, `5 mobile : environ 30 images par seconde (${n} en 500 ms)`);
  ok(!B.errors.length, '5 mobile : aucune erreur JS');
  B.w.close();
  const R = await boot('fr', { reduce: true }), at2 = R.$('#main [data-cyber-atlas]');
  R.fire(R.ios.find(o => !o.off && o.els.has(at2)), at2, true);
  for (let i = 0; i < 100 && !R.$('#main .cc-atlas__chapters'); i++) await sleep(30); await sleep(80);
  const h = R.$('#main .cc-atlas__visual [data-monde="atlas"]'); await R.near(h); await sleep(100);
  const sio = R.ios.find(o => !o.off && [...o.els].some(e => e.matches && e.matches('[data-atlas-step]')));
  const c1 = R.stat.clear; R.fire(sio, R.$$('#main [data-atlas-step]')[0], true); await sleep(60); const c2 = R.stat.clear; await sleep(250);
  ok(h.__monde && c2 > c1 && R.stat.clear === c2 && !R.w.CY.MONDE.running && Math.abs(h.__monde.params[KN.indexOf('id')] - 1) < .01, '5 mouvement réduit : changement d\'étape = nouvelle image fixe de la séquence (identités), aucune boucle');
  ok(!R.errors.length, '5 mouvement réduit : aucune erreur JS');
  R.w.close();
}

/* ====================================================================== 6. déclinaisons */
{
  const PAGES = [['comprendre', '.cc-u-bandeau__ill', ['comprendre']], ['pratiquer', '.cc-u-bandeau__ill', ['pratiquer']], ['outils', '.cc-u-bandeau__ill', ['outils']],
    ['jeux', '.cc-jx', ['jeux', 'jeux-d', 'jeux-r']], ['jeux-divertissement', '.cc-jx-tete__ill', ['jeux-d']], ['jeux-reflexion', '.cc-jx-tete__ill', ['jeux-r']]];
  const alts = {};
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang);
    for (const [r, sel, kinds] of PAGES) {
      await B.go(r);
      const S = B.$$(`#main ${sel} [data-monde]`), labs = S.map(s => (s.querySelector('.cc-monde__scene[role="img"]') || { getAttribute: () => '' }).getAttribute('aria-label') || '');
      alts[lang + r] = labs.join('|');
      const noSvg = !B.$('#main .cc-u-bandeau svg.cc-ill, #main .cc-jx-tete svg.cc-ill, #main .cc-jx-tuile__ill svg');
      ok(S.map(s => s.dataset.monde).join() === kinds.join() && labs.every(a => a.length > 60) && noSvg && !B.$('#main canvas'), `6 ${lang} #${r} : ${S.length} scène${S.length > 1 ? 's' : ''} (${kinds.join(', ')}), décrite${S.length > 1 ? 's' : ''}, plus d'illustration SVG d'en-tête, rien de chargé avant l'approche`);
    }
    await B.go('pratiquer');
    const s = B.$('#main [data-monde="pratiquer"]'); await B.near(s);
    ok(s.__monde && Math.abs(s.__monde.params[KN.indexOf('scan')] - 1) < .01 && s.querySelector('.cc-monde__pause--icone[aria-label]'), `6 ${lang} #pratiquer : scène montée à l'approche (faisceau), Pause en icône nommée`);
    await B.go('jeux');
    const t = B.$$('#main .cc-jx-tuile [data-monde]'); for (const x of t) await B.near(x);
    const tb = t.map(x => x.querySelector('.cc-monde__pause'));
    ok(t.length === 2 && t.every(x => x.__monde) && tb.every(b => b && !b.closest('a')), `6 ${lang} #jeux : tuiles animées, Pause hors du lien de la tuile`);
    tb[0].click(); await sleep(50);
    ok(B.w.CY.MONDE.paused && tb.every(b => b.getAttribute('aria-label') === tb[0].getAttribute('aria-label')) && !B.w.CY.MONDE.running, `6 ${lang} #jeux : une Pause arrête toutes les scènes de la page (« ${tb[1].getAttribute('aria-label')} »)`);
    tb[0].click();
    ok(!B.errors.length, `6 ${lang} aucune erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
    B.w.close();
  }
  ok(PAGES.every(([r]) => alts['fr' + r] && alts['en' + r] && alts['fr' + r] !== alts['en' + r]), '6 textes alternatifs des déclinaisons en français et en anglais');
  const SRC = ['v3/comprendre.js', 'v3/pratiquer.js', 'v3/jeux.js', 'v3/jeux.css', 'v3/outils.js'].map(rd).join('\n');
  ok(!/const ART = |ILL_D|ILL_R|jx-bond|jx-loupe/.test(SRC), '6 illustrations fixes d\'en-tête supprimées (Comprendre, Pratiquer, tuiles et en-têtes des jeux) et leurs animations CSS');
}

/* ====================================================================== 7. pages statiques */
for (const l of ['fr', 'en']) {
  const H = rd(`${l}/index.html`), d = new JSDOM(H).window.document, X = AT[l];
  const fig = d.querySelector('main .cc-acc-hero figure.cc-monde .cc-monde__scene[role="img"][aria-label]'), steps = [...d.querySelectorAll('main .cc-atlas [data-atlas-step]')];
  ok(fig && fig.getAttribute('aria-label').length > 100 && steps.length === 4 && steps.every((li, i) => txt(li.querySelector('h3')) === X.c[i][0] && txt(li.querySelector('p')).length > 60 && li.querySelector('a[href]'))
    && !d.querySelector('main canvas, main .cc-monde__pause, [data-monde-pret], .cc-atlas[data-atlas-pret], .cc-atlas [aria-current]') && /v3\/accueil\.css/.test(H) && /v3\/cyber-atlas\.css/.test(H),
    `7 ${l}/ sans JavaScript : scène de l'accueil décrite (disque d'attente), 4 chapitres de l'Atlas lisibles, aucun canevas ni bouton`);
}

/* ====================================================================== 8. poids */
{
  const ej = gz('v3/monde.js'), ec = gz('v3/monde.css');
  ok(ej <= 9216 && ec <= 1024, `8 moteur partagé, chargé après l'affichage, à l'approche : script ${ej} o gzip ≤ 9 Ko, feuille ${ec} o ≤ 1 Ko (ensemble ${ej + ec} o)`);
  function opener(dir) {
    const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), g = f => gz(f, dir);
    const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]), tags = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
    const base = g('index.html') + [...css, ...tags.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1])].reduce((t, f) => t + g(f), 0);
    const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
    return (h, l) => { let k = base; const seen = new Set();
      for (const t of tags) { if (!/text\/x-lazy/.test(t)) continue;
        const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
        if (!((rs && fits(rs, h)) || (af && af.split(/\s+/).includes(h))) || (dl && dl !== l)) continue;
        k += g(/src="([^"?]+)/.exec(t)[1]); for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += g(c); } }
      return k + (l === 'en' ? g('data-en.js') : 0); };
  }
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p4-')); execFileSync('bash', ['-c', 'git -C "$1" archive origin/main | tar -x -C "$2"', '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note('8 origin/main indisponible : poids non comparés');
  else {
    const after = opener(ROOT), R = ['accueil', 'comprendre', 'pratiquer', 'outils', 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'articles', 'fiches', 'glossaire', 'aide', 'debuter', 'article-reperer-phishing', 'outil-vulns', 'outil-mdp', 'jeu-phishing', 'jeu-lumi', 'contact'];
    const row = r => ['fr', 'en'].map(l => `${l.toUpperCase()} ${before(r, l)} → ${after(r, l)}`).join(', ');
    ok(['fr', 'en'].every(l => after('accueil', l) <= before('accueil', l) + 6144), `8 accueil à l'ouverture ≤ origin/main + 6 Ko : ${row('accueil')}`);
    /* phase 4, outils animés : les pages d'outil ont leur budget, +5 % par rapport à d8a2b9fb, contrôlé par qa/p4-outils-check.mjs (contrôle adapté) */
    const heavy = []; for (const r of R.slice(1)) for (const l of ['fr', 'en']) if (!/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */ && after(r, l) > before(r, l) * (/^outil-/.test(r) ? 1.05 : 1.02)) heavy.push(`${r} ${l} +${((after(r, l) / before(r, l) - 1) * 100).toFixed(2)} %`);
    ok(!heavy.length, `8 aucune autre page plus lourde de plus de 2 % à l'ouverture (pages d'outil : 5 %, outils animés) (${R.length - 1} routes, FR et EN) ${heavy.join(', ')}`);
    note('8 ' + ['comprendre', 'pratiquer', 'outils', 'jeux'].map(r => `${r} ${row(r)}`).join(' | '));
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(fail ? `✗ ${fail} échec(s)` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
