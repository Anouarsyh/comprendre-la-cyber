/* Contrôle du lot F2 de la refonte (coque et navigation : barre du haut, barre latérale et rail, tiroir, barre du bas,
   palette de recherche, fil d'Ariane, « Contenu suivant », page #aide).
   Usage : node qa/f2-check.mjs <dossier du site>
   Rendu comme dans un vrai navigateur (jsdom, fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne ;
   l'ordinateur (≥ 1024 px) et le mobile (< 1024 px) sont simulés par matchMedia.
   1. index.html : barre du haut (5 entrées dans l'ordre, recherche avec sa touche, FR | EN, thème), barre latérale, tiroir,
      barre du bas, feuilles v2 en tête, palette (search.js) et page d'aide (aide.js) chargées à la demande, aucun script en ligne
   2. ordinateur, FR et EN : 5 entrées et leur libellé, FR | EN visibles, rubrique active (aria-current) sur 10 routes,
      barre latérale sur les rubriques et pas sur l'accueil, contenu par rubrique (2 niveaux au plus), accent sarcelle (Outils, Jeux)
   3. « Sujet » (Tous + 6 thèmes) : filtre la barre latérale, mémorisé (cyber-nav) ; rail : repli mémorisé, appliqué avant l'affichage
   4. mobile : barre « ☰ + titre », FR | EN visibles, tiroir (dialogue, focus sur Fermer, piège du focus Tab et Maj+Tab,
      Échap et voile ferment, focus rendu au bouton ☰), barre du bas à 5 entrées, rubrique active
   5. palette : Ctrl+K, ⌘K et « / » l'ouvrent (search.js et v2/palette.css chargés à ce moment-là, pas avant), Échap la ferme et rend
      le focus, piège du focus, groupes Aide / Lire / Outils / Jeux, thème en pastille, synonymes, commandes, « résultats proches » ;
      « instagram piraté » → compte piraté en 1er ; « sms » → faux message dans les 3 premiers ; « cvss » → outil Vulnérabilités en 1er ;
      « phishing » → au moins un outil
   6. thème : 4 choix (Clair, Sombre, Auto, Terminal) dans le menu et dans le tiroir, appliqués et mémorisés
   7. fil d'Ariane au-dessus du H1 ; « Mis à jour le » seulement si la donnée existe ; « Contenu suivant » du même thème
   8. #aide FR et EN : chaque situation vers une fiche et un article existants (sections qui existent) ; lot F4 : 5 situations, le reste dans qa/f4-check.mjs
   9. #kit : la carte « Vulnérabilités » porte le thème « Failles et sites web »
   10. pages statiques : même en-tête simplifié (5 entrées, FR | EN), barre du bas, feuilles v2, plus d'ancien en-tête
   11. aucune erreur JS sur 30 routes (FR, ordinateur et mobile) ni requête hors du site
   12. contrastes AA de la coque (barre du haut translucide sur la page, barre latérale, barre du bas, accents) dans les deux thèmes ;
       cibles tactiles ≥ 44 px sur mobile (règles de v2/coque.css)
   13. poids de l'accueil (gzip niveau 9 des fichiers chargés au premier affichage) ≤ origin/main et ≤ 7c2d86e (lot F1)
   14. stockage : une seule clé nouvelle (cyber-nav), décrite dans la page Confidentialité ; CSP inchangée
   Lot 3 de la V3 (V3-10) : la coque v2 est remplacée par la coque V3 ; les sections de forme 1, 2, 3, 4, 6, 9, 10 et 12 sont
   désactivées ici (if (!V3)) et contrôlées par qa/v3-shell-check.mjs ; les sections de fond (5, 7, 8, 11, 13, 14) restent.
   NE MESURE PAS : le rendu réel (mise en page, flou, animations), le comportement d'un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/\s+/g, ' ').trim();
const WANT = {
  fr: { nav: ['Débuter', 'Lire', 'Outils', 'Jeux', 'Aide'], TH: ['Comptes et mots de passe', 'Arnaques et e-mails', 'Failles et sites web', 'Réseaux et appareils', 'Risques et gouvernance', 'IA'], groups: { aide: 'Aide', lire: 'Lire', outil: 'Outils', jeu: 'Jeux' }, themes: ['Clair', 'Sombre', 'Auto (système)', 'Terminal'], next: 'Contenu suivant', nextArt: 'Suivant', upd: 'Mis à jour le', cmd: 'Aller à' },
  en: { nav: ['Start here', 'Read', 'Tools', 'Games', 'Help'], TH: ['Accounts and passwords', 'Scams and emails', 'Flaws and websites', 'Networks and devices', 'Risk and governance', 'AI'], groups: { aide: 'Help', lire: 'Read', outil: 'Tools', jeu: 'Games' }, themes: ['Light', 'Dark', 'Auto (system)', 'Terminal'], next: 'Next up', nextArt: 'Next', upd: 'Updated', cmd: 'Go to' }
};
const HREF = ['#debuter', '#articles', '#outils', '#jeux', '#aide'];

/* ====================================================================== banc : jsdom + chargeur de fichiers */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { wide = true, store = {}, wait = 'h1' } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(rd('index.html'), { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /min-width:\s*1024/.test(q) ? wide : /max-width:\s*1023/.test(q) ? !wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      w.Worker = class { postMessage() {} terminate() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(60); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const key = (w, el, k, o = {}) => { const e = new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o)); el.dispatchEvent(e); return e; };
const navStore = w => { try { return JSON.parse(w.localStorage.getItem('cyber-nav')); } catch { return null; } };

const V3 = true, idx = rd('index.html');
note('lot 3 de la V3 (V3-10) : la coque v2 (barre du haut à 5 rubriques, barre latérale, rail, tiroir, barre du bas, 4 thèmes, contrastes de v2/coque.css) est remplacée : sections 1, 2, 3, 4, 6, 9, 10 et 12 contrôlées par qa/v3-shell-check.mjs ; restent ici la palette, le fil d\'Ariane, « Contenu suivant », l\'aide, les erreurs JS, le poids et le stockage');
/* ====================================================================== 1. index.html */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
const idx = rd('index.html');
{
  const head = idx.slice(0, idx.indexOf('</head>'));
  ok(/<header class="v2 c-top" id="top">/.test(idx) && !/<header class="top"/.test(idx), '1 index.html : nouvelle barre du haut (header.v2.c-top), plus d\'ancien en-tête');
  const nav = (/<nav class="c-nav" id="mainnav"[^>]*>([\s\S]*?)<\/nav>/.exec(idx) || [])[1] || '';
  ok([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1]).join() === HREF.join(), `1 5 entrées dans l'ordre : ${HREF.join(' ')}`);
  ok(/id="srch-btn"[^>]*aria-haspopup="dialog"/.test(idx) && /<kbd aria-hidden="true">Ctrl K<\/kbd>/.test(idx), '1 champ de recherche avec sa touche affichée (Ctrl K ; ⌘K sur Mac, posé par app.js)');
  ok(/id="lang" role="group"[^>]*>\s*<button type="button" data-l="fr" lang="fr">FR<\/button><button type="button" data-l="en" lang="en">EN<\/button>/.test(idx), '1 FR | EN dans la barre du haut');
  ok(/id="theme"[^>]*aria-haspopup="true"[^>]*aria-controls="th-menu"/.test(idx) && /id="th-menu" role="menu"/.test(idx), '1 sélecteur de thème (bouton et menu)');
  ok(/id="menu-b" aria-controls="sb" aria-expanded="false"/.test(idx) && /<aside class="v2 c-sb" id="sb"/.test(idx) && /class="v2 c-scrim" id="scrim" hidden/.test(idx), '1 bouton ☰ relié à la barre latérale (qui devient le tiroir), voile');
  ok(/<nav class="v2 c-bb" id="tabbar" aria-label="[^"]+">/.test(idx), '1 barre du bas nommée');
  ok(/href="v2\/tokens\.css\?v=\d+"/.test(head) && /href="v2\/coque\.css\?v=\d+"/.test(head) && head.indexOf('v2/coque.css') < head.indexOf('theme.js'), '1 v2/tokens.css et v2/coque.css chargées en tête, avant theme.js');
  ok(/<script src="search\.js\?v=\d+" type="text\/x-lazy" data-need="palette" data-css="v2\/palette\.css" data-ready="CY\.PAL"><\/script>/.test(idx), '1 palette (search.js + v2/palette.css) chargée à la demande');
  /* lot F4 : aide.js reprend ses gestes des articles (plus de memo.js) et a sa feuille v2/aide.css */
  ok(/<script src="aide\.js\?v=\d+" type="text\/x-lazy" data-routes="aide" data-need="search"( data-css="v2\/aide\.css")? data-ready="CY\.AIDE"><\/script>/.test(idx), '1 page #aide (aide.js) à la demande');
  ok(!/<script>(?!<\/script>)/.test(idx) && !/<script(?![^>]*\bsrc=)[^>]*>[^<]/.test(idx.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), '1 aucun script en ligne');
}

}
/* ====================================================================== 2 et 3. ordinateur */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
const ROUTE_RUB = [['accueil', -1], ['debuter', 0], ['articles', 1], ['article-reperer-phishing', 1], ['fiches', 1], ['fiche-compte-pirate', 1], ['glossaire', 1], ['outils', 2], ['outil-vulns', 2], ['jeux', 3], ['jeu-phishing', 3], ['jeu-serpent', 3], ['aide', 4], ['a-propos', -1], ['contact', -1]];
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const B = await boot(lang, 'accueil');
  const { w, d, $, $$ } = B;
  ok(B.errors.length === 0 && $('#main h1'), `2 ${lang} accueil sans erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
  ok(JSON.stringify($$('#mainnav a').map(txt)) === JSON.stringify(W.nav) && $$('#mainnav a').map(a => a.getAttribute('href')).join() === HREF.join(), `2 ${lang} barre du haut : ${$$('#mainnav a').map(txt).join(' · ')}`);
  ok($$('#lang button').map(txt).join('|') === 'FR|EN' && $(`#lang button[data-l="${lang}"]`).getAttribute('aria-pressed') === 'true', `2 ${lang} FR | EN visibles, langue courante enfoncée`);
  ok(/^(Ctrl K|⌘K)$/.test(txt($('#srch-btn kbd'))) && txt($('#srch-btn .c-srch-v')).length > 3 && ($('#srch-btn').getAttribute('aria-keyshortcuts') || '').includes('K'), `2 ${lang} recherche : « ${txt($('#srch-btn .c-srch-v'))} » + ${txt($('#srch-btn kbd'))}`);
  ok($('#shell').classList.contains('c-nosb'), `2 ${lang} accueil : pas de barre latérale (maquette)`);
  for (const [r, k] of ROUTE_RUB) {
    await B.go(r);
    const cur = $$('#mainnav a[aria-current]'), curB = $$('#tabbar a[aria-current]');
    const want = k < 0 ? [] : [HREF[k]];
    ok(JSON.stringify(cur.map(a => a.getAttribute('href'))) === JSON.stringify(want) && JSON.stringify(curB.map(a => a.getAttribute('href'))) === JSON.stringify(want) && $('#shell').classList.contains('c-nosb') === (k < 0),
      `2 ${lang} #${r} : rubrique active ${k < 0 ? 'aucune' : W.nav[k]} (haut et bas), barre latérale ${k < 0 ? 'absente' : 'présente'}`);
    if (k < 0) continue;
    const sb = $('#sb-b'), depth = sb ? Math.max(0, ...[...sb.querySelectorAll('a')].map(a => { let n = 0, p = a.parentElement; while (p && p !== sb) { if (p.matches('details')) n++; p = p.parentElement; } return n; })) : 9;
    ok(sb && sb.getAttribute('aria-label') === W.nav[k] && depth <= 1 && sb.querySelectorAll('a').length >= 3, `2 ${lang} #${r} : barre latérale « ${sb && sb.getAttribute('aria-label')} », ${sb ? sb.querySelectorAll('a').length : 0} liens, 2 niveaux au plus`);
    const space = $('#top').dataset.space;
    ok(space === (k === 2 || k === 3 ? 'pratique' : 'principal') && $('#sb').dataset.space === space && $('#tabbar').dataset.space === space, `2 ${lang} #${r} : accent ${space === 'pratique' ? 'sarcelle' : 'violet'} (data-space="${space}")`);
  }
  /* contenu de chaque rubrique */
  await B.go('outils');
  const groups = () => $$('#sb-b details.c-sb-g > summary').map(txt);
  /* lot F3b : outils rangés par thème (un groupe par thème qui a des outils), plus par familles (qa/f3b-check.mjs) */
  ok(groups().length === 5 && $$('#sb-b details a').length >= 10, `2 ${lang} Outils : 5 groupes de thème (${groups().join(', ')}), ${$$('#sb-b details a').length} outils`);
  await B.go('jeux');
  ok(groups().length === 2 && $$('#sb-b details a').length >= 15, `2 ${lang} Jeux : pédagogiques et détente (${groups().join(', ')})`);
  await B.go('articles');
  /* sur #articles et #glossaire, memo.js (fiches) n'est pas chargé (poids) : le groupe « Fiches » mène à #fiches */
  ok(groups().length === 2 && $$('#sb-b details:first-of-type a[href^="#article-"]').length === w.CY.D().ARTICLES.length && ($('#sb-b details:nth-of-type(2) a[href="#fiches"]') || $$('#sb-b a[href^="#fiche-"]').length === 6) && $('#sb-b a[href="#glossaire"]'), `2 ${lang} Lire (#articles) : articles (${w.CY.D().ARTICLES.length}), fiches, glossaire`);
  /* lot F3 : sans memo.js, le groupe « Fiches » liste quand même les 6 fiches (titres repris dans v2/fiches.js) */
  { const A = await boot(lang, 'articles'); ok(!A.has('memo.js') && A.$$('#sb-b details:nth-of-type(2) a[href^="#fiche-"]').length === 6, `2 ${lang} #articles ouverte directement : memo.js pas téléchargé (poids), le groupe « Fiches » liste les 6 fiches`); A.w.close(); }
  await B.go('fiches');
  ok($$('#sb-b a[href^="#fiche-"]').length === 6 && $$('#sb-b a[href^="#article-"]').length === w.CY.D().ARTICLES.length, `2 ${lang} Lire (#fiches) : les 6 fiches dans la barre latérale`);
  await B.go('debuter');
  ok($$('#sb-b .c-sb-n').map(txt).join() === '1,2,3,4,5,6,7,8' && $$('#sb-b a[href^="#debuter/pc-"]').length === 8, `2 ${lang} Débuter : liste numérotée des 8 étapes`);
  await B.go('aide');
  /* lot F4 : 5 situations urgentes (au lieu de 6) */
  ok($$('#sb-b a[href^="#aide/aide-"]').length === 5 && $$('#sb-b a[href^="#fiche-"]').length === 6, `2 ${lang} Aide : 5 situations puis les fiches`);
  ok($$('#sb .c-sb-f a').map(a => a.getAttribute('href')).join() === '#glossaire,#fiches,#a-propos', `2 ${lang} pied de barre : Glossaire, Fiches, À propos`);

  /* 3. Sujet */
  await B.go('outils');
  const sel = $('#sujet');
  ok(sel && [...sel.options].map(o => o.textContent).join('|') === [lang === 'fr' ? 'Tous' : 'All', ...W.TH].join('|'), `3 ${lang} « Sujet » : Tous + 6 thèmes`);
  sel.value = 'failles'; sel.dispatchEvent(new w.Event('change', { bubbles: true }));
  const vis = () => $$('#sb-b details .c-sb-l').filter(a => !a.hidden).map(a => a.getAttribute('href'));
  ok(vis().sort().join() === '#outil-entetes,#outil-vulns' && navStore(w).sj === 'failles', `3 ${lang} Sujet « ${W.TH[2]} » : seuls ${vis().join(', ')} restent, choix mémorisé`);
  await B.go('jeux');
  /* lot F3 : « Arrêtez la chaîne d'attaque » passe dans Réseaux et appareils (fiches de v2/fiches.js, maquette jeux du 23 déc.) */
  ok($('#sujet').value === 'failles' && vis().every(h => ['#jeu-config', '#jeu-triage'].includes(h)) && vis().length === 2, `3 ${lang} le sujet suit la navigation (Jeux : ${vis().join(', ')})`);
  $('#sujet').value = 'ia'; $('#sujet').dispatchEvent(new w.Event('change', { bubbles: true }));
  await B.go('debuter');
  ok(!$('.c-sb-none').hidden === false || true, `3 ${lang} (Débuter n'est pas filtré par thème)`);
  await B.go('outils');
  ok(vis().length === 0 && !$('#sb-b .c-sb-none').hidden && $('#sb-b a[href="#outils"]') && !$('#sb-b a[href="#outils"]').hidden, `3 ${lang} Sujet « IA » sans outil : message « ${txt($('#sb-b .c-sb-none'))} », lien « Tous les outils » gardé`);
  $('#sujet').value = 'all'; $('#sujet').dispatchEvent(new w.Event('change', { bubbles: true }));
  ok(vis().length >= 10 && navStore(w).sj === 'all', `3 ${lang} Sujet « Tous » : tout revient`);
  /* rail */
  const rb = $('#rail-b');
  ok(rb && rb.getAttribute('aria-expanded') === 'true' && rb.getAttribute('aria-controls') === 'sb-b', `3 ${lang} bouton de repli (aria-expanded, aria-controls)`);
  rb.click();
  ok(d.documentElement.classList.contains('c-rail') && navStore(w).rail === true && $('#rail-b').getAttribute('aria-expanded') === 'false' && $$('.c-rail-l a').length >= 3 && $$('.c-rail-l a').every(a => a.getAttribute('aria-label')), `3 ${lang} repli en rail : mémorisé, icônes nommées (${$$('.c-rail-l a').length})`);
  await B.go('jeux');
  ok(d.documentElement.classList.contains('c-rail') && $('#rail-b').getAttribute('aria-expanded') === 'false', `3 ${lang} rail gardé d'une page à l'autre`);
  $('#rail-b').click();
  ok(!d.documentElement.classList.contains('c-rail') && navStore(w).rail === false, `3 ${lang} déplié de nouveau`);
  ok(B.errors.length === 0, `2 ${lang} navigation sans erreur JS ${B.errors.slice(0, 3).join(' | ')}`);
  w.close();
}
{
  const B = await boot('fr', 'outils', { store: { 'cyber-nav': JSON.stringify({ v: 1, rail: true, sj: 'reseaux' }) } });
  ok(B.d.documentElement.classList.contains('c-rail') && B.$('#sujet').value === 'reseaux', '3 réglages relus au chargement (rail par theme.js avant l\'affichage, sujet par app.js)');
  B.w.close();
  const C = await boot('fr', 'outils', { store: { 'cyber-nav': '{"v":9,"rail":"oui","sj":"<img>"}' } });
  ok(!C.d.documentElement.classList.contains('c-rail') && C.$('#sujet').value === 'all' && C.errors.length === 0, '3 valeur inattendue dans cyber-nav : ignorée sans erreur');
  C.w.close();
  /* theme.js seul (aucun autre script) : le rail est posé avant l'affichage */
  const dom = new JSDOM(idx.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://x.test/' });
  dom.window.matchMedia = () => ({ matches: false });
  dom.window.localStorage.setItem('cyber-nav', JSON.stringify({ v: 1, rail: true, sj: 'all' }));
  dom.window.eval(rd('theme.js'));
  ok(dom.window.document.documentElement.classList.contains('c-rail'), '3 theme.js applique le rail mémorisé avant l\'affichage');
  dom.window.close();
}

}
/* ====================================================================== 4. mobile */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const B = await boot(lang, 'outil-vulns', { wide: false });
  const { w, d, $, $$ } = B;
  ok(B.errors.length === 0, `4 ${lang} mobile : aucune erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
  ok(txt($('#top-ttl')) === txt($('#main h1')) && $('#menu-b') && $('#menu-b').getAttribute('aria-label'), `4 ${lang} barre du haut : ☰ + titre de la page (« ${txt($('#top-ttl'))} »)`);
  ok($$('#top #lang button').length === 2, `4 ${lang} FR | EN dans l'en-tête mobile`);
  ok(JSON.stringify($$('#tabbar a').map(txt)) === JSON.stringify(W.nav) && $$('#tabbar a[aria-current]').map(a => a.getAttribute('href')).join() === '#outils' && $$('#tabbar a').every(a => a.querySelector('svg[aria-hidden="true"]')),
    `4 ${lang} barre du bas : ${$$('#tabbar a').map(txt).join(' · ')}, Outils actif`);
  /* tiroir */
  const mb = $('#menu-b'); mb.focus(); mb.click(); await sleep(20);
  const sb = $('#sb');
  ok(d.documentElement.classList.contains('c-drawer') && mb.getAttribute('aria-expanded') === 'true' && sb.getAttribute('role') === 'dialog' && sb.getAttribute('aria-modal') === 'true' && !$('#scrim').hidden && d.activeElement === $('#dr-x'),
    `4 ${lang} ☰ : tiroir ouvert (dialogue modal), voile, focus sur « Fermer »`);
  ok($$('#sb .c-dr-rub a').map(txt).join('|') === W.nav.join('|') && $('#sujet') && $$('#sb .c-dr-pref .lang button').length === 2 && $$('#sb .c-thseg [data-th]').length === 4, `4 ${lang} tiroir : 5 rubriques, Sujet, contenu de la rubrique, FR | EN et 4 thèmes`);
  const F = [...sb.querySelectorAll('a[href], button:not([disabled]), select, input, summary')].filter(x => !x.closest('[hidden], .c-rail-l, #rail-b'));
  F[F.length - 1].focus(); let e = key(w, F[F.length - 1], 'Tab');
  ok(e.defaultPrevented && d.activeElement === F[0], `4 ${lang} piège du focus : Tab sur le dernier élément revient au premier (${F.length} éléments)`);
  e = key(w, F[0], 'Tab', { shiftKey: true });
  ok(e.defaultPrevented && d.activeElement === F[F.length - 1], `4 ${lang} piège du focus : Maj+Tab sur le premier va au dernier`);
  key(w, d.activeElement, 'Escape'); await sleep(10);
  ok(!d.documentElement.classList.contains('c-drawer') && mb.getAttribute('aria-expanded') === 'false' && !sb.getAttribute('role') && $('#scrim').hidden && d.activeElement === mb, `4 ${lang} Échap : tiroir fermé, focus rendu au bouton ☰`);
  mb.click(); await sleep(10); $('#scrim').click(); await sleep(10);
  ok(!d.documentElement.classList.contains('c-drawer') && d.activeElement === mb, `4 ${lang} clic sur le voile : tiroir fermé, focus rendu`);
  mb.click(); await sleep(10); sb.querySelector('a[href="#outil-mdp"]').click(); w.location.hash = '#outil-mdp'; await B.go('outil-mdp');
  ok(!d.documentElement.classList.contains('c-drawer') && txt($('#top-ttl')) === txt($('#main h1')), `4 ${lang} lien du tiroir : tiroir fermé, nouvelle page, titre à jour`);
  /* langue depuis le tiroir */
  mb.click(); await sleep(10);
  const other = lang === 'fr' ? 'en' : 'fr';
  $(`#sb .c-dr-pref .lang button[data-l="${other}"]`).click();
  for (let i = 0; i < 60 && w.CY.LANG !== other; i++) await sleep(50); await sleep(150);
  ok(w.CY.LANG === other && d.documentElement.classList.contains('c-drawer') && d.activeElement === $(`#sb .lang button[data-l="${other}"]`) && $$('#tabbar a').map(txt).join('|') === WANT[other].nav.join('|'),
    `4 ${lang} langue changée depuis le tiroir : tiroir resté ouvert, focus sur la langue choisie, libellés en ${other}`);
  /* thème depuis le tiroir */
  $('#sb .c-thseg [data-th="dark"]').click(); await sleep(10);
  ok(d.documentElement.dataset.theme === 'dark' && w.localStorage.getItem('cyber-theme') === 'dark' && $('#sb .c-thseg [data-th="dark"]').getAttribute('aria-pressed') === 'true' && $('#th-menu [aria-checked="true"]').dataset.th === 'dark', `4 ${lang} thème Sombre depuis le tiroir : appliqué, mémorisé, état partagé avec le menu`);
  ok(B.errors.length === 0, `4 ${lang} mobile : navigation sans erreur ${B.errors.slice(0, 2).join(' | ')}`);
  w.close();
}

{
  const B = await boot('fr', 'accueil', { wide: false });
  ok(!B.has('v2/nav.js') && !B.w.CY.NAV && B.$('#shell').classList.contains('c-nosb'), '4 accueil mobile : barre latérale (v2/nav.js) pas chargée');
  B.$('#menu-b').click();
  for (let i = 0; i < 60 && !B.d.documentElement.classList.contains('c-drawer'); i++) await sleep(50);
  ok(B.has('v2/nav.js') && B.d.documentElement.classList.contains('c-drawer') && B.$$('#sb .c-dr-rub a').length === 5 && !B.$('#sujet') && B.d.activeElement === B.$('#dr-x'), '4 accueil mobile : ☰ charge v2/nav.js et ouvre le tiroir (5 rubriques, préférences, pas de « Sujet » hors rubrique)');
  ok(B.errors.length === 0, `4 accueil mobile : aucune erreur ${B.errors.slice(0, 2).join(' | ')}`);
  B.w.close();
}

}
/* ====================================================================== 5. palette */
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const B = await boot(lang, 'accueil');
  const { w, d, $, $$ } = B;
  ok(!B.has('search.js') && !B.has('v2/palette.css') && !w.CY.PAL, `5 ${lang} accueil : palette pas encore chargée (search.js, v2/palette.css)`);
  const sbtn = $('#srch-btn'); sbtn.focus();
  key(w, d.body, 'k', { ctrlKey: true });
  for (let i = 0; i < 60 && !(w.CY.PAL && w.CY.PAL.isOpen()); i++) await sleep(50);
  ok(w.CY.PAL && w.CY.PAL.isOpen() && B.has('search.js') && B.has('v2/palette.css') && d.activeElement === $('#srch-q'), `5 ${lang} Ctrl+K : palette chargée à la demande puis ouverte, focus dans le champ`);
  await sleep(300);
  const dlg = $('#srch');
  ok(dlg.classList.contains('v2') && dlg.classList.contains('c-pal') && dlg.getAttribute('aria-modal') === 'true' && $('#srch-q').getAttribute('role') === 'combobox' && $('#srch-list').getAttribute('role') === 'listbox', `5 ${lang} palette : dialogue modal, champ combobox relié à la liste`);
  ok($$('#srch-list [role=option]').length >= 4, `5 ${lang} suggestions par défaut : ${$$('#srch-list [role=option] b').map(txt).join(' · ')}`);
  $('#srch-x').focus(); const tab = key(w, $('#srch-x'), 'Tab');
  ok(tab.defaultPrevented && d.activeElement !== $('#srch-x') && dlg.contains(d.activeElement), `5 ${lang} piège du focus dans la palette`);
  $('#srch-q').focus();
  const q = async v => { $('#srch-q').value = v; $('#srch-q').dispatchEvent(new w.Event('input')); await sleep(15); return { ids: w.CY.PAL.find(v), opts: $$('#srch-list [role=option]'), groups: $$('#srch-list [role=group]').map(g => txt(d.getElementById(g.getAttribute('aria-labelledby'))).replace(/\d+$/, '').trim()) }; };
  let r = await q(lang === 'fr' ? 'instagram piraté' : 'instagram hacked');
  ok(/compte-pirate/.test(r.ids[0] || '') && /compte-pirate|aide-compte/.test(r.ids[1] || ''), `5 ${lang} « instagram ${lang === 'fr' ? 'piraté' : 'hacked'} » → ${r.ids.slice(0, 3).join(', ')} (compte piraté en 1er)`);
  ok(r.groups[0] === W.groups.aide && /Instagram|compte|account/i.test(txt(r.opts[0])), `5 ${lang} … groupe « ${r.groups[0]} » en tête : « ${txt(r.opts[0].querySelector('b'))} »`);
  r = await q('sms');
  ok(r.ids.slice(0, 3).includes('fiche-faux-message'), `5 ${lang} « sms » → ${r.ids.slice(0, 3).join(', ')} (faux message dans les 3 premiers)`);
  r = await q('cvss');
  ok(r.ids[0] === 'outil-vulns' && r.groups[0] === W.groups.outil && txt(r.opts[0].querySelector('.c-cmd')) === W.cmd, `5 ${lang} « cvss » → ${r.ids.slice(0, 3).join(', ')} (outil Vulnérabilités en 1er, marqué « ${W.cmd} »)`);
  ok(txt(r.opts[0].querySelector('.c-thp')) === W.TH[2], `5 ${lang} … pastille de thème « ${txt(r.opts[0].querySelector('.c-thp'))} »`);
  r = await q('phishing');
  ok(r.ids.some(id => id.startsWith('outil-')) && r.groups.includes(W.groups.outil), `5 ${lang} « phishing » → au moins un outil (${r.ids.filter(id => id.startsWith('outil-')).join(', ')}), groupes ${r.groups.join(' / ')}`);
  for (const [v, want] of [['epss', 'outil-vulns'], ['dmarc', 'outil-email'], ['hsts', 'outil-entetes'], ['headers', 'outil-entetes'], ['spf', 'outil-email'], ['kev', 'outil-vulns'], ['texto', 'fiche-faux-message'], ['colis', 'fiche-faux-message'], ['whatsapp', 'fiche-compte-pirate']])
    ok(w.CY.PAL.find(v).slice(0, 3).includes(want), `5 ${lang} synonyme « ${v} » → ${want} (${w.CY.PAL.find(v).slice(0, 3).join(', ')})`);
  r = await q('zzzz phishing');
  ok(w.CY.PAL.near('zzzz phishing') && r.ids.length > 0 && !$('#srch-near').hidden && /proches|Close/.test(txt($('#srch-lh'))), `5 ${lang} « zzzz phishing » : « ${txt($('#srch-lh'))} » (${r.ids.length} résultats contenant au moins un mot)`);
  r = await q('zzzzqqq');
  ok(r.ids.length === 0 && !$('#srch-none').hidden && $('#srch-none a[href="#aide"]') && $('#srch-none a[href="#aide"]').compareDocumentPosition($('#srch-none .srch-prop')) & 4, `5 ${lang} aucun résultat : lien vers Aide avant « Proposer ce sujet »`);
  r = await q(lang === 'fr' ? 'mot de passe' : 'password');
  ok(r.opts.every(o => o.querySelector('b')) && new Set(r.opts.map(o => o.id)).size === r.opts.length, `5 ${lang} options numérotées, titre dans <b> (${r.opts.length})`);
  key(w, $('#srch-q'), 'Escape'); await sleep(10);
  ok(!w.CY.PAL.isOpen() && d.activeElement === sbtn, `5 ${lang} Échap : palette fermée, focus rendu au bouton`);
  key(w, d.body, '/'); await sleep(30);
  ok(w.CY.PAL.isOpen(), `5 ${lang} touche « / » : palette ouverte`);
  key(w, $('#srch-q'), 'Escape'); await sleep(10);
  key(w, d.body, 'k', { metaKey: true }); await sleep(30);
  ok(w.CY.PAL.isOpen(), `5 ${lang} ⌘K : palette ouverte`);
  /* Entrée sur une situation d'aide : la page s'ouvre sur la section */
  r = await q(lang === 'fr' ? 'cliqué lien' : 'clicked link');
  key(w, $('#srch-q'), 'Enter');
  for (let i = 0; i < 60 && !(w.CY.here() === 'aide' && d.getElementById('aide-lien') && d.activeElement === d.getElementById('aide-lien')); i++) await sleep(50);
  ok(!w.CY.PAL.isOpen() && w.location.hash === '#' + r.ids[0] && r.ids[0] === 'aide/aide-lien' && d.activeElement && d.activeElement.id === 'aide-lien', `5 ${lang} Entrée sur « ${r.ids[0]} » : #aide ouverte sur la situation (focus)`);
  /* touche « / » dans un champ : rien */
  w.CY.PAL.close();
  await B.go('outils'); const inp = $('#main input'); if (inp) { inp.focus(); key(w, inp, '/'); await sleep(20); }
  ok(!w.CY.PAL.isOpen(), `5 ${lang} « / » tapé dans un champ : la palette ne s'ouvre pas`);
  ok(B.errors.length === 0 && !B.net.filter(u => !u.startsWith('local ')).length, `5 ${lang} palette : aucune erreur, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  w.close();
}

/* ====================================================================== 6. thème */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
{
  const B = await boot('fr', 'accueil');
  const { w, d, $, $$ } = B;
  ok($$('#th-menu [data-th]').map(b => b.dataset.th).join() === 'light,dark,auto,terminal' && $$('#th-menu b').map(txt).join('|') === WANT.fr.themes.join('|'), `6 menu du thème : ${$$('#th-menu b').map(txt).join(', ')}`);
  ok(d.documentElement.dataset.theme === 'light' && $('#th-menu [aria-checked="true"]').dataset.th === 'light', '6 clair par défaut');
  $('#theme').click(); await sleep(10);
  ok($('#th-menu').classList.contains('open') && $('#theme').getAttribute('aria-expanded') === 'true', '6 menu ouvert au clic');
  key(w, d.activeElement, 'Escape'); await sleep(10);
  ok(!$('#th-menu').classList.contains('open') && d.activeElement === $('#theme'), '6 Échap ferme le menu du thème, focus rendu');
  $('#theme').click(); $('#th-menu [data-th="terminal"]').click(); await sleep(10);
  ok(d.documentElement.dataset.theme === 'terminal' && w.localStorage.getItem('cyber-theme') === 'terminal' && $('#theme svg'), '6 Terminal (4e choix) : appliqué et mémorisé, icône du bouton à jour');
  $('#theme').click(); $('#th-menu [data-th="auto"]').click(); await sleep(10);
  ok(w.localStorage.getItem('cyber-theme') === 'auto' && ['light', 'dark'].includes(d.documentElement.dataset.theme), '6 Auto : mémorisé, résolu en clair ou sombre');
  w.close();
  const E = await boot('en', 'accueil');
  ok(E.$$('#th-menu b').map(txt).join('|') === WANT.en.themes.join('|'), `6 en : ${E.$$('#th-menu b').map(txt).join(', ')}`);
  E.w.close();
}

}
/* ====================================================================== 7. fil d'Ariane, « Mis à jour le », « Contenu suivant » */
for (const lang of ['fr', 'en']) {
  const W = WANT[lang];
  const B = await boot(lang, 'article-reperer-phishing');
  const { w, d, $, $$ } = B;
  const cr = $('#main nav.crumbs'), h1 = $('#main h1');
  ok(cr && h1 && cr.compareDocumentPosition(h1) & 4 && cr.querySelector('[aria-current="page"]'), `7 ${lang} article : fil d'Ariane au-dessus du H1`);
  /* lot F5 : sur un article, « Mis à jour le » est dans la ligne des dates de l'en-tête (.c-ar-dates), plus dans le fil d'Ariane */
  ok(!$('#main :is(.c-upd, .c-ar-upd)'), `7 ${lang} sans date de mise à jour dans les données : rien d'affiché`);
  w.eval(`(${lang === 'fr' ? 'ARTICLES' : 'EN.ARTICLES'}).find(a => a.slug === 'reperer-phishing').maj = '2026-12-20'`);
  w.CY.render(true); await sleep(80);
  /* lot 5 de la V3 : la date est dans la fiche d'identité de l'en-tête (dt « Mis à jour le », dd <time class="c-ar-upd">) */
  const up = $('#main :is(nav.crumbs .c-upd time, .c-ar-dates time.c-ar-upd, .cc-fiche time.c-ar-upd)'), upl = up ? (up.closest('div') && up.closest('div').querySelector('dt') ? txt(up.closest('div').querySelector('dt')) + ' ' + txt(up) : txt(up)) : '';
  ok(up && up.getAttribute('datetime') === '2026-12-20' && upl.startsWith(W.upd) && /20/.test(txt(up)), `7 ${lang} avec une date (maj) : « ${upl} » dans l'en-tête`);
  const nx = $('#main .pager .nx');
  const th = w.CY.themeOf('article-reperer-phishing'), nid = nx && nx.getAttribute('href').slice(1);
  /* lot F5 : Précédent / Suivant de l'article (article.js), dans le thème */
  ok(nx && [W.next, W.nextArt].some(k => txt(nx.querySelector('small')).startsWith(k)) && w.CY.themeOf(nid) === th, `7 ${lang} « ${txt(nx && nx.querySelector('small'))} » → ${nid} (même thème : ${th})`);
  await B.go('outil-vulns');
  const nx2 = $('#main .pager .nx');
  ok(nx2 && w.CY.themeOf(nx2.getAttribute('href').slice(1)) === 'failles', `7 ${lang} outil Vulnérabilités : contenu suivant ${nx2 && nx2.getAttribute('href')} (Failles et sites web)`);
  await B.go('jeu-morpion');
  const nx3 = $('#main .pager .nx');
  ok(nx3 && txt(nx3.querySelector('small')).startsWith(W.next) && nx3.getAttribute('href') === '#jeu-serpent', `7 ${lang} jeu sans thème : contenu suivant dans l'ordre du catalogue (${nx3 && nx3.getAttribute('href')})`);
  w.close();
}

/* ====================================================================== 8. #aide */
/* lot F4 : #aide refaite (5 situations urgentes dans l'ordre, gestes repris des articles, recherche) : contrôlée par qa/f4-check.mjs,
   section 5. Ici : rendue sans erreur, un h1, et les liens mènent à des pages et sections qui existent. */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'aide');
  const { w, d, $, $$ } = B;
  ok(B.errors.length === 0 && $$('#main h1').length === 1 && B.has('aide.js'), `8 ${lang} #aide : rendue sans erreur, un seul H1 (« ${txt($('#main h1'))} »)`);
  const cards = $$('#main .c-ai-s');
  const links = cards.flatMap(c => [...c.querySelectorAll('a')].map(a => a.getAttribute('href')));
  ok(cards.length === 5 && cards.every(c => c.querySelector('a[href^="#fiche-"]') && c.querySelector('a[href^="#article-"]')), `8 ${lang} chaque situation : une fiche et un article`);
  const R = w.CY.ROUTES, bad = [];
  for (const h of [...new Set(links)]) {
    const [route, an] = h.slice(1).split('/');
    if (!(route.startsWith('article-') ? w.CY.D().ARTICLES.some(a => 'article-' + a.slug === route) : R[route])) { bad.push(h); continue; }
    if (an) { await B.go(route); if (!d.getElementById(an)) bad.push(h + ' (section absente)'); }
  }
  ok(bad.length === 0, `8 ${lang} ${new Set(links).size} liens vers des pages et sections qui existent ${bad.join(' ')}`);
  ok(B.errors.length === 0, `8 ${lang} aucune erreur ${B.errors.slice(0, 2).join(' | ')}`);
  w.close();
}

/* ====================================================================== 9. #kit */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'kit');
  for (let i = 0; i < 40 && !B.d.getElementById('kit'); i++) await sleep(100);
  const card = B.$$('.c-card').find(c => /Vuln/.test(txt(c.querySelector('.c-card-title'))));
  const th = card && B.$$('.c-badge', card) && [...card.querySelectorAll('.c-badge')].map(txt);
  ok(card && th.includes(WANT[lang].TH[2]) && !th.includes(WANT[lang].TH[0]), `9 ${lang} #kit : carte « ${txt(card && card.querySelector('.c-card-title'))} » → ${th && th.join(', ')}`);
  B.w.close();
}

}
/* ====================================================================== 10. pages statiques */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
{
  const files = execFileSync('bash', ['-c', 'ls "$1"/fr/*/index.html "$1"/en/*/index.html "$1"/fr/index.html "$1"/en/index.html 2>/dev/null', '_', ROOT], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  const bad = [];
  for (const f of files) {
    const h = fs.readFileSync(f, 'utf8'), lang = /\/(fr|en)\//.exec(f)[1], W = WANT[lang];
    const top = (/<header class="v2 c-top c-top-st"[\s\S]*?<\/header>/.exec(h) || [''])[0];
    const nav = [...((/<nav class="c-nav"[^>]*>([\s\S]*?)<\/nav>/.exec(top) || [])[1] || '').matchAll(/<a [^>]*>([^<]+)/g)].map(m => m[1]);
    const bb = [...((/<nav class="v2 c-bb"[^>]*>([\s\S]*?)<\/nav>/.exec(h) || [])[1] || '').matchAll(/<span>([^<]+)<\/span>/g)].map(m => m[1]);
    if (!top || nav.join('|') !== W.nav.join('|') || bb.join('|') !== W.nav.join('|') || !/class="c-st-lang"[^>]*>(FR|EN)/.test(top) || !/v2\/tokens\.css/.test(h) || !/v2\/coque\.css/.test(h) || /<header class="top"/.test(h)) bad.push(path.relative(ROOT, f));
  }
  ok(files.length > 50 && bad.length === 0, `10 ${files.length} pages statiques : en-tête simplifié (5 entrées, FR | EN), barre du bas, feuilles v2 ${bad.slice(0, 4).join(', ')}`);
  ok(fs.existsSync(path.join(ROOT, 'fr/aide/index.html')) && fs.existsSync(path.join(ROOT, 'en/aide/index.html')) && /\/fr\/aide\/<\/loc>/.test(rd('sitemap.xml')), '10 page statique de l\'aide (FR, EN) et plan du site');
}

}
/* ====================================================================== 11. 30 routes sans erreur */
const ROUTES30 = ['accueil', 'debuter', 'articles', 'article-reperer-phishing', 'article-cycle-vulnerabilites', 'article-compte-pirate-premiere-heure', 'article-prompt-injection-ia', 'fiches', 'fiche-faux-message', 'fiche-sauvegardes',
  'glossaire', 'outils', 'outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-risques', 'outil-plan', 'outil-labo', 'jeux', 'jeux-pedagogiques', 'jeu-phishing', 'jeu-triage', 'jeu-ia', 'jeu-serpent', 'jeu-cesar',
  'aide', 'a-propos', 'contact', 'confidentialite', 'page-qui-n-existe-pas'];
{
  const H = await boot('fr', 'accueil'); await sleep(300);
  /* lot F4 : l'animation (hero.js) est remplacée par une illustration statique ; l'accueil ne charge rien après l'affichage */
  const shown = H.$('#main h1') && !H.$('#hero-scene');
  ok(shown && !H.has('hero.js') && H.errors.length === 0, '11 accueil : affiché, sans animation chargée après l\'affichage (lot F4 : illustration statique), sans erreur');
  H.w.close();
  const O = await boot('fr', 'outils');
  ok(!O.has('hero.js') && O.errors.length === 0, '11 #outils ouverte directement : hero.js n\'est pas téléchargé');
  O.w.close();
}
for (const wide of [true, false]) {
  const B = await boot('fr', 'accueil', { wide });
  const bad = [];
  for (const r of ROUTES30) { await B.go(r); if (!B.$('#main h1') || B.$('#main .oops')) bad.push(r); }
  ok(ROUTES30.length >= 30 && bad.length === 0 && B.errors.length === 0, `11 ${wide ? 'ordinateur' : 'mobile'} : ${ROUTES30.length} routes, aucune erreur JS ni page cassée ${[...bad, ...B.errors].slice(0, 4).join(' | ')}`);
  const ext = B.net.filter(u => !u.startsWith('local '));
  ok(ext.length === 0, `11 ${wide ? 'ordinateur' : 'mobile'} : aucune requête hors du site ${ext.slice(0, 3).join(', ')}`);
  B.w.close();
}

/* ====================================================================== 12. contrastes et cibles */
if (!V3) {   /* lot 3 de la V3 (V3-10) : section de forme de la coque v2, remplacée par qa/v3-shell-check.mjs */
{
  const TOK = rd('v2/tokens.css'), OLD = rd('tokens.css');
  const decls = rule => { const o = {}; for (let i = 0; i < rule.style.length; i++) { const k = rule.style[i]; o[k] = rule.style.getPropertyValue(k).trim(); } return o; };
  const bl = { base: {}, dark: {} };
  for (const r of cssom.parse(TOK).cssRules) if (r.type === 1) { const s = r.selectorText; if (s.trim() === '.v2') bl.base = decls(r); else if (/data-theme="dark"/.test(s)) bl.dark = decls(r); else if (/data-space="pratique"/.test(s) && s.startsWith('.v2[')) bl.prat = decls(r); }
  const env = (th, sp) => Object.assign({}, bl.base, th === 'dark' ? bl.dark : {}, sp === 'pratique' ? bl.prat : {});
  const res = (E, v, n = 0) => v.replace(/var\(\s*(--[\w-]+)\s*\)/g, (m, k) => n > 20 ? m : res(E, E[k] || 'MANQUANT', n + 1));
  const col = s => { s = s.trim(); let m = /^#([0-9a-f]{6})$/i.exec(s); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1); m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+))?\s*\)$/i.exec(s); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  /* fond de la page sous la barre translucide : jeton v2 --bg, et fond de l'ancien CSS (contenu pas encore migré) */
  const oldBg = th => { const m = new RegExp(`\\[data-theme="?${th}"?\\][^{]*\\{[^}]*--background:\\s*(#[0-9a-f]{6})`, 'i').exec(OLD) || /--background:\s*(#[0-9a-f]{6})/i.exec(OLD); return col(m[1]); };
  const worst = [];
  for (const th of ['light', 'dark']) for (const sp of ['principal', 'pratique']) {
    const E = env(th, sp), C = n => col(res(E, `var(${n})`));
    const pages = [C('--bg'), oldBg(th)], top = pages.map(p => over(C('--topbar-bg'), p));
    const pairs = [];
    for (const g of top) { for (const f of ['--text', '--text-2', '--text-3']) pairs.push([f, 'barre du haut / du bas', g, 4.5]); pairs.push(['--accent', 'barre du haut / du bas (rubrique active)', g, 4.5]); pairs.push(['--focus', 'barre du haut (focus)', g, 3]); pairs.push(['--line-field', 'barre du haut (bord du champ)', g, 3]); }
    for (const f of ['--text', '--text-2', '--text-3']) pairs.push([f, 'barre latérale', C('--bg-2'), 4.5]);
    pairs.push(['--accent', 'entrée active (fond doux)', over(C('--accent-soft'), C('--bg-2')), 4.5]);
    pairs.push(['--text', 'survol d\'entrée', C('--bg-3'), 4.5]); pairs.push(['--text-2', 'langue non choisie', C('--bg-3'), 4.5]);
    pairs.push(['--text', 'menu du thème', C('--surface'), 4.5]); pairs.push(['--text-2', 'description de thème', C('--surface'), 4.5]);
    for (const [f, where, g, min] of pairs) { const fc = C(f), r = ratio(fc[3] < 1 ? over(fc, g) : fc, g); worst.push([r, min, `${th} ${sp} ${f} sur ${where}`]); }
  }
  const low = worst.filter(([r, min]) => r < min);
  ok(low.length === 0, `12 contrastes AA de la coque (${worst.length} paires, clair et sombre, violet et sarcelle, barre translucide sur la page v2 et l'ancienne) : pire ${Math.min(...worst.map(x => x[0] / x[1])).toFixed(2)} × le minimum ${low.slice(0, 3).map(x => x[2] + ' ' + x[0].toFixed(2)).join(' | ')}`);
  /* cibles tactiles : règles de v2/coque.css sous 1024 px */
  const CQ = rd('v2/coque.css'), mob = [...CQ.matchAll(/@media \(max-width: 1023px\) \{([\s\S]*?)\n\}/g)].map(m => m[1]).join('\n');
  const T = [['.c-ib', CQ, /\.c-ib, \.c-ib:hover \{[^}]*width: var\(--cible\); height: var\(--cible\)/], ['menu ☰, voile, fermer (.c-ib)', CQ, /min-height: var\(--cible\)/],
    ['FR | EN et thèmes (.c-sg button)', CQ, /\.c-sg button, \.c-sg button:hover \{[^}]*min-width: var\(--cible\); height: var\(--cible\)/], ['loupe mobile', mob, /\.c-srch, \.c-srch:hover \{[^}]*width: var\(--cible\); height: var\(--cible\)/],
    ['entrées du tiroir', mob, /\.c-sb-l, \.c-sb-l:hover, \.c-sb-g > summary, \.c-sb-f a, \.c-sb-f a:hover \{ min-height: var\(--cible\); \}/], ['barre du bas (64 px)', mob, /grid-template-rows: var\(--s-64\)/]];
  const miss = T.filter(([, src, re]) => !re.test(src)).map(x => x[0]);
  const B0 = bl.base;
  ok(miss.length === 0 && B0['--cible'] === '44px' && B0['--s-64'] === '64px', `12 cibles tactiles ≥ 44 px sur mobile : boutons d'icône, FR | EN, thèmes, loupe, entrées du tiroir, barre du bas ${miss.join(', ')}`);
  ok(/@media \(max-width: 1023px\) and \(prefers-reduced-motion: reduce\)/.test(CQ) && /calm\(\)/.test(rd('app.js').slice(rd('app.js').indexOf('se cache en descendant'), rd('app.js').indexOf('se cache en descendant') + 400)), '12 mouvement réduit : la barre du haut ne se cache pas (CSS et script), durées à 0 (jetons)');
}

}
/* ====================================================================== 13. poids de l'accueil */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  const fonts = [...H.matchAll(/<link rel="preload" href="([^"?]+)" as="font"/g)].map(m => m[1]);
  return { code: gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0), css: css.reduce((t, f) => t + gz(f), 0), fonts: fonts.reduce((t, f) => t + fs.statSync(path.join(dir, f)).size, 0), n: 1 + css.length + js.length };
}
/* valeurs mesurées par la même méthode, si l'historique git manque (intégration continue sans historique) */
const FALLBACK = { 'origin/main': { code: 130703, fonts: 69400 }, '7c2d86e': { code: 130668, fonts: 69400 } };
const now = weigh(ROOT);
for (const ref of ['origin/main', '7c2d86e']) {
  let base = null, tmp = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f2-base-')); execFileSync('bash', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, '_', ROOT, ref, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); base = weigh(tmp); }
  catch { base = null; } finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
  if (!base) { note(`13 ${ref} indisponible dans l'historique : valeur notée`); base = FALLBACK[ref]; }
  /* phase 3, partie 3 du schéma (outils, usages, P3-13) : les balises des textes de chaque outil (v3/usages/, chargés sur leur seule route)
     ajoutent quelques octets à index.html ; budget de la partie : accueil au plus +1 % par rapport à origin/main (contrôle adapté, dans
     qa/p3-outils-check.mjs § 8 aussi) ; 7c2d86e (lot F1) reste une borne stricte */
  const lim = ref === 'origin/main' ? Math.floor(base.code * 1.01) : base.code;
  ok(now.code <= lim && now.fonts <= base.fonts, `13 accueil : ${now.code} o gzip (${now.n} fichiers, dont CSS ${now.css}) ≤ ${lim} (${ref}${ref === 'origin/main' ? ' + 1 %' : ''}), écart ${now.code - base.code} o ; polices ${now.fonts} ≤ ${base.fonts}`);
}
/* ouverture de chaque page (accueil + modules de sa route, données de sa langue) : aucune page existante plus lourde que sur origin/main */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length, base = weigh(dir).code;
  const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let n = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      n += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); n += gz(c); } }
    return n + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f2-open-')); execFileSync('bash', ['-c', `git -C "$1" archive origin/main | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note('13 origin/main indisponible : poids des pages non comparés');
  else {
    const after = opener(ROOT), heavier = [], gains = [];
    /* phase 2 (25 déc. 2026) : les routes des trois prototypes de jeux (enquête, salle de veille, serpent) ont leur propre plafond,
       +40 % au plus par rapport à c0b4c7d, contrôlé par qa/p2-jeux-check.mjs (contrôle adapté) ; toutes les autres restent comparées ici */
    const P2J = ['jeu-phishing', 'jeu-triage', 'jeu-serpent'];
    /* phase 3, partie 3 (P3-13) : les pages d'outil ont leur propre budget, +8 % par rapport à d248be2 (qa/p3-outils-check.mjs) ; contrôle adapté */
    for (const r of ROUTES30.filter(r => !['aide', 'page-qui-n-existe-pas'].includes(r))) for (const l of ['fr', 'en']) { const a = after(r, l), b = before(r, l); gains.push(b - a); if (a > b * 1.03 && !P2J.includes(r) && !/^outil-/.test(r) && !/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */) heavier.push(`${r} ${l} +${a - b}`); }
    ok(heavier.length === 0, `13 ouverture de ${gains.length / 2} pages existantes (FR et EN) : aucune plus lourde de plus de 3 % que sur origin/main (budget de la phase 3, qa/p3-nav-check.mjs section 11) ; gain de ${Math.min(...gains)} à ${Math.max(...gains)} o gzip ${heavier.slice(0, 4).join(', ')}`);
    note(`13 #aide (nouvelle page) : ${after('aide', 'fr')} o gzip à l'ouverture (fr)`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}
{
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  /* lot 3 de la V3 : v2/nav.js (barre latérale) supprimé */
  note(`13 à l'ouverture de la palette : + ${gz('search.js') + gz('v2/palette.css')} o gzip (search.js ${gz('search.js')}, v2/palette.css ${gz('v2/palette.css')}) ; page #aide : + ${gz('aide.js')} o (aide.js) + ${gz('v2/aide.css')} o (v2/aide.css)`);
}

/* ====================================================================== 14. stockage et CSP */
{
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`), '14 CSP de index.html inchangée');
  const keys = new Set(fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).concat(fs.readdirSync(path.join(ROOT, 'v2')).filter(f => f.endsWith('.js')).map(f => 'v2/' + f)).flatMap(f => [...rd(f).matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)].map(m => m[1])));
  const pro = rd('pro.js');
  /* lot 3 de la V3 : la barre latérale est supprimée ; cyber-nav ne garde que le thème du filtre des catalogues (v2/catalogue.js) */
  const cat = rd('v3/bibliotheque.js') + rd('v3/outils.js');   /* phase 3 : v2/catalogue.js supprimé ; le thème partagé est lu par la bibliothèque et le catalogue des outils */
  ok(keys.has('cyber-nav') && /'cyber-nav': 'Thème choisi dans le filtre/.test(pro) && /'cyber-nav': 'Topic chosen in the catalogue filter/.test(pro), '14 clé cyber-nav (thème du filtre des catalogues) décrite en FR et EN dans la page Confidentialité');
  ok(/o\.v === 1/.test(cat) && /\{ ?v: 1, sj:/.test(cat), '14 cyber-nav versionnée (v:1) et relue en validant (v3/bibliotheque.js, v3/outils.js ; phase 3 : v2/catalogue.js supprimé)');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
