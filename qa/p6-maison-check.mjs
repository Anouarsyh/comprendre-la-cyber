/* Contrôle de la phase 6, partie « maison » : nouveau jeu « Ma maison numérique » / "My digital home" (route jeu-maison), branche phase6/maison, base 404f7da4.
   Usage : node qa/p6-maison-check.mjs <dossier du site>   (option --sans-statique : saute la génération des pages statiques dans une copie jetable)
   0. branchement : balises « text/x-lazy » d'index.html (game-maison.js + game-maison.css, textes FR / EN chargés dans une seule langue),
      même ?v= que le reste du site, CSP inchangée ; catalogue (Jeux de réflexion › Enquêtes), fiche (format, thème, niveau, durée,
      repères), mots-clés de recherche FR / EN, listes des jeux FR / EN, pictogramme du titre, jeu suivant de l'écran de fin, bons réflexes
      FR / EN (1 à 3, même nombre), HUD unifié, clé de record suivie par l'écran-titre, scène v3/jsc/jeu-maison.js, vignette, clé
      cyber-maison décrite sur Confidentialité (FR et EN) ; aucune source externe, aucun script ni style en ligne dans les nouveaux fichiers
   1. contenu : 6 pièces, 15 réglages, 9 appareils ; textes FR et EN de même forme (3 choix, explication), aucune marque, aucun chiffre ni
      pourcentage, aucune adresse ; le premier choix est le bon, l'ordre affiché est tiré au hasard
   2. rendu (FR et EN) : #jeux-reflexion (9 cartes, Enquêtes 3, vignette animée), index #jeux (22), #pratiquer, page du jeu (gabarit,
      fil d'Ariane › Jeux de réflexion, titre, règle, « Jouer », barre latérale), recherche, glossaire, contenus liés ; ne charge que ses fichiers
      (rien du jeu sur l'accueil, #jeux-reflexion ni un autre jeu)
   3. partie de bout en bout par un robot (FR et EN) : appareils = boutons (role, tabindex, nom accessible), Entrée et Espace ouvrent un
      appareil, touches 1 à 3, mauvais choix barré puis bon choix, points 10 / 5 / 2, explication affichée et annoncée, pièce allumée
      (sol, fenêtre, liste), liste des pièces = version texte (15 boutons, état écrit), HUD (réglages, pièces, score, temps, record),
      bilan (toutes les pièces allumées, 15 explications, sources), écran de fin du gabarit (score, bons réflexes, « Jeu suivant »
      → Cellule de crise), record cyber-maison {s, t} gardé, battu seulement par mieux, valeur piégée refusée
   4. clavier : focus sur la maison au départ, sur le titre du réglage à l'ouverture, sur « Réglage suivant » après un bon choix, sur le
      premier choix restant après une erreur ; Tab parcourt les appareils dans l'ordre du document
   5. mouvement réduit : écran-titre fixe sans bouton Pause, aucune animation JS, transitions et animations CSS seulement sous
      prefers-reduced-motion: no-preference
   6. vignette images/v5/jeu-maison.svg dans la famille de la phase 5 (scène 320 × 180, 4 à 14 Ko, palette V3, boucle 4 à 8 s en
      marches, dessin fixe = état final, aucune source externe, aucun mot)
   7. pages statiques : tools/static/build.mjs lancé dans une copie jetable du dossier (jamais dans le dépôt) : fr/jeu-maison/ et
      en/jeu-maison/ (titre, règle, lien vers le jeu, sans bouton), catégorie 9 jeux, index 22, plan du site ; la copie est supprimée
   8. poids (gzip 9, méthode de qa/p3-jeux-check.mjs) : aucune page existante plus lourde de plus de 0,5 % à l'ouverture qu'à 404f7da4
      (accueil et #jeux-reflexion compris) ; code du jeu ≤ 25 Ko gzip, chargé à la demande
   9. aucune erreur JS, aucune requête hors du site
   NE MESURE PAS : le rendu réel (beauté de la maison, lisibilité sur un vrai écran, toucher), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const BASE = '404f7da4', ID = 'jeu-maison', ORIGIN = 'https://maison.local/';
const rd = (f, dir = ROOT) => fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const ALL_ERR = [], ALL_NET = [];
const NEWF = ['game-maison.js', 'game-maison-fr.js', 'game-maison-en.js', 'game-maison.css', 'v3/jsc/jeu-maison.js'];
const NAMES = { fr: 'Ma maison numérique', en: 'My digital home' };
const idx = rd('index.html');

/* ====================================================================== 0. branchement */
{
  const tags = [...idx.matchAll(/<script src="(game-maison[^"?]*\.js)\?v=(\d+)"([^>]*)><\/script>/g)];
  const at = (f, a) => { const t = tags.find(m => m[1] === f); const r = t && new RegExp(`${a}="([^"]*)"`).exec(t[3]); return r ? r[1] : null; };
  const vs = new Set([...idx.matchAll(/\?v=(\d+)/g)].map(m => m[1]));
  ok(tags.length === 3 && tags.every(m => /type="text\/x-lazy"/.test(m[3]) && at(m[1], 'data-routes') === ID) && at('game-maison.js', 'data-css') === 'game-maison.css' && at('game-maison-fr.js', 'data-lang') === 'fr' && at('game-maison-en.js', 'data-lang') === 'en'
    && at('game-maison-fr.js', 'data-ready') === 'CY.MSX.fr' && at('game-maison-en.js', 'data-ready') === 'CY.MSX.en' && vs.size === 1,
    `0 index.html : game-maison.js (+ game-maison.css) et ses textes FR / EN à la demande sur #${ID} seulement, une seule langue chargée ; un seul ?v= dans la page (${[...vs].join(', ')})`);
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`) && !/<script(?![^>]*\bsrc=)[^>]*>/i.test(idx) && !/<style\b/i.test(idx.replace('<noscript><style>#boot{display:none}</style></noscript>', '')) && !/\son[a-z]+="/i.test(idx), '0 CSP inchangée ; aucun script ni gestionnaire en ligne dans index.html, aucun style en ligne hors du <noscript> d’origine');
  const src = NEWF.map(f => rd(f)).join('\n');
  ok(NEWF.every(f => rd(f)) && !/https?:\/\/(?!www\.w3\.org)|\/\/[a-z0-9-]+\.[a-z]{2,}\/|@import|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|eval\(|new Function|innerHTML\s*=\s*[^`'"]*location/i.test(src.replace(/\/\*[\s\S]*?\*\//g, '')),
    `0 nouveaux fichiers (${NEWF.join(', ')}) : aucune requête, aucune source externe, aucun eval`);
  const J = rd('v3/jeux.js'), F = rd('v2/fiches.js'), JF = rd('v3/jeu-fin.js'), JS = rd('v3/jeu-scene.js');
  ok(/enquetes: \['jeu-phishing', 'jeu-config', 'jeu-maison'\]/.test(J), '0 catalogue : Jeux de réflexion › Enquêtes (avec Phishing ou pas ? et Trouvez l’erreur de configuration)');
  ok(/^jeu-maison p reseaux 1 5 [a-z,]+$/m.test(F), '0 fiche : jeu de réflexion, thème Réseaux et appareils, niveau 1, environ 5 min, repères');
  ok(/'jeu-maison':'[^']{30,}'/.test(rd('v2/fiches-fr.js')) && /'jeu-maison':'[^']{30,}'/.test(rd('v2/fiches-en.js')), '0 mots-clés de recherche FR et EN');
  ok(/UI\.fr\.games\.push\(\['jeu-maison','Ma maison numérique','[^']{30,}'\]\)/.test(rd('app.js')) && /UI_TEXT\.en\.games\.push\(\['jeu-maison','My digital home','[^']{30,}'\]\)/.test(rd('data-en.js'))
    && /neuf situations cyber/.test(rd('app.js')) && /nine cyber situations/.test(rd('data-en.js')), '0 listes des jeux FR et EN (titre, phrase) ; « neuf situations » / "nine situations" dans le menu Pratiquer');
  ok(/'jeu-maison':'home'/.test(rd('v2/jeu.js')), '0 pictogramme du titre (maison)');
  ok(/'jeu-config', 'jeu-maison', 'jeu-crise'/.test(JF) && /\.mn-hud/.test(JF), '0 écran de fin : jeu suivant (Cellule de crise) et HUD unifié (.mn-hud)');
  ok(/'jeu-maison': 'maison'/.test(JS), '0 écran-titre : record suivi (clé cyber-maison)');
  const fr0 = rd('pro.js'), en0 = fr0.indexOf("'cyber-theme': 'Chosen");
  ok(en0 > 0 && /'cyber-maison': '[^']{20,}'/.test(fr0.slice(0, en0)) && /'cyber-maison': '[^']{20,}'/.test(fr0.slice(en0)), '0 clé cyber-maison décrite sur la page Confidentialité (FR et EN)');
  ok(/CY\.JSC && CY\.JSC\.def\('jeu-maison'/.test(rd('v3/jsc/jeu-maison.js')) && fs.existsSync(path.join(ROOT, 'images/v5/jeu-maison.svg')), '0 scène d’écran-titre v3/jsc/jeu-maison.js et vignette images/v5/jeu-maison.svg');
}

/* ====================================================================== banc jsdom */
async function boot(lang, hash, { reduce = false, store = {}, dir = ROOT } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [], anims = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader { fetch(url) { if (!url.startsWith(ORIGIN)) { net.push('EXT ' + url); return null; } const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push(rel); const p = fs.promises.readFile(path.join(dir, rel)); p.abort = () => {}; return p; } }
  const dom = new JSDOM(rd('index.html', dir), { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /reduced-motion:\s*reduce/.test(q) ? reduce : /reduced-motion:\s*no-preference/.test(q) ? !reduce : /min-width:\s*(900|1024)px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe() {} unobserve() {} disconnect() {} };
      w.Element.prototype.animate = function (k, o) { anims.push([this, k, o]); return { cancel() {}, finish() {}, play() {}, pause() {}, finished: Promise.resolve(), onfinish: null }; };
      w.fetch = u => { net.push('EXT fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('EXT beacon ' + u); return false; };
      w.HTMLCanvasElement.prototype.getContext = function (type) { if (!/^2d$/i.test(type)) return null; return this.__c || (this.__c = new Proxy({ canvas: this }, { get: (t, k) => { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return s => ({ width: String(s).length * 7 }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); return () => {}; }, set: (t, k, v) => { t[k] = v; return true; } })); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 160 && !ready(); i++) await sleep(50);
  await sleep(150);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 120; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(150); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  const key = (k, el) => (el || d.activeElement || d.body).dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const done = () => { ALL_ERR.push(...errors); ALL_NET.push(...net); w.close(); };
  return { w, d, errors, net, anims, go, click, key, done, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}

/* ====================================================================== 1. contenu */
const TXT = {};
{
  for (const l of ['fr', 'en']) { const w = { CY: {} }; new Function('window', 'CY', rd(`game-maison-${l}.js`))(w, w.CY); TXT[l] = w.CY.MSX && w.CY.MSX[l]; }
  const w = { CY: { $: () => null, store: { get: () => null, set() {} }, esc: s => String(s), hooks: [], route() {}, LANG: 'fr', calm: () => true } }, doc = { addEventListener() {} };
  new Function('window', 'CY', 'document', rd('game-maison.js'))(w, w.CY, doc);
  const K = w.CY.MAISON && w.CY.MAISON.core, ids = K ? K.IDS : [];
  ok(K && ids.length === 15 && K.ROOMS.length === 6 && K.OBJS.length === 9 && K.MAX === 150 && K.ROOMS.every(r => ids.some(id => K.SET[id][0] === r)) && K.OBJS.every(o => ids.some(id => K.SET[id][1] === o)),
    `1 ${K ? K.ROOMS.length : 0} pièces, ${ids.length} réglages, ${K ? K.OBJS.length : 0} appareils, score maximal ${K ? K.MAX : 0}`);
  const shape = l => TXT[l] && ids.every(id => { const s = TXT[l].S[id]; return s && s.length === 4 && s[2].length === 3 && s[2].every(c => c.length > 8) && s[3].length > 40 && s[3].length < 230; }) && K.ROOMS.every(r => TXT[l].R[r]) && K.OBJS.every(o => TXT[l].O[o]);
  ok(shape('fr') && shape('en') && Object.keys(TXT.fr.T).length === Object.keys(TXT.en.T).length && Object.keys(TXT.fr.T).every(k => typeof TXT.fr.T[k] === typeof TXT.en.T[k]), '1 textes FR et EN de même forme : 15 réglages × (réglage, situation, 3 choix, explication d’une phrase), pièces, appareils, interface');
  const vals = l => JSON.stringify(Object.values(TXT[l].S)), all = l => vals(l) + JSON.stringify(TXT[l].T.src);
  const BRANDS = /\b(orange|freebox|sfr|bouygues|livebox|freebox|bbox|alexa|google|nest|siri|apple|ipad|iphone|android|samsung|lg|sony|amazon|echo|netflix|windows|microsoft|hp|epson|canon|brother|ring|arlo|tp-link|netgear|wd|seagate|synology|chromecast)\b/i;
  ok(!BRANDS.test(all('fr')) && !BRANDS.test(all('en')), '1 aucune marque de box, d’enceinte, de caméra, de système ou d’imprimante (conseils génériques)');
  ok(!/\d/.test(vals('fr').replace(/0000/g, '')) && !/\d/.test(vals('en').replace(/0000/g, '')) && !/%|https?:|www\.|@/.test(all('fr') + all('en')), '1 aucun chiffre, pourcentage ni adresse dans les réglages (sauf le code 0000 donné en contre-exemple)');
  /* cœur : le premier choix est le bon ; ordre tiré au hasard ; points 10 / 5 / 2 */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const S = K.make(rnd), firstRight = ids.filter(id => S.ord[id][0] === 0).length, r1 = K.choose(S, 'E1', 2), r1b = K.choose(S, 'E1', 2), r2 = K.choose(S, 'E1', 1), r3 = K.choose(S, 'E1', 0);
  const r4 = K.choose(S, 'E2', 0), r5 = K.choose(S, 'E3', 1), r6 = K.choose(S, 'E3', 0), again = K.choose(S, 'E3', 0);
  ok(firstRight < 15 && ids.every(id => [...S.ord[id]].sort().join() === '0,1,2') && r1 && !r1.ok && r1b && !r1b.ok && S.miss.E1 === 2 && r3.ok && r3.pts === 2 && r4.pts === 10 && r6.pts === 5 && r6.room === 'entree' && !r4.room && again === null && S.score === 17 && K.lit(S, 'entree') && !K.lit(S, 'salon'),
    `1 cœur : bon choix = 0, ordre affiché tiré au hasard (${firstRight} / 15 avec le bon en premier pour cette graine), 10 / 5 / 2 points, même erreur comptée une fois, pièce allumée au dernier réglage, réglage corrigé verrouillé`);
}

/* ====================================================================== 2 à 5. rendu, partie, clavier, mouvement réduit */
for (const lang of ['fr', 'en']) {
  const FR = lang === 'fr', T = TXT[lang].T;
  const B = await boot(lang, 'jeux-reflexion'), { w, d, $, $$, click, key, go } = B;
  for (let i = 0; i < 60 && !$('#main .cc-vg-carte'); i++) await sleep(50);
  const cards = $$('#main .cc-jx-grille > li'), mine = cards.find(li => li.querySelector(`a[href="#${ID}"]`)), img = mine && mine.querySelector('.cc-vg img');
  ok(cards.length === 9 && mine && mine.dataset.f === 'enquetes' && img && img.getAttribute('src') === `images/v5/${ID}.svg` && img.getAttribute('alt') === '' && img.getAttribute('loading') === 'lazy' && txt(mine.querySelector('h3')) === NAMES[lang],
    `2 ${lang} #jeux-reflexion : 9 cartes, « ${NAMES[lang]} » dans Enquêtes, vignette animée décorative chargée à la demande`);
  ok(!B.net.some(u => /game-maison|jsc\/jeu-maison/.test(u)), `2 ${lang} #jeux-reflexion : rien du jeu chargé avant d’y aller`);
  await go('jeux');
  const ix = $$('#main .cc-jx-index li a').map(a => a.getAttribute('href'));
  ok(ix.length === 22 && ix.includes('#' + ID), `2 ${lang} #jeux : index des 22 jeux, dont la maison`);
  await go('pratiquer');
  ok($$('#main a').some(a => a.getAttribute('href') === '#' + ID), `2 ${lang} #pratiquer : la maison parmi les jeux`);
  await go('glossaire');
  for (let i = 0; i < 60 && !$$('#main a[href="#' + ID + '"]').length; i++) await sleep(50);
  ok($$('#main a[href="#' + ID + '"]').length >= 1, `2 ${lang} glossaire : la maison liée depuis les mots « correctif » et « règle 3-2-1 »`);
  await go('jeu-serpent');
  ok(!B.net.some(u => /game-maison|jsc\/jeu-maison/.test(u)), `2 ${lang} #jeu-serpent : rien de la maison chargé`);
  await go(ID);
  for (let i = 0; i < 60 && !$('#mn'); i++) await sleep(50);
  await sleep(150);
  const hs = $$('#main .cc-ariane a').map(a => a.getAttribute('href'));
  ok(B.net.includes('game-maison.js') && B.net.includes('game-maison.css') && B.net.includes(`game-maison-${lang}.js`) && !B.net.includes(`game-maison-${FR ? 'en' : 'fr'}.js`) && B.net.includes('v3/jsc/jeu-maison.js'),
    `2 ${lang} #${ID} : game-maison.js, game-maison.css, textes ${lang.toUpperCase()} seulement, scène d’écran-titre`);
  ok($(`#main .c-g7[data-game="${ID}"]`) && txt($('#main h1')) === NAMES[lang] && txt($('#g7-rule')) === T.l && $('#main [data-g7-play]') && hs.includes('#jeux') && hs.includes('#jeux-reflexion') && /(Jeu de réflexion|Thinking game)/.test(txt($('#main .c-g7-fmt'))) && $('#main .c-g7-h1 svg'),
    `2 ${lang} page du jeu : gabarit, fil d’Ariane › Jeux › Jeux de réflexion, titre, règle, « Jouer », format`);
  for (let i = 0; i < 30 && !$('#lat'); i++) await sleep(30);
  const la = $('#lat a[href="#jeux-reflexion"]');
  ok(!la || la.getAttribute('aria-current') === 'true', `2 ${lang} barre latérale : Jeux de réflexion marqué`);
  const rel = $$('#main .c-g7-rl h3 a').map(a => a.getAttribute('href'));
  ok(rel.length >= 2, `2 ${lang} contenus liés : ${rel.join(', ')}`);
  ok($('#main .c-g7-ttl[data-jt="jeu-maison"] canvas') && w.CY.JSC && typeof w.CY.JSC.R[ID] === 'function' && $('#main .c-jt-pause'), `2 ${lang} écran-titre animé : scène propre au jeu, bouton Pause`);
  await w.CYLazy.need('palette');
  for (let i = 0; i < 40 && !w.CY.PAL; i++) await sleep(30);
  const q = FR ? ['caméra connectée', 'wifi invité', 'ma maison numérique'] : ['smart speaker', 'guest wifi', 'my digital home'];
  const found = w.CY.PAL ? q.map(s => w.CY.PAL.find(s).slice(0, 6).includes(ID)) : [];
  if (!found.every(Boolean)) note(q.map(s => s + ' → ' + w.CY.PAL.find(s).slice(0, 6).join(' ')).join(' | '));
  ok(found.length === 3 && found.every(Boolean), `2 ${lang} recherche : ${q.map(x => '« ' + x + ' »').join(', ')} trouvent le jeu`);

  /* 3. partie de bout en bout */
  const M = w.CY.MAISON, K = M.core;
  click($('[data-g7-play]')); await sleep(30);
  ok(d.activeElement === $('#mn-go'), `4 ${lang} « Jouer » : focus sur « ${txt($('#mn-go'))} »`);
  click($('#mn-go')); await sleep(30);
  const objs = $$('#mn-jeu .mn-obj');
  ok(M.phase === 'jeu' && objs.length === 9 && objs.every(g => g.getAttribute('role') === 'button' && g.getAttribute('tabindex') === '0' && /: /.test(g.getAttribute('aria-label') || '')) && d.activeElement === objs[0] && objs.map(g => g.dataset.o).join() === K.OBJS.join() && M.current === K.IDS[0] && $('#mn-jeu svg.mn-maison[role="group"][aria-label]'),
    `3 ${lang} 9 appareils en boutons (role, tabindex, nom : « ${objs[0] && objs[0].getAttribute('aria-label')} »), dans l’ordre du plan (= ordre de tabulation et de la visite), focus sur le premier et son réglage ouvert`);
  const regs = $$('#mn .mn-reg'), pls = $$('#mn .mn-pl');
  ok(regs.length === 15 && pls.length === 6 && $$('#mn .mn-st').every(s => txt(s) === T.todo) && pls.every(li => txt(li.querySelector('.mn-pl-n')) === T.roomSt(0, li.querySelectorAll('.mn-reg').length)), `3 ${lang} liste des pièces (version texte) : 6 pièces, 15 boutons, état écrit « ${T.todo} »`);
  const hud = $('#mn-hud');
  ok(hud && hud.classList.contains('c-hud') === !!hud.classList.contains('c-hud') && $$('#mn-hud b').length === 5 && txt($('#mn-n')) === '0 / 15' && txt($('#mn-p')) === '0 / 6' && txt($('#mn-rec')) === T.none, `3 ${lang} HUD : ${$$('#mn-hud p').map(txt).join(' · ')}`);
  /* 4. Entrée sur un appareil (la box) */
  const bx = $('#mn-jeu .mn-obj[data-o="box"]'); bx.focus(); key('Enter', bx); await sleep(20);
  ok(M.current === 'E1' && d.activeElement === $('#mn-q-h') && txt($('#mn-q-h')).includes(TXT[lang].S.E1[0]) && $$('#mn-ch .mn-c').length === 3 && $('#mn-jeu .mn-obj[data-o="box"][aria-current]'), `4 ${lang} Entrée sur la box : réglage « ${txt($('#mn-q-h'))} », focus sur son titre, 3 choix`);
  /* mauvais choix au clavier (touche du rang affiché), puis bon choix */
  const rank = (id, c) => M.state.ord[id].indexOf(c) + 1;
  key(String(rank('E1', 1)), d.body); await sleep(10);
  const ko = $(`#mn-ch .mn-c[data-c="1"]`);
  ok(ko && ko.disabled && ko.hasAttribute('data-ko') && txt($('#mn-fb')) === T.ko && txt($('#mn-live')) === T.ko && d.activeElement && d.activeElement.matches('#mn-ch .mn-c:not([disabled])'), `3 ${lang} mauvais choix (touche ${rank('E1', 1)}) : barré, annoncé « ${T.ko} », focus sur le premier choix restant`);
  key(String(rank('E1', 0)), d.body); await sleep(10);
  ok(M.state.fixed.E1 === 5 && txt($('#mn-fb .mn-why')) === TXT[lang].S.E1[3] && txt($('#mn-live')).includes(TXT[lang].S.E1[3]) && d.activeElement === $('#mn-fb .mn-suite') && txt($('#mn-sc')) === '5' && txt($('#mn-n')) === '1 / 15',
    `3 ${lang} bon choix après une erreur : 5 points, explication affichée et annoncée, focus sur « ${txt($('#mn-fb .mn-suite'))} »`);
  click($('#mn-fb .mn-suite')); await sleep(10);
  ok(M.current === 'E2' && d.activeElement === $('#mn-q-h'), `4 ${lang} « Réglage suivant » : réglage suivant de la visite (E2), focus sur son titre`);
  /* Espace sur un appareil */
  const tv = $('#mn-jeu .mn-obj[data-o="tv"]'); tv.focus(); key(' ', tv); await sleep(10);
  ok(M.current === 'S2', `4 ${lang} Espace sur la télévision : réglage S2`);
  /* le reste : par la liste (version texte), bon choix au premier essai ; salon complété → pièce allumée */
  let litSeen = false;
  for (const id of K.IDS.filter(x => M.state.fixed[x] == null)) {
    click($(`#mn .mn-reg[data-s="${id}"]`)); await sleep(5);
    click($(`#mn-ch .mn-c[data-c="0"]`)); await sleep(5);
    if (id === 'S1') litSeen = $('#mn .mn-sol[data-r="salon"]').classList.contains('is-on') && $('#mn .mn-pl[data-r="salon"]').classList.contains('is-on') && txt($('#mn-fb .mn-lit')) === T.lit(TXT[lang].R.salon);
  }
  ok(litSeen, `3 ${lang} salon réglé : sol allumé, pièce marquée dans la liste, « ${T.lit(TXT[lang].R.salon)} »`);
  ok(M.state.done && M.state.score === 145 && K.ROOMS.every(r => $(`#mn-jeu .mn-sol[data-r="${r}"]`).classList.contains('is-on') && $(`#mn-jeu .mn-piece[data-r="${r}"]`).classList.contains('is-on')) && $$('#mn-jeu .mn-fen').every(f => f.classList.contains('is-on'))
    && $$('#mn-jeu .mn-obj').every(g => g.classList.contains('is-ok')) && $$('#mn .mn-st').every(s => txt(s) === T.done) && txt($('#mn-p')) === '6 / 6' && txt($('#mn-n')) === '15 / 15',
    `3 ${lang} fin de la visite : 15 réglages, les 6 pièces allumées (sols, fenêtres), 9 appareils cochés, score ${M.state.score} / 150`);
  click($('#mn-fb .mn-suite[data-act="fin"]')); await sleep(80);
  const rec = JSON.parse(w.localStorage.getItem('cyber-maison') || 'null');
  ok(M.phase === 'fin' && !$('#mn-bilan').hidden && d.activeElement === $('#mn-bil-h') && txt($('#mn-bil-h')) === T.ment[1] && $$('#mn-bilan .mn-recap ul > li').length === 15 && $$('#mn-bilan .mn-sol.is-on').length === 6 && !$('#mn-bilan [tabindex="0"]') && txt($('#mn-bilan .note')) === T.src,
    `3 ${lang} bilan « ${txt($('#mn-bil-h'))} » : 15 explications, maison entièrement allumée (décorative), sources ; focus sur le titre`);
  ok(rec && rec.s === 145 && Number.isInteger(rec.t) && rec.t >= 1 && /145/.test(txt($('#g7-end'))), `3 ${lang} record gardé : ${JSON.stringify(rec)} ; écran de fin du gabarit « ${txt($('#g7-end .c-g7-sc'))} »`);
  for (let i = 0; i < 60 && !$('#g7-end .c-fin-next'); i++) await sleep(50);
  const nx = $('#g7-end .c-fin-next');
  ok(nx && nx.getAttribute('href') === '#jeu-crise' && $$('#g7-end .c-fin-rx li').length === 3 && $('#g7-end .c-fin-rec'), `3 ${lang} écran de fin animé : 3 bons réflexes, record battu signalé, « ${txt(nx)} »`);
  ok(w.CY.JFX && $('#mn-hud').classList.contains('c-hud') && $$('#mn-hud [data-hk]').length === 5, `3 ${lang} HUD unifié de la phase 4 sur la maison (c-hud, 5 compteurs)`);
  /* une seconde visite moins bonne ne remplace pas le record */
  click($('#g7-end [data-g7="again"]')); await sleep(30);
  for (const id of K.IDS) { M.open(id, false); const c1 = $(`#mn-ch .mn-c[data-c="1"]`); click(c1); click($(`#mn-ch .mn-c[data-c="0"]`)); }
  M.bilan(); await sleep(30);
  const rec2 = JSON.parse(w.localStorage.getItem('cyber-maison') || 'null');
  ok(M.state.score === 75 && rec2 && rec2.s === 145 && txt($('#mn-bil-h')) === T.ment[2], `3 ${lang} seconde visite à 75 points : record inchangé (${JSON.stringify(rec2)})`);
  const calls = B.anims.length;
  B.done();
  /* record piégé refusé ; mouvement réduit */
  const R = await boot(lang, ID, { reduce: true, store: { 'cyber-maison': '{"s":"<b class=pwn>","t":-1}' } });
  for (let i = 0; i < 60 && !R.$('#mn'); i++) await sleep(50);
  await sleep(150);
  R.click(R.$('#mn-go')); await sleep(20);
  ok(txt(R.$('#mn-rec')) === T.none && !R.$('#main .pwn'), `3 ${lang} record piégé refusé (affiché « ${T.none} », aucun HTML)`);
  for (const id of R.w.CY.MAISON.core.IDS) { R.w.CY.MAISON.open(id, false); R.click(R.$(`#mn-ch .mn-c[data-c="0"]`)); }
  R.w.CY.MAISON.bilan(); await sleep(40);
  const box = R.$('#main .c-g7-ttl');
  ok(box && box.hasAttribute('data-fixe') && !R.$('#main .c-jt-pause') && !R.anims.some(([el]) => el.closest && el.closest('#mn')) && JSON.parse(R.w.localStorage.getItem('cyber-maison')).s === 150 && R.$('#mn-bil-h').textContent === T.ment[0],
    `5 ${lang} mouvement réduit : écran-titre fixe sans Pause, aucune animation JS dans le jeu (${calls} appels animate() hors mouvement réduit) ; visite parfaite 150 points`);
  R.done();
}
{
  const css = rd('game-maison.css'), rm = css.match(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}/), out = css.replace(rm ? rm[0] : '', '');
  ok(rm && !/transition|animation:/.test(out) && /\.mn-on\{transition:opacity/.test(rm[0]) && /\.mn button\{min-height:var\(--cible-jeu\)\}/.test(css) && /forced-colors/.test(css) && /:focus-visible/.test(css), '5 CSS : transitions et animations seulement sous prefers-reduced-motion: no-preference ; cibles ≥ --cible-jeu ; focus visible ; couleurs forcées');
}

/* ====================================================================== 6. vignette */
{
  const f = 'images/v5/jeu-maison.svg', src = rd(f), doc = new JSDOM(src, { contentType: 'image/svg+xml' }).window.document, svg = doc.documentElement;
  const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join(''), mq = /^@media \(prefers-reduced-motion:\s*no-preference\)\s*\{([\s\S]*)\}\s*$/.exec(css.trim()), inner = mq ? mq[1] : '';
  const rules = [...inner.matchAll(/\.([\w-]+)\{animation:([\w-]+) ([\d.]+)s infinite[^}]*\}/g)].map(m => ({ cls: m[1], name: m[2], dur: +m[3] }));
  const KF = {}; for (const m of inner.matchAll(/@keyframes ([\w-]+)\{((?:[\d.]+%\{[^}]*\})+)\}/g)) KF[m[1]] = [...m[2].matchAll(/([\d.]+)%\{([^}]*)\}/g)].map(k => [+k[1], k[2]]);
  const fixe = rules.every(r => { const K = KF[r.name] || [], fin = [...K].reverse().find(([p]) => p <= 92); if (!fin) return false; const o = /opacity:([\d.]+)/.exec(fin[1]); return [...doc.querySelectorAll('.' + r.cls)].every(e => !o || Math.abs(+o[1] - (e.hasAttribute('opacity') ? +e.getAttribute('opacity') : 1)) < .05); });
  const PAL = new Set(['#252e42', '#141924', '#171d29', '#1c2333', '#232b3d', '#2c3650', '#3a4663', '#4a5878', '#f7f6f2', '#e6e2d8', '#c8c3b6', '#9a968c', '#536bc5', '#7088da', '#93a6ec', '#b9c8e8', '#34406a', '#3e4d86', '#283149', '#7bcf9c', '#2d6548', '#4fa376', '#e8b85a', '#9a6a12', '#a07a2a', '#6e4a0c', '#f2938a', '#b3261e', '#d9584e', '#a9433b', '#7e241d', '#7a1f18', '#5e1712', '#05070c', '#0a0d14', '#0e1219', '#fff', '#ffffff', '#000', '#000000']);
  const pal = [...src.matchAll(/#[0-9a-fA-F]{3,6}\b/g)].map(m => m[0].toLowerCase()).filter(c => !PAL.has(c));
  ok(!doc.querySelector('parsererror') && svg.getAttribute('viewBox') === '0 0 320 180' && svg.getAttribute('width') === '320' && src.length >= 4096 && src.length <= 14336, `6 vignette : SVG bien formé, scène 320 × 180, ${src.length} o (4 à 14 Ko)`);
  ok(mq && rules.length >= 6 && new Set(rules.map(r => r.dur)).size === 1 && rules[0].dur >= 4 && rules[0].dur <= 8 && rules.every(r => KF[r.name]) && !/animation|@keyframes/.test(css.replace(mq[0], '')) && /steps\(/.test(inner) && fixe,
    `6 vignette : ${rules.length} animations sous prefers-reduced-motion: no-preference, boucle de ${rules[0] ? rules[0].dur : '?'} s en marches, dessin fixe = maison entièrement allumée`);
  ok(!pal.length && !doc.querySelector('script, foreignObject, image, text') && !/https?:(?!\/\/www\.w3\.org)/.test(src) && /url\(#g\)/.test(src) && /url\(#l\)/.test(src) && /url\(#v\)/.test(src),
    `6 vignette dans la famille de la phase 5 : palette V3 seule, fond encre dégradé, flaque de lumière bleue, vignettage ; aucun mot, aucune source externe ${pal.join(', ')}`);
}

/* ====================================================================== 7. pages statiques (copie jetable) */
if (process.argv.includes('--sans-statique')) note('7 pages statiques non générées (--sans-statique)');
else {
  let tmp = null;
  try {
    tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p6-maison-st-'));
    execFileSync('bash', ['-c', 'cd "$1" && tar -c --exclude=./node_modules --exclude=./.git . | tar -x -C "$2" && ln -s "$1/node_modules" "$2/node_modules"', '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'pipe'] });
    execFileSync('node', ['tools/static/build.mjs'], { cwd: tmp, stdio: ['ignore', 'ignore', 'pipe'], timeout: 540000 });
    const bad = [];
    for (const l of ['fr', 'en']) {
      const S = rd(`${l}/${ID}/index.html`, tmp), e = S && new JSDOM(S).window.document;
      if (!e || txt(e.querySelector('main h1')) !== NAMES[l] || txt(e.querySelector('#g7-rule')) !== TXT[l].T.l || !e.querySelector(`.st-cta a[href$="#${ID}"]`) || e.querySelector('main button, main canvas, main [role="status"]')) bad.push(`${l}/${ID}`);
      const c = new JSDOM(rd(`${l}/jeux-reflexion/index.html`, tmp)).window.document; if (c.querySelectorAll('main .cc-jx-grille > li').length !== 9 || !c.querySelector(`main a[href*="${ID}"]`)) bad.push(`${l}/jeux-reflexion`);
      const j = new JSDOM(rd(`${l}/jeux/index.html`, tmp)).window.document; if (j.querySelectorAll('main .cc-jx-index li').length !== 22) bad.push(`${l}/jeux`);
      if (!rd('sitemap.xml', tmp).includes(`/${l}/${ID}/`)) bad.push(`sitemap ${l}`);
    }
    ok(!bad.length, `7 pages statiques générées dans une copie jetable : fr/${ID}/ et en/${ID}/ (titre, règle, lien « Jouer », sans bouton), catégorie 9 jeux, index 22, plan du site ${bad.join(', ')}`);
    note(`7 le dépôt lui-même n’est pas régénéré (le Maître lance tools/static/build.mjs à la fusion)${fs.existsSync(path.join(ROOT, 'fr', ID)) ? ' ; fr/' + ID + '/ déjà présent dans le dépôt' : ''}`);
  } catch (e) { ok(false, `7 génération des pages statiques dans une copie jetable : ${String(e.stderr || e.message).slice(0, 300)}`); }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 8. poids */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const tags = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
  const base = gz('index.html') + [...css, ...tags.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1])].reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base; const seen = new Set();
    for (const t of tags) {
      if (!/text\/x-lazy/.test(t)) continue;
      const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
      if (!((rs && fits(rs, h)) || (af && h === 'accueil' && fits(af, h))) || (dl && dl !== l)) continue;
      k += gz(/src="([^"?]+)/.exec(t)[1]);
      for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); }
    }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  const code = gz('game-maison.js') + Math.max(gz('game-maison-fr.js'), gz('game-maison-en.js'));
  ok(code <= 25 * 1024, `8 code du jeu ≤ 25 Ko gzip : ${code} o (game-maison.js ${gz('game-maison.js')} + textes FR ${gz('game-maison-fr.js')} / EN ${gz('game-maison-en.js')}) ; game-maison.css ${gz('game-maison.css')} o ; scène ${gz('v3/jsc/jeu-maison.js')} o ; vignette ${gz('images/v5/jeu-maison.svg')} o`);
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p6m-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`8 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), H = rd('index.html');
    const ROUTES = [...new Set([...H.matchAll(/data-routes="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(r => r && !r.endsWith('*')).concat(['accueil', 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'pratiquer', 'comprendre', 'articles', 'article-reperer-phishing', 'outils', 'aide', 'confidentialite', 'a-propos', 'jeu-serpent', 'jeu-phishing']))].filter(r => r !== ID);
    const heavier = [];
    for (const l of ['fr', 'en']) for (const r of ROUTES) { const b = before(r, l), a = after(r, l); if (a > b * (/^jeu-(cesar|bits)$/.test(r) ? 1.08 : 1.005) /* fusion phase 6 : Roue de César et Bits à bits au plus +8 % (qa/p6-renforts-check.mjs § 5) */) heavier.push(`${r} ${l} +${((a - b) / b * 100).toFixed(2)} %`); }
    ok(!heavier.length, `8 aucune des ${ROUTES.length} pages existantes plus lourde de plus de 0,5 % à l'ouverture qu'à ${BASE} (FR et EN, gzip 9) ${heavier.slice(0, 6).join(', ')}`);
    for (const r of ['accueil', 'jeux', 'jeux-reflexion', 'jeu-crise', 'confidentialite']) note(`8 ${r} ${['fr', 'en'].map(l => `${l.toUpperCase()} ${before(r, l)} → ${after(r, l)} o (${((after(r, l) - before(r, l)) / before(r, l) * 100).toFixed(2)} %)`).join(', ')}`);
    note(`8 #${ID} à l'ouverture : FR ${after(ID, 'fr')} o, EN ${after(ID, 'en')} o (référence #jeu-crise : FR ${after('jeu-crise', 'fr')} o)`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 9. bilan */
ok(!ALL_ERR.length, `9 aucune erreur JS ${ALL_ERR.slice(0, 3).join(' | ')}`);
ok(!ALL_NET.some(u => u.startsWith('EXT')), `9 aucune requête hors du site ${ALL_NET.filter(u => u.startsWith('EXT')).slice(0, 3).join(' ')}`);
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
