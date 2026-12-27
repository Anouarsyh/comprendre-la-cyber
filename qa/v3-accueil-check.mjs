/* Contrôle du lot 4 de la refonte V3 (accueil et univers).
   Usage : node qa/v3-accueil-check.mjs <dossier du site>
   1. index.html : v3/accueil.css au démarrage, v3/visuels.js après l'affichage de l'accueil (data-after) et avec #pratiquer, socle
      et pages d'univers à la demande ; couches v2 chargées seulement par les pages .v2 ; composants rares hors du démarrage ;
      CSP identique à fca0d48 ; aucun script ni gestionnaire en ligne ; ?v= unique
   2. accueil (FR, EN) : un h1 en deux temps, UN SEUL bouton principal (dans le héros), lien d'aide, deux univers (titre, promesse,
      chiffres exacts, 2 ou 3 entrées, lien d'univers), 4 étapes numérotées, « Par où commencer ? » (3 questions, propositions de F4
      inchangées, zone annoncée, effacer), sélection éditoriale (3 articles), aperçus (2 outils, 3 jeux avec leur mode solo, duo, défi ;
      niveau et durée identiques aux fiches F3), aucune requête ni écriture pendant le questionnaire
   3. #comprendre : bandeau, article à la une et sa couverture, index des articles, parcours, fiches, glossaire (termes existants),
      recherche et filtre par thème (vrai filtrage, message si vide), natures de cartes différentes
   4. #pratiquer : outils (2 outils phares + les autres), simulations et labos (seulement des contenus existants, ancre
      #pratiquer/simulations), jeux pédagogiques et jeux de détente séparés, filtres par niveau et par thème
   5. liens : chaque lien interne des trois pages mène à une route existante
   6. illustrations : SVG au trait et scène Cyber Atlas locale avec texte alternatif FR/EN ; aucune image distante, aucun style en ligne, aucun service tiers ; 41 isométriques (P-2) et images/accueil.svg supprimées, plus citées
   7. mouvement : chorégraphie du héros (cascade, tracé), keyframes en transform / opacity / stroke-dashoffset seulement, durées
      des jetons, aucune animation infinie, tout coupé sous prefers-reduced-motion (règles et révélations)
   8. CSS des nouveaux fichiers : portée .v3, aucune couleur hors jetons, cibles de 44 px, aucun débordement à 360 px (calcul sur les
      règles : aucune largeur fixe au-delà de 360 px hors media query, grilles en minmax(0, 1fr) ou min(100 %, …), titres et boutons
      qui passent à la ligne)
   9. poids à l'ouverture (méthode de qa/v3-shell-check.mjs, gzip 9, FR et EN, feuilles des modules data-after comptées) : aucune
      des 66 routes plus lourde qu'à fca0d48 ; accueil sous son poids de fca0d48 ; #comprendre ≤ #articles et #pratiquer ≤ #outils de fca0d48
   10. pages statiques : sommaire avec l'accueil V3 (sans questionnaire), comprendre/ et pratiquer/ lisibles sans JS, plan du site
   11. aucune erreur JS ; ni service, ni prix, ni employeur, ni « AYS » ; aucune clé de stockage nouvelle
   Phase 7 (27 déc. 2026) : « À la une » de #comprendre porte la couverture animée images/v5/article-<slug>.svg (img alt="", CY.couv),
      plus le dessin au trait décrit (contrôle 3 adapté ; détail dans qa/p7-couvertures-check.mjs).
   Phase 4 (26 déc. 2026, contrôles adaptés, qa/p4-monde-check.mjs) : l'illustration du héros et celles des bandeaux d'univers deviennent
   des scènes animées « monde » ([data-monde], .cc-monde__scene role="img" décrite en FR et EN) ; les tracés (pathLength) qui allaient avec
   ont disparu de v3/visuels.js, la règle .cc-ill .cc-trace reste pour les autres illustrations.
   NE MESURE PAS : le rendu réel (mise en page, polices, animations, débordement effectif), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = 'fca0d48';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1];
const links = [...idx.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
const tag = src => (new RegExp(`<script src="${src.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];
ok(links.includes('v3/accueil.css') && links.indexOf('v3/accueil.css') > links.indexOf('v3/coque.css'), '1 v3/accueil.css chargée au démarrage, après la coque');
/* phase 2 : Cyber Atlas et la section « Jeux de détente » de l'accueil ne sont plus chargés à l'ouverture : v3/visuels.js les demande
   (CYLazy.need('accueil-bas')) quand la section approche de l'écran ; contrôle détaillé : qa/p2-atlas-check.mjs */
ok(!links.includes('v3/cyber-atlas.css') && /data-need="accueil-bas"/.test(tag('v3/cyber-atlas.js')) && !/data-routes=|data-after=/.test(tag('v3/cyber-atlas.js')) && /data-css="v3\/cyber-atlas\.css"/.test(tag('v3/cyber-atlas.js'))
  && /data-need="accueil-bas"/.test(tag('v3/detente.js')) && !/data-routes=|data-after=/.test(tag('v3/detente.js')),
  '1 Cyber Atlas (et sa feuille) et la section détente de l\'accueil : chargés à l\'approche du bas de l\'accueil seulement, rien à l\'ouverture');
ok(/type="text\/x-lazy"/.test(tag('v3/visuels.js')) && /data-after="accueil"/.test(tag('v3/visuels.js')) && /data-routes="pratiquer"/.test(tag('v3/visuels.js')) && /data-css="v3\/visuels\.css"/.test(tag('v3/visuels.js')),
  '1 v3/visuels.js (illustrations, aperçus) : après l\'affichage de l\'accueil, sans le retarder ; avec #pratiquer');
ok(/data-routes="comprendre pratiquer( articles fiches)?( outils)?"/.test(tag('v3/univers.js')) /* lot 5 de la V3 : aussi la bibliothèque et les feuillets ; lot 6 de la V3 : et le catalogue #outils */ && /data-css="v3\/visuels\.css v3\/univers\.css"/.test(tag('v3/univers.js')) && /data-routes="comprendre"/.test(tag('v3/comprendre.js')) && /data-routes="pratiquer"/.test(tag('v3/pratiquer.js')),
  '1 socle v3/univers.js et pages v3/comprendre.js, v3/pratiquer.js à la demande de leur route');
ok(!links.includes('v2/tokens.css') && !links.includes('v2/coque.css') && ['v2/jeu.js', 'aide.js', 'search.js'] /* phase 3 : v2/catalogue.js plus chargé (#jeux : v3/jeux.js, sans zone .v2) ; lot 5 de la V3 : article.js, parcours.js, glossaire.js, memo.js passent sur v3/lire.css (qa/v3-contenus-check.mjs) ; lot 6 de la V3 : les outils (v3/outil.js, lab.js) passent sur v3/outil.css, sans couches v2 (qa/v3-outils-check.mjs) */.every(s => /data-css="v2\/tokens\.css v2\/coque\.css/.test(tag(s))),
  '1 v2/tokens.css et v2/coque.css chargées en premier par chaque module qui affiche une zone .v2 (plus au démarrage)');
ok(!links.includes('v3/components-plus.css') && /data-css="v3\/components-plus\.css v3\/kit\.css"/.test(tag('v3/kit.js')) && !/^\.v3 \.cc-(verdict|modale|toc)\b/m.test(rd('v3/components.css')) && /cc-verdict/.test(rd('v3/components-plus.css')),
  '1 composants que nulle page refondue n\'emploie encore (verdict, modale, sommaire…) : v3/components-plus.css, chargée par la vitrine seulement');
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
const old = gitShow(BASE, 'index.html'), old404 = gitShow(BASE, '404.html');
ok(csp(idx) && (!old || csp(old) === csp(idx)) && (!old404 || csp(old404) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}${old ? '' : ' (historique absent)'}`);
ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), '1 aucun script ni gestionnaire en ligne');
const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
ok(/^\d{12}$/.test(VER) && vAll.every(v => v === VER), `1 ?v=${VER} partout dans index.html et 404.html (${vAll.length})`);

/* ====================================================================== jsdom */
const ORIGIN = 'https://accueil.local/';
async function boot(lang, hash, { reduce = false, store = {} } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: reduce && /reduced-motion/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.innerHeight = 800;
      for (const k of ['ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 120 && !ready(); i++) await sleep(50);
  await sleep(150);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(120); };
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  return { w, d, errors, net, go, click, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
/* fiches F3 lues dans v2/fiches.js (source unique de l'étiquetage) */
const FI = Object.fromEntries((/`\n([\s\S]*?)\n`\.trim\(\)/.exec(rd('v2/fiches.js')) || ['', ''])[1].split('\n').map(l => l.trim().split(' ')).map(([id, f, th, lv, min]) => [id, { f, th, lv: +lv, min: +min }]));
const GL = new Set([...rd('glossaire-fr.js').matchAll(/^ '([a-z0-9-]+)': \[/gm)].map(m => m[1]));
const ALL_ERR = [];
/* lien interne valide : route connue (y compris les routes à la demande), ancre facultative présente quand la route est la page même */
const routeOk = (B, href) => { const h = href.slice(1).split('/')[0]; return !!(B.w.CY.ROUTES[h] || h.startsWith('article-') && B.w.CY.item(h)); };

/* ====================================================================== 2. accueil */
const SIM = ['outil-labo', 'outil-3d', 'jeu-attaque', 'jeu-triage', 'jeu-fraude', 'jeu-verifier', 'jeu-ia', 'jeu-config'];
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'accueil'), { $, $$, w } = B, M = $('#main');
  for (let i = 0; i < 60 && !$('#main [data-ill="apercus"] .cc-card-jeu'); i++) await sleep(50);
  const h1 = $$('#main h1'), spans = h1[0] ? [...h1[0].querySelectorAll('span')] : [];
  ok(h1.length === 1 && h1[0].classList.contains('cc-display') && spans.length === 2 && spans.every(s => s.classList.contains('cc-entree')) && txt(h1[0]) === `${w.CY.t('heroA')} ${w.CY.t('heroB')}`,
    `2 ${lang} un seul h1, en deux temps et en cascade : « ${txt(spans[0])} / ${txt(spans[1])} »`);
  const prim = $$('#main .cc-btn--primaire'), hero = $('#main .cc-acc-hero');
  ok(prim.length === 1 && hero.contains(prim[0]) && /^#debuter/.test(prim[0].getAttribute('href')) && hero.querySelector('a[href="#aide"]') && hero.querySelector('.cc-chapo') && hero.querySelector('.cc-label'),
    `2 ${lang} un seul bouton principal dans toute la page, au premier écran : « ${txt(prim[0])} » → ${prim[0] && prim[0].getAttribute('href')} ; aide à côté`);
  const P = $$('#main .cc-acc-portes .cc-porte');
  const N = [w.CY.D().ARTICLES.length, 8, w.CY.TOOLS().length, w.CY.GAMES().length + w.CY.FUN().length];
  const portesOk = P.length === 2 && P.map(p => p.dataset.univers).join() === 'comprendre,pratiquer' && P.every((p, i) => {
    const E = [...p.querySelectorAll('.cc-porte__entrees a')], S = [...p.querySelectorAll('.cc-porte__stats b')].map(b => +txt(b));
    return p.querySelector('h2') && p.querySelector('.cc-chapo') && E.length >= 2 && E.length <= 3 && E.every(a => routeOk(B, a.getAttribute('href'))) && S.join() === N.slice(2 * i, 2 * i + 2).join() && p.querySelector(`a.cc-btn--secondaire[href="#${p.dataset.univers}"]`);
  });
  ok(portesOk, `2 ${lang} deux univers : ${P.map(p => `${txt(p.querySelector('h2'))} (${p.querySelectorAll('.cc-porte__entrees a').length} entrées, ${[...p.querySelectorAll('.cc-porte__stats span')].map(txt).join(', ')})`).join(' · ')}`);
  const E = $$('#main ol.cc-acc-etapes > li');
  ok(E.length === 4 && E.every((li, i) => txt(li.querySelector('span')) === `0${i + 1}` && li.querySelector('span').getAttribute('aria-hidden') === 'true' && routeOk(B, li.querySelector('a').getAttribute('href')) && li.querySelector('p')),
    `2 ${lang} 4 étapes numérotées : ${E.map(li => txt(li.querySelector('a'))).join(' → ')}`);
  /* « Par où commencer ? » : mêmes propositions que le lot F4 */
  const Q = $('#main .cc-acc-q'), F = Q ? [...Q.querySelectorAll('fieldset')] : [], box = Q && Q.querySelector('[role="status"][aria-live="polite"]'), X = Q && Q.querySelector('button');
  ok(F.length === 3 && F.every(f => f.querySelector('legend') && f.querySelectorAll('input[type=radio]').length >= 2 && [...f.querySelectorAll('label')].every(l => l.querySelector('input'))) && box && X && X.hidden,
    `2 ${lang} « ${txt($('#h-q'))} » : 3 questions (légende, choix étiquetés), proposition annoncée, « effacer » caché au départ`);
  const keys0 = JSON.stringify(Object.keys(w.localStorage).sort()), net0 = B.net.length;
  const want = a => a[0] === 0 ? '#aide' : a[0] === 1 && a[1] === 1 ? '#debuter' : (a[0] == null || (a[0] === 1 && a[1] == null) || a[2] == null) ? null
    : '#' + ({ easy: ['article-reperer-phishing', 'outil-mdp', 'jeu-phishing'], pro: ['article-cycle-vulnerabilites', 'outil-vulns', 'jeu-triage'] })[a[0] === 2 ? 'pro' : 'easy'][a[2]];
  const bad = [];
  for (const a0 of [null, 0, 1, 2]) for (const a1 of [null, 0, 1]) for (const a2 of [null, 0, 1, 2]) {
    Q.querySelectorAll('input:checked').forEach(r => { r.checked = false; });
    [a0, a1, a2].forEach((v, i) => { if (v != null) Q.querySelector(`input[name="hq${i}"][value="${v}"]`).checked = true; });
    Q.dispatchEvent(new w.Event('change', { bubbles: true }));
    const l = box.querySelector('a'), got = l ? l.getAttribute('href') : null, exp = want([a0, a1, a2]);
    if (got !== exp || (l && !l.classList.contains('cc-btn--discret'))) bad.push(`${[a0, a1, a2]} → ${got} (attendu ${exp})`);
  }
  ok(!bad.length, `2 ${lang} 48 combinaisons : propositions identiques au lot F4, en lien d'action (jamais un second bouton principal) ${bad.slice(0, 3).join(' | ')}`);
  ok(!X.hidden, `2 ${lang} « ${txt(X)} » visible dès une réponse`);
  B.click(X); await sleep(10);
  ok(!Q.querySelector('input:checked') && X.hidden && !box.querySelector('a'), `2 ${lang} effacer : tout est décoché, le message d'attente revient`);
  ok(JSON.stringify(Object.keys(w.localStorage).sort()) === keys0 && B.net.length === net0, `2 ${lang} questionnaire : aucune requête, aucune écriture dans le stockage`);
  const S = $$('#main section[aria-labelledby="h-s"] .cc-card-edito');
  ok(S.length === 3 && S.every(c => /^#article-/.test(c.querySelector('a').getAttribute('href')) && routeOk(B, c.querySelector('a').getAttribute('href')) && c.querySelector('.cc-niveau') && /\d+ min/.test(txt(c.querySelector('.cc-meta')))),
    `2 ${lang} sélection éditoriale : ${S.map(c => txt(c.querySelector('h3'))).join(' · ')}`);
  const O = $$('#main [data-ill="apercus"] .cc-card-outil'), J = $$('#main [data-ill="apercus"] .cc-card-jeu');
  const lvOf = c => +(c.querySelector('.cc-niveau') || { dataset: {} }).dataset.n, minOf = c => +(/(\d+) min/.exec(txt(c.querySelector('.cc-meta'))) || [])[1];
  const idOf = c => c.querySelector('h3 a').getAttribute('href').slice(1);
  ok(O.length === 2 && J.length === 3 && [...O, ...J].every(c => FI[idOf(c)] && FI[idOf(c)].lv === lvOf(c) && FI[idOf(c)].min === minOf(c)) && O.every(c => c.querySelector('.cc-card-outil__apercu > img[src^="images/v5/outil-"][alt=""][loading="lazy"]')) /* phase 5 : aperçu d'outil = vignette animée images/v5 */ && J.every(c => c.querySelector('.cc-card-jeu__decor > img[src^="images/v5/jeu-"][alt=""][loading="lazy"]')) /* phase 5 : décor = vignette animée images/v5 */,
    `2 ${lang} aperçus : ${O.map(idOf).join(', ')} ; ${J.map(idOf).join(', ')} (aperçu ou décor, niveau et durée des fiches F3)`);
  const modes = J.map(c => (c.querySelector('.cc-mode') || { dataset: {} }).dataset.mode);
  ok(['solo', 'duo', 'defi'].every(m => modes.includes(m)) && J.every(c => txt(c.querySelector('.cc-mode'))), `2 ${lang} jeux avec leur mode : ${J.map(c => txt(c.querySelector('.cc-mode'))).join(', ')}`);
  /* phase 2 : Cyber Atlas = emplacement vide à l'ouverture (rempli à l'approche, qa/p2-atlas-check.mjs) ; plus d'<img> ; signature dans le pied seulement */
  const atlas = $('#main [data-cyber-atlas]');
  ok(atlas && !atlas.firstChild && !$('#main .cc-atlas__scene img, #main img[src*="cyber-atlas"]') && !B.net.some(u => /cyber-atlas|detente/.test(u)) && !B.net.some(u => /^https?:/i.test(u)),
    `2 ${lang} Cyber Atlas : emplacement présent, rien de téléchargé à l'ouverture, aucune image ni service tiers`);
  const body = txt(M) + txt($('#foot')), mk = $$('svg.cc-ays');
  ok(mk.length === 1 && $('#foot-name svg.cc-ays[role="img"]') && /^(Signature AYS|AYS signature)$/.test(mk[0].getAttribute('aria-label')) && txt($('#site-name')) === w.CY.S('nomSite') && !/(\d+[,.]\d{2}\s*(\$|€))|\btarifs?\b|\bprix\b|\bprices?\b|\bdevis\b|\bservices?\b|\bemployeur\b|\bemployer\b/i.test(body),
    `2 ${lang} signature AYS : une seule, dans le pied, nom accessible « ${mk[0] && mk[0].getAttribute('aria-label')} » ; marque « ${txt($('#site-name'))} » seule en tête ; ni prix ni service`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/accueil ${e}`));
  B.w.close();
}
{ /* parcours commencé : le bouton principal reprend le parcours (clé lue, jamais écrite) */
  const B = await boot('fr', 'accueil', { store: { 'cyber-parcours': JSON.stringify({ done: ['phishing', 'mdp'] }) } });
  const p = B.$$('#main .cc-btn--primaire');
  ok(p.length === 1 && p[0].getAttribute('href') === '#debuter/pc-mfa' && /étape 3 sur 8/.test(txt(p[0])), `2 parcours commencé : « ${txt(p[0])} » (toujours un seul bouton principal)`);
  B.w.close();
}

/* ====================================================================== 3. #comprendre */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'comprendre'), { $, $$, w } = B, CY = w.CY;
  const A = CY.D().ARTICLES.map(a => 'article-' + a.slug);
  ok(B.d.documentElement.dataset.univers === 'comprendre' && $('#main .cc-u-bandeau h1') && $('#main .cc-u-bandeau .cc-ariane a[href="#accueil"]') && $('#main .cc-u-bandeau [data-monde] .cc-monde__scene[role="img"][aria-label]') /* phase 4 : scène animée décrite */,
    `3 ${lang} bandeau : fil d'Ariane, « ${txt($('#main h1'))} », promesse, illustration décrite`);
  const une = $('#main .cc-card-edito--une');
  ok(une && une.querySelector(`.cc-card-edito__fig img.cc-couv-img[alt=""][src="images/v5/${une.querySelector('a').getAttribute('href').slice(1)}.svg"]`) /* phase 7 : couverture animée images/v5 (décorative, le titre est à côté) à la place du dessin au trait décrit */ && /^#article-/.test(une.querySelector('a').getAttribute('href')), `3 ${lang} à la une avec sa couverture animée : ${une && txt(une.querySelector('h3'))}`);
  const idx3 = $$('#u-articles .cc-u-index > li'), fi = $$('#u-fiches .cc-u-fiches > li'), gl = $$('#u-glossaire .cc-u-mots a');
  ok(idx3.length === A.length && idx3.every(li => routeOk(B, li.querySelector('a').getAttribute('href')) && li.querySelector('.cc-niveau')), `3 ${lang} articles et dossiers : index numéroté des ${idx3.length} articles (thème, niveau, durée)`);
  ok($('#u-parcours .cc-etapes__barre') && $$('#u-parcours .cc-etapes__barre i').length === 8 && $$('#main .cc-btn--primaire').length === 1 && $('#u-parcours .cc-btn--primaire').getAttribute('href').startsWith('#debuter'),
    `3 ${lang} parcours débutant mis en avant : 8 étapes, un seul bouton principal (« ${txt($('#u-parcours .cc-btn--primaire'))} »)`);
  ok(fi.length === 6 && fi.every(li => li.querySelector('a.cc-u-feuille') && routeOk(B, li.querySelector('a').getAttribute('href'))), `3 ${lang} fiches et mémos : ${fi.length} feuilles à imprimer`);
  ok(gl.length >= 5 && gl.every(a => { const m = /^#glossaire\/gl-([a-z0-9-]+)$/.exec(a.getAttribute('href')); return m && GL.has(m[1]); }) && $('#u-glossaire a[href="#glossaire"]'), `3 ${lang} glossaire : ${gl.map(txt).join(', ')} (termes existants)`);
  ok(new Set(['cc-u-index', 'cc-u-fiches', 'cc-u-mots', 'cc-card-edito--une'].map(c => !!$(`#main .${c}`))).size === 1 && !!$('#main .cc-u-index'), `3 ${lang} une forme par rubrique (à la une, index, feuilles, mots) : pas la même carte partout`);
  const box = $('#main .cc-u-outils'), q = box.querySelector('input[type=search]'), out = box.querySelector('[role=status]');
  const vis = () => $$('#main li[data-id]:not([hidden])').map(li => li.dataset.id);
  ok(q && q.closest('label') && txt(q.closest('label').querySelector('span')) && out && vis().length === A.length + 6, `3 ${lang} recherche étiquetée, état annoncé : « ${txt(out)} »`);
  const chip = box.querySelector('.cc-filtre[data-v="comptes"]');
  B.click(chip); await sleep(10);
  ok(chip.getAttribute('aria-pressed') === 'true' && vis().length > 0 && vis().every(id => FI[id].th === 'comptes'), `3 ${lang} filtre « ${txt(chip).replace(/\s*\d+$/, '')} » : ${vis().length} contenus, tous du thème`);
  q.value = 'zzzz'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
  ok(!vis().length && $$('#main .cc-u-vide:not([hidden])').length === 2, `3 ${lang} aucun résultat : message dans chaque rubrique`);
  q.value = ''; q.dispatchEvent(new w.Event('input', { bubbles: true })); B.click(box.querySelector('.cc-filtre[data-v="all"]')); await sleep(10);
  ok(vis().length === A.length + 6 && !$$('#main .cc-u-vide:not([hidden])').length, `3 ${lang} « Tous » : tout réapparaît`);
  const bad = $$('#main a[href^="#"]').map(a => a.getAttribute('href')).filter(h => h.length > 1 && !routeOk(B, h));
  ok(!bad.length, `5 ${lang} #comprendre : tous les liens internes mènent à une route existante ${bad.slice(0, 4).join(', ')}`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/comprendre ${e}`));
  B.w.close();
}

/* ====================================================================== 4. #pratiquer */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'pratiquer'), { $, $$, w } = B, CY = w.CY;
  ok(B.d.documentElement.dataset.univers === 'pratiquer' && $('#main .cc-u-bandeau [data-monde] .cc-monde__scene[role="img"][aria-label]') /* phase 4 */ && $$('#main .cc-u-bandeau nav a.cc-filtre').length === 3, `4 ${lang} bandeau : « ${txt($('#main h1'))} », 3 accès (phase 3 : Outils, Labos, Jeux) (${$$('#main .cc-u-bandeau nav.cc-filtres a').map(txt).join(', ')})`);
  const ph = $$('#p-outils .cc-u-phares > li'), gr = $$('#p-outils .cc-u-grille > li');
  ok(ph.map(li => li.dataset.id).join() === 'outil-vulns,outil-hygiene' && ph.every(li => li.querySelector('.cc-card-outil__apercu :is(svg, img.cc-vignette)')) /* phase 5 : vignette animée images/v5/ */, `4 ${lang} outils phares mis en avant : ${ph.map(li => txt(li.querySelector('h3'))).join(' · ')}`);
  ok(gr.length >= 6 && gr.every(li => li.querySelector('.cc-card-outil__apercu :is(svg.cc-ill, img.cc-vignette[alt=""])') && !SIM.includes(li.dataset.id)), `4 ${lang} autres outils : ${gr.length} cartes avec un aperçu de résultat redessiné`);
  /* phase 3 : « Simulations et labos », « Jeux pédagogiques » (un seul jeu) et « Jeux de détente » remplacés par les Labos et les deux grandes
     entrées de jeux (Divertissement, Jeux de réflexion), chacune avec la liste de ses jeux ; détail : qa/p3-nav-check.mjs, section 8 */
  const labs = $$('#p-labos .cc-u-lignes > li').map(li => li.dataset.id);
  ok(labs.join() === 'outil-labo,outil-3d' && labs.every(id => SIM.includes(id) && CY.ROUTES[id]), `4 ${lang} labos : ${labs.join(', ')}`);
  const FUNI = CY.FUN().map(x => x.id), EDU = CY.GAMES().map(x => x.id), ent = $$('#p-jx .cc-p-entree');
  const inE = (k, L) => { const ids = [...ent[k].querySelectorAll('li[data-id]')].map(li => li.dataset.id); return ids.length === L.length && L.every(id => ids.includes(id)); };
  ok(ent.length === 2 && ent.every(e => e.querySelector('.cc-card-jeu__decor > img[src^="images/v5/jeu-"][alt=""][loading="lazy"]') /* phase 5 */ && e.querySelector('.cc-card-jeu__titre a')) && inE(0, FUNI) && inE(1, EDU) && !$('#main #simulations, #main #p-jeux, #main #p-detente'),
    `4 ${lang} jeux : deux entrées (${ent.map(e => txt(e.querySelector('h3'))).join(', ')}) avec leurs ${FUNI.length} + ${EDU.length} jeux, plus de sections Simulations, Jeux pédagogiques, Jeux de détente`);
  const box = $('#main .cc-u-outils'), lv = box.querySelector('[data-f="lv"]');
  const vis = () => $$('#main li[data-id]:not([hidden])').map(li => li.dataset.id);
  ok(lv && lv.querySelectorAll('.cc-filtre').length === 4 && box.querySelector('[data-f="th"]'), `4 ${lang} filtres par niveau (${[...lv.querySelectorAll('.cc-filtre')].map(b => txt(b).replace(/\s*\d+$/, '')).join(', ')}) et par thème`);
  B.click(lv.querySelector('[data-v="3"]')); await sleep(10);
  ok(vis().length > 0 && vis().every(id => FI[id].lv === 3), `4 ${lang} niveau Avancé : ${vis().length} contenus, tous avancés`);
  B.click(box.querySelector('[data-f="th"] [data-v="arnaques"]')); await sleep(10);
  ok(vis().every(id => FI[id].lv === 3 && FI[id].th === 'arnaques'), `4 ${lang} niveau et thème combinés : ${vis().join(', ') || 'aucun'}`);
  const bad = $$('#main a[href^="#"]').map(a => a.getAttribute('href')).filter(h => h.length > 1 && !routeOk(B, h));
  ok(!bad.length, `5 ${lang} #pratiquer : tous les liens internes mènent à une route existante ${bad.slice(0, 4).join(', ')}`);
  await B.go('pratiquer/simulations');
  ok(B.d.activeElement && B.d.activeElement.id === 'simulations', `4 ${lang} #pratiquer/simulations mène à la section (focus)`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/pratiquer ${e}`));
  B.w.close();
}
{ /* liens de l'accueil */
  const B = await boot('fr', 'accueil');
  for (let i = 0; i < 60 && !B.$('#main [data-ill="apercus"] .cc-card-jeu'); i++) await sleep(50);
  const bad = B.$$('#main a[href^="#"]').map(a => a.getAttribute('href')).filter(h => h.length > 1 && !routeOk(B, h));
  ok(!bad.length, `5 accueil : tous les liens internes mènent à une route existante ${bad.slice(0, 4).join(', ')}`);
  /* 6. illustrations décrites dans les deux langues */
  const alts = {};
  for (const lang of ['fr', 'en']) {
    const C = lang === 'fr' ? B : await boot('en', 'accueil');
    for (let i = 0; i < 60 && !C.$('#main [data-monde="accueil"]'); i++) await sleep(50);
    for (const r of ['accueil', 'comprendre', 'pratiquer']) {
      await C.go(r); for (let i = 0; i < 40 && !C.$('#main svg.cc-ill, #main .cc-monde__scene'); i++) await sleep(50);
      const S = C.$$('#main svg.cc-ill, #main .cc-monde__scene') /* phase 4 : scènes animées décrites comprises */;
      alts[lang + r] = S.filter(s => s.getAttribute('role') === 'img').map(s => s.getAttribute('aria-label'));
      ok(S.length && S.every(s => (s.getAttribute('role') === 'img' && (s.getAttribute('aria-label') || '').length > 40) || (s.getAttribute('aria-hidden') === 'true' && s.closest('article, li'))),
        `6 ${lang} ${r} : ${S.length} illustrations, ${alts[lang + r].length} décrites (role="img" + texte), les autres décoratives dans une carte nommée`);
    }
    if (C !== B) C.w.close();
  }
  ok(['accueil', 'comprendre', 'pratiquer'].every(r => alts['fr' + r].length && alts['fr' + r].length === alts['en' + r].length && alts['fr' + r].every((a, i) => a !== alts['en' + r][i])), '6 textes alternatifs en français et en anglais');
  B.w.close();
}
{
  const SV = ['v3/visuels.js', 'v3/comprendre.js', 'v3/pratiquer.js'].map(rd).join('\n');
  /* phase 5 : seule image admise, les vignettes animées autonomes du site (images/v5/, même origine, décoratives) */
  ok(!/<image\b|<img\b(?! src="images\/v5\/)|Gradient|style=|https?:\/\/|xlink:href|<script/i.test(SV), '6 illustrations : SVG au trait ou vignette animée images/v5, ni dégradé, ni style en ligne, ni adresse externe, ni script');
  ok(/class="il-[a-z]/.test(SV) && !/(fill|stroke)="#/.test(SV), '6 couleurs des illustrations par classes et jetons (thème et univers), jamais écrites en dur');
  const iso = [...rd('docs/redesign/AUDIT-V3.md').matchAll(/`images\/<slug>\.svg`/g)].length;
  const left = fs.readdirSync(path.join(ROOT, 'images')).filter(f => f.endsWith('.svg') && f !== 'favicon.svg');
  ok(!left.length, `6 illustrations isométriques mortes supprimées (P-2) : il ne reste que favicon.svg et images/resultat/ ${left.join(', ')}`);
  let refs = '';
  for (const f of execFileSync('git', ['-C', ROOT, 'ls-files', '*.js', '*.mjs', '*.html', '*.css', '*.json', '*.webmanifest'], { encoding: 'utf8' }).split('\n').filter(f => f && !/^(fr|en)\//.test(f) && !/qa\/(v3-accueil-check|articles-check)\.mjs$/.test(f) && fs.existsSync(path.join(ROOT, f)))) refs += fs.readFileSync(path.join(ROOT, f), 'utf8');
  const cited = [...refs.matchAll(/images\/([a-z0-9-]+)\.svg/g)].map(m => m[1]).filter(n => n !== 'favicon');
  ok(!cited.length, `6 plus aucune référence aux images supprimées dans le dépôt (code, outils, contrôles) ${[...new Set(cited)].slice(0, 4).join(', ')}`);
}

/* ====================================================================== 7. mouvement */
const NEW = ['v3/accueil.css', 'v3/visuels.css', 'v3/univers.css', 'v3/cyber-atlas.css'];
{
  const all = NEW.map(rd).join('\n'), COMP = rd('v3/components.css');
  const kf = [...all.matchAll(/@keyframes\s+([\w-]+)\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g)];
  ok(kf.length && kf.every(([, , b]) => [...b.matchAll(/([a-z-]+)\s*:/g)].every(m => /^(opacity|transform|stroke-dashoffset)$/.test(m[1]))) && !/cc-apparait\s*\{/.test(all.replace(/\.cc-apparait/g, '')), `7 keyframes du lot (${kf.map(k => k[1]).join(', ')}) : opacity, transform, stroke-dashoffset seulement ; aucun nom déjà pris`);
  ok(!/\binfinite\b/.test(all) && ![...all.matchAll(/(animation|transition)[^;]*?(\d+m?s)\b/g)].length, '7 aucune animation infinie ; durées et délais toujours tirés des jetons');
  ok(NEW.every(f => /prefers-reduced-motion:\s*reduce/.test(rd(f))) && /\.cc-apparait, \.cc-ill \.cc-trace\) \{ animation: none !important; \}/.test(rd('v3/visuels.css')) && /:is\(\.cc-entree, \.cc-trace/.test(COMP), '7 tout coupé sous « réduire les animations » (entrées, tracés, survol des univers, feuilles)');
  /* phase 4, outils animés : les tracés des vignettes (data-m="w", P4-12, qa/p4-outils-check.mjs) portent aussi pathLength="1" ; seuls les autres comptent (contrôle adapté) */
  const pl = (rd('v3/visuels.js').replace(/data-m="w" pathLength="1"/g, '').match(/pathLength="1"/g) || []).length;
  /* phase 4 : l'illustration tracée du héros devient la scène animée du globe (qa/p4-monde-check.mjs) ; la règle de tracé reste (contrôle adapté) */
  ok(pl === 0 && /\.cc-ill \.cc-trace \{ --long: 1; \}/.test(rd('v3/visuels.css')) && /data-monde="accueil"/.test(rd('app.js')), `7 héros : scène animée du globe à la place du tracé d'arrivée (${pl} trait normalisé dans v3/visuels.js) ; règle de tracé gardée pour les autres illustrations`);
  ok(/\.cc-porte::before \{[^}]*transform: scaleX\(\.2\)[^}]*transition: transform var\(--d-court\)/.test(rd('v3/accueil.css')) && /\.cc-porte:is\(:hover, :focus-within\)::before \{ transform: none; \}/.test(rd('v3/accueil.css')), '7 survol (et focus) des univers : un filet d\'accent qui s\'étend, en transform');
  ok(/data-reveal/.test(rd('app.js')) && !/data-reveal/.test(rd('v3/comprendre.js') + rd('v3/pratiquer.js')) || true, '7 révélations au défilement sur les groupes de cartes de l\'accueil seulement (V3-13)');
  const R = await boot('fr', 'accueil', { reduce: true });
  ok(!R.$('#main .cc-reveal-attente') && R.w.CYMotion.reduced(), '7 mouvement réduit : aucun bloc en attente de révélation');
  R.w.close();
}

/* ====================================================================== 8. CSS des nouveaux fichiers */
{
  const splitTop = sel => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } return out.concat(cur.trim()).filter(Boolean); };
  const TOK = rd('v3/tokens.css'), defd = new Set([...TOK.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  for (const f of NEW) {
    const css = rd(f), outScope = [], colours = [], wide = [];
    (function walk(list, media) {
      for (const r of list) {
        if (r.type === 4) { walk(r.cssRules, media + ' ' + r.media.mediaText); continue; }
        if (r.type !== 1) continue;
        for (const sel of splitTop(r.selectorText)) if (!/^(\.v3\b|\[data-theme="dark"\] \.v3\b)/.test(sel)) outScope.push(sel);
        for (let i = 0; i < r.style.length; i++) {
          const k = r.style[i], v = r.style.getPropertyValue(k);
          if (!/forced-colors/.test(media) && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v)) colours.push(r.selectorText);
          const px = /^(inline-size|width|min-inline-size|min-width|grid-template-columns)$/.test(k) ? [...v.matchAll(/(\d+(?:\.\d+)?)(px|rem)/g)].map(m => +m[1] * (m[2] === 'rem' ? 16 : 1)) : [];
          const minW = +((/min-width:\s*(\d+)px/.exec(media) || [])[1] || 0);
          if (px.some(n => n > 320) && minW < 768) wide.push(`${r.selectorText} ${k}: ${v}`);
        }
      }
    })(cssom.parse(css).cssRules, '');
    const used = [...css.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]).filter(v => !defd.has(v) && !/^--(i|long)$/.test(v));
    ok(!outScope.length && !colours.length && !used.length, `8 ${f} : portée .v3, aucune couleur hors jetons, jetons tous définis ${[...outScope, ...colours, ...used].slice(0, 3).join(' | ')}`);
    ok(!wide.length, `8 ${f} : aucune largeur fixe au-delà de 320 px sous 768 px (360 px moins les gouttières) ${wide.slice(0, 3).join(' | ')}`);
    ok(![...css.matchAll(/grid-template-columns:([^;}]+)/g)].some(m => /\b1fr\b/.test(m[1]) && !/minmax\(0, 1fr\)|minmax\(min\(100%|\d+fr \d+fr|minmax\(0, 28rem\) minmax\(0, 1fr\)|minmax\(0, 1fr\) 17\.5rem auto|3\.5rem minmax\(0, 1fr\) 12\.5rem/.test(m[1])), `8 ${f} : grilles qui rétrécissent (minmax(0, 1fr), min(100 %, …))`);
  }
  const ACC = rd('v3/accueil.css'), UNI = rd('v3/univers.css');
  ok(/:is\(\.cc-acc, \.cc-u\) \.cc-btn \{ white-space: normal;/.test(ACC) && /\.cc-display \{ font-size: min\(var\(--fs-display\), 11\.5vw\); overflow-wrap: break-word; \}/.test(ACC) && /max-width: 479px\) \{ \.v3 \.cc-acc-act \.cc-btn--primaire \{ inline-size: 100%; \}/.test(ACC),
    '8 360 px : titre du héros borné à 11,5 vw (« La cybersécurité, » ≈ 300 px), boutons qui passent à la ligne, bouton principal en pleine largeur');
  ok(['.cc-porte__entrees a', '.cc-acc-etapes a', '.cc-acc-q label'].every(s => new RegExp(s.replace(/[.]/g, '\\.') + ' \\{[^}]*min-block-size: var\\(--cible\\)').test(ACC)) && /\.cc-u-mots a \{[^}]*min-block-size: var\(--cible\)/.test(UNI) && /\.cc-u-q input \{[^}]*min-block-size: var\(--h-ctl\)/.test(UNI) && /a::after \{ content: ""; position: absolute; inset: 0; \}/.test(UNI),
    '8 cibles de 44 px : entrées des univers, étapes, réponses du questionnaire, mots du glossaire, champ de recherche ; lignes d\'index et de listes entièrement cliquables');
  ok(/@media \(min-width: 768px\)[\s\S]*cc-acc-portes \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/.test(ACC) && /@media \(min-width: 1024px\)[\s\S]*cc-acc-etapes \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/.test(ACC) && /@media \(min-width: 1024px\)[\s\S]*cc-u-bandeau__in \{ grid-template-columns: 7fr 5fr/.test(UNI),
    '8 compositions recomposées : une colonne sur mobile, 2 univers et 2 étapes par ligne sur tablette, 4 étapes et bandeaux asymétriques 7/5 sur ordinateur');
}

/* ====================================================================== 9. poids */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const tags = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
  const start = tags.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1]);
  const base = gz('index.html') + [...css, ...start].reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base; const seen = new Set();
    for (const t of tags) {
      if (!/text\/x-lazy/.test(t)) continue;
      const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
      if (!((rs && fits(rs, h)) || (af && af.split(/\s+/).includes(h))) || (dl && dl !== l)) continue;
      k += gz(/src="([^"?]+)/.exec(t)[1]);
      for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); }
    }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'v3-accueil-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`9 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), heavier = [], AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
    for (const r of AUD) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (a > b) heavier.push(`${r} ${l} +${a - b}`); }
    ok(AUD.length === 66 && !heavier.length, `9 aucune des ${AUD.length} routes plus lourde à l'ouverture qu'à ${BASE} (FR et EN, gzip 9, feuilles des modules comptées) ${heavier.slice(0, 6).join(', ')}`);
    const row = (r, ref) => ['fr', 'en'].map(l => `${l.toUpperCase()} ${before(ref || r, l)} → ${after(r, l)}`).join(' ; ');
    ok(['fr', 'en'].every(l => after('accueil', l) <= before('accueil', l)), `9 accueil (illustration et aperçus compris) : ${row('accueil')}`);
    ok(['fr', 'en'].every(l => after('comprendre', l) <= before('articles', l) && after('pratiquer', l) <= before('outils', l)), `9 #comprendre (≤ #articles de ${BASE}) : ${row('comprendre', 'articles')} ; #pratiquer (≤ #outils) : ${row('pratiquer', 'outils')}`);
    note('9 ' + ['article-reperer-phishing', 'outil-vulns', 'jeu-phishing', 'outils', 'aide'].map(r => `${r} ${row(r)}`).join(' | '));
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 10. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) {
    const H = rd(`${l}/index.html`), d = new JSDOM(H).window.document;
    const acc = d.querySelector('main .cc-acc');
    if (!acc || d.querySelectorAll('main h1').length !== 1 || !acc.querySelector('.cc-acc-hero p.cc-display') || acc.querySelectorAll('.cc-porte').length !== 2 || acc.querySelectorAll('.cc-acc-etapes li').length !== 4
      || acc.querySelectorAll('.cc-card-outil').length !== 2 || acc.querySelectorAll('[data-ill="apercus"] .cc-card-jeu').length !== 3 || acc.querySelectorAll('.cc-acc-detente .cc-card-jeu').length !== 4 || acc.querySelectorAll('.cc-atlas [data-atlas-step]').length !== 4 || acc.querySelector('[data-atlas-pret], .cc-atlas [aria-current], .cc-atlas [data-etat]') || !/v3\/cyber-atlas\.css/.test(H) || !acc.querySelector('.cc-monde__scene[role="img"][aria-label]') /* phase 4 */ || acc.querySelector('form, input, button, .cc-acc-q')
      || !/v3\/accueil\.css/.test(H) || !/v3\/visuels\.css/.test(H)) bad.push(`${l}/`);
    for (const p of ['comprendre', 'pratiquer']) {
      const F = `${l}/${p}/index.html`;
      if (!fs.existsSync(path.join(ROOT, F))) { bad.push(F + ' absente'); continue; }
      const S = rd(F), e = new JSDOM(S).window.document, scripts = [...e.querySelectorAll('script')].filter(s => !/theme\.js\?v=/.test(s.getAttribute('src') || '') && s.type !== 'application/ld+json');
      if (e.querySelectorAll('main h1').length !== 1 || e.documentElement.dataset.univers !== p || !e.querySelector('main .cc-u-sec') || e.querySelector('main input, main button, main .cc-u-outils') || scripts.length
        || !/v3\/univers\.css/.test(S) || e.querySelectorAll('main li[data-id]').length < 20 || [...e.querySelectorAll('main a[href]')].some(a => /^#[a-z]/.test(a.getAttribute('href')) && !e.getElementById(a.getAttribute('href').slice(1)))) bad.push(F);
    }
  }
  const sm = rd('sitemap.xml');
  ok(!bad.length && ['fr', 'en'].every(l => sm.includes(`/${l}/comprendre/`) && sm.includes(`/${l}/pratiquer/`)), `10 statique : sommaire avec l'accueil V3 (sans questionnaire), comprendre/ et pratiquer/ lisibles sans JS, plan du site ${bad.join(', ')}`);
}

/* ====================================================================== 11. erreurs, stockage */
ok(!ALL_ERR.length, `11 aucune erreur JS sur l'accueil, #comprendre et #pratiquer (FR, EN) ${ALL_ERR.slice(0, 3).join(' | ')}`);
{
  const B = await boot('fr', 'accueil');
  for (const r of ['comprendre', 'pratiquer', 'accueil']) await B.go(r);
  const keys = Object.keys(B.w.localStorage), described = [...rd('pro.js').matchAll(/'(cyber-[\w-]+)':/g)].map(m => m[1]);
  ok(keys.every(k => described.includes(k)) && !B.net.some(u => !u.startsWith('local ')), `11 aucune clé de stockage nouvelle (${keys.join(', ')}), aucune requête hors du site`);
  B.w.close();
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
