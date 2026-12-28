/* Contrôle de la phase 3 (navigation et catégories de jeux), branche phase3/navigation-jeux, base c05b90c.
   Usage : node qa/p3-nav-check.mjs <dossier du site>
   1. index.html : v3/lateral.js à la demande (data-need="lat", jamais sur l'accueil), v3/jeux.js sur #jeux et les deux catégories
      (et les anciennes adresses), plus de v2/catalogue.js ; CSP identique à c05b90c ; ?v= de 12 chiffres, unique, ≥ 202612250300
   2. barre latérale : absente de l'accueil (ni élément, ni data-lat, ni fichier chargé), présente sur les 69 autres routes
      (cartographie d'AUDIT-V3.md + #comprendre, #pratiquer, #jeux-divertissement, #jeux-reflexion) en FR et en EN ; retirée au retour
      à l'accueil ; groupes Comprendre (4), Pratiquer (Outils, Labos, Jeux → Divertissement, Jeux de réflexion → Enquêtes,
      Décisions, Simulations), Aide ; toute rubrique et toute famille de jeux à 1 clic
   3. aria-current : « page » pour l'adresse exacte (rubrique, filtre), « true » pour la rubrique d'un contenu (article, outil, labo,
      jeu de chaque catégorie) ; un seul « page » à la fois
   4. clavier et état : liens et boutons natifs, lien d'évitement qui donne le focus au contenu, bouton Replier / Déplier (état
      data-lat, clé cyber-menu décrite dans Confidentialité), rail imposé sous 1 024 px
   5. barre du bas : Accueil, Comprendre, Pratiquer, Jeux, Aide ; Jeux marqué sur les jeux ; recherche dans l'en-tête, affichage
      dans le tiroir sur mobile
   6. alias : #jeux-detente, #jeux-pedagogiques, #pratiquer/p-detente, #pratiquer/p-jeux, #pratiquer/simulations
   7. #jeux : 2 grandes tuiles (illustration SVG nommée, titre lien), index des 18 jeux ; catégories : 11 / 7 jeux, chacun dans une
      seule, répartition du schéma, une vignette SVG propre à chaque jeu (18 différentes, chacune avec un groupe animé), filtres
      (comptes, adresse, annonce, barre latérale qui suit) ; fil d'Ariane des jeux par catégorie ; format affiché
   8. accueil, Pratiquer, panneau Pratiquer, tiroir et pied de page : entrées Divertissement et Jeux de réflexion (plus de « Jeux
      pédagogiques » à un seul jeu) ; Pratiquer liste les 18 jeux
   9. mouvement : View Transitions « jeux-d » / « jeux-r » au clic d'une tuile, rien sous mouvement réduit ; CSS : transform et
      opacity seulement, animations coupées sous prefers-reduced-motion
   10. CSS : portée .v3 / :root, aucune couleur hors jetons, cibles de 44 px, barre masquée sous 768 px, rail 768-1 023 px, contenu
       décalé (place réservée dès le premier affichage), en-tête mobile qui tient à 360 px
   11. poids à l'ouverture (gzip 9, FR et EN) : aucune route plus lourde de plus de 3 % qu'à c05b90c (catégories comparées à #jeux),
       accueil pas plus lourd du tout ; barre latérale mesurée à part (chargée après l'affichage)
   12. pages statiques des jeux, aucune erreur JS, aucune requête hors du site, aucune clé non décrite
   NE MESURE PAS : le rendu réel (mise en page, animations, contrastes à l'écran), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { prodOpener, prodOk, PROD } from './prod-base.mjs';  /* phase 4 : référence de production (budgets de poids, contrôle adapté) */
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = 'c05b90c';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const ALL_ERR = [];

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const tagOf = f => (new RegExp(`<script src="${f.replace(/[./]/g, '\\$&')}\\?[^>]*>`).exec(idx) || [''])[0];
const lat = tagOf('v3/lateral.js'), jx = tagOf('v3/jeux.js');
ok(/type="text\/x-lazy"/.test(lat) && /data-need="lat"/.test(lat) && !/data-routes|data-after/.test(lat) && /data-css="v3\/lateral\.css"/.test(lat) && /data-ready="CY\.LATERALE"/.test(lat),
  '1 v3/lateral.js (+ lateral.css) à la demande, demandé par app.js hors de l\'accueil, jamais au démarrage');
ok(/data-routes="jeux jeux-divertissement jeux-reflexion"/.test(jx) && /data-css="v3\/visuels\.css v3\/jeux\.css"/.test(jx) && !tagOf('v2/catalogue.js'),
  '1 v3/jeux.js (+ visuels.css, jeux.css) sur #jeux et les deux catégories (anciennes adresses : alias d\x27app.js) ; plus de v2/catalogue.js');
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
const old = gitShow(BASE, 'index.html'), old404 = gitShow(BASE, '404.html');
ok(csp(idx) && (!old || csp(old) === csp(idx)) && (!old404 || csp(old404) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}`);
{
  const vs = [...idx.matchAll(/\?v=([^"&]+)/g), ...v404.matchAll(/\?v=([^"&]+)/g)].map(m => m[1]), v = vs[0];
  ok(vs.length > 100 && vs.every(x => x === v) && /^\d{12}$/.test(v) && +v >= 202612250300, `1 ?v=${v} : 12 chiffres, ≥ 202612250300, identique partout (${vs.length})`);
}
ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx + rd('v3/lateral.js') + rd('v3/jeux.js')) && !/style="/.test(rd('v3/lateral.js') + rd('v3/jeux.js')),
  '1 aucun script ni gestionnaire en ligne, aucun style en ligne dans les nouveaux modules');
ok(!/https?:\/\//.test(rd('v3/lateral.js') + rd('v3/jeux.js') + rd('v3/lateral.css') + rd('v3/jeux.css')), '1 aucune source externe dans les nouveaux fichiers');

/* ====================================================================== jsdom */
const ORIGIN = 'https://p3.local/';
async function boot(lang, hash, { wide = true, reduce = false, vt = false, store = {} } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [], vts = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: (reduce && /reduced-motion/.test(q)) || (wide && /min-width: 1024px/.test(q)), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 7 }) : /^(getImageData|createImageData)$/.test(k) ? () => ({ data: new Uint8ClampedArray(4) }) : /Gradient$|Pattern$/.test(k) ? () => ({ addColorStop() {} }) : k === 'getLineDash' ? () => [] : typeof k === 'symbol' || k === 'then' ? undefined : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = type => /^2d$/i.test(type) ? ctx2d : null;
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      if (vt) w.document.startViewTransition = cb => { vts.push(w.document.documentElement.getAttribute('data-vt')); cb(); return { finished: Promise.resolve() }; };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 100 && !ready(); i++) await sleep(50);
  await sleep(100);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(80); };
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  const key = (el, k, o = {}) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o }));
  return { w, d, errors, net, vts, go, click, key, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';

/* ====================================================================== 2 à 4. barre latérale */
const AUDIT = rd('docs/redesign/AUDIT-V3.md');
const auditRoutes = [...new Set([...AUDIT.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
const ROUTES = [...auditRoutes, 'comprendre', 'pratiquer', 'jeux-divertissement', 'jeux-reflexion'].filter((r, i, a) => a.indexOf(r) === i);
const WANT_LINKS = ['#comprendre', '#articles', '#debuter', '#fiches', '#glossaire', '#pratiquer', '#outils', '#outils/o-labos', '#jeux', '#jeux-divertissement', '#jeux-reflexion', '#jeux-reflexion/enquetes', '#jeux-reflexion/decisions', '#jeux-reflexion/simulations', '#aide'];
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'accueil');
  ok(!B.$('#lat') && !B.d.documentElement.hasAttribute('data-lat') && !B.net.some(u => /v3\/lateral\.(js|css)/.test(u)), `2 ${lang} accueil : aucune barre latérale (ni élément, ni data-lat, ni v3/lateral.js / .css chargés)`);
  const miss = [], cur = [];
  for (const r of ROUTES.filter(x => x !== 'accueil')) {
    await B.go(r);
    const nav = B.$('#lat'), pages = B.$$('#lat [aria-current="page"]');
    if (!nav || !B.d.documentElement.dataset.lat || nav.tagName !== 'NAV' || !nav.getAttribute('aria-label')) miss.push(r);
    if (pages.length > 1) cur.push(`${r} (${pages.length})`);
  }
  ok(!miss.length && ROUTES.length >= 69, `2 ${lang} barre latérale présente sur les ${ROUTES.length - 1} routes hors accueil ${miss.slice(0, 6).join(', ')}`);
  ok(!cur.length, `3 ${lang} au plus un lien « page » à la fois ${cur.slice(0, 4).join(', ')}`);
  await B.go('accueil');
  ok(!B.d.documentElement.hasAttribute('data-lat') && B.$('#lat'), `2 ${lang} retour à l'accueil : barre retirée de l'affichage (data-lat ôté)`);
  await B.go('outils');
  const hrefs = B.$$('#lat .cc-lat__l a').map(a => a.getAttribute('href'));
  ok(WANT_LINKS.every(h => hrefs.includes(h)) && hrefs.length === WANT_LINKS.length, `2 ${lang} toute rubrique et toute famille de jeux à 1 clic : ${B.$$('#lat .cc-lat__l a').map(txt).join(' · ')}`);
  ok(B.$$('#lat .cc-lat__g').length === 3 && B.$('#lat [data-univers="comprendre"] ul').children.length === 4 && B.$('#lat a[href="#jeux"]').parentElement.querySelectorAll('a').length === 6,
    `2 ${lang} groupes Comprendre (4 rubriques), Pratiquer (Outils, Labos, Jeux → 2 catégories → 3 filtres), Aide`);
  /* 3. aria-current */
  const CASES = [['articles', '#articles', 'page'], ['article-reperer-phishing', '#articles', 'true'], ['fiche-faux-message', '#fiches', 'true'], ['outil-vulns', '#outils', 'true'], ['outil-labo', '#outils/o-labos', 'true'], ['outil-3d', '#outils/o-labos', 'true'],
    ['outils/o-labos', '#outils/o-labos', 'page'], ['jeux', '#jeux', 'page'], ['jeux-divertissement', '#jeux-divertissement', 'page'], ['jeux-reflexion/enquetes', '#jeux-reflexion/enquetes', 'page'], ['jeu-morpion', '#jeux-divertissement', 'true'],
    ['jeu-attaque', '#jeux-reflexion', 'true'], ['jeu-triage', '#jeux-reflexion', 'true'], ['debuter', '#debuter', 'page'], ['aide', '#aide', 'page'], ['comprendre', '#comprendre', 'page']];
  const badC = [];
  for (const [r, h, v] of CASES) { await B.go(r); const a = B.$(`#lat a[href="${h}"]`), all = B.$$('#lat [aria-current]'); if (!a || a.getAttribute('aria-current') !== v || all.length !== 1) badC.push(`${r} (${all.map(x => x.getAttribute('href') + '=' + x.getAttribute('aria-current')).join(' ')})`); }
  ok(!badC.length, `3 ${lang} rubrique active marquée (aria-current page / true) sur ${CASES.length} adresses ${badC.slice(0, 4).join(', ')}`);
  await B.go('jeu-phishing');
  ok(B.$('#lat a[href="#jeux"]').parentElement.hasAttribute('data-dans') && B.$('#lat a[href="#jeux-reflexion"]').getAttribute('aria-current') === 'true', `3 ${lang} jeu de réflexion : sa catégorie marquée, le groupe Jeux ouvert (data-dans)`);
  /* 4. clavier et état */
  const sk = B.$('#lat [data-lat-skip]');
  sk.focus(); B.click(sk); await sleep(20);
  ok(B.d.activeElement === B.$('#main') && B.w.location.hash === '#jeu-phishing' && sk === B.$('#lat').firstElementChild, `4 ${lang} lien d'évitement en tête de la barre : « ${txt(sk)} », focus sur le contenu, adresse inchangée`);
  const bt = B.$('#lat .cc-lat__bascule'), lbl0 = txt(bt);
  ok(bt.tagName === 'BUTTON' && bt.getAttribute('type') === 'button' && B.d.documentElement.dataset.lat === 'plein' && B.$$('#lat .cc-lat__l a').every(a => a.hasAttribute('href') && !a.hasAttribute('tabindex')), `4 ${lang} liens et bouton natifs (Tab, Entrée), barre dépliée par défaut sur ordinateur`);
  B.click(bt); await sleep(20);
  ok(B.d.documentElement.dataset.lat === 'rail' && B.w.localStorage.getItem('cyber-menu') === '"rail"' && txt(bt) !== lbl0 && B.d.activeElement === bt, `4 ${lang} « ${lbl0} » : rail, choix gardé dans le navigateur (cyber-menu), libellé « ${txt(bt)} », focus gardé`);
  await B.go('outils'); await B.go('jeux');
  ok(B.d.documentElement.dataset.lat === 'rail', `4 ${lang} rail conservé d'une page à l'autre`);
  B.click(B.$('#lat .cc-lat__bascule')); await sleep(20);
  ok(B.d.documentElement.dataset.lat === 'plein' && B.w.localStorage.getItem('cyber-menu') === null, `4 ${lang} redéplié : clé effacée`);
  B.key(B.$('#lat a[href="#outils"]'), 'Escape'); B.$('#lat a[href="#outils"]').focus(); B.key(B.$('#lat a[href="#outils"]'), 'Escape');
  ok(B.$('#lat').hasAttribute('data-calme'), `4 ${lang} Échap masque l'infobulle du rail (WCAG 1.4.13)`);
  ALL_ERR.push(...B.errors); B.w.close();
  const T = await boot(lang, 'outils', { wide: false });
  ok(T.d.documentElement.dataset.lat === 'rail' && T.$('#lat'), `4 ${lang} sous 1 024 px : rail d'icônes imposé`);
  ALL_ERR.push(...T.errors); T.w.close();
}
{
  const P = rd('pro.js');
  ok(/'cyber-menu': '[^']+'/.test(P.slice(0, P.indexOf("'cyber-theme': 'Chosen"))) && /'cyber-menu': '[^']+'/.test(P.slice(P.indexOf("'cyber-theme': 'Chosen"))), '4 clé cyber-menu décrite dans la page Confidentialité (FR et EN)');
}

/* ====================================================================== 5 à 8. barre du bas, alias, jeux */
/* partie 4 (nouveaux jeux) : Lumi et Faisceau dans Réflexes, Cellule de crise dans Décisions ; 13 / 8, 21 jeux (contrôle adapté) ;
   phase 6 : Ma maison numérique dans Enquêtes : 13 / 9, 22 jeux (qa/p6-maison-check.mjs, contrôle adapté) */
const FAM_D = { reflexes: ['jeu-lumi', 'jeu-faisceau', 'jeu-serpent', 'jeu-parefeu'], logique: ['jeu-morpion', 'jeu-code', 'jeu-cablage', 'jeu-pixels', 'jeu-cesar', 'jeu-bits'], memoire: ['jeu-memoire', 'jeu-mots-meles', 'jeu-mot'] };
const FAM_R = { enquetes: ['jeu-phishing', 'jeu-config', 'jeu-maison'], decisions: ['jeu-crise', 'jeu-verifier', 'jeu-ia', 'jeu-fraude'], simulations: ['jeu-triage', 'jeu-attaque'] };
const D = Object.values(FAM_D).flat(), Rf = Object.values(FAM_R).flat();
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-morpion'), FR = lang === 'fr';
  /* 5 */
  const bb = B.$$('#tabbar .cc-barre-bas__l');
  ok(bb.length === 5 && bb.every(a => a.tagName === 'A') && bb.map(a => a.getAttribute('href')).join() === '#accueil,#comprendre,#pratiquer,#jeux,#aide' && B.$('#tabbar [data-bb="jeux"]').getAttribute('aria-current') === 'true' && B.$$('#tabbar [aria-current]').length === 1,
    `5 ${lang} barre du bas : ${bb.map(txt).join(' · ')} ; Jeux marqué sur un jeu`);
  ok(B.$('#top #srch-btn') && B.$$('#tiroir [data-thseg] [data-th]').length === 3 && /@media \(max-width: 767px\) \{\s*\.v3 \.cc-theme \{ display: none; \}/.test(rd('v3/coque.css')) && !/cc-recherche \{ display: none; \}/.test(rd('v3/coque.css')),
    `5 ${lang} mobile : recherche dans l'en-tête (icône), réglage d'affichage dans le tiroir`);
  /* 6 */
  const AL = [['jeux-detente', '#jeux-divertissement'], ['jeux-pedagogiques', '#jeux-reflexion'], ['pratiquer/p-detente', '#jeux-divertissement'], ['pratiquer/p-jeux', '#jeux-reflexion'], ['pratiquer/simulations', '#jeux-reflexion/simulations']];
  const badA = [];
  for (const [a, b] of AL) { await B.go('outils'); await B.go(a); for (let i = 0; i < 30 && B.w.location.hash !== b; i++) await sleep(30); await sleep(60); if (B.w.location.hash !== b || !B.$('#main .cc-jx[data-cat]')) badA.push(`${a} → ${B.w.location.hash}`); }
  ok(!badA.length, `6 ${lang} anciennes adresses : ${AL.map(x => '#' + x[0]).join(', ')} mènent aux nouvelles pages ${badA.join(', ')}`);
  ok(B.$$('#main .cc-jx-grille > li:not([hidden])').map(li => li.querySelector('a').getAttribute('href').slice(1)).join() === FAM_R.simulations.join(), `6 ${lang} #pratiquer/simulations : filtre Simulations appliqué`);
  /* 7. #jeux */
  await B.go('jeux');
  const T2 = B.$$('#main .cc-jx-tuile');
  ok(T2.length === 2 && T2.every(t => t.querySelector('[data-monde] .cc-monde__scene[role="img"][aria-label]') /* phase 4 : tuile animée décrite (qa/p4-monde-check.mjs) */ && t.querySelectorAll('a').length === 1 && t.querySelector('h2 a')) && T2.map(t => t.querySelector('h2 a').getAttribute('href')).join() === '#jeux-divertissement,#jeux-reflexion',
    `7 ${lang} #jeux : 2 grandes tuiles illustrées (${T2.map(t => txt(t.querySelector('h2'))).join(', ')}), un seul lien chacune`);
  const ix = B.$$('#main .cc-jx-index li a').map(a => a.getAttribute('href').slice(1));
  ok(ix.length === 22 && new Set(ix).size === 22 && [...D, ...Rf].every(id => ix.includes(id)), `7 ${lang} #jeux : index des 22 jeux (tout jeu à 2 clics ou 2 touches depuis la barre du bas)`);
  ok(B.$('#main .cc-ariane a[href="#pratiquer"]') && B.$('#main h1') && txt(B.$('#main h1')) === (FR ? 'Jeux' : 'Games'), `7 ${lang} #jeux : fil d'Ariane Accueil › Pratiquer › ${txt(B.$('#main h1'))}`);
  /* catégories */
  const VGS = new Set(), badV = [];
  for (const [r, F, n] of [['jeux-divertissement', FAM_D, 13], ['jeux-reflexion', FAM_R, 9]]) {
    await B.go(r);
    const li = B.$$('#main .cc-jx-grille > li'), got = li.map(x => x.querySelector('h3 a').getAttribute('href').slice(1));
    ok(li.length === n && Object.entries(F).every(([k, L]) => L.every(id => li.find(x => x.querySelector('h3 a').getAttribute('href') === '#' + id && x.dataset.f === k))), `7 ${lang} #${r} : ${n} jeux, chacun dans sa famille (${Object.keys(F).join(', ')})`);
    for (const x of li) {
      /* phase 5 : vignette = image animée autonome images/v5/<jeu>.svg (décorative, à la demande) au lieu d'un schéma SVG en ligne */
      const id = x.querySelector('h3 a').getAttribute('href').slice(1), s = x.querySelector(`.cc-vg > img[src="images/v5/${id}.svg"][alt=""][loading="lazy"][decoding="async"]`);
      if (!s || x.querySelector('.cc-vg svg') || x.querySelectorAll('a').length !== 1 || !x.querySelector('.cc-meta') || !x.querySelector('.cc-mode')) badV.push(id);
      if (s) VGS.add(s.getAttribute('src'));
    }
    const chips = B.$$('#main .cc-filtres[role="group"] .cc-filtre');
    ok(chips.length === 4 && chips[0].getAttribute('aria-pressed') === 'true' && chips.every(b => b.tagName === 'BUTTON') && chips.slice(1).every((b, i) => +txt(b.querySelector('.cc-filtre__n')) === Object.values(F)[i].length) && B.$('#main .cc-jx-n[role="status"]'),
      `7 ${lang} #${r} : filtres ${chips.map(b => txt(b)).join(' · ')} (boutons à état, comptes justes), annonce`);
    const k = Object.keys(F)[1], ch = chips[2];
    ch.focus(); B.click(ch); await sleep(30);
    const vis = B.$$('#main .cc-jx-grille > li:not([hidden])').map(x => x.dataset.f);
    ok(vis.length === F[k].length && vis.every(f => f === k) && ch.getAttribute('aria-pressed') === 'true' && B.w.location.hash === `#${r}/${k}` && B.d.activeElement === ch && txt(B.$('#main .cc-jx-n')).startsWith(String(F[k].length)),
      `7 ${lang} #${r} : filtre « ${txt(ch)} » sur place (focus gardé), adresse #${r}/${k}, annonce « ${txt(B.$('#main .cc-jx-n'))} »`);
    if (r === 'jeux-reflexion') ok(B.$(`#lat a[href="#${r}/${k}"]`).getAttribute('aria-current') === 'page', `7 ${lang} la barre latérale suit le filtre`);
    B.click(chips[0]); await sleep(20);
    ok(B.$$('#main .cc-jx-grille > li[hidden]').length === 0 && B.w.location.hash === `#${r}`, `7 ${lang} #${r} : « ${txt(chips[0])} » rend toute la liste`);
    ok(B.$('#main .cc-jx-autre a[href="#' + (r === 'jeux-divertissement' ? 'jeux-reflexion' : 'jeux-divertissement') + '"]'), `7 ${lang} #${r} : lien vers l'autre catégorie`);
  }
  ok(!badV.length && VGS.size === 22, `7 ${lang} une vignette animée par jeu (${VGS.size} différentes, images/v5), un seul lien, niveau, durée, mode ${badV.join(', ')}`);
  /* fil d'Ariane et format */
  const badB = [];
  for (const id of [...D.slice(0, 3), ...Rf.slice(0, 3), 'jeu-attaque']) {
    await B.go(id);
    const want = D.includes(id) ? '#jeux-divertissement' : '#jeux-reflexion', hs = B.$$('#main .crumbs a, #main .cc-ariane a').map(a => a.getAttribute('href'));
    if (!hs.includes('#jeux') || !hs.includes(want) || hs.includes('#jeux-detente') || hs.includes('#jeux-pedagogiques')) badB.push(id + ' ' + hs.join(' '));
  }
  ok(!badB.length, `7 ${lang} fil d'Ariane des jeux : Accueil › Pratiquer › Jeux › catégorie ${badB.slice(0, 2).join(' | ')}`);
  ok(B.w.CY.FMT('jeu-morpion') === (FR ? 'Divertissement' : 'Just for fun') && B.w.CY.FMT('jeu-phishing') === (FR ? 'Jeu de réflexion' : 'Thinking game'), `7 ${lang} format affiché : « ${B.w.CY.FMT('jeu-morpion')} », « ${B.w.CY.FMT('jeu-phishing')} »`);
  /* 8. entrées */
  await B.go('pratiquer');
  const pids = B.$$('#main .cc-p-jeux li[data-id]').map(x => x.dataset.id);
  ok(B.$$('#main .cc-p-entree h3 a').map(a => a.getAttribute('href')).join() === '#jeux-divertissement,#jeux-reflexion' && pids.length === 22 && !B.$('#main #p-detente, #main #p-jeux, #main #simulations') && B.$('#main #p-labos') && !/p[ée]dagogiques|Learning games/i.test(txt(B.$('#main'))),
    `8 ${lang} #pratiquer : deux entrées (Divertissement, Jeux de réflexion) avec leurs 22 jeux, Labos à part, plus de « Jeux pédagogiques »`);
  const pp = B.$$('#pn-pratiquer .cc-panneau__item').map(a => a.getAttribute('href')), tr = B.$$('#tiroir a').map(a => a.getAttribute('href')), ft = B.$$('#foot-cols a').map(a => a.getAttribute('href'));
  ok(['#jeux-divertissement', '#jeux-reflexion'].every(h => pp.includes(h) && tr.includes(h) && ft.includes(h)) && pp.length === 4, `8 ${lang} panneau Pratiquer de l'en-tête, tiroir et pied de page : ${B.$$('#pn-pratiquer .cc-panneau__item strong').map(txt).join(' · ')}`);
  await B.go('accueil');
  for (let i = 0; i < 20 && !B.$('#main .cc-acc-detente'); i++) { B.w.CY.DETENTE && B.w.CY.DETENTE.mount('accueil'); await sleep(50); }
  ok(B.$$('#main .cc-porte[data-univers="pratiquer"] a').some(a => a.getAttribute('href') === '#jeux-divertissement') && B.$$('#main .cc-porte[data-univers="pratiquer"] a').some(a => a.getAttribute('href') === '#jeux-reflexion'), `8 ${lang} accueil : la porte Pratiquer mène aux deux catégories`);
  ok(!B.w.CY.DETENTE || (B.$('#main .cc-acc-detente a[href="#jeux-divertissement"]') && B.$('#main .cc-acc-detente a[href="#jeux-reflexion"]')), `8 ${lang} accueil : la section de jeux mène aux deux catégories`);
  ALL_ERR.push(...B.errors); B.w.close();
}

/* ====================================================================== 9. mouvement */
{
  const B = await boot('fr', 'jeux', { vt: true });
  B.click(B.$('#main .cc-jx-tuile[data-cat="d"] h2 a')); await sleep(80);
  const d1 = B.vts.slice(), h1 = B.w.location.hash;
  await B.go('jeux'); B.click(B.$('#main .cc-jx-tuile[data-cat="r"] h2 a')); await sleep(80);
  ok(d1[0] === 'jeux-d' && h1 === '#jeux-divertissement' && B.vts.includes('jeux-r') && B.w.location.hash === '#jeux-reflexion' && !B.d.documentElement.hasAttribute('data-vt') && B.d.activeElement === B.$('#main h1') && txt(B.$('#main h1')) === 'Jeux de réflexion',
    `9 transitions propres à chaque thème : ${[...new Set(B.vts)].join(', ')} (rebond, mise au point) ; focus sur le titre de la catégorie`);
  B.w.close();
  const R = await boot('fr', 'jeux', { vt: true, reduce: true });
  R.click(R.$('#main .cc-jx-tuile[data-cat="d"] h2 a')); await sleep(30);
  ok(!R.vts.length, `9 mouvement réduit : aucune View Transition au clic d'une tuile (${R.vts.length})`);
  R.w.close();
  const JC = rd('v3/jeux.css'), LC = rd('v3/lateral.css');
  const props = [...(JC + LC).matchAll(/@keyframes [\w-]+ \{([^@]*?)\}\s*(?=@|\.|$|\n)/g)].map(m => m[1]).join(' '), animated = [...props.matchAll(/([a-z-]+)\s*:/g)].map(m => m[1]);
  ok(animated.length && animated.every(p => /^(transform|opacity|stroke-dashoffset)$/.test(p)), `9 images clés : ${[...new Set(animated)].join(', ')} seulement`);
  ok(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*animation: none !important[\s\S]*view-transition-group\(jx-tuile\) \{ animation: none !important; \}/.test(JC) && /prefers-reduced-motion: reduce\) \{ :root\[data-lat\] \.v3 \.cc-lat \* \{ transition: none !important; \}/.test(LC),
    '9 animations des cartes, vignettes, tuiles et barre coupées sous prefers-reduced-motion');
  /* phase 5 : les vignettes s'animent dans leur propre fichier (images/v5/jeu-*.svg, boucle calme, coupée en mouvement réduit : qa/p5-jeux-check.mjs) ;
     plus d'animation au survol dans v3/jeux.css, et toujours aucune animation infinie dans les feuilles du site */
  ok(!/\.vg-(pop|gl|tr|fl|dr)\b/.test(JC) && !/infinite/.test(JC + LC), '9 plus d\'animation de vignette au survol dans la feuille (elle vit dans l\'image), aucune animation infinie');
}

/* ====================================================================== 10. CSS */
{
  const TOK = rd('v3/tokens.css'), defd = new Set([...TOK.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  const splitTop = sel => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } return out.concat(cur.trim()).filter(Boolean); };
  for (const f of ['v3/lateral.css', 'v3/jeux.css']) {
    const css = rd(f), outScope = [], colours = [];
    (function walk(list, media) {
      for (const r of list) {
        if (r.type === 4) { walk(r.cssRules, media + ' ' + r.media.mediaText); continue; }
        if (r.type === 12) { walk(r.cssRules, media); continue; }
        if (r.type !== 1) continue;
        for (const sel of splitTop(r.selectorText)) if (!/^(\.v3\b|:root\b|html\[data-vt)/.test(sel)) outScope.push(sel);
        if (!/print|forced-colors/.test(media)) for (let i = 0; i < r.style.length; i++) { const k = r.style[i], v = r.style.getPropertyValue(k); if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v)) colours.push(r.selectorText); }
      }
    })(cssom.parse(css).cssRules, '');
    const miss = [...new Set([...css.matchAll(/var\(\s*(--[\w-]+)\s*[,)]/g)].map(m => m[1]))].filter(v => !defd.has(v) && v !== '--n');
    ok(!outScope.length && !colours.length && !miss.length, `10 ${f} : règles sous .v3 / :root, aucune couleur hors jetons, jetons définis ${[...outScope, ...colours, ...miss].slice(0, 4).join(' | ')}`);
  }
  const LC = rd('v3/lateral.css'), COQ = rd('v3/coque.css'), JC = rd('v3/jeux.css');
  ok(/^\.v3 \.cc-lat \{ display: none; \}/m.test(LC) && /@media \(min-width: 768px\) \{[\s\S]*:root\[data-lat\] \.v3 \.cc-lat \{ position: fixed;/.test(LC) && /@media \(min-width: 768px\) and \(max-width: 1023px\) \{ \.v3 \.cc-lat__bascule \{ display: none; \} \}/.test(LC),
    '10 barre masquée sous 768 px ; fixe à gauche sous l\'en-tête à partir de 768 px ; bouton Replier seulement à partir de 1 024 px');
  ok(/:root\[data-lat\] :is\(#main, #foot\) \{ margin-inline-start: 72px; \}/.test(COQ) && /:root\[data-lat="plein"\] :is\(#main, #foot\) \{ margin-inline-start: var\(--w-nav\); \}/.test(COQ) && /inline-size: 72px;/.test(LC) && /:root\[data-lat="plein"\] \.v3 \.cc-lat \{ inline-size: var\(--w-nav\); \}/.test(LC),
    '10 contenu décalé dès le premier affichage (place réservée dans v3/coque.css : 72 px en rail, 248 px dépliée), même largeur pour la barre');
  ok(/\.v3 \.cc-lat__l a, \.v3 \.cc-lat__bascule \{[^}]*min-block-size: var\(--cible\)/.test(LC) && /:root\[data-lat="rail"\] \.v3 :is\(\.cc-lat__l a, \.cc-lat__bascule\) \{[^}]*inline-size: var\(--cible\)/.test(LC) && /\.cc-jx-index li a \{[^}]*min-block-size: var\(--cible\)/.test(JC) && /\.cc-p-jeux a \{[^}]*min-block-size: var\(--cible\)/.test(rd('v3/univers.css')),
    '10 cibles de 44 px : liens et bouton de la barre (rail : 44 × 44), index des jeux, listes de Pratiquer ; filtres et cartes : composants V3 (44 px)');
  ok(/:root\[data-lat\] \.v3 :is\(\.cc-barre-bas, \.cc-barre-bas__espace\) \{ display: none; \}/.test(LC), '10 tablette : le rail remplace la barre du bas hors de l\'accueil');
  /* 360 px : marque (≤ 6 em de 18 px) + recherche 44 + FR | EN (2 × 44 + 8) + menu 44 + 3 écarts de 4 + 2 gouttières ; l'affichage passe dans le tiroir */
  const gout = 16 + 0.02 * 360, need = 6 * 18 + 44 + (2 * 44 + 8) + 44 + 3 * 4 + 2 * gout;
  ok(need <= 360 && /max-inline-size: 6em;/.test(COQ), `10 360 px : en-tête ${need.toFixed(0)} px au plus (recherche en icône, affichage dans le tiroir), aucun débordement calculé ; grilles de jeux en une colonne`);
  ok(/\.cc-jx-tuile h2 a::after \{ content: ""; position: absolute; inset: 0;/.test(JC) && /\.cc-jx-tuile:focus-within \{ outline: var\(--focus-w\) solid var\(--focus\)/.test(JC), '10 tuile entière cliquable, focus visible sur toute la tuile');
}

/* ====================================================================== 11. poids */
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
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p3-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`11 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), heavier = [], gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length, P = prodOpener(opener) /* phase 4 */;
    const ref = r => /^jeux-/.test(r) ? 'jeux' : r;
    for (const r of [...ROUTES, 'jeux-detente', 'jeux-pedagogiques']) for (const l of ['fr', 'en']) { const b = before(ref(r), l), a = after(r, l); if (a > b * 1.03 && !prodOk(P, r, l, a) /* phase 4 : ou au plus +2 % qu'en production (141a0b3f) */ && !/^outil-/.test(r) && !/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */ /* partie 3 (P3-13) : pages d'outil au plus +8 % par rapport à d248be2, qa/p3-outils-check.mjs ; contrôle adapté */) heavier.push(`${r} ${l} +${((a - b) / b * 100).toFixed(1)} %`); }
    ok(!heavier.length, `11 aucune des ${ROUTES.length + 2} routes plus lourde à l'ouverture de plus de 3 % qu'à ${BASE} (FR et EN, gzip 9 ; catégories comparées à #jeux) ${heavier.slice(0, 6).join(', ')}`);
    const row = (r, b) => ['fr', 'en'].map(l => `${l.toUpperCase()} ${before(b || r, l)} → ${after(r, l)} (${((after(r, l) - before(b || r, l)) / before(b || r, l) * 100).toFixed(1)} %)`).join(' ; ');
    ok(['fr', 'en'].every(l => after('accueil', l) <= before('accueil', l) * 1.01 || prodOk(P, 'accueil', l, after('accueil', l)) /* phase 4 : ou au plus +6 Ko qu'en production (P4-06) */) /* partie 4 : trois jeux (6 balises, 3 entrées de catalogue), accueil au plus +1 % ; budget de la partie 4 dans qa/p3-jeux-check.mjs § 7 (contrôle adapté) */, `11 accueil au plus +1 % : ${row('accueil')}`);
    const L = gz('v3/lateral.js') + gz('v3/lateral.css');
    note(`11 barre latérale, chargée après l'affichage (hors accueil) : v3/lateral.js ${gz('v3/lateral.js')} o + v3/lateral.css ${gz('v3/lateral.css')} o = ${L} o gzip`);
    for (const r of ['a-propos', 'outils', 'article-reperer-phishing', 'jeu-morpion', 'jeu-phishing', 'pratiquer']) note(`11 ${r} : ${row(r)} ; avec la barre (après affichage) FR +${((after(r, 'fr') + L - before(r, 'fr')) / before(r, 'fr') * 100).toFixed(1)} %`);
    note(`11 #jeux : ${row('jeux')} ; #jeux-divertissement : ${row('jeux-divertissement', 'jeux')} ; v3/jeux.js ${gz('v3/jeux.js')} o, v3/jeux.css ${gz('v3/jeux.css')} o`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 12. statique, erreurs, stockage */
{
  const bad = [];
  for (const l of ['fr', 'en']) for (const p of ['jeux', 'jeux-divertissement', 'jeux-reflexion']) {
    const F = `${l}/${p}/index.html`;
    if (!fs.existsSync(path.join(ROOT, F))) { bad.push(F + ' absente'); continue; }
    const S = rd(F), e = new JSDOM(S).window.document, scripts = [...e.querySelectorAll('script')].filter(s => !/theme\.js\?v=/.test(s.getAttribute('src') || '') && s.type !== 'application/ld+json');
    const n = e.querySelectorAll('main .cc-jx-grille > li').length, P6 = fs.existsSync(path.join(ROOT, l, 'jeu-maison', 'index.html'));
    if (e.documentElement.dataset.univers !== 'pratiquer' || e.querySelectorAll('main h1').length !== 1 || scripts.length || !/v3\/jeux\.css/.test(S) || e.querySelector('main button')
      || (p === 'jeux' ? e.querySelectorAll('main .cc-jx-tuile').length !== 2 || e.querySelectorAll('main .cc-jx-index li').length !== (P6 ? 22 : 21) : n !== (p === 'jeux-divertissement' ? 13 : P6 ? 9 : 8))   /* phase 6 : 22 jeux, 9 de réflexion, dès que le Maître a régénéré les pages statiques (fr/jeu-maison/ présent) */
      || e.querySelectorAll('.cc-barre-bas__l').length !== 5) bad.push(F);
  }
  const sm = rd('sitemap.xml');
  ok(!bad.length && ['fr', 'en'].every(l => ['jeux', 'jeux-divertissement', 'jeux-reflexion'].every(p => sm.includes(`/${l}/${p}/`))), `12 pages statiques : jeux/, jeux-divertissement/, jeux-reflexion/ lisibles sans JS (tuiles, index, cartes), plan du site ${bad.join(', ')}`);
}
ok(!ALL_ERR.length, `12 aucune erreur JS (FR, EN, toutes les routes parcourues) ${ALL_ERR.slice(0, 3).join(' | ')}`);
{
  const B = await boot('fr', 'accueil');
  for (const r of ['outils', 'jeux', 'jeux-reflexion', 'jeu-morpion']) await B.go(r);
  B.click(B.$('#lat .cc-lat__bascule')); await sleep(20);
  const keys = Object.keys(B.w.localStorage), described = [...rd('pro.js').matchAll(/'(cyber-[\w-]+)':/g)].map(m => m[1]);
  ok(keys.every(k => described.includes(k)) && !B.net.some(u => !u.startsWith('local ')), `12 clés écrites (${keys.join(', ')}) toutes décrites, aucune requête hors du site`);
  B.w.close();
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
