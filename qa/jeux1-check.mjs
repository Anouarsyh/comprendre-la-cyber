/* Contrôle jsdom du lot jeux 1, FR et EN :
      Lot 3 de la V3 (V3-10) : la coque change (deux univers, panneau d'univers, tiroir, barre du bas Accueil / Comprendre / Pratiquer / Recherche / Aide) ; le lien vers les jeux est cherché dans le panneau Pratiquer, le tiroir et le pied de page.
   - chargement à la demande : rien de nouveau sur l’accueil ; game-verif.js, game-motsmeles.js et game-chaine.js
     (et leurs feuilles de style) chargés seulement sur leur page ; three.js jamais chargé sans demande ;
   - « Vérifier avant d’agir » : 14 scénarios par niveau, mêmes réponses FR/EN, contenu fictif (domaines .example,
     aucun numéro de téléphone, aucun lien), une réponse jouée et expliquée, partie complète, record local, niveau Travail ;
   - « Mots mêlés cyber » : grilles 8, 10 et 12 bien formées, mots du glossaire, un mot trouvé au clic et au clavier,
     définition affichée avec un lien vers le glossaire, partie gagnée et record local ;
   - « Arrêtez la chaîne d’attaque » : jeu inchangé, plan SVG, mur dressé et attaque arrêtée après une bonne parade ;
   - Mémoire : cartes en 3D CSS (game-memoire.css chargé) ; « Détente » partout en français ;
   - hub, pied de page, recherche et page Confidentialité ; aucune requête réseau, aucune erreur JavaScript. */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import vm from 'vm';
import fs from 'fs'; import path from 'path';
const ROOT = SITE_ROOT;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const NET = [], LOADED = [];
async function boot(lang, opts = {}) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = q => ({ matches: !!(opts.calm && /reduced-motion: reduce/.test(q)), addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = (...a) => { NET.push(['fetch', String(a[0])]); return Promise.reject(new Error('offline')); };
  w.XMLHttpRequest = class { open(m, u) { NET.push(['xhr', u]); } send() {} setRequestHeader() {} };
  w.navigator.sendBeacon = u => { NET.push(['beacon', u]); return false; };
  w.WebSocket = class { constructor(u) { NET.push(['ws', u]); } };
  w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  if (w.HTMLDialogElement && !w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); }; w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); }; }
  w.addEventListener('unhandledrejection', e => errors.push('rejet : ' + (e.reason && e.reason.stack ? e.reason.stack.split('\n').slice(0, 3).join(' ') : String(e.reason))));
  w.Element.prototype.scrollIntoView = function () {};
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  /* chargeur : un <script src> ajouté par lazy.js est lu sur le disque et exécuté, comme dans un navigateur */
  const mo = new w.MutationObserver(ms => ms.forEach(mu => mu.addedNodes.forEach(n => {
    if (n.nodeName === 'SCRIPT' && n.src && n.type !== 'text/x-lazy') {
      const u = new URL(n.src); if (u.origin !== 'https://x.test') { NET.push(['script', n.src]); return; }
      LOADED.push(u.pathname.slice(1));
      const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, u.pathname.slice(1)), 'utf8'); w.document.body.appendChild(sc);
      setTimeout(() => n.dispatchEvent(new w.Event('load')), 0);
    }
    if (n.nodeName === 'LINK' && n.href) { const u = new URL(n.href); if (u.origin !== 'https://x.test') NET.push(['link', n.href]); else LOADED.push(u.pathname.slice(1)); setTimeout(() => n.dispatchEvent(new w.Event('load')), 0); }
  }))); [w.document.head, w.document.body].forEach(n => mo.observe(n, { childList: true }));
  for (const m of html.matchAll(/<script src="([^"?]+)[^"]*"([^>]*)><\/script>/g)) {
    if (/text\/x-lazy/.test(m[2])) { const t = w.document.createElement('script'); t.type = 'text/x-lazy'; for (const a of m[0].matchAll(/(data-[a-z]+|src)="([^"]*)"/g)) t.setAttribute(a[1], a[2]); w.document.body.appendChild(t); continue; }
    const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8'); w.document.body.appendChild(sc);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(200); };
  return { w, go, errors };
}
const until = async (f, ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(30); } return false; };
const NEW = ['game-verif.js', 'game-motsmeles.js', 'game-chaine.js', 'game-verif.css', 'game-motsmeles.css', 'game-chaine.css', 'game-memoire.css', 'scene3d.js', 'vendor/three-r187.min.js'];
const loaded = f => LOADED.some(x => x.split('?')[0] === f);
/* typo.js ajoute des espaces insécables : on compare les lettres seulement */
const bare = x => String(x).replace(/[^\p{L}\p{N}]/gu, '');
const has = (a, b) => bare(a).includes(bare(b));

/* ---------- 0. index.html : balises inertes, rien de nouveau chargé d’office ---------- */
const tag = f => (html.match(new RegExp(`<script src="${f.replace('.', '\\.')}\\?v=[^"]+"[^>]*>`)) || [''])[0];
ok(/type="text\/x-lazy"/.test(tag('game-verif.js')) && /data-routes="jeu-verifier"/.test(tag('game-verif.js')) && /data-css="game-ia\.css game-verif\.css"/.test(tag('game-verif.js')), '0 game-verif.js : balise inerte, route jeu-verifier, styles game-ia.css + game-verif.css');
ok(/type="text\/x-lazy"/.test(tag('game-motsmeles.js')) && /data-routes="jeu-mots-meles"/.test(tag('game-motsmeles.js')), '0 game-motsmeles.js : balise inerte, route jeu-mots-meles');
ok(/type="text\/x-lazy"/.test(tag('game-chaine.js')) && /data-routes="jeu-attaque"/.test(tag('game-chaine.js')), '0 game-chaine.js : balise inerte, route jeu-attaque');
ok(/data-css="game-memoire\.css"/.test(tag('games.js')), '0 games.js charge game-memoire.css');
ok(!/three|scene3d/.test(html), '0 index.html ne cite ni three.js ni scene3d.js');
ok(!/function viewChain|cPicks/.test(fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8')), '0 le jeu de la chaîne n’est plus dans app.js (chargé à la demande)');

const PHONE = /(\+\d{2}[\s.]?\d)|(\b0\d([\s.]?\d{2}){4}\b)|(\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b)|(\b\d{5}\b(?![\s\u202f\u00a0]?(€|£|\$|Ko|KB)))/;
const DOMAIN = /\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|fr|net|org|io|co|uk|gouv|info|example)\b/gi;
for (const lang of ['fr', 'en']) {
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot(lang); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const FR = lang === 'fr';
  NET.length = 0;
  ok(NEW.every(f => !loaded(f)), `${lang} accueil : aucun nouveau fichier chargé (${LOADED.filter(f => NEW.includes(f.split('?')[0])).join(', ') || 'aucun'})`);
  ok(!$('#main a[href="#jeu-verifier"].card'), `${lang} accueil : la vitrine des jeux garde ses quatre cartes`);
  /* phase 3 : l'accueil mène aux deux catégories de jeux (porte Pratiquer) */
  ok(/mots mêlés|word search/.test($('#main').textContent) || !!$('#main a[href="#jeux"], #main a[href="#jeux-divertissement"]'), `${lang} accueil : les jeux (dont les mots mêlés) sont accessibles depuis l’accueil`);
  /* lot R3 : pied de page léger ; il mène à la rubrique Jeux, dont la page liste les deux nouveaux jeux (contrôle 1 hub) */
  /* phase 3 : le panneau Pratiquer, le tiroir et le pied de page mènent aux deux catégories (Mots mêlés : Divertissement, Vérifier : Réflexion) */
  ok(['#jeux-divertissement', '#jeux-reflexion'].every(h => $(`#foot-cols a[href="${h}"]`) && $(`#tiroir a[href="${h}"]`) && $(`#mainnav a[href="${h}"]`)), `${lang} panneau Pratiquer, tiroir et pied de page : lien vers les jeux`);

  /* ---------- 1. hub Jeux ---------- */
  await go('jeux');
  const edu = $('#main .fam-g, #main section'); // présence générale
  /* lot R6 : carte d'un jeu pédagogique = titre seul lien de la carte ; jeu de détente = une ligne de liste (règle 6) */
  /* lot F3 : catalogue v2 ; phase 3 : page des deux entrées (index de tous les jeux), cartes dans chaque catégorie (qa/p3-nav-check.mjs) */
  ok($('#main .cc-jx-index a[href="#jeu-verifier"]') && $('#main .cc-jx-index a[href="#jeu-mots-meles"]'), `${lang} 1 hub : les deux nouveaux jeux dans l'index de la page Jeux`);
  await go('jeux-reflexion'); const c1 = $('#main .cc-vg-carte h3 a[href="#jeu-verifier"]'); await go('jeux-divertissement'); const c2 = $('#main .cc-vg-carte h3 a[href="#jeu-mots-meles"]');
  ok(c1 && c2, `${lang} 1 catégories : cartes des deux nouveaux jeux (Jeux de réflexion, Divertissement)`);
  const famOf = id => w.CY.item(id) && w.CY.item(id).fam;
  ok(famOf('jeu-verifier') === 'edu' && famOf('jeu-mots-meles') === 'fun', `${lang} 1 familles : pédagogique et détente`);
  /* phase 3 : « Divertissement » devient le nom voulu de la catégorie (demande du propriétaire, 24 déc.) : contrôle inversé */
  ok(FR ? /Divertissement/.test(d.body.textContent) : true, `${lang} 1 catégorie « Divertissement » nommée sur la page`);

  /* ---------- 2. Vérifier avant d’agir ---------- */
  await go('jeu-verifier');
  ok(loaded('game-verif.js') && loaded('game-ia.css') && loaded('game-verif.css'), `${lang} 2 chargé à la demande : game-verif.js, game-ia.css, game-verif.css`);
  ok(!loaded('game-motsmeles.js') && !loaded('game-chaine.js'), `${lang} 2 les autres nouveaux jeux ne sont pas chargés`);
  ok($('#main h1') && $('#main h1').textContent === (FR ? 'Vérifier avant d’agir' : 'Check before you act'), `${lang} 2 titre : ${$('#main h1') && $('#main h1').textContent}`);
  ok($$('.vf-mode [data-mode]').length === 2 && $('.vf-mode [data-mode="perso"]').getAttribute('aria-pressed') === 'true', `${lang} 2 deux niveaux, Vie perso par défaut`);
  ok($$('#vf .vf-b').length === 4 && $$('#vf .vf-b').every((b, i) => b.getAttribute('aria-keyshortcuts') === String(i + 1)), `${lang} 2 quatre décisions, touches 1 à 4`);
  ok(!$('#vf .vf-card a[href]'), `${lang} 2 aucun lien cliquable dans le message`);
  /* données : 16 scénarios par niveau, mêmes réponses dans les deux langues, contenu fictif */
  /* lot F7 : scénarios dans game-verif-fr.js et game-verif-en.js (une langue chargée à la fois) ; lus ici tous les deux */
  const S = (() => { const c = { window: {}, CY: {} }; c.window.CY = c.CY; vm.runInNewContext(['game-verif-fr.js', 'game-verif-en.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n'), c); return { fr: c.CY.VFX.fr.S, en: c.CY.VFX.en.S }; })();
  ok(['perso', 'travail'].every(m => S.fr[m].length === 16 && S.en[m].length === 16 && S.fr[m].every((x, i) => x.a === S.en[m][i].a && x.ch === S.en[m][i].ch && x.leg === S.en[m][i].leg && String(x.ok) === String(S.en[m][i].ok))), `${lang} 2 16 scénarios par niveau, mêmes réponses FR/EN`);
  const all = [...S.fr.perso, ...S.fr.travail, ...S.en.perso, ...S.en.travail];
  ok(['run', 'call', 'dual', 'report'].every(k => all.some(x => x.a === k)) && all.every(x => x.why.length > 60 && x.les.length > 40 && x.m.length >= 2), `${lang} 2 chaque décision est la bonne au moins une fois ; chaque scénario est expliqué`);
  const txt = all.map(x => [x.t, x.from, ...x.m, x.why, x.les].join(' ')).join(' ');
  const doms = [...new Set((txt.match(DOMAIN) || []).map(x => x.toLowerCase()))];
  ok(doms.length > 3 && doms.every(x => /\.example$/.test(x)), `${lang} 2 domaines réservés uniquement (${doms.filter(x => !/\.example$/.test(x)).join(', ') || doms.length + ' domaines .example'})`);
  ok(!PHONE.test(txt.replace(/\d{4}-\d{3}/g, '')), `${lang} 2 aucun numéro de téléphone (${(txt.match(PHONE) || [''])[0]})`);
  ok(!/https?:\/\//.test(txt), `${lang} 2 aucune adresse web complète dans les scénarios`);
  /* une réponse jouée */
  const s0 = $('#vf-t').textContent;
  const nsp = x => x.replace(/[\u00a0\u202f\s]+/g, ' ').trim();
  const sc0 = [...S[lang].perso].find(x => nsp(x.t) === nsp(s0));
  ok(!!sc0, `${lang} 2 le scénario affiché vient du niveau Vie perso`);
  $(`#vf .vf-b[data-a="${sc0.a}"]`).click(); await sleep(30);
  ok($('#vf-fb .ia-fb') && has($('#vf-fb').textContent, sc0.les) && /\+1\d\d|\+100/.test($('#vf-fb .ia-gain').textContent), `${lang} 2 bonne réponse : explication, leçon et points (${$('#vf-fb .ia-gain') && $('#vf-fb .ia-gain').textContent})`);
  ok($('#vf-live').textContent.length > 20 && d.activeElement && d.activeElement.id === 'vf-next', `${lang} 2 résultat annoncé (aria-live), focus sur « suivant »`);
  ok($$('#vf .vf-b:disabled').length === 4 && $('#vf .vf-b.best'), `${lang} 2 décisions verrouillées, meilleure décision marquée`);
  /* le reste de la partie : clavier (touche 4) puis bouton suivant */
  for (let i = 1; i < 8; i++) {
    $('#vf-next').click(); await sleep(20);
    d.body.dispatchEvent(new w.KeyboardEvent('keydown', { key: '4', bubbles: true })); await sleep(20);
  }
  $('#vf-next').click(); await sleep(30);
  ok($('#vf-sum') && $$('.ia-recap li').length === 8, `${lang} 2 bilan : huit scénarios récapitulés`);
  const rec = JSON.parse(w.localStorage.getItem('cyber-verifier-record') || 'null');
  ok(rec && rec.perso > 0, `${lang} 2 record local par niveau (cyber-verifier-record = ${JSON.stringify(rec)})`);
  ok(/cybermalveillance\.gouv\.fr/.test($('#main').textContent) && /NCSC/.test($('#main').textContent) && !$$('#main a[href*="cybermalveillance"], #main a[href*="ncsc"]').length, `${lang} 2 sources nommées, sans lien`);
  $('#vf-other').click(); await sleep(30);
  const s1 = $('#vf-t').textContent;
  ok($('.vf-mode [data-mode="travail"]').getAttribute('aria-pressed') === 'true' && S[lang].travail.some(x => x.t === s1), `${lang} 2 niveau Travail : « ${s1} »`);

  /* ---------- 3. Mots mêlés ---------- */
  await go('jeu-mots-meles');
  ok(loaded('game-motsmeles.js') && loaded('game-motsmeles.css'), `${lang} 3 chargé à la demande : game-motsmeles.js et sa feuille de style`);
  const WS = w.CY.WORDSEARCH;
  ok($('#main h1').textContent === (FR ? 'Mots mêlés cyber' : 'Cyber word search'), `${lang} 3 titre`);
  ok($$('#mm-grid [role=row]').length === 8 && $$('#mm-grid .mm-c').length === 64 && $$('#mm-words li').length === 8, `${lang} 3 grille 8 × 8 et 8 mots`);
  ok($$('#mm-grid .mm-c[tabindex="0"]').length === 1, `${lang} 3 un seul arrêt de tabulation dans la grille`);
  /* glossaire : chaque mot renvoie à une entrée existante */
  const glSrc = fs.readFileSync(path.join(ROOT, 'glossaire.js'), 'utf8');
  const glIds = new Set([...glSrc.matchAll(/^ \['([a-z0-9-]+)'/gm)].map(m => m[1]));
  ok(WS.WORDS[lang].every(([wd, id, def]) => /^[A-Z]{4,12}$/.test(wd) && glIds.has(id) && def.length > 20), `${lang} 3 ${WS.WORDS[lang].length} mots : A à Z, 4 à 12 lettres, entrée du glossaire existante, définition`);
  /* génération : 3 tailles × 60 grilles */
  let bad = 0;
  for (const sz of [8, 10, 12]) for (let k = 0; k < 60; k++) {
    const P = WS.place(sz);
    if (!P || P.words.length !== WS.SIZES[sz].n || P.grid.length !== sz || P.grid.some(r => r.length !== sz || r.some(c => !/^[A-Z]$/.test(c)))) { bad++; continue; }
    if (P.words.some(x => x.cells.map(([r, c]) => P.grid[r][c]).join('') !== x.w)) bad++;
    if (sz === 8 && P.words.some(x => x.cells.length > 1 && x.cells[1][0] !== x.cells[0][0] && x.cells[1][1] !== x.cells[0][1])) bad++;
  }
  ok(!bad, `${lang} 3 180 grilles générées (8, 10, 12) : mots bien posés, tailles et directions respectées (${bad} anomalie)`);
  /* un mot trouvé au clic : première puis dernière lettre */
  const G = WS.grid, W0 = G.words[0];
  const cell = ([r, c]) => $(`#mm-grid .mm-c[data-r="${r}"][data-c="${c}"]`);
  cell(W0.cells[0]).click(); await sleep(10);
  ok(cell(W0.cells[0]).getAttribute('aria-pressed') === 'true' && /colonne|column/.test(cell(W0.cells[0]).getAttribute('aria-label')), `${lang} 3 première lettre choisie (aria-pressed, position annoncée)`);
  cell(W0.cells[W0.cells.length - 1]).click(); await sleep(10);
  ok(W0.found && $$('#mm-grid .mm-c.on').length >= W0.w.length && $('#mm-n').textContent.startsWith('1 /'), `${lang} 3 « ${W0.w} » trouvé au clic`);
  const df = $('#mm-defs li');
  ok(df && has(df.textContent, W0.d) && df.querySelector(`a[href="#glossaire/gl-${W0.id}"]`), `${lang} 3 définition affichée avec un lien vers le glossaire`);
  /* une sélection qui ne forme pas une ligne droite est refusée sans rien casser */
  cell([0, 0]).click(); cell([1, 2]).click(); await sleep(40);
  ok(G.words.filter(x => x.found).length === 1 && $('#mm-grid .mm-c.st'), `${lang} 3 sélection hors ligne droite refusée, début gardé`);
  $('#mm-grid .mm-c.st').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(10);
  ok(!$('#mm-grid .mm-c.st'), `${lang} 3 Échap annule la sélection`);
  /* au clavier : flèches pour aller au mot suivant, Espace (clic) au début puis à la fin, dans l’autre sens */
  const W1 = G.words.find(x => !x.found);
  const first = $('#mm-grid .mm-c[tabindex="0"]'); first.focus();
  first.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  ok(d.activeElement && d.activeElement.classList.contains('mm-c') && d.activeElement.getAttribute('tabindex') === '0' && d.activeElement !== first, `${lang} 3 flèche droite : le focus se déplace dans la grille`);
  cell(W1.cells[W1.cells.length - 1]).click(); cell(W1.cells[0]).click(); await sleep(10);
  ok(W1.found, `${lang} 3 « ${W1.w} » trouvé en partant de la dernière lettre`);
  for (const x of G.words.filter(y => !y.found)) { cell(x.cells[0]).click(); cell(x.cells[x.cells.length - 1]).click(); }
  await sleep(60);
  ok(G.words.every(x => x.found) && /Bravo|Well done/.test($('#mm-msg').textContent), `${lang} 3 partie gagnée : « ${$('#mm-msg').textContent} »`);
  const mrec = JSON.parse(w.localStorage.getItem('cyber-motsmeles') || 'null');
  ok(mrec && Number.isFinite(mrec[8]), `${lang} 3 record de temps local (cyber-motsmeles = ${JSON.stringify(mrec)})`);
  $('.mm-size [data-size="12"]').click(); await sleep(30);
  ok($$('#mm-grid .mm-c').length === 144 && $$('#mm-words li').length === 12 && $('#mm-grid').classList.contains('mm-g12'), `${lang} 3 grille 12 × 12, 12 mots`);
  await go('glossaire/gl-' + W0.id);
  ok(d.getElementById('gl-' + W0.id), `${lang} 3 le lien du glossaire mène à l’entrée gl-${W0.id}`);

  /* ---------- 4. Chaîne d’attaque ---------- */
  await go('jeu-attaque');
  ok(loaded('game-chaine.js') && loaded('game-chaine.css'), `${lang} 4 chargé à la demande : game-chaine.js et game-chaine.css`);
  ok($('#gc-flat svg') && $$('#gc-flat .gc-node').length === 8 && !$('#gc-flat .gc-wall'), `${lang} 4 plan SVG affiché par défaut, aucun mur au départ`);
  ok($('#gc-view').hidden && /WebGL|3D/.test($('#gc-kb').textContent), `${lang} 4 sans WebGL 2 : pas de bouton 3D, phrase d’explication`);
  const C = w.CY.D().CHAIN;
  $(`#cg [data-k="${C[0].ok}"]`).click(); await sleep(20);
  ok($$('#gc-flat .gc-wall').length === 1 && $('#gc-flat .gc-halt') && /1/.test($('#gc-cap').textContent), `${lang} 4 bonne parade : un mur, attaque arrêtée (« ${$('#gc-cap').textContent} »)`);
  ok(w.CY.CHAINE.mapData().reach === 0 && w.CY.CHAINE.mapData().walls.filter(x => x.on).length === 1, `${lang} 4 données de la scène 3D : arrêt à l’étape 1, un mur`);
  ok(!loaded('scene3d.js') && !loaded('vendor/three-r187.min.js'), `${lang} 4 three.js et scene3d.js non chargés`);
  ok($('#cg .chain .ok'), `${lang} 4 le jeu garde sa chaîne d’étapes`);

  ok(!NET.length, `${lang} aucune requête réseau sur les pages du lot ${NET.length ? JSON.stringify(NET) : ''}`);
  /* ---------- 5. Mémoire et « Détente » ---------- */
  await go('jeu-memoire');
  ok(loaded('game-memoire.css') && $$('#memo .mc .mc-in .f').length === 32, `${lang} 5 Mémoire : game-memoire.css chargé, cartes à retourner (.mc-in)`);
  /* lot F7 : gabarit des jeux (v2/jeu.js) : le format est la première puce de l'en-tête, plus un surtitre .kicker */
  const kick = $$('#main .kicker, #main .c-g7-fmt').map(k => k.textContent.trim());
  ok(kick.includes(FR ? 'Divertissement' : 'Just for fun'), `${lang} 5 format affiché : ${kick.join(' | ')} (phase 3 : « Divertissement » au lieu de « Jeu de détente »)`);
  const css = fs.readFileSync(path.join(ROOT, 'game-memoire.css'), 'utf8');
  ok(/rotateY\(180deg\)/.test(css) && /preserve-3d/.test(css) && /prefers-reduced-motion:reduce\)\{[\s\S]*transform:none/.test(css), `${lang} 5 retournement 3D CSS, désactivé avec « moins de mouvement »`);

  /* ---------- 6. Recherche et Confidentialité ---------- */
  ok(w.CY.UI[lang].games.some(g => g[0] === 'jeu-verifier') && w.CY.UI[lang].fun.some(g => g[0] === 'jeu-mots-meles'), `${lang} 6 jeux listés pour la recherche`);
  await go('confidentialite');
  await until(() => /cyber-motsmeles/.test($('#main').textContent), 3000);
  ok(/cyber-verifier-record/.test($('#main').textContent) && /cyber-motsmeles/.test($('#main').textContent), `${lang} 6 page Confidentialité : les deux nouvelles clés`);

  ok(!NET.length && !$('#g-board') && !$('#g-show'), `${lang} Mémoire et Confidentialité : aucune requête réseau, plus de classement public ${NET.length ? JSON.stringify(NET) : ''}`);
  ok(!errors.length, `${lang} aucune erreur JavaScript ${errors.length ? errors.slice(0, 3).join(' | ') : ''}`);
  w.close();
}
/* ---------- 7. Chaîne : appareil avec WebGL 2 et « moins de mouvement » ----------
   jsdom ne sait pas charger un module : la vue 3D échoue, et la vue simple doit reprendre la main proprement. */
{
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot('fr', { calm: true }); const d = w.document, $ = s => d.querySelector(s);
  w.WebGL2RenderingContext = function () {};
  const orig = w.HTMLCanvasElement.prototype.getContext;
  w.HTMLCanvasElement.prototype.getContext = function (t) { return t === 'webgl2' ? { getExtension: () => ({ loseContext() {} }) } : orig.call(this, t); };
  await go('jeu-attaque');
  ok(!$('#gc-view').hidden && $('#gc-view [data-v="2d"]').getAttribute('aria-pressed') === 'true', 'fr 7 avec WebGL 2 : bascule Vue simple / Vue 3D, vue simple par défaut');
  ok(!$('#gc-flat svg').classList.contains('live'), 'fr 7 moins de mouvement : schéma sans animation');
  ok(!loaded('scene3d.js'), 'fr 7 rien de 3D chargé avant la demande');
  $('#gc-view [data-v="3d"]').click();
  await until(() => $('#gc-msg').textContent && !/Chargement/.test($('#gc-msg').textContent), 3000);
  ok($('#gc-flat svg') && !$('#gc-flat').hidden && $('#gc-view [data-v="2d"]').getAttribute('aria-pressed') === 'true' && /vue simple|schéma/.test($('#gc-msg').textContent), `fr 7 échec du chargement 3D : retour à la vue simple (« ${$('#gc-msg').textContent} »)`);
  ok(errors.every(e => /jeu-attaque 3D/.test(e)), 'fr 7 aucune autre erreur JavaScript');
  w.close();
}
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK');
process.exit(fail ? 1 : 0);
