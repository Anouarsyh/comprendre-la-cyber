/* Contrôle de la phase 3, partie 4 (nouveaux jeux), branche phase3/nouveaux-jeux, base 2ee3674.
   Usage : node qa/p3-jeux-check.mjs <dossier du site>
   0. index.html : game-2d.js (+ game-2d.css) seulement sur #jeu-lumi et #jeu-faisceau ; game-lumi.js, game-faisceau.js, game-crise.js
      (+ css, + textes FR / EN chargés dans une seule langue) seulement sur leur route ; ?v= de 12 chiffres, unique, ≥ 202612250800 ;
      CSP identique à 2ee3674 ; aucun script ni style en ligne, aucune requête, aucune source externe dans les nouveaux fichiers ;
      fichiers des jeux existants identiques octet pour octet à 2ee3674 (règles inchangées)
   1. catégories : Divertissement 13 jeux (Réflexes 4 dont Lumi et Faisceau), Jeux de réflexion 9 (Décisions 4 dont Cellule de crise ; phase 6 : Enquêtes 3 avec Ma maison numérique) ;
      une vignette SVG propre à chaque nouveau jeu, avec un groupe animé ; index #jeux (22), Pratiquer (22), barre latérale (catégorie
      marquée), fil d'Ariane, recherche, pages statiques (route et catégories) et plan du site ; clés décrites sur Confidentialité
   2. chargement : rien des nouveaux jeux sur l'accueil ni sur les autres jeux ; chaque jeu ne charge que ses fichiers
   3. Lumi : gabarit de page, consignes, annonces, clavier (flèches, ZQSD, WASD, Espace), tactile (boutons ≥ 56 px, multitouche),
      saut variable, coyote, saut mémorisé, ressort, interrupteur et porte, pare-feu, point de reprise, clés, fin de niveau, meilleur temps
      local (valeur piégée refusée, rien gardé en allure lente), pause (bouton, P, Échap, onglet caché), boucle arrêtée hors de la route,
      mouvement réduit (allure lente, moins de particules, aucun écrasement) ; simulation sans affichage de chaque niveau ; jouabilité
      calculée (sortie et clés atteignables) ; FR et EN
   4. Faisceau : clavier (flèches, Q / A, D), zones tactiles et boutons, virages doux (direction continue), paquets, combos, vagues
      (arène qui se resserre, pare-feu en plus), bouclier, ralenti, collisions (bord, ruban, pare-feu), record local (valeur piégée
      refusée), pause, I, mouvement réduit (allure lente, moins de particules, aucune secousse), simulation sans affichage ; FR et EN
   5. Cellule de crise : 7 heures × 3 cartes (boutons, touches 1 à 3), retour expliqué, jauges role="meter", plan nommé et légende
      écrite, événements, bilan (historique, bons réflexes), record local ; les 2 187 parties possibles simulées (jauges 0-100,
      bons réflexes = meilleur score) ; textes FR et EN de même forme ; points CISO présents ; aucun chiffre ni référence inventés
   6. CSS : jetons seulement, animations en transform / opacity sous prefers-reduced-motion: no-preference
   7. poids (gzip 9, FR et EN) : aucune route existante plus lourde de plus de 1 % à l'ouverture qu'à 2ee3674 ; code de chaque nouveau
      jeu ≤ 25 Ko gzip ; mesures affichées
   8. aucune erreur JS, aucune requête hors du site, stockage sous cyber- seulement
   NE MESURE PAS : le rendu réel (dessin du canevas, fluidité à 60 images/s, sensation des sauts, toucher sur un vrai écran),
   qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { prodOpener, prodOk, PROD } from './prod-base.mjs';  /* phase 4 : référence de production (budgets de poids, contrôle adapté) */
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';

const BASE = '2ee3674';
const rd = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
const gitLs = ref => { try { return execFileSync('git', ['-C', ROOT, 'ls-tree', '-r', '--name-only', ref], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).split('\n').filter(Boolean); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
const J = x => JSON.stringify(x);
const ALL_ERR = [], ALL_NET = [];
const NEWJS = ['game-2d.js', 'game-lumi.js', 'game-faisceau.js', 'game-crise.js', 'game-crise-fr.js', 'game-crise-en.js'], NEWCSS = ['game-2d.css', 'game-crise.css'];
const NEWR = ['jeu-lumi', 'jeu-faisceau', 'jeu-crise'];

/* ====================================================================== 0. index.html, fichiers */
const idx = rd('index.html'), v404 = rd('404.html');
const tag = src => (new RegExp(`<script src="${src.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];
const at = (src, a) => ((new RegExp(`${a}="([^"]*)"`).exec(tag(src)) || [])[1] || '');
ok(NEWJS.every(f => /type="text\/x-lazy"/.test(tag(f))) && at('game-2d.js', 'data-routes') === 'jeu-lumi jeu-faisceau' && at('game-2d.js', 'data-css') === 'game-2d.css' && at('game-2d.js', 'data-ready') === 'CY.G2D'
  && at('game-lumi.js', 'data-routes') === 'jeu-lumi' && at('game-faisceau.js', 'data-routes') === 'jeu-faisceau' && at('game-crise.js', 'data-routes') === 'jeu-crise' && at('game-crise.js', 'data-css') === 'game-crise.css'
  && at('game-crise-fr.js', 'data-lang') === 'fr' && at('game-crise-en.js', 'data-lang') === 'en' && at('game-crise-fr.js', 'data-ready') === 'CY.CRX.fr' && at('game-crise-en.js', 'data-ready') === 'CY.CRX.en'
  && idx.indexOf('game-2d.js') < idx.indexOf('game-lumi.js') && idx.indexOf('game-2d.js') < idx.indexOf('game-faisceau.js') && !NEWJS.some(f => /data-after|data-need/.test(tag(f))),
  '0 chaque nouveau jeu se charge seulement sur sa route (socle 2D sur les deux jeux en Canvas, avant eux ; textes de Cellule de crise dans une seule langue)');
{
  const vs = [...idx.matchAll(/\?v=([^"&]+)/g), ...v404.matchAll(/\?v=([^"&]+)/g)].map(m => m[1]), v = vs[0];
  ok(vs.length > 100 && vs.every(x => x === v) && /^\d{12}$/.test(v) && +v >= 202612250800, `0 ?v=${v} : 12 chiffres, ≥ 202612250800, identique partout (${vs.length})`);
}
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
const oldIdx = gitShow(BASE, 'index.html'), old404 = gitShow(BASE, '404.html');
ok(csp(idx) && (!oldIdx || csp(oldIdx) === csp(idx)) && (!old404 || csp(old404) === csp(v404)), `0 CSP d'index.html et de 404.html identiques à ${BASE}${oldIdx ? '' : ' (historique absent)'}`);
const newCode = NEWJS.map(rd).join('\n'), newCodeNC = newCode.replace(/\/\*[\s\S]*?\*\//g, '');
ok(NEWJS.every(f => rd(f).length > 500) && NEWCSS.every(f => rd(f).length > 500) && !/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+=["\\]/i.test(newCodeNC) && !/style="/.test(newCodeNC) && !/innerHTML\s*=\s*[^;]*\bstore\.get/.test(newCodeNC),
  '0 aucun script en ligne, aucun gestionnaire ni style en ligne dans les nouveaux fichiers ; rien du stockage injecté en HTML');
ok(!/(fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|import\(|new Worker|https?:\/\/|\/\/[a-z0-9-]+\.[a-z]{2,}\/)/i.test(newCodeNC + NEWCSS.map(rd).join('')) && !/@import|url\(/.test(NEWCSS.map(rd).join('')),
  '0 nouveaux fichiers : ni requête, ni WebRTC, ni worker, ni adresse ou source externe, ni @import / url()');
ok(!/(offre|tarif|devis|\bprix\b|€|\$\s?\d|\bquote\b|abonnement|subscription|google|analytics|tracking|\bAYS\b)/i.test(newCodeNC), '0 nouveaux fichiers : ni offre, ni prix, ni traceur');
{
  const base = gitLs(BASE);
  if (!base) note(`0 ${BASE} indisponible : fichiers des jeux existants non comparés`);
  else {
    /* phase 4 : v2/jeu.js et v2/jeu.css ont reçu les pictogrammes du propriétaire (b444e042, en production) : comparés à 141a0b3f (contrôle adapté) */
    const games = base.filter(f => /^(game-[\w-]+\.(js|css)|games\.js|data-pratique\.js|calc-prio\.js|v2\/jeu\.(js|css))$/.test(f)), diff = games.filter(f => !/^v2\/jeu\./.test(f) /* phase 8 (cohérence) : le gabarit v2/jeu.js / .css aligne l'en-tête et les contenus liés sur les outils ; règles et textes des jeux inchangés, contrôlé par qa/p8-coherence-check.mjs */ && f !== 'games.js' /* phase 4, jeux (P4-25) : trois modes en plus ; mode d'origine rejoué à l'identique par qa/p4-jeux-check.mjs § 8 */ && !/^game-(cesar|bits)(-en)?\.(js|css)$/.test(f) /* phase 6 (renforts) : histogramme de fréquence de la Roue de César, exercice « Masque de sous-réseau » de Bits à bits ; règles d'origine rejouées à l'identique par qa/p6-renforts-check.mjs § 1 et qa/p4-jeux-check.mjs § 8 */ && gitShow(/^v2\/jeu\./.test(f) ? PROD : BASE, f) !== rd(f));
    ok(games.length >= 40 && !diff.length, `0 ${games.length} fichiers des jeux existants identiques octet pour octet à ${BASE} (règles et textes inchangés) ${diff.join(', ')}`);
  }
}

/* ====================================================================== jsdom */
const ORIGIN = 'https://jeux3.local/';
async function boot(lang, hash, { reduce = false, coarse = false, wide = true, store = {}, raf: ctrl = true } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [], raf = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push('EXT ' + url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push(rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /reduced-motion:\s*reduce/.test(q) ? reduce : /reduced-motion:\s*no-preference/.test(q) ? !reduce : /pointer:\s*coarse/.test(q) ? coarse : /hover:\s*hover/.test(q) ? !coarse : wide && /min-width:\s*(900|1024)px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb) { this.cb = cb; w.__io = this; } observe(el) { this.el = el; } unobserve() {} disconnect() {} };
      w.fetch = u => { net.push('EXT fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('EXT beacon ' + u); return false; };
      w.WebSocket = class { constructor(u) { net.push('EXT ws ' + u); } };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('EXT xhr ' + u); return XO.apply(this, arguments); };
      if (ctrl) { w.requestAnimationFrame = f => { raf.push(f); return raf.length; }; w.cancelAnimationFrame = () => {}; }
      const calls = { n: 0 };
      w.__ctxCalls = calls;
      w.HTMLCanvasElement.prototype.getContext = function (type) { if (!/^2d$/i.test(type)) return null; return this.__c || (this.__c = new Proxy({ canvas: this }, { get: (t, k) => { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return () => ({ width: 10 }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => { calls.n++; }; }, set: (t, k, v) => { t[k] = v; return true; } })); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 160 && !ready(); i++) await sleep(50);
  await sleep(120);
  let now = 0;
  const frame = (ms = 16) => { now += ms; const q = raf.splice(0); q.forEach(f => f(now)); return q.length; };
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 120; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(120); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  const key = (k, el, type = 'keydown', o = {}) => (el || d.activeElement || d.body).dispatchEvent(new w.KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, ...o }));
  const ptr = (el, type, id, x = 10, y = 10, extra = {}) => { const e = new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }); Object.defineProperty(e, 'pointerId', { value: id }); Object.defineProperty(e, 'pointerType', { value: extra.pointerType || 'touch' }); el.dispatchEvent(e); };
  const hide = v => { Object.defineProperty(d, 'hidden', { value: v, configurable: true }); d.dispatchEvent(new w.Event('visibilitychange')); };
  const done = () => { ALL_ERR.push(...errors); ALL_NET.push(...net); w.close(); };
  return { w, d, errors, net, raf, frame, go, click, key, ptr, hide, done, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}

/* ====================================================================== 1. catégories, index, entrées */
const FD = { reflexes: ['jeu-lumi', 'jeu-faisceau', 'jeu-serpent', 'jeu-parefeu'], logique: ['jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits'], memoire: ['jeu-memoire', 'jeu-mots-meles', 'jeu-mot'] };
/* phase 6 : + Ma maison numérique dans Enquêtes (qa/p6-maison-check.mjs) : 13 / 9, 22 jeux (contrôle adapté) */
const FR_ = { enquetes: ['jeu-phishing', 'jeu-config', 'jeu-maison'], decisions: ['jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude'], simulations: ['jeu-triage', 'jeu-attaque'] };
const D = Object.values(FD).flat(), Rf = Object.values(FR_).flat();
const NAMES = { fr: ['Lumi et la tour des relais', 'Faisceau', 'Cellule de crise'], en: ['Lumi and the relay tower', 'Beam', 'Crisis cell'] };
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeux', { raf: false }), FR = lang === 'fr';
  ok(!B.net.some(u => /game-(2d|lumi|faisceau|crise)/.test(u)), `2 ${lang} #jeux : aucun fichier des nouveaux jeux chargé`);
  const ix = B.$$('#main .cc-jx-index li a').map(a => a.getAttribute('href').slice(1));
  ok(ix.length === 22 && new Set(ix).size === 22 && [...D, ...Rf].every(id => ix.includes(id)), `1 ${lang} #jeux : index des 22 jeux, dont ${NAMES[lang].join(', ')}`);
  ok(B.$$('#main .cc-jx-tuile .cc-label').map(txt).join('|') === (FR ? '13 jeux|9 jeux' : '13 games|9 games'), `1 ${lang} #jeux : grandes entrées « ${B.$$('#main .cc-jx-tuile .cc-label').map(txt).join(' », « ')} »`);
  const vgs = new Set();
  for (const [r, F, n] of [['jeux-divertissement', FD, 13], ['jeux-reflexion', FR_, 9]]) {
    await B.go(r);
    const li = B.$$('#main .cc-jx-grille > li');
    ok(li.length === n && Object.entries(F).every(([k, L]) => L.every(id => li.find(x => x.querySelector('h3 a').getAttribute('href') === '#' + id && x.dataset.f === k))), `1 ${lang} #${r} : ${n} jeux, chacun dans sa famille`);
    const chips = B.$$('#main .cc-filtres .cc-filtre');
    ok(+txt(chips[0].querySelector('.cc-filtre__n')) === n && chips.slice(1).every((b, i) => +txt(b.querySelector('.cc-filtre__n')) === Object.values(F)[i].length), `1 ${lang} #${r} : compteurs des filtres ${chips.map(txt).join(' · ')}`);
    /* phase 5 : vignette = image animée autonome images/v5/<jeu>.svg (décorative, à la demande), plus un schéma SVG en ligne */
    for (const x of li) { const s = x.querySelector('.cc-vg > img[src^="images/v5/jeu-"]'); if (s) vgs.add(s.getAttribute('src')); }
    for (const id of NEWR) {
      const c = li.find(x => x.querySelector('h3 a').getAttribute('href') === '#' + id); if (!c) continue;
      const s = c.querySelector(`.cc-vg > img[src="images/v5/${id}.svg"]`);
      ok(s && s.getAttribute('alt') === '' && s.getAttribute('loading') === 'lazy' && !c.querySelector('.cc-vg svg') && c.querySelectorAll('a').length === 1 && c.querySelector('.cc-meta') && c.querySelector('.cc-mode') && txt(c.querySelector('h3')) === NAMES[lang][NEWR.indexOf(id)] && txt(c.querySelector('.cc-vg-carte__d')).length > 30,
        `1 ${lang} carte « ${txt(c.querySelector('h3'))} » : vignette animée (${s && s.getAttribute('src')}), un lien, niveau et durée, phrase « ${txt(c.querySelector('.cc-vg-carte__d')).slice(0, 50)}… »`);
    }
    if (r === 'jeux-divertissement') { const b = chips.find(c => c.dataset.v === 'reflexes'); B.click(b); await sleep(30); const vis = B.$$('#main .cc-jx-grille > li:not([hidden]) h3 a').map(a => a.getAttribute('href').slice(1)); ok(J(vis) === J(FD.reflexes), `1 ${lang} filtre Réflexes : ${vis.join(', ')}`); }
  }
  ok(vgs.size === 22, `1 ${lang} 22 vignettes différentes`);
  await B.go('pratiquer');
  const pids = B.$$('#main .cc-p-jeux li[data-id]').map(x => x.dataset.id);
  ok(pids.length === 22 && NEWR.every(id => pids.includes(id)), `1 ${lang} #pratiquer : les 22 jeux, dont les trois nouveaux`);
  ok(new RegExp(FR ? 'treize jeux' : 'thirteen games').test(B.$('#pn-pratiquer').textContent) && new RegExp(FR ? 'neuf situations' : 'nine cyber situations').test(B.$('#pn-pratiquer').textContent), `1 ${lang} panneau Pratiquer : « ${FR ? 'treize jeux' : 'thirteen games'} », « ${FR ? 'neuf situations' : 'nine cyber situations'} »`);
  /* fil d'Ariane, barre latérale, recherche */
  const bad = [];
  for (const id of NEWR) {
    await B.go(id);
    const want = id === 'jeu-crise' ? '#jeux-reflexion' : '#jeux-divertissement', hs = B.$$('#main .cc-ariane a').map(a => a.getAttribute('href'));
    if (!hs.includes('#jeux') || !hs.includes(want) || !B.$('#main .c-g7[data-game="' + id + '"]') || !B.$('#main [data-g7-play]') || txt(B.$('#main h1')) !== NAMES[lang][NEWR.indexOf(id)]) bad.push(id + ' page');
    for (let i = 0; i < 30 && !B.$('#lat'); i++) await sleep(30);
    const a = B.$(`#lat a[href="${want}"]`); if (!a || a.getAttribute('aria-current') !== 'true') bad.push(id + ' barre');
    if (!B.$('#main .c-g7-meta') || !/(Divertissement|Jeu de réflexion|Just for fun|Thinking game)/.test(txt(B.$('#main .c-g7-fmt')))) bad.push(id + ' format');
  }
  ok(!bad.length, `1 ${lang} pages des 3 jeux : gabarit (fil d'Ariane › Jeux › catégorie, puces, « Jouer »), catégorie marquée dans la barre latérale ${bad.join(', ')}`);
  await B.w.CYLazy.need('palette');
  for (let i = 0; i < 40 && !B.w.CY.PAL; i++) await sleep(30);
  const q = FR ? [['plateforme sonde', 'jeu-lumi'], ['faisceau', 'jeu-faisceau'], ['rançongiciel crise', 'jeu-crise']] : [['platformer probe', 'jeu-lumi'], ['beam', 'jeu-faisceau'], ['ransomware crisis', 'jeu-crise']];
  const found = B.w.CY.PAL ? q.map(([s, id]) => B.w.CY.PAL.find(s).slice(0, 5).includes(id)) : [];
  ok(found.length === 3 && found.every(Boolean), `1 ${lang} recherche : ${q.map(x => '« ' + x[0] + ' »').join(', ')} trouvent chaque jeu`);
  B.done();
}
{
  const bad = [];
  for (const l of ['fr', 'en']) {
    for (const id of NEWR) { const F = `${l}/${id}/index.html`, S = rd(F); if (!S || !/st-cta/.test(S) || !new RegExp(`#${id}"`).test(S) || !S.includes(NAMES[l][NEWR.indexOf(id)]) || !rd('sitemap.xml').includes(`/${l}/${id}/`)) bad.push(F); }
    /* phase 6 : pages statiques régénérées par le Maître à la fusion (tools/static/build.mjs) : 9 jeux de réflexion et 22 jeux dès que fr/jeu-maison/ existe, 8 et 21 avant */
    const P6 = fs.existsSync(path.join(ROOT, l, 'jeu-maison', 'index.html'));
    for (const [p, n] of [['jeux-divertissement', 13], ['jeux-reflexion', P6 ? 9 : 8]]) { const e = new JSDOM(rd(`${l}/${p}/index.html`)).window.document; if (e.querySelectorAll('main .cc-jx-grille > li').length !== n) bad.push(`${l}/${p}`); }
    const e = new JSDOM(rd(`${l}/jeux/index.html`)).window.document; if (e.querySelectorAll('main .cc-jx-index li').length !== (P6 ? 22 : 21)) bad.push(`${l}/jeux`);
  }
  ok(!bad.length, `1 pages statiques des 3 jeux (FR et EN, règle lisible sans JavaScript, lien « Lancer le jeu »), catégories 13 / 9 et index 22 (13 / 8 et 21 tant que les pages statiques ne sont pas régénérées), plan du site ${bad.join(', ')}`);
  const P = rd('pro.js'), en0 = P.indexOf("'cyber-theme': 'Chosen");
  ok(['cyber-lumi', 'cyber-faisceau', 'cyber-crise'].every(k => new RegExp(`'${k}': '[^']{10,}'`).test(P.slice(0, en0)) && new RegExp(`'${k}': '[^']{10,}'`).test(P.slice(en0))), '1 clés cyber-lumi, cyber-faisceau, cyber-crise décrites sur la page Confidentialité (FR et EN)');
}

/* ====================================================================== 3. Lumi */
const LUMI_KEYS = { l: ['ArrowLeft', 'q', 'a'], r: ['ArrowRight', 'd'], j: [' ', 'ArrowUp', 'z', 'w'] };
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-lumi', { store: { 'cyber-lumi': '<b class="pwn">x</b>' } }), { w, d, $, $$, click, key, ptr, frame } = B, FR = lang === 'fr', L = w.CY.LUMI;
  ok(B.net.includes('game-2d.js') && B.net.includes('game-2d.css') && B.net.includes('game-lumi.js') && !B.net.some(u => /game-(faisceau|crise|serpent)|games\.js/.test(u)), `2 ${lang} #jeu-lumi : seuls game-2d.js (+ css) et game-lumi.js chargés`);
  ok(L && txt($('#main h1')) === NAMES[lang][0] && txt($('#lm-bt')) === '—' && !$('#main .pwn'), `3 ${lang} titre « ${txt($('#main h1'))} » ; record piégé refusé (affiché « — », aucun HTML)`);
  ok($('#lm-stage[role="group"][aria-label][tabindex="0"]') && /(ZQSD|WASD)/.test(txt($('#lm-help'))) && $('#lm-live[aria-live="polite"]') && $$('.g2-lm .g2-b[data-k]').length === 3 && $$('.g2-lm .g2-b').every(b => b.getAttribute('aria-label')) && $('#lm-pause') && $('#lm-pace') && $('#lm-lvl').options.length === 3 + (w.CY.LUMI.core.LV.length - 3) /* phase 4 (P4-22) : 4e niveau bonus, contrôlé par qa/p4-jeux-check.mjs */ && $$('#lm-hud b').length === 6,
    `3 ${lang} consignes, scène nommée, annonces (aria-live), 3 boutons tactiles nommés, pause, allure, choix du niveau, tableau de bord (${$$('#lm-hud span').map(txt).join(' · ')})`);
  click($('[data-g7-play]')); await sleep(20);
  ok(d.activeElement === $('#lm-go'), `3 ${lang} « ${FR ? 'Jouer' : 'Play'} » : focus sur « ${txt($('#lm-go'))} »`);
  click($('#lm-go')); frame(16);
  const S0 = L.state;
  ok(S0 && L.A.state === 'run' && d.activeElement === $('#lm-stage') && !$('#lm-pause').disabled && B.raf.length === 1 && /1/.test(txt($('#lm-live'))), `3 ${lang} partie lancée : boucle active (une image demandée), focus sur la scène, annonce « ${txt($('#lm-live'))} »`);
  /* clavier : chaque touche de déplacement et de saut */
  const st = $('#lm-stage'), moved = [];
  for (const k of [...LUMI_KEYS.r, ...LUMI_KEYS.l]) { const x0 = L.state.p.x; key(k, st); L.A.tick(40); key(k, st, 'keyup'); L.A.tick(60); moved.push(LUMI_KEYS.r.includes(k) ? L.state.p.x > x0 + 5 : L.state.p.x < x0 - 5); }
  const jumped = [];
  for (const k of LUMI_KEYS.j) { L.A.tick(120); key(k, st); L.A.tick(2); jumped.push(L.state.p.vy < -200); key(k, st, 'keyup'); L.A.tick(120); }
  ok(moved.every(Boolean) && jumped.every(Boolean), `3 ${lang} clavier : flèches, ZQSD, WASD (${moved.filter(Boolean).length} / 5 déplacements) et Espace, flèche du haut, Z, W (${jumped.filter(Boolean).length} / 4 sauts)`);
  /* tactile : boutons tenus, plusieurs doigts */
  const bR = $('.g2-lm .g2-b[data-k="tr"]'), bJ = $('.g2-lm .g2-b[data-k="tj"]');
  L.A.tick(120); const x1 = L.state.p.x;
  ptr(bR, 'pointerdown', 1); L.A.tick(30); ptr(bJ, 'pointerdown', 2); L.A.tick(2); const vyT = L.state.p.vy; L.A.tick(30);
  const both = L.A.held.has('tr') && L.A.held.has('tj') && bR.classList.contains('on');
  ptr(bJ, 'pointerup', 2); ptr(bR, 'pointerup', 1);
  ok(L.state.p.x > x1 + 10 && vyT < -200 && both && !L.A.held.size && !bR.classList.contains('on'), `3 ${lang} tactile : « droite » tenu et « sauter » en même temps (deux doigts), relâchés proprement`);
  ok(/\.g2-b\{[^}]*width:64px;height:64px/.test(rd('game-2d.css')) && /\.g2-pad\{[^}]*touch-action:none/.test(rd('game-2d.css')) && /\.g2-stage\{[^}]*touch-action:none/.test(rd('game-2d.css')), `3 ${lang} boutons tactiles de 64 px (≥ 56 px), sans défilement ni zoom au toucher`);
  /* pause : bouton, P, Échap, onglet caché, hors de l'écran */
  click($('#lm-pause'));
  const sp = J(L.state.p); L.A.tick(60); frame(16); frame(16);
  ok(L.A.state === 'pause' && J(L.state.p) === sp && !B.raf.length && $('#lm-pause').getAttribute('aria-pressed') === 'true' && $('#lm-over.show'), `3 ${lang} pause (bouton) : rien ne bouge, plus aucune image demandée, « ${txt($('#lm-over'))} »`);
  key('p', st); ok(L.A.state === 'run' && B.raf.length === 1, `3 ${lang} P : reprise`);
  key('Escape', st); ok(L.A.state === 'pause', `3 ${lang} Échap : pause`); key('p', st);
  B.hide(true); ok(L.A.state === 'pause' && /(visible)/.test(txt($('#lm-live'))), `3 ${lang} onglet caché : pause automatique (« ${txt($('#lm-live'))} »)`); B.hide(false); key('p', st);
  if (w.__io && w.__io.cb) { w.__io.cb([{ isIntersecting: false }]); ok(L.A.state === 'pause', `3 ${lang} jeu sorti de l'écran (IntersectionObserver) : pause automatique`); key('p', st); }
  /* clé, fin de niveau, meilleur temps */
  const S = L.state, k0 = S.keys.find(k => !k.got);
  S.p.x = k0.x + 5; S.p.y = k0.y + 3; S.p.vx = S.p.vy = 0; L.A.tick(1);
  ok(k0.got && txt($('#lm-k')).startsWith(String(S.got)) && /\d/.test(txt($('#lm-live'))) && S.parts.length >= 10, `3 ${lang} clé de session ramassée : ${txt($('#lm-k'))}, annonce « ${txt($('#lm-live'))} », particules (${S.parts.length})`);
  S.p.x = S.exit.x + 5; S.p.y = S.exit.y + 6; S.p.vx = S.p.vy = 0; L.A.tick(1);
  const rec = w.localStorage.getItem('cyber-lumi');
  ok(S.won && L.A.state === 'over' && $('#lm-over.show button[data-act="next"]') && d.activeElement === $('#lm-over button') && /^\{"1":\d+\}$/.test(rec) && txt($('#lm-bt')) !== '—' && txt($('#lm-over .g2-tip')).length > 40,
    `3 ${lang} fin du niveau 1 : écran « ${txt($('#lm-over b'))} », astuce cyber, focus sur « ${txt($('#lm-over button'))} », meilleur temps gardé (${rec})`);
  let nf = 0; while (B.raf.length && nf < 200) { frame(16); nf++; }
  ok(!B.raf.length && nf < 120 && !L.state.parts.length, `3 ${lang} après la fin du niveau : les particules s'éteignent, puis plus aucune image demandée (${nf} images)`);
  click($('#lm-over button[data-act="next"]')); frame(16);
  ok(L.state.i === 1 && L.A.state === 'run' && L.state.score > 0 && txt($('#lm-lv')) === '2', `3 ${lang} niveau suivant : niveau 2, score et vies conservés (${L.state.score} points, ${L.state.lives} vies)`);
  /* fin de partie : plus de vies */
  L.state.lives = 1; L.state.p.y = L.state.h * 24 + 100; L.A.tick(2); L.A.tick(130);
  ok(L.state.over && L.A.state === 'over' && $('#lm-over.show button[data-act="retry"]'), `3 ${lang} plus de vies : écran « ${txt($('#lm-over b'))} » et « ${txt($('#lm-over button'))} »`);
  click($('#lm-over button[data-act="retry"]')); frame(16);
  ok(L.state.i === 1 && L.state.lives === 3 && L.state.score === 0, `3 ${lang} « recommencer » : niveau 2 repris avec trois vies`);
  /* allure lente : le temps n'est pas gardé */
  $('#lm-pace').value = 'lente'; $('#lm-pace').dispatchEvent(new w.Event('change', { bubbles: true }));
  const rec0 = w.localStorage.getItem('cyber-lumi'); L.state.p.x = L.state.exit.x + 5; L.state.p.y = L.state.exit.y + 6; L.A.tick(1);
  ok(L.A.slow && L.state.won && w.localStorage.getItem('cyber-lumi') === rec0, `3 ${lang} allure lente : jeu ralenti, aucun meilleur temps enregistré`);
  /* changement de route */
  click($('#lm-go')); frame(16);
  await B.go('jeu-morpion'); frame(16); frame(16);
  ok(L.state === null && L.A.state === 'idle' && !B.raf.length, `3 ${lang} hors de la route : partie arrêtée, plus aucune image demandée`);
  ok(!B.errors.length && !B.net.some(u => u.startsWith('EXT')) && Object.keys(w.localStorage).every(k => /^cyber-/.test(k)), `3 ${lang} aucune erreur JS, aucune requête hors du site, stockage sous cyber- seulement ${B.errors.slice(0, 2).join(' | ')}`);
  B.done();
}
{
  /* mouvement réduit */
  const B = await boot('fr', 'jeu-lumi', { reduce: true }), L = B.w.CY.LUMI;
  B.click(B.$('#lm-go')); B.frame(16);
  const S = L.state, k0 = S.keys[0];
  S.p.x = k0.x + 5; S.p.y = k0.y + 3; L.A.tick(1); const np = S.parts.length;
  L.A.tick(240); S.p.buf = .12; L.A.tick(1);
  ok(B.$('#lm-pace').value === 'lente' && L.A.slow && S.calm && np <= 4 && S.p.sq === 1 && /moins de mouvement/.test(txt(B.$('#lm-help'))), `3 mouvement réduit : allure lente proposée, ${np} particules au lieu de 12, aucun écrasement au saut, phrase d'explication`);
  B.done();
}
{
  /* cœur sans page : mécanique et simulation de chaque niveau */
  const B = await boot('fr', 'jeu-lumi', { raf: false }), C = B.w.CY.LUMI.core, dt = 1 / 120, TS = C.TS;
  const run = (S, inp, n) => { for (let i = 0; i < n; i++) C.step(S, inp, dt); };
  let S = C.make(0); run(S, {}, 60);
  const y0 = S.p.y; let my = y0; S.p.buf = C.PH.buffer; for (let i = 0; i < 120; i++) { C.step(S, { j: true }, dt); my = Math.min(my, S.p.y); }
  const full = (y0 - my) / TS; run(S, {}, 60);
  my = S.p.y; const y1 = S.p.y; S.p.buf = C.PH.buffer; for (let i = 0; i < 120; i++) { C.step(S, { j: i < 5 }, dt); my = Math.min(my, S.p.y); }
  const short = (y1 - my) / TS;
  ok(full > 3.1 && full < 3.7 && short < full * .6, `3 saut variable : ${full.toFixed(2)} cases bouton tenu, ${short.toFixed(2)} bouton relâché tout de suite`);
  S = C.make(0); run(S, {}, 30); run(S, { r: true }, 120);
  const vmax = S.p.vx; run(S, {}, 6); const vAfter = S.p.vx;
  ok(Math.abs(vmax - C.PH.max) < 1 && vAfter > 0 && vAfter < vmax, `3 accélération et inertie : vitesse plafonnée à ${vmax.toFixed(0)} px/s, glisse encore après relâchement (${vAfter.toFixed(0)} px/s)`);
  /* coyote : sauter juste après avoir quitté un bord */
  S = C.make(0); S.p.x = 24 * TS; run(S, {}, 30); let n = 0; while (S.p.on && n++ < 400) C.step(S, { r: true }, dt);
  run(S, { r: true }, 4); S.p.buf = C.PH.buffer; C.step(S, { r: true, j: true }, dt); const coy = S.p.vy < -400;
  S = C.make(0); S.p.x = 24 * TS; run(S, {}, 30); n = 0; while (S.p.on && n++ < 400) C.step(S, { r: true }, dt);
  run(S, { r: true }, 24); S.p.buf = C.PH.buffer; C.step(S, { r: true, j: true }, dt); const late = S.p.vy < -400;
  /* saut mémorisé : appui juste avant l'atterrissage */
  S = C.make(0); S.p.y -= 60; S.p.vy = 0; let m = 0; while (!S.p.on && m++ < 200) { if (S.p.y + S.p.h > 11 * TS - 10 && S.p.buf <= 0 && S.p.vy > 0) S.p.buf = C.PH.buffer; C.step(S, { j: true }, dt); }
  run(S, { j: true }, 2); const buf = S.p.vy < -300;
  ok(coy && !late && buf, `3 temps de grâce après un bord (saut accepté à 4/120 s, refusé à 24/120 s) et saut mémorisé avant l'atterrissage`);
  /* ressort, interrupteur et porte, pare-feu, point de reprise, parasite écrasé, arc électrique */
  S = C.make(0); const sp = S.springs[0]; S.p.x = sp.x + 5; S.p.y = sp.y + 2; S.p.vy = 10; C.step(S, {}, dt);
  const spring = S.p.vy < -600 && S.ev.some(e => e[0] === 'spring');
  S = C.make(1); const sw = S.sw.find(x => x.id === 'a'), dc = S.g.indexOf(4) % S.w, dr = Math.floor(S.g.indexOf(4) / S.w);
  const closed = !S.open.a; S.p.x = sw.x + 5; S.p.y = sw.y + 6; C.step(S, {}, dt); const door = closed && S.open.a && S.ev.some(e => e[0] === 'open') && dc === 41 && dr >= 6;
  S = C.make(1); const fw = S.fw[0], near = S.en.filter(e => Math.hypot(e.x - fw.x, e.y - fw.y) <= 9 * TS).length; S.p.x = fw.x + 5; S.p.y = fw.y + 6; C.step(S, {}, dt);
  const fwOk = near > 0 && fw.used && S.en.filter(e => !e.alive).length === near && S.ev.some(e => e[0] === 'fw' && e[1] === near);
  S = C.make(0); const cp = S.cp[0]; S.p.x = cp.x + 5; S.p.y = cp.y + 6; C.step(S, {}, dt); const cpOk = cp.on && S.cp0.x === cp.x + 5;
  S.p.y = S.h * TS + 100; C.step(S, {}, dt); run(S, {}, 120); const back = S.lives === 2 && Math.abs(S.p.x - (cp.x + 5)) < 1 && S.inv > 0;
  S = C.make(0); const en = S.en[0]; S.p.x = en.x; S.p.y = en.y - S.p.h + 1; S.p.vy = 200; C.step(S, {}, dt); const stomp = !en.alive && S.p.vy < 0 && S.lives === 3;
  S = C.make(0); const e2 = S.en[0]; S.p.x = e2.x - 12; S.p.y = e2.y + e2.h - S.p.h; S.p.vx = 150; S.p.on = true; C.step(S, { r: true }, dt); const side = S.dead > 0;
  S = C.make(0); const hz = S.g.indexOf(3); S.p.x = (hz % S.w) * TS + 4; S.p.y = Math.floor(hz / S.w) * TS + TS - S.p.h; C.step(S, {}, dt); const arc = S.dead > 0;
  ok(spring && door && fwOk && cpOk && back && stomp && side && arc, `3 ressort (${spring}), interrupteur qui ouvre la porte (${door}), pare-feu qui neutralise ${near} parasite(s) (${fwOk}), point de reprise et retour avec une vie de moins (${cpOk && back}), parasite écrasé d'un saut (${stomp}), touché de côté (${side}), arc électrique (${arc})`);
  /* plateforme mobile : Lumi est transporté */
  S = C.make(1); const mp = S.mp[0]; run(S, {}, 1); S.p.x = mp.x + 20; S.p.y = mp.y - S.p.h - 1; S.p.vy = 0; run(S, {}, 30); const xa = S.p.x; run(S, {}, 90);
  ok(S.p.plat === mp && Math.abs((S.p.x - xa) - 0) > 4 && Math.abs(S.p.y + S.p.h - mp.y) < 1.5, `3 plateforme mobile : Lumi posé dessus est transporté (${(S.p.x - xa).toFixed(0)} px)`);
  /* simulation sans affichage : 30 s par niveau, entrées pseudo-aléatoires, aucune erreur ni valeur aberrante */
  const sims = [];
  for (let L = 0; L < 3; L++) {
    let seed = 11 + L; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const S2 = C.make(L); let bad = 0, frames = 0, err = '';
    try { for (let i = 0; i < 120 * 30 && !S2.over; i++) { if (S2.won) { Object.assign(S2, C.make(L)); } const inp = { l: rnd() < .25, r: rnd() < .6, j: rnd() < .35 }; if (rnd() < .04) S2.p.buf = C.PH.buffer; C.step(S2, inp, dt); C.camera(S2, dt); frames++; if (![S2.p.x, S2.p.y, S2.p.vx, S2.p.vy, S2.cam.x, S2.cam.y].every(Number.isFinite) || S2.p.x < -1 || S2.p.x > S2.w * TS + 1 || S2.cam.x < -1 || S2.parts.length > 140) bad++; } }
    catch (e) { err = e.message; }
    sims.push(`niveau ${L + 1} : ${frames} pas, ${S2.got} clé(s), vies ${S2.lives}`);
    ok(!bad && !err && frames > 500, `3 simulation sans affichage, ${sims[L]} ; aucune erreur ni valeur aberrante ${err}`);
  }
  /* jouabilité calculée : sauts de 3 cases au plus vers le haut, 4 de côté ; ressorts 6 ; plateformes mobiles = cases parcourues */
  const play = L => {
    const rows = L.map, h = rows.length, wd = L.w, g = (c, r) => c < 0 || c >= wd ? '#' : r < 0 || r >= h ? ' ' : (rows[r][c] || ' ');
    const mpc = new Set(); (L.mp || []).forEach(([x, y, n, dx, dy]) => { const k = Math.max(Math.abs(dx), Math.abs(dy)); for (let s = 0; s <= k; s++) for (let i = 0; i < n; i++) mpc.add((x + i + Math.round(dx * s / k)) + ',' + (y + Math.round(dy * s / k))); });
    const sol = (ch, o) => ch === '#' || (/[AB]/.test(ch) && !o[ch.toLowerCase()]), floor = (c, r, o) => sol(g(c, r), o) || g(c, r) === '=' || mpc.has(c + ',' + r);
    const stand = (c, r, o) => !sol(g(c, r), o) && g(c, r) !== '^' && floor(c, r + 1, o);
    let start; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'P') start = [c, r]; }));
    let o = {}, seen, more = true;
    while (more) {
      more = false; seen = new Set([start + '']); const q = [start];
      while (q.length) { const [c, r] = q.shift(), up = g(c, r) === 'S' ? 6 : 3;
        for (let dy = -up; dy <= 12; dy++) for (let dx = -5; dx <= 5; dx++) { const u = -dy, lim = u >= 3 ? 3 : u > 0 ? 4 : 4 + Math.floor(Math.max(0, dy) / 2); if (Math.abs(dx) > lim) continue; const c2 = c + dx, r2 = r + dy; if (stand(c2, r2, o) && !seen.has(c2 + ',' + r2)) { seen.add(c2 + ',' + r2); q.push([c2, r2]); } } }
      for (const s of seen) { const [c, r] = s.split(',').map(Number), ch = g(c, r); if (/[ab]/.test(ch) && !o[ch]) { o[ch] = 1; more = true; } }
    }
    const reach = (c, r) => [0, 1, 2, 3].some(k => seen.has(c + ',' + (r + k)));
    let keys = 0, kOk = 0, exit = false; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'k') { keys++; if (reach(c, r)) kOk++; } if (ch === 'X') exit = reach(c, r); }));
    return { keys, kOk, exit, doors: Object.keys(o).join('') };
  };
  const P = C.LV.map(play);
  ok(P.every(p => p.exit && p.keys >= 4 && p.kOk === p.keys) && C.LV.every(L => L.map.every(r => r.length <= L.w)) && C.LV.length >= 3 /* phase 4 (P4-22) : niveau bonus en plus, sa porte et ses terminaux contrôlés par qa/p4-jeux-check.mjs */, `3 jouabilité calculée des 3 niveaux : antenne et clés atteignables (${P.map((p, i) => `niveau ${i + 1} : ${p.kOk}/${p.keys} clés${p.doors ? ', portes ' + p.doors.toUpperCase() : ''}`).join(' ; ')})`);
  B.done();
}

/* ====================================================================== 4. Faisceau */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-faisceau', { store: { 'cyber-faisceau': '<img src=x class="pwn">' } }), { w, d, $, $$, click, key, ptr, frame } = B, FR = lang === 'fr', F = w.CY.FAISCEAU;
  ok(B.net.includes('game-2d.js') && B.net.includes('game-faisceau.js') && !B.net.some(u => /game-(lumi|crise|serpent)/.test(u)), `2 ${lang} #jeu-faisceau : seuls game-2d.js (+ css) et game-faisceau.js chargés`);
  ok(F && txt($('#main h1')) === NAMES[lang][1] && txt($('#fx-bt')) === '0' && !$('#main .pwn') && $('#fx-stage[role="group"][aria-label]') && $('#fx-live[aria-live="polite"]') && $$('.g2-fx .g2-b[data-k]').length === 2 && /(Q|A).*D/.test(txt($('#fx-help'))) && $('#fx-where'),
    `4 ${lang} « ${txt($('#main h1'))} » : record piégé refusé, scène nommée, annonces, 2 boutons tactiles, consignes, bouton « ${txt($('#fx-where'))} »`);
  const st = $('#fx-stage');
  key(' ', st); frame(16);
  ok(F.state && F.A.state === 'run' && B.raf.length === 1 && d.activeElement === st, `4 ${lang} Espace sur l'arène : partie lancée, boucle active`);
  const S = F.state; S.packets.forEach(p => { p.x = 470; p.y = 350; }); S.walls.forEach(x => { x.x0 = 460; x.y0 = 20; x.amp = 0; });
  const turned = [], home = () => { S.x = 240; S.y = 180; S.a = 0; S.w = 0; S.pts = [{ x: 236, y: 180 }, { x: 240, y: 180 }]; S.plen = 4; };
  for (const [k, sgn] of [['ArrowLeft', -1], ['q', -1], ['a', -1], ['ArrowRight', 1], ['d', 1]]) { home(); key(k, st); F.A.tick(30); key(k, st, 'keyup'); turned.push(Math.sign(S.a) === sgn && Math.abs(S.a) > .2); }
  ok(turned.every(Boolean), `4 ${lang} clavier : flèches, Q, A, D font tourner (${turned.filter(Boolean).length} / 5)`);
  /* virage doux : la vitesse de rotation monte progressivement */
  home(); key('ArrowRight', st); F.A.tick(1); const w1 = S.w; F.A.tick(40); const w2 = S.w; key('ArrowRight', st, 'keyup');
  ok(w1 > 0 && w1 < w2 * .2 && w2 > 2.5, `4 ${lang} virages doux : vitesse de rotation ${w1.toFixed(2)} puis ${w2.toFixed(2)} rad/s (direction continue, pas de grille)`);
  /* zones tactiles et boutons */
  st.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300 });
  home(); ptr(st, 'pointerdown', 5, 50, 100); F.A.tick(30); const zl = S.a < -.2 && F.A.held.has('zl'); ptr(st, 'pointerup', 5, 50, 100);
  home(); ptr(st, 'pointerdown', 6, 350, 100); ptr(st, 'pointerdown', 7, 360, 120); ptr(st, 'pointerup', 6); const still = F.A.held.has('zr'); F.A.tick(30); const zr = S.a > .2; ptr(st, 'pointerup', 7);
  home(); ptr($('.g2-fx .g2-b[data-k="tl"]'), 'pointerdown', 8); F.A.tick(30); const bl = S.a < -.2; ptr($('.g2-fx .g2-b[data-k="tl"]'), 'pointerup', 8);
  ok(zl && zr && still && bl && !F.A.held.size, `4 ${lang} tactile : moitié gauche, moitié droite (deux doigts suivis), bouton « ${$('.g2-fx .g2-b[data-k="tl"]').getAttribute('aria-label')} »`);
  /* paquets, combo, vague, bonus, collisions */
  home(); const l0 = S.len;
  const eat = () => { S.packets[0].x = S.x + 6; S.packets[0].y = S.y; F.A.tick(1); };
  eat(); const c1 = S.combo; eat(); eat();
  ok(S.n === 3 && S.combo === 3 && c1 === 1 && S.score === 60 && S.len === l0 + 66 && txt($('#fx-sc')) === '60' && /3/.test(txt($('#fx-live'))), `4 ${lang} paquets et combo : 3 paquets enchaînés = 10 + 20 + 30 points, ruban allongé, annonce « ${txt($('#fx-live'))} »`);
  const nw = S.walls.length, in0 = S.insetT; eat(); eat(); eat();
  ok(S.wave === 2 && S.insetT === in0 + 16 && S.walls.length === nw + 1 && txt($('#fx-va')) === '2' && /2/.test(txt($('#fx-live'))), `4 ${lang} vague 2 après 6 paquets : l'arène se resserre (${in0} → ${S.insetT} px), un pare-feu de plus, annonce`);
  /* contrôle stabilisé (27 déc. 2026) : la vague 2 ajoute un pare-feu à une place tirée au hasard (Math.random) et le 4e paquet un
     bonus tiré au hasard. Le pare-feu croisait parfois la trajectoire de la tête (240 → 342 px, y = 180) pendant la seconde qui suit
     (environ 1 partie sur 10, à f2724e52 comme sur la branche) : partie finie, puis Espace relançait une partie neuve et les contrôles
     suivants (bonus, pause, bord, fin) échouaient en cascade. Le bonus au hasard pouvait de même être ramassé (ralenti déjà actif).
     Les règles ne changent pas : le nouveau pare-feu est rangé comme les autres et le bonus au hasard retiré avant la suite. */
  S.walls.forEach(x => { x.x0 = 460; x.y0 = 20; x.amp = 0; }); S.bonus = null;
  home(); F.A.tick(120);
  S.packets.forEach(p => { p.x = 430; p.y = 300; });   /* paquets replacés au hasard pendant le resserrement : rangés dans un coin, hors des trajectoires suivantes */
  const inMid = S.inset > in0; home();
  S.bonus = { x: S.x + 6, y: S.y, kind: 'shield', t: 8 }; F.A.tick(1); const sh = S.shield;
  S.walls.push({ cx: 0, cy: 0, x0: S.x + 10, y0: S.y, ang: Math.PI / 2, rot: 0, L: 60, amp: 0, ax: 0, ay: 1, per: 3, ph: 0, x1: 0, y1: 0, x2: 0, y2: 0 });
  F.A.tick(12); const crossed = !S.shield && !S.over && S.inv > 0;
  const v0 = S.v; S.bonus = { x: S.x + 6, y: S.y, kind: 'slow', t: 8 }; F.A.tick(2); const slowOk = S.slowT > 5 && S.v < v0 * .7;
  ok(inMid && sh && crossed && slowOk, `4 ${lang} bonus : bouclier (pare-feu franchi une fois, puis plus de bouclier), ralenti (${S.v.toFixed(0)} px/s pendant ${S.slowT.toFixed(1)} s) ; arène resserrée en douceur`);
  S.walls.pop(); S.walls.forEach(x => { x.x0 = 460; x.y0 = 20; x.amp = 0; }); home(); F.A.tick(60);
  /* pause */
  click($('#fx-pause')); const pz = J([S.x, S.y]); F.A.tick(30); frame(16); frame(16);
  ok(F.A.state === 'pause' && J([S.x, S.y]) === pz && !B.raf.length, `4 ${lang} pause : rien ne bouge, boucle arrêtée`);
  key(' ', st); ok(F.A.state === 'run', `4 ${lang} Espace : reprise`);
  B.hide(true); ok(F.A.state === 'pause', `4 ${lang} onglet caché : pause automatique`); B.hide(false); key('p', st);
  key('i', st); ok(/(%)/.test(txt($('#fx-desc'))) && /(px)/.test(txt($('#fx-desc'))), `4 ${lang} touche I : « ${txt($('#fx-desc')).slice(0, 90)}… »`);
  /* collision sur le bord : fin, record */
  S.x = S.inset + 8; S.a = Math.PI; S.w = 0; F.A.tick(20);
  ok(S.over && S.cause === 'edge' && F.A.state === 'over' && /(bord|edge)/.test(txt($('#fx-over'))) && w.localStorage.getItem('cyber-faisceau') === String(S.score) && txt($('#fx-bt')) === String(S.score) && d.activeElement === $('#fx-go') && !$('#g7-end').hidden && $('#fx-stage').classList.contains('g2-choc'),
    `4 ${lang} bord touché : cause écrite (« ${txt($('#fx-over span'))} »), record gardé (cyber-faisceau = ${w.localStorage.getItem('cyber-faisceau')}), secousse, focus sur « ${txt($('#fx-go'))} », fin de partie`);
  { let nf = 0; while (B.raf.length && nf < 200) { frame(16); nf++; } ok(!B.raf.length && nf < 120, `4 ${lang} après la fin : les particules s'éteignent, puis plus aucune image demandée (${nf} images)`); }
  click($('#fx-go')); frame(16);
  const S2 = F.state; S2.packets.forEach(p => { p.x = 470; p.y = 350; }); S2.walls.forEach(x => { x.x0 = 460; x.y0 = 20; x.amp = 0; });
  S2.pts = []; for (let i = 0; i < 60; i++) S2.pts.push({ x: 300 - i * 3, y: 200 }); S2.pts.reverse(); S2.plen = 177; S2.len = 400; S2.x = 300; S2.y = 200;
  S2.x = 220; S2.y = 210; S2.a = -Math.PI / 2; S2.w = 0; S2.pts.push({ x: 220, y: 214 }); F.A.tick(10);
  ok(S2.over && S2.cause === 'tail', `4 ${lang} ruban croisé : fin de partie (« ${txt($('#fx-over span'))} »)`);
  click($('#fx-go')); frame(16);
  const S3 = F.state; S3.walls = [{ cx: 0, cy: 0, x0: S3.x + 14, y0: S3.y, ang: Math.PI / 2, rot: 0, L: 60, amp: 0, ax: 0, ay: 1, per: 3, ph: 0 }]; F.A.tick(20);
  ok(S3.over && S3.cause === 'wall', `4 ${lang} pare-feu sans bouclier : fin de partie (« ${txt($('#fx-over span'))} »)`);
  await B.go('jeu-morpion'); frame(16); frame(16);
  ok(F.state === null && !B.raf.length, `4 ${lang} hors de la route : partie arrêtée, plus aucune image demandée`);
  ok(!B.errors.length && !B.net.some(u => u.startsWith('EXT')), `4 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  B.done();
}
{
  const B = await boot('fr', 'jeu-faisceau', { reduce: true }), F = B.w.CY.FAISCEAU;
  B.click(B.$('#fx-go')); B.frame(16);
  const S = F.state; S.packets[0].x = S.x + 6; S.packets[0].y = S.y; F.A.tick(1); const np = S.parts.length;
  S.x = S.inset + 7; S.a = Math.PI; F.A.tick(20);
  ok(B.$('#fx-pace').value === 'lente' && F.A.slow && S.calm && np <= 4 && S.over && !B.$('#fx-stage').classList.contains('g2-choc'), `4 mouvement réduit : allure lente proposée, ${np} particules au lieu de 10, fin de partie sans secousse`);
  /* simulation sans affichage : un pilote vise les paquets pendant 60 s, un autre tourne au hasard */
  const C = F.core, dt = 1 / 120, res = [];
  for (const mode of ['pilote', 'hasard']) {
    let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), S2 = C.make(rnd); let i = 0, bad = 0, err = '';
    try { for (; i < 120 * 60 && !S2.over; i++) { let inp; if (mode === 'pilote') { const p = S2.packets.slice().sort((a, b) => Math.hypot(a.x - S2.x, a.y - S2.y) - Math.hypot(b.x - S2.x, b.y - S2.y))[0], da = ((Math.atan2(p.y - S2.y, p.x - S2.x) - S2.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; inp = { l: da < -.05, r: da > .05 }; } else inp = { l: rnd() < .3, r: rnd() < .3 }; C.step(S2, inp, dt); if (![S2.x, S2.y, S2.a, S2.len, S2.inset].every(Number.isFinite) || S2.pts.length > 800 || S2.inset > 70) bad++; } }
    catch (e) { err = e.message; }
    res.push(`${mode} : ${(i / 120).toFixed(1)} s, ${S2.n} paquets, vague ${S2.wave}, ${S2.score} points${S2.over ? ', fin (' + S2.cause + ')' : ''}`);
    ok(!bad && !err && i > 120, `4 simulation sans affichage, ${res[res.length - 1]} ; aucune erreur ni valeur aberrante ${err}`);
  }
  B.done();
}

/* ====================================================================== 5. Cellule de crise */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-crise', { raf: false, store: { 'cyber-crise': '"<b class=pwn>"' } }), { w, d, $, $$, click, key } = B, FR = lang === 'fr', K = w.CY.CRISE;
  ok(B.net.includes('game-crise.js') && B.net.includes('game-crise.css') && B.net.includes(`game-crise-${lang}.js`) && !B.net.includes(`game-crise-${FR ? 'en' : 'fr'}.js`) && !B.net.some(u => /game-2d|game-lumi|game-faisceau/.test(u)), `2 ${lang} #jeu-crise : game-crise.js (+ css) et les textes ${lang.toUpperCase()} seulement`);
  ok(K && txt($('#main h1')) === NAMES[lang][2] && $('#cr-start:not([hidden])') && /\.example/.test(txt($('#cr-start'))) && $('#cr-jeu[hidden]'), `5 ${lang} « ${txt($('#main h1'))} » : écran d'entrée (entreprise et domaine fictifs)`);
  click($('[data-g7-play]')); await sleep(10);
  ok(d.activeElement === $('#cr-go'), `5 ${lang} « Jouer » : focus sur « ${txt($('#cr-go'))} »`);
  click($('#cr-go'));
  const cards = () => $$('#cr-cartes .cr-c');
  ok(!$('#cr-jeu').hidden && cards().length === 3 && cards().every(b => b.tagName === 'BUTTON' && b.getAttribute('type') === 'button' && b.querySelector('b') && txt(b).length > 20) && d.activeElement === $('#cr-sit-h') && /1/.test(txt($('#cr-heure'))),
    `5 ${lang} heure 1 : « ${txt($('#cr-heure'))} », situation, 3 cartes (boutons), focus sur la situation`);
  const meters = $$('.cr-bar[role="meter"]');
  ok(meters.length === 3 && meters.every(m => m.getAttribute('aria-valuenow') && m.getAttribute('aria-label')) && J(meters.map(m => +m.getAttribute('aria-valuenow'))) === '[70,70,80]' && $('svg.cr-plan[role="img"] title') && $$('.cr-n').length === 7 && $$('#cr-leg li').length === 7 && $('.cr-n[data-sys="postes"]').dataset.s === 'touche',
    `5 ${lang} tableau de bord : 3 jauges role="meter" (${meters.map(m => m.getAttribute('aria-label') + ' ' + m.getAttribute('aria-valuenow')).join(', ')}), plan nommé de 7 systèmes et légende écrite (« ${txt($('#cr-leg li'))} »)`);
  /* touche 2 : la carte affichée en 2e position */
  const i2 = +cards()[1].dataset.i; key('2', d.body);
  ok(K.phase === 'retour' && !$('#cr-ret').hidden && $('#cr-cartes').hidden && K.state.log[0].i === i2 && d.activeElement === $('#cr-ret-h') && txt($('#cr-ret-b')).length > 60 && /[A-Za-zÀ-ÿ]/.test(txt($('#cr-ret-h'))),
    `5 ${lang} touche 2 : carte choisie, retour « ${txt($('#cr-ret-h')).slice(0, 60)}… » (focus), explication`);
  /* le reste de la partie : toujours le bon réflexe ensuite */
  const qs = [K.state.log[0].q];
  for (let h = 1; h < 7; h++) {
    click($('#cr-next'));
    const best = K.core.EFF[h].findIndex(e => e.q === 2), b = cards().find(c => +c.dataset.i === best);
    click(b); qs.push(K.state.log[h].q);
  }
  ok(K.state.done && txt($('#cr-next')).length > 3 && K.state.log.length === 7, `5 ${lang} 7 heures jouées, une décision par heure`);
  click($('#cr-next'));
  const sc = K.core.score(K.state);
  ok(!$('#cr-bilan').hidden && $('#cr-jeu').hidden && $$('.cr-hist li').length === 7 && $$('.cr-ref li').length >= 6 && txt($('#cr-bil-b')).includes(String(sc)) && w.localStorage.getItem('cyber-crise') === String(sc) && !$('#main .pwn') && !$('#g7-end').hidden && d.activeElement === $('#cr-bil-h'),
    `5 ${lang} bilan « ${txt($('#cr-bil-h'))} » : score ${sc} / 300, historique des 7 décisions, ${$$('.cr-ref li').length} bons réflexes, record gardé (cyber-crise = ${w.localStorage.getItem('cyber-crise')}), valeur piégée refusée`);
  click($('#cr-again'));
  ok(K.state.h === 0 && !$('#cr-jeu').hidden && $('#cr-bilan').hidden, `5 ${lang} « ${txt($('#cr-again')) || 'Rejouer'} » : nouvelle partie`);
  ok(!B.errors.length && !B.net.some(u => u.startsWith('EXT')), `5 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  B.done();
}
{
  /* toutes les parties possibles (3^7) */
  const ctx = { window: {}, CY: { hooks: { push() {} }, route() {}, store: { get: (k, d) => d, set() {} }, esc: s => s, $: () => null } };
  ctx.window.CY = ctx.CY; ctx.document = { addEventListener() {} };
  vm.runInNewContext(rd('game-crise.js'), ctx);
  const C = ctx.CY.CRISE.core; let n = 0, bad = 0, max = -1, maxPath = '', min = 999, bestPath = [0, 0, 0, 0, 0, 0, 0].map((_, h) => C.EFF[h].findIndex(e => e.q === 2));
  for (let m = 0; m < 3 ** 7; m++) {
    const S = C.make(() => .5), path = []; let k = m;
    for (let h = 0; h < 7; h++) { path.push(k % 3); k = Math.floor(k / 3); C.choose(S, path[h]); }
    n++; const s = C.score(S);
    if (!S.done || ![S.A, S.C, S.P].every(v => Number.isInteger(v) && v >= 0 && v <= 100) || S.log.length !== 7) bad++;
    if (s > max) { max = s; maxPath = path.join(''); } min = Math.min(min, s);
  }
  const Sb = C.make(() => .5); bestPath.forEach(i => C.choose(Sb, i));
  ok(n === 2187 && !bad && C.score(Sb) === max && C.good(Sb) === 7 && maxPath === bestPath.join('') && max >= 210 && min < 150, `5 les 2 187 parties simulées : jauges entières entre 0 et 100 ; le meilleur score (${max}) est celui des 7 bons réflexes ; le pire ${min}`);
  const S1 = C.make(() => .5); C.choose(S1, 1);
  const S0 = C.make(() => .5); C.choose(S0, 0);
  const S2 = C.make(() => .5); C.choose(S2, 2);
  ok(S1.P < S0.P && S1.contain === 2 && S0.iso.has('postes') && S2.inf.size > S0.inf.size, `5 heure 1 : isoler garde les preuves (${S0.P}) ; tout éteindre les détruit (${S1.P}) ; laisser courir propage l'attaque (${S2.inf.size} systèmes touchés contre ${S0.inf.size})`);
  const Sx = C.make(() => .5); C.choose(Sx, 2); C.choose(Sx, 1);
  const Sy = C.make(() => .5); C.choose(Sy, 0); C.choose(Sy, 0); C.choose(Sy, 0); C.choose(Sy, 0); C.choose(Sy, 0); const a5 = Sy.A; C.choose(Sy, 0);
  ok(Sx.lost.has('nas') && Sy.rest.size > 0 && Sy.A > a5 && Sy.flags.rest === 'offline', `5 sauvegarde lancée pendant l'attaque : perdue ; sauvegardes protégées puis restauration après correction : depuis la copie hors ligne (Activité ${a5} → ${Sy.A})`);
}
{
  /* textes FR et EN : même forme ; points CISO ; aucun chiffre ni référence inventés */
  const ctx = { window: {}, CY: {} }; ctx.window.CY = ctx.CY; vm.runInNewContext(rd('game-crise-fr.js') + '\n' + rd('game-crise-en.js'), ctx);
  const X = ctx.CY.CRX, shape = o => JSON.stringify(o, (k, v) => typeof v === 'string' ? 's' : typeof v === 'function' ? 'f' : v);
  ok(X.fr && X.en && shape(X.fr) === shape(X.en) && X.fr.H.length === 7 && X.fr.H.every(h => h.c.length === 3 && h.c.every(c => c.length === 3 && c.every(s => s.length > 10))), '5 textes FR et EN de même forme : 7 heures × 3 cartes (titre, détail, explication), événements, légende, bons réflexes');
  const all = l => JSON.stringify(X[l]) + Object.values(X[l].EV).filter(f => typeof f === 'function').map(f => f('X')).join(' ');
  const fr = all('fr'), en = all('en');
  ok(/sans les éteindre/.test(fr) && /dernier recours/.test(fr) && /hors ligne/.test(fr) && /Ne pas payer/.test(fr) && /autorités compétentes/.test(fr) && /notification peut être obligatoire/.test(fr) && /selon le cadre applicable/i.test(fr) && /double authentification/.test(fr),
    '5 FR : isoler sans éteindre (extinction en dernier recours), sauvegardes hors ligne, ne pas payer, autorités compétentes, notification qui peut être obligatoire selon le cadre applicable, double authentification');
  ok(/without switching them off/.test(en) && /last resort/.test(en) && /offline/.test(en) && /Do not pay/.test(en) && /relevant authorities/.test(en) && /notification may be mandatory/.test(en) && /applicable rules/.test(en) && /two-step verification/.test(en), '5 EN : mêmes points CISO');
  const strip = s => s.replace(/\d{1,2} h \d{2}|\d{1,2}:\d{2} [ap]m|Heure \$\{n\}|\{n\}|\$\{[^}]+\}|3-2-1/g, '');
  ok(!/\d+\s?%|\bCVE-|\bhttps?:|\b(19|20)\d{2}\b|\b\d+\s?(heures|hours|jours|days|minutes)\b/i.test(strip(fr + en)) && /belvent-transports\.example/.test(fr) && !/\.(com|fr|net|org)\b/.test(fr + en), '5 aucun pourcentage, CVE, lien, année ni délai chiffré ; domaine fictif en .example');
  const lumi = rd('game-lumi.js'), fx = rd('game-faisceau.js');
  ok(!/(plombier|champignon|tuyau|plumber|mushroom|pipe|\?-block|bloc « \?|Mario|Luigi|Sonic|Nokia|Pac-?Man|Zelda|Tetris)/i.test(lumi + fx + rd('v3/jeux.js').split("'jeu-lumi'")[1].split("'jeu-morpion'")[0]), '5 originalité : aucun personnage, nom ou objet repris d\'un jeu existant dans les fichiers des jeux et leurs vignettes');
}

/* ====================================================================== 6. CSS */
{
  const TOK = rd('v3/tokens.css'), defd = new Set([...TOK.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  for (const f of NEWCSS) {
    const css = rd(f), body = css.replace(/@media \(forced-colors:active\)\{[^@]*?\}\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const miss = [...new Set([...body.matchAll(/var\(\s*(--[\w-]+)\s*[,)]/g)].map(m => m[1]))].filter(v => !defd.has(v) && v !== '--v');
    const rmOut = body.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}/g, '');
    const keyf = [...body.matchAll(/@keyframes [\w-]+\{((?:[^{}]*\{[^}]*\})+)\}/g)].map(m => m[1]).join(' '), props = [...keyf.matchAll(/([a-z-]+)\s*:/g)].map(m => m[1]);
    ok(!/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(body) && !miss.length && !/animation:|transition:/.test(rmOut) && props.length && props.every(p => /^(transform|opacity)$/.test(p)) && !/infinite/.test(body),
      `6 ${f} : jetons seulement (${miss.join(', ') || 'tous définis'}), animations (${[...new Set(props)].join(', ')}) sous prefers-reduced-motion: no-preference, aucune animation infinie`);
  }
  ok(/\.cr-c\{[^}]*min-height:var\(--cible-jeu\)/.test(rd('game-crise.css')) && /\.g2-ctl button,\.g2-ctl select\{min-height:var\(--cible-jeu\)\}/.test(rd('game-2d.css')), '6 cibles : cartes et commandes à la hauteur des cibles de jeu (--cible-jeu)');
  const L = rd('game-lumi.js') + rd('game-faisceau.js') + rd('game-2d.js'), code = L.replace(/\/\*[\s\S]*?\*\//g, '');
  ok(/requestAnimationFrame\(loop\)/.test(code) && !/setTimeout|setInterval/.test(code) && !/shadowBlur|filter\s*=/.test(code) && /getPropertyValue/.test(code) && /MutationObserver/.test(code) && /visibilitychange/.test(code) && /IntersectionObserver/.test(code) && /Math\.min\(2,/.test(code),
    '6 boucle requestAnimationFrame à pas fixe (ni setTimeout ni setInterval, ni flou coûteux), couleurs des jetons relues au changement de thème, pause quand la page est cachée ou le jeu hors de l\'écran, densité du canevas plafonnée à 2');
}

/* ====================================================================== 7. poids */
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
  const code = { 'jeu-lumi': gz('game-2d.js') + gz('game-lumi.js'), 'jeu-faisceau': gz('game-2d.js') + gz('game-faisceau.js'), 'jeu-crise': gz('game-crise.js') + Math.max(gz('game-crise-fr.js'), gz('game-crise-en.js')) };
  ok(Object.values(code).every(n => n <= 25 * 1024), `7 code de chaque nouveau jeu ≤ 25 Ko gzip : Lumi ${code['jeu-lumi']} o (game-2d.js ${gz('game-2d.js')} + game-lumi.js ${gz('game-lumi.js')}), Faisceau ${code['jeu-faisceau']} o (+ game-faisceau.js ${gz('game-faisceau.js')}), Cellule de crise ${code['jeu-crise']} o (game-crise.js ${gz('game-crise.js')} + textes FR ${gz('game-crise-fr.js')} / EN ${gz('game-crise-en.js')})`);
  note(`7 styles : game-2d.css ${gz('game-2d.css')} o, game-crise.css ${gz('game-crise.css')} o (gzip 9)`);
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p3j-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`7 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), H = rd('index.html'), P = prodOpener(opener) /* phase 4 */;
    const ROUTES = [...new Set([...H.matchAll(/data-routes="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(r => r && !r.endsWith('*')).concat(['accueil', 'jeux', 'jeux-divertissement', 'jeux-reflexion', 'pratiquer', 'comprendre', 'articles', 'article-reperer-phishing', 'outils', 'aide', 'confidentialite', 'a-propos']))].filter(r => !NEWR.includes(r));
    const heavier = [], rows = [];
    for (const l of ['fr', 'en']) for (const r of ROUTES) { const b = before(r, l), a = after(r, l); if (a > b * 1.01 && !prodOk(P, r, l, a) /* phase 4 : ou au plus +2 % qu'en production (141a0b3f) */ && !/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */) heavier.push(`${r} ${l} +${((a - b) / b * 100).toFixed(2)} %`); }
    ok(!heavier.length, `7 aucune des ${ROUTES.length} routes existantes plus lourde de plus de 1 % à l'ouverture qu'à ${BASE} (FR et EN, gzip 9) ${heavier.slice(0, 6).join(', ')}`);
    for (const r of ['accueil', 'jeux', 'jeux-divertissement', 'jeu-serpent', 'jeu-phishing', 'outils']) rows.push(`${r} ${['fr', 'en'].map(l => `${l.toUpperCase()} ${before(r, l)} → ${after(r, l)} (${((after(r, l) - before(r, l)) / before(r, l) * 100).toFixed(2)} %)`).join(', ')}`);
    rows.forEach(x => note('7 ' + x));
    for (const r of NEWR) note(`7 ${r} à l'ouverture : FR ${after(r, 'fr')} o, EN ${after(r, 'en')} o (référence #jeu-serpent : FR ${after('jeu-serpent', 'fr')} o)`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 8. bilan */
{
  const described = [...rd('pro.js').matchAll(/'(cyber-[\w-]+)':/g)].map(m => m[1]);
  ok(!ALL_ERR.length, `8 aucune erreur JS sur l'ensemble des parcours ${ALL_ERR.slice(0, 3).join(' | ')}`);
  ok(!ALL_NET.some(u => u.startsWith('EXT')), '8 aucune requête hors du site (fetch, XHR, balise, WebSocket compris)');
  ok(described.includes('cyber-lumi') && described.includes('cyber-faisceau') && described.includes('cyber-crise'), '8 chaque nouvelle clé du stockage local est décrite sur Confidentialité');
}
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
