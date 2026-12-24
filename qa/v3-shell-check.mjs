/* Contrôle du lot 3 de la refonte V3 (expérience globale : la coque commune à toutes les routes).
   Usage : node qa/v3-shell-check.mjs <dossier du site>
   1. index.html : socle V3 chargé au démarrage (v3/tokens.css, base.css, components.css, coque.css, motion.js), plus de barre
      latérale ni de v2/nav.js, plus de couche v1 inutile au démarrage (pro.css, retours.css), CSP identique à a1713d8,
      theme-color #F7F6F2, version ?v= unique dans index.html et 404.html
   2. univers : table des routes (67 de l'audit + #comprendre, #pratiquer) → data-univers de <html> après rendu, en FR et en EN ;
      fil d'Ariane qui nomme l'univers ; bouton d'univers marqué ; aucune erreur JS ; #kit mène à #kit-v3 (V3-08)
   3. barre du haut : marque « Comprendre la cyber » (jamais « AYS »), Comprendre / Pratiquer (boutons à état) / Aide, recherche,
      FR | EN toujours dans la barre, réglage d'affichage, bouton de menu ; liens d'évitement (contenu, recherche)
   4. panneau d'univers au clavier : aria-expanded, un seul ouvert, Échap (focus rendu au bouton), clic dehors, focus parti ;
      2 colonnes au plus (intro + grille de 2) ; 4 entrées dans Comprendre, 3 dans Pratiquer
   5. tiroir : dialogue modal, focus sur Fermer, focus piégé (Tab, Maj+Tab), Échap rend le focus au bouton ☰, lien = fermeture ;
      une liste par univers ; barre du bas : Accueil, Comprendre, Pratiquer, Recherche, Aide, univers courant marqué
   6. réglage d'affichage : Clair (défaut), Sombre, Auto, plus de Terminal ; « terminal » enregistré → sombre (theme.js réécrit la clé),
      theme-color #F7F6F2 / #12161F, choix segmenté du tiroir synchronisé
   7. pied de page : Comprendre, Pratiquer, Ressources, Le site, mentions et confidentialité, « sans traceur ni cookie », ni prix ni service
   8. mouvement : transitions de page par CYMotion (View Transitions : data-vt v3-page, v3-univers entre les deux univers), aucune
      sous prefers-reduced-motion ; panneaux et tiroir ouverts / fermés par data-etat (durées des jetons, à 0 sous mouvement réduit)
   9. CSS de la coque : isolation (.v3, :root), aucune couleur hors jetons, cibles de 44 px, aucun débordement à 360 px (calcul
      sur les règles : marque, langue, affichage, menu, marges), barre du bas et tiroir masqués à partir de 1 024 px
   10. poids à l'ouverture (méthode de qa/f7-check.mjs, gzip 9, FR et EN) : aucune page plus lourde qu'à a1713d8
   11. pages statiques et 404.html : même coque, univers fixé (data-statique), aucun script hors theme.js et JSON-LD
   12. stockage : aucune clé nouvelle ; « cyber-nav » et « cyber-theme » décrites sans barre latérale ni Terminal (FR, EN)
   NE MESURE PAS : le rendu réel (mise en page, polices, animations), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = 'a1713d8';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1];
const links = [...idx.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
const startJs = [...idx.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0])).map(m => m[1]);
ok(['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/coque.css'].every(f => links.includes(f)) && startJs.includes('v3/motion.js') && startJs.indexOf('v3/motion.js') < startJs.indexOf('app.js'),
  `1 socle V3 au démarrage : ${links.filter(f => f.startsWith('v3/')).join(', ')} + v3/motion.js avant app.js`);
ok(!/v2\/nav\.js|id="sb"|c-sb\b|c-shell|class="bg"|readbar|retours\.css|v2\/kit\.js|v2\/composants\.css/.test(idx) && !links.includes('pro.css') && !fs.existsSync(path.join(ROOT, 'v2/nav.js')) && !fs.existsSync(path.join(ROOT, 'retours.css')),
  '1 plus de barre latérale (v2/nav.js, #sb), ni fond décoratif, ni barre de lecture v1, ni retours.css ; pro.css seulement avec ses pages');
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
const old = gitShow(BASE, 'index.html'), old404 = gitShow(BASE, '404.html');
ok(csp(idx) && (!old || csp(old) === csp(idx)) && (!old404 || csp(old404) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}${old ? '' : ' (historique absent : non comparé)'}`);
ok(/<meta name="theme-color" content="#F7F6F2">/.test(idx) && /data-theme="light"/.test(idx) && /data-univers="transverse"/.test(idx), '1 theme-color ivoire, Clair par défaut, univers transverse avant le premier rendu');
const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
ok(VER && vAll.every(v => v === VER), `1 ?v=${VER} partout dans index.html et 404.html (${vAll.length})`);
ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), '1 aucun script ni gestionnaire en ligne');

/* ====================================================================== jsdom */
const ORIGIN = 'https://coque.local/';
async function boot(lang, hash, { reduce = false, vt = false, store = {} } = {}) {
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
      w.matchMedia = q => ({ matches: reduce && /reduced-motion/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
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
  await sleep(80);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(60); };
  const key = (el, k, o = {}) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...o }));
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  return { w, d, errors, net, vts, go, key, click };
}

/* ====================================================================== 2. univers de chaque route */
const AUDIT = rd('docs/redesign/AUDIT-V3.md');
const auditRoutes = [...new Set([...AUDIT.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))];
const EXPECT = r => /^(comprendre|articles|fiches|glossaire|debuter)$|^(article|fiche)-./.test(r) ? 'comprendre' : /^(pratiquer|outils|jeux|jeux-pedagogiques|jeux-detente)$|^(outil|jeu)-./.test(r) ? 'pratiquer' : 'transverse';
ok(auditRoutes.length === 67, `2 ${auditRoutes.length} routes lues dans la cartographie d'AUDIT-V3.md (67 attendues)`);
const ROUTES = [...auditRoutes, 'comprendre', 'pratiquer', 'kit-v3'];
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'accueil'), bad = [], crumb = [], btn = [];
  for (const r of ROUTES) {
    await B.go(r);
    const d = B.d, u = d.documentElement.dataset.univers, want = EXPECT(r);
    if (u !== want || !d.querySelector('#main h1') || d.querySelector('#main .oops')) bad.push(`${r} (${u})`);
    if (want !== 'transverse' && r !== want && !d.querySelector(`#main .cc-ariane a[href="#${want}"]`)) crumb.push(r);
    const cur = [...d.querySelectorAll('#mainnav [data-u][aria-current]')].map(b => b.dataset.u).join();
    if (cur !== (want === 'transverse' ? '' : want)) btn.push(`${r} (${cur})`);
  }
  ok(!bad.length && !B.errors.length, `2 ${lang} ${ROUTES.length} routes : data-univers de <html> conforme à la table, un h1, aucune erreur JS ${bad.slice(0, 5).join(', ')} ${B.errors.slice(0, 3).join(' | ')}`);
  ok(!crumb.length, `2 ${lang} fil d'Ariane : l'univers nommé et cliquable sur chaque page d'univers ${crumb.slice(0, 5).join(', ')}`);
  ok(!btn.length, `2 ${lang} barre du haut : seul le bouton de l'univers courant est marqué (aucun sur les pages transverses) ${btn.slice(0, 5).join(', ')}`);
  await B.go('article-inconnu');
  ok(B.d.documentElement.dataset.univers === 'transverse' && B.d.querySelector('#main .nf-links'), `2 ${lang} page introuvable : univers transverse`);
  await B.go('kit');
  ok(B.w.location.hash === '#kit-v3' && B.d.querySelector('#kit3'), `2 ${lang} #kit (ancienne vitrine F1) mène à #kit-v3, jamais à « Page introuvable »`);
  const ext = B.net.filter(u => !u.startsWith('local '));
  ok(!ext.length, `2 ${lang} aucune requête hors du site ${ext.slice(0, 3).join(', ')}`);
  B.w.close();
}

/* ====================================================================== 3 à 7. coque */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'article-reperer-phishing'), d = B.d, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  /* 3. barre du haut */
  const name = $('#site-name').textContent;
  ok(/^(Comprendre la cyber|Understanding Cyber)$/.test(name) && !/\bAYS\b/.test(d.body.textContent), `3 ${lang} marque « ${name} », jamais « AYS »`);
  const nav = $$('#mainnav > :is(button, a)');
  ok(nav.map(x => x.id).join() === 'nu-comprendre,nu-pratiquer,nu-aide' && nav.slice(0, 2).every(b => b.tagName === 'BUTTON' && b.getAttribute('aria-controls') && b.getAttribute('aria-expanded') === 'false') && $('#nu-aide').getAttribute('href') === '#aide',
    `3 ${lang} univers : ${nav.map(x => x.textContent.trim()).join(' · ')} (deux boutons à état, l'Aide en lien direct)`);
  const L = $$('#top #lang button[data-l]');
  ok(L.length === 2 && L.map(b => b.textContent).join('|') === 'FR|EN' && L.find(b => b.dataset.l === lang).getAttribute('aria-pressed') === 'true' && $('#top #srch-btn') && $('#top #theme') && $('#top #menu-b'),
    `3 ${lang} FR | EN dans la barre (choisie : aria-pressed), recherche, affichage, menu`);
  const foc = $$('#top a[href], #top button').slice(0, 2).map(x => x.id);
  ok(foc.join() === 'skip,skip-s' && $('#skip').getAttribute('href') === '#main', `3 ${lang} liens d'évitement en tête : ${$$('.cc-skip').map(x => x.textContent).join(' · ')}`);
  /* 4. panneau d'univers */
  const bc = $('#nu-comprendre'), bp = $('#nu-pratiquer'), pc = $('#pn-comprendre'), pp = $('#pn-pratiquer');
  bc.focus(); B.click(bc); await sleep(10);
  ok(bc.getAttribute('aria-expanded') === 'true' && pc.dataset.etat === 'ouvert' && pp.dataset.etat === 'ferme' && pc.querySelectorAll('.cc-panneau__item').length === 4 && pc.querySelector('a[href="#comprendre"]'),
    `4 ${lang} Comprendre ouvre son panneau (4 entrées + « ${(pc.querySelector('a[href="#comprendre"]') || {}).textContent || '?'} »)`);
  B.click(bp); await sleep(10);
  ok(bp.getAttribute('aria-expanded') === 'true' && bc.getAttribute('aria-expanded') === 'false' && pc.dataset.etat === 'ferme' && pp.querySelectorAll('.cc-panneau__item').length === 4 && !!pp.querySelector('.cc-panneau__item[href="#jeux-divertissement"]') && !!pp.querySelector('.cc-panneau__item[href="#jeux-reflexion"]') /* phase 2 : « Jeux de détente » ; phase 3 : les deux catégories de jeux */, `4 ${lang} un seul panneau ouvert ; Pratiquer : 4 entrées dont les deux catégories de jeux (${[...pp.querySelectorAll('.cc-panneau__item strong')].map(x => x.textContent).join(', ')})`);
  pp.querySelector('a').focus(); B.key(pp.querySelector('a'), 'Escape'); await sleep(10);
  ok(pp.dataset.etat === 'ferme' && bp.getAttribute('aria-expanded') === 'false' && d.activeElement === bp, `4 ${lang} Échap ferme le panneau et rend le focus au bouton`);
  B.click(bc); await sleep(10); B.click($('#main h1')); await sleep(10);
  ok(pc.dataset.etat === 'ferme', `4 ${lang} clic en dehors : panneau fermé`);
  B.click(bc); await sleep(10); bc.dispatchEvent(new B.w.FocusEvent('focusout', { bubbles: true, relatedTarget: $('#srch-btn') })); await sleep(10);
  ok(pc.dataset.etat === 'ferme', `4 ${lang} focus parti hors du panneau : fermé (pas de piège)`);
  B.click(bc); await sleep(10); B.click(pc.querySelector('a[href="#articles"]')); await sleep(10);
  ok(pc.dataset.etat === 'ferme', `4 ${lang} choix d'une entrée : panneau fermé`);
  /* 5. tiroir */
  const T = $('#tiroir'), mb = $('#menu-b');
  mb.focus(); B.click(mb); await sleep(10);
  ok(T.dataset.etat === 'ouvert' && T.getAttribute('role') === 'dialog' && T.getAttribute('aria-modal') === 'true' && mb.getAttribute('aria-expanded') === 'true' && d.activeElement === $('#dr-x') && d.documentElement.classList.contains('cc-sans-defil'),
    `5 ${lang} ☰ ouvre le tiroir (dialogue modal, focus sur « Fermer », page figée)`);
  const grp = $$('#tiroir .cc-tiroir__groupe').map(g => g.querySelector('.cc-label').textContent);
  ok(grp.length === 3 && $$('#tiroir [data-thseg] [data-th]').length === 3, `5 ${lang} tiroir : ${grp.join(' · ')} + réglage d'affichage`);
  const F = [...T.querySelectorAll('a[href], button')];
  F[F.length - 1].focus(); B.key(F[F.length - 1], 'Tab'); const wrap1 = d.activeElement === F[0];
  B.key(F[0], 'Tab', { shiftKey: true }); const wrap2 = d.activeElement === F[F.length - 1];
  ok(wrap1 && wrap2, `5 ${lang} focus piégé dans le tiroir (Tab et Maj+Tab bouclent)`);
  B.key(d.activeElement, 'Escape'); await sleep(10);
  ok(T.dataset.etat === 'ferme' && d.activeElement === mb && mb.getAttribute('aria-expanded') === 'false' && !d.documentElement.classList.contains('cc-sans-defil'), `5 ${lang} Échap ferme le tiroir et rend le focus à ☰`);
  B.click(mb); await sleep(10); B.click(T.querySelector('a[href="#outils"]')); await sleep(10);
  ok(T.dataset.etat === 'ferme', `5 ${lang} lien du tiroir : tiroir fermé`);
  await B.go('article-reperer-phishing');
  const bb = $$('#tabbar .cc-barre-bas__l');
  /* phase 3 : Jeux à la place de Recherche (la recherche reste dans l'en-tête, en icône sur mobile) */
  ok(bb.length === 5 && bb.map(x => x.getAttribute('href') || x.id).join() === '#accueil,#comprendre,#pratiquer,#jeux,#aide' && $('#tabbar [data-bb="comprendre"]').getAttribute('aria-current') === 'true' && $$('#tabbar [aria-current]').length === 1,
    `5 ${lang} barre du bas : ${bb.map(x => x.textContent.trim()).join(' · ')} (univers courant marqué)`);
  /* 6. affichage */
  const th = $$('#th-menu [role="menuitemradio"]').map(b => b.dataset.th);
  ok(th.join() === 'light,dark,auto' && $('#th-menu [aria-checked="true"]').dataset.th === 'light' && d.documentElement.dataset.theme === 'light', `6 ${lang} réglage d'affichage : ${th.join(', ')} (Clair par défaut, plus de Terminal)`);
  B.click($('#theme')); await sleep(10);
  ok($('#th-menu').dataset.etat === 'ouvert' && $('#theme').getAttribute('aria-expanded') === 'true', `6 ${lang} menu d'affichage ouvert (aria-expanded)`);
  B.click($('#th-menu [data-th="dark"]')); await sleep(20);
  ok(d.documentElement.dataset.theme === 'dark' && $('meta[name=theme-color]').content === '#12161F' && B.w.localStorage.getItem('cyber-theme') === 'dark' && $('#tiroir [data-thseg] [data-th="dark"]').getAttribute('aria-pressed') === 'true' && $('#th-menu').dataset.etat === 'ferme',
    `6 ${lang} Sombre : data-theme dark, barre du navigateur #12161F, clé enregistrée, choix du tiroir synchronisé`);
  /* 7. pied de page */
  const fh = $$('#foot h2').map(h => h.textContent), ft = $('#foot').textContent;
  ok(fh.length === 4 && $('#foot a[href="#mentions-legales"]') && $('#foot a[href="#confidentialite"]') && /sans traceur ni cookie|no trackers, no cookies/i.test(ft) && $('#foot a[href^="https://www.linkedin.com/"], #foot a[href^="https://linkedin.com/"]'),
    `7 ${lang} pied de page : ${fh.join(' · ')} ; mentions, confidentialité, LinkedIn, « sans traceur ni cookie »`);
  ok(!/(\d+[,.]\d{2}\s*(\$|€)|\btarif|\bprix\b|\bprice|\boffre|\boffer\b|\bdevis\b|\bquote\b|\bservices?\b)/i.test(ft) && !$('#sb, .c-sb, aside#sb'), `7 ${lang} ni prix, ni offre, ni service ; aucune ancienne barre latérale v2 (#sb ; la barre de la phase 3 est #lat, qa/p3-nav-check.mjs)`);
  ok(!B.errors.length, `3-7 ${lang} aucune erreur JS ${B.errors.slice(0, 3).join(' | ')}`);
  B.w.close();
}
{ /* 6. « terminal » enregistré → sombre */
  const B = await boot('fr', 'accueil', { store: { 'cyber-theme': 'terminal' } });
  ok(B.d.documentElement.dataset.theme === 'dark' && B.w.localStorage.getItem('cyber-theme') === 'dark' && B.d.querySelector('#th-menu [aria-checked="true"]').dataset.th === 'dark' && B.d.querySelector('meta[name=theme-color]').content === '#12161F',
    '6 valeur « terminal » enregistrée : affichage sombre, clé réécrite en « dark » (P-1)');
  B.w.close();
}

/* ====================================================================== 8. mouvement */
{
  const B = await boot('fr', 'accueil', { vt: true });
  await B.go('articles'); await B.go('article-reperer-phishing'); await B.go('outils'); await B.go('aide');
  ok(B.vts.join() === 'v3-page,v3-page,v3-univers,v3-page' && !B.d.documentElement.hasAttribute('data-vt'), `8 transitions par View Transitions : ${B.vts.join(', ')} (rideau d'univers entre Comprendre et Pratiquer seulement)`);
  B.d.querySelector('#theme').click(); B.d.querySelector('#th-menu [data-th="dark"]').click(); await sleep(20);
  ok(B.vts[B.vts.length - 1] === 'v3-theme', '8 changement d\'affichage en fondu enchaîné (v3-theme)');
  B.w.close();
  const R = await boot('fr', 'accueil', { vt: true, reduce: true });
  await R.go('articles'); await R.go('outils'); R.d.querySelector('#theme').click(); R.d.querySelector('#th-menu [data-th="dark"]').click(); await sleep(20);
  ok(!R.vts.length && R.d.documentElement.dataset.univers === 'pratiquer' && !R.d.querySelector('#main.cc-fondu'), `8 mouvement réduit : aucune transition (${R.vts.length}), la page change directement`);
  R.w.close();
}
const TOK = rd('v3/tokens.css'), COMP = rd('v3/components.css'), COQ = rd('v3/coque.css'), BASECSS = rd('v3/base.css');
ok(/\.cc-panneau, \.v3 \.cc-tiroir, \.v3 \.cc-voile, \.v3 \.cc-menu \{ transition: opacity var\(--d-court\)/.test(COMP) && /\[data-etat="ferme"\][^{]*\{ visibility: hidden; opacity: 0;/.test(COMP) && /prefers-reduced-motion: reduce\) \{\s*:root, \.v3 \{ --d-micro: 0ms; --d-court: 0ms/.test(TOK) && /transition-duration: 0ms !important/.test(BASECSS),
  '8 panneaux, menu et tiroir : ouverture et fermeture en transition sur les jetons de durée, nulles sous mouvement réduit');
ok(/html\[data-vt\]::view-transition-old\(root\), html\[data-vt\]::view-transition-new\(root\) \{ animation: none !important; \}/.test(COMP) && /view-transition-name: cc-haut/.test(COQ), '8 transitions de page coupées sous mouvement réduit ; barre du haut hors du fondu (view-transition-name)');
ok(!/::view-transition/.test(rd('style.css')) && !/document\.startViewTransition/.test(rd('app.js')), '8 plus de transition v1 (style.css) ni d\'appel direct dans app.js : tout passe par v3/motion.js');

/* ====================================================================== 9. CSS de la coque */
{
  const splitTop = sel => { const out = []; let depth = 0, cur = ''; for (const ch of sel) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += ch; } return out.concat(cur.trim()).filter(Boolean); };
  const outScope = [], colours = [], decl = {};
  (function walk(list, media) {
    for (const r of list) {
      if (r.type === 4) { walk(r.cssRules, media + ' ' + r.media.mediaText); continue; }
      if (r.type !== 1) continue;
      for (const sel of splitTop(r.selectorText)) if (!/^(\.v3\b|:root\b)/.test(sel)) outScope.push(sel);
      if (!/print|forced-colors/.test(media)) for (let i = 0; i < r.style.length; i++) { const k = r.style[i], v = r.style.getPropertyValue(k); if (!k.startsWith('--') && /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v)) colours.push(r.selectorText); }
      (decl[media.trim() + '|' + r.selectorText] = decl[media.trim() + '|' + r.selectorText] || {}); for (let i = 0; i < r.style.length; i++) decl[media.trim() + '|' + r.selectorText][r.style[i]] = r.style.getPropertyValue(r.style[i]).trim();
    }
  })(cssom.parse(COQ).cssRules, '');
  ok(!outScope.length, `9 v3/coque.css : toutes les règles visent .v3 ou :root ${outScope.slice(0, 4).join(' | ')}`);
  ok(!colours.length, `9 v3/coque.css : aucune couleur hors jetons ${colours.slice(0, 4).join(' | ')}`);
  const used = [...(COQ).matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map(m => m[1]), defd = new Set([...TOK.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  const miss = [...new Set(used)].filter(v => !defd.has(v));
  ok(!miss.length, `9 v3/coque.css : ${new Set(used).size} jetons employés, tous définis ${miss.join(', ')}`);
  /* cibles de 44 px */
  const t44 = ['.v3 .cc-langue button', '.v3 .cc-pied a', '.v3 .vf-btn'].every(s => Object.entries(decl).some(([k, o]) => k === '|' + s && /var\(--cible\)/.test(o['min-block-size'] || '')))
    && /\.v3 \.cc-barre-bas__l \{[^}]*min-block-size: 56px/.test(COQ) && /\.v3 \.cc-nav__univers \{[^}]*min-block-size: var\(--cible\)/.test(COMP) && /\.v3 \.cc-tiroir__groupe a \{[^}]*min-block-size: var\(--cible\)/.test(COMP) && /\.v3 \.cc-btn--icone \{[^}]*inline-size: var\(--cible\)/.test(COMP);
  ok(t44, '9 cibles de 44 px au moins : langue, univers, boutons-icônes, liens du tiroir et du pied de page, barre du bas (56 px)');
  /* 360 px : marque (≤ 6 em de 18 px) + recherche 44 + FR | EN (2 × 44 + séparateur 8) + menu 44 + 3 écarts de 4 + 2 gouttières (16 px + 2 vw) ;
     phase 3 : la recherche revient dans l'en-tête (icône) à la place du réglage d'affichage, qui reste dans le tiroir */
  const gout = 16 + 0.02 * 360, mq = /@media \(max-width: 767px\) \{[^}]*\.cc-theme \{ display: none; \}[\s\S]*?max-inline-size: 6em;[^}]*font-size: 1\.125rem;/.test(COQ);
  const need = 6 * 18 + 44 + (2 * 44 + 8) + 44 + 3 * 4 + 2 * gout;
  ok(mq && need <= 360 && /\.cc-topbar__in \{ gap: var\(--sp-05\); \}/.test(COQ), `9 360 px : barre du haut ${need.toFixed(0)} px au plus (recherche en icône, affichage dans le tiroir, marque sur deux lignes), aucun débordement calculé`);
  ok(/\.cc-barre-bas \{[^}]*grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/.test(COQ) && /\.cc-barre-bas__l span \{[^}]*text-overflow: ellipsis/.test(COQ) && /inline-size: min\(88vw, 360px\)/.test(COMP), '9 barre du bas en 5 colonnes souples (libellés coupés au besoin), tiroir de 88 vw au plus');
  ok(/@media \(min-width: 1024px\) \{ \.v3 :is\(\.cc-barre-bas, \.cc-barre-bas__espace, \.cc-tiroir, \.cc-voile\) \{ display: none; \} \}/.test(COQ) && /@media \(max-width: 1023px\) \{\s*\.v3 \.cc-nav, \.v3 \.cc-recherche__texte/.test(COMP), '9 ordinateur : univers et panneaux ; moins de 1 024 px : tiroir et barre du bas');
}

/* ====================================================================== 10. poids */
function weigh(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
  return gz('index.html') + [...css, ...js].reduce((t, f) => t + gz(f), 0);
}
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length, base = weigh(dir);
  const AFT = [...H.matchAll(/<script src="([^"?]+)[^>]*data-after="[^"]*\baccueil\b[^>]*>/g)].reduce((t, m) => t + gz(m[1]), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      k += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); } }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'v3-coque-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`10 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), heavier = [], rows = [];
    const PAGES = auditRoutes.filter(r => r !== 'kit');
    for (const r of PAGES) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (a > b) heavier.push(`${r} ${l} +${a - b}`); }
    for (const r of ['accueil', 'article-reperer-phishing', 'outil-vulns', 'jeu-phishing', 'outils', 'jeux']) rows.push(`${r} ${before(r, 'fr')} → ${after(r, 'fr')} / EN ${before(r, 'en')} → ${after(r, 'en')}`);
    ok(!heavier.length, `10 aucune page plus lourde à l'ouverture qu'à ${BASE} (gzip 9, ${PAGES.length} routes × FR et EN) ${heavier.slice(0, 6).join(', ')}`);
    note('10 ' + rows.join(' ; '));
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. pages statiques, 404.html */
{
  const bad = [];
  for (const [f, u] of [['fr/article-reperer-phishing/index.html', 'comprendre'], ['en/outil-vulns/index.html', 'pratiquer'], ['fr/jeux/index.html', 'pratiquer'], ['fr/aide/index.html', 'transverse'], ['en/index.html', 'transverse'], ['404.html', 'transverse']]) {
    const h = rd(f), d = new JSDOM(h).window.document, html = d.documentElement;
    const scripts = [...d.querySelectorAll('script')].filter(s => !(s.getAttribute('src') || '').match(/theme\.js\?v=/) && s.type !== 'application/ld+json');
    const ok1 = html.dataset.univers === u && html.hasAttribute('data-statique') && d.querySelector('.v3.cc-coque .cc-topbar .cc-marque') && d.querySelector('.cc-topbar .cc-langue a[hreflang]') && !d.querySelector('.c-top, .c-sb, .c-bb, .foot, .bg') && !scripts.length
      && (f === '404.html' || (d.querySelector('.cc-pied h2') && d.querySelectorAll('.cc-barre-bas .cc-barre-bas__l').length === 5)) && /v3\/tokens\.css/.test(h);
    if (!ok1) bad.push(f);
  }
  ok(!bad.length, `11 pages statiques et 404.html : coque V3 (barre, langue, pied de page, barre du bas), univers fixé, aucun script hors theme.js ${bad.join(', ')}`);
  const T = rd('theme.js');
  ok(/'statique' in d\.dataset/.test(T) && /t === 'terminal'/.test(T) && /#F7F6F2/.test(T) && /#12161F/.test(T), '11 theme.js : univers de l\'adresse sauf page statique, Terminal → Sombre, couleurs V3');
}

/* ====================================================================== 12. stockage */
{
  const P = rd('pro.js');
  ok(!/barre latérale|sidebar|Terminal/.test(P) && /'cyber-nav': 'Thème choisi dans le filtre/.test(P) && /'cyber-nav': 'Topic chosen in the catalogue filter/.test(P), '12 Confidentialité : « cyber-nav » (filtre des catalogues) et « cyber-theme » (Clair, Sombre, Auto) décrites en FR et en EN');
  const B = await boot('fr', 'accueil');
  for (const r of ['articles', 'comprendre', 'pratiquer', 'outils']) await B.go(r);
  /* lot 6 de la V3 : #outils est le catalogue V3 (filtres .cc-filtre), qui garde le thème partagé dans la même clé cyber-nav */
  const chip = B.d.querySelector('.c-cat-chip[data-th="comptes"], .cc-filtres[data-f="th"] .cc-filtre[data-v="comptes"]'); if (chip) chip.click(); await sleep(20);
  const keys = Object.keys(B.w.localStorage), described = [...P.matchAll(/'(cyber-[\w-]+)':/g)].map(m => m[1]);
  ok(keys.every(k => described.includes(k)) && JSON.parse(B.w.localStorage.getItem('cyber-nav') || '{}').sj === 'comptes', `12 clés écrites (${keys.join(', ')}) toutes décrites ; filtre par thème des catalogues mémorisé dans cyber-nav`);
  B.w.close();
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
