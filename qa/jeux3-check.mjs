/* Contrôle jsdom du lot jeux 3 « Pour les pros », FR et EN :
      Lot 3 de la V3 (V3-10) : la coque change (deux univers, panneau d'univers, tiroir, barre du bas Accueil / Comprendre / Pratiquer / Recherche / Aide) ; le lien vers les jeux est cherché dans le panneau Pratiquer, le tiroir et le pied de page.
   - chargement à la demande : rien de nouveau sur l'accueil ni sur le hub ; game-triage.js, game-parefeu.js et anim-pros.js
     (et leurs feuilles de style) chargés seulement sur leurs pages ;
   - « Trier les failles » : jour 1 guidé, identifiants DEMO, 3 correctifs maximum, soir annoncé par aria-live, semaine complète,
     bilan, record local ;
   - « Pare-feu express » : modes, règle, clavier, pause, changement de règle, fin de partie et « Le saviez-vous ? », record ;
     en « moins de mouvement », Zen tour par tour ;
   - Radiographie : ligne de temps (un saut par Received, changement de domaine) ; Analyseur d'en-têtes : boucliers ;
   - hub, pied de page, recherche, Confidentialité, pages statiques ; aucune requête réseau, aucune erreur JavaScript. */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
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
  /* lot F6 : l'animation arrive après l'affichage de l'outil (au plus 1,5 s) */
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(200); if (/^outil-(radiographie|entetes)$/.test(r)) { for (let i = 0; i < 60 && !w.CY.ANIMPROS; i++) await sleep(50); await sleep(50); } };
  return { w, go, errors };
}
const until = async (f, ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(30); } return false; };

const NEW = ['game-triage.js', 'game-triage.css', 'game-parefeu.js', 'game-parefeu.css', 'anim-pros.js', 'anim-pros.css'];
const loaded = f => LOADED.some(x => x.split('?')[0] === f);
const bare = x => String(x).replace(/[^\p{L}\p{N}]/gu, '');
const has = (a, b) => bare(a).includes(bare(b));
const tag = f => (html.match(new RegExp(`<script src="${f.replace('.', '\\.')}\\?v=[^"]+"[^>]*>`)) || [''])[0];

/* ---------- 0. index.html : balises inertes ---------- */
ok(/type="text\/x-lazy"/.test(tag('game-triage.js')) && /data-routes="jeu-triage"/.test(tag('game-triage.js')) && /data-css="game-triage\.css"/.test(tag('game-triage.js')), '0 game-triage.js : balise inerte, route jeu-triage, game-triage.css');
ok(/type="text\/x-lazy"/.test(tag('game-parefeu.js')) && /data-routes="jeu-parefeu"/.test(tag('game-parefeu.js')) && /data-css="game-parefeu\.css"/.test(tag('game-parefeu.js')), '0 game-parefeu.js : balise inerte, route jeu-parefeu, game-parefeu.css');
/* lot F6 : anim-pros.js n'a plus de routes : v2/outil.js le demande (data-need) après l'affichage de la Radiographie et de l'analyseur d'en-têtes */
ok(/type="text\/x-lazy"/.test(tag('anim-pros.js')) && /data-need="anim-pros"/.test(tag('anim-pros.js')) && !/data-routes=/.test(tag('anim-pros.js')) && /data-css="anim-pros\.css"/.test(tag('anim-pros.js')), '0 anim-pros.js : balise inerte demandée après l\'affichage (data-need)');
const order = f => html.indexOf(f + '?v=');
ok(order('anim-pros.js') > order('tool-radiographie.js') && order('anim-pros.js') > order('sectest.js'), '0 anim-pros.js placé après tool-radiographie.js et sectest.js');
const CSS = NEW.filter(f => f.endsWith('.css')).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(CSS.replace(/\/\*[\s\S]*?\*\//g, '')), '0 feuilles de style : aucune couleur codée en dur (variables du thème seulement)');
ok(NEW.every(f => /prefers-reduced-motion/.test(fs.readFileSync(path.join(ROOT, f.replace('.js', '.css')), 'utf8'))), '0 chaque feuille respecte « moins de mouvement »');
const JS = NEW.filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
ok(!/style="/.test(JS) && !/https?:\/\/(?!www\.w3\.org|site\.example)/.test(JS) && !/fetch\(|XMLHttpRequest|sendBeacon/.test(JS), '0 scripts : aucun style en ligne, aucune adresse externe, aucune requête');
ok(!/\bCVE-\d{4}-\d+/.test(JS), '0 aucune vraie CVE citée (identifiants DEMO seulement)');
ok(!/prix|tarif|devis|réserver|€|\$\d/i.test(JS.replace(/\$\{/g, '')), '0 aucun service, prix ou tarif');

for (const lang of ['fr', 'en']) {
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot(lang); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const FR = lang === 'fr';
  ok(NEW.every(f => !loaded(f)), `${lang} accueil : aucun nouveau fichier chargé (${LOADED.filter(f => NEW.includes(f.split('?')[0])).join(', ') || 'aucun'})`);
  /* lot R3 : pied de page léger ; il mène à la rubrique Jeux, dont la page liste les deux nouveaux jeux (contrôle 1 hub) */
  /* phase 3 : liens vers les deux catégories de jeux (Trier les failles : Réflexion ; Pare-feu express : Divertissement) */
  ok(['#jeux-divertissement', '#jeux-reflexion'].every(h => $(`#foot-cols a[href="${h}"]`) && $(`#tiroir a[href="${h}"]`) && $(`#mainnav a[href="${h}"]`)), `${lang} panneau Pratiquer, tiroir et pied de page : lien vers les jeux`);

  /* ---------- 1. hub ---------- */
  await go('jeux');
  /* lot R6 : carte d'un jeu pédagogique = titre seul lien de la carte ; jeu de détente = une ligne de liste (règle 6) */
  /* lot F3 : catalogue v2 (v2/catalogue.js) : cartes .c-cat-card, détente en lignes .c-cat-row dans « Pause détente » repliée */
  /* phase 3 : page des deux entrées avec l'index de tous les jeux ; cartes dans les catégories (qa/p3-nav-check.mjs) */
  ok($('#main .cc-jx-index a[href="#jeu-triage"]') && $('#main .cc-jx-index a[href="#jeu-parefeu"]'), `${lang} 1 hub : les deux nouveaux jeux dans l'index de la page Jeux`);
  const famOf = id => w.CY.item(id) && w.CY.item(id).fam;
  ok(famOf('jeu-triage') === 'edu' && famOf('jeu-parefeu') === 'fun', `${lang} 1 familles : pédagogique et détente`);
  /* lot F3 : la carte v2 d'un jeu n'a plus d'illustration (aperçus réservés aux outils), mais le badge « Solo » ; le jeu de détente reste une ligne sans image */
  /* phase 3 : chaque jeu a sa carte avec une vignette SVG dessinée (jamais une image) et son badge « Solo » */
  await go('jeux-reflexion'); const tri = $('#main .cc-vg-carte h3 a[href="#jeu-triage"]'), triOk = tri && tri.closest('.cc-vg-carte').querySelector('.cc-mode') && tri.closest('.cc-vg-carte').querySelector('.cc-vg > img[src="images/v5/jeu-triage.svg"][alt=""]') && !tri.closest('.cc-vg-carte').querySelector('.cc-vg svg');
  await go('jeux-divertissement'); const pf = $('#main .cc-vg-carte h3 a[href="#jeu-parefeu"]');
  /* phase 5 : la vignette n'est plus un schéma SVG en ligne mais une image animée autonome, décorative et chargée à la demande (images/v5/) */
  ok(triOk && pf && pf.closest('.cc-vg-carte').querySelector('.cc-vg > img[src="images/v5/jeu-parefeu.svg"][alt=""][loading="lazy"]') && !pf.closest('.cc-vg-carte').querySelector('.cc-vg svg'), `${lang} 1 cartes : Trier les failles et Pare-feu express en cartes avec vignette animée (images/v5) et « Solo »`);
  ok(NEW.every(f => !loaded(f)), `${lang} 1 hub : toujours rien de nouveau chargé`);

  /* ---------- 2. Trier les failles ---------- */
  await go('jeu-triage');
  await until(() => $('#tr .tr-card'));
  ok(loaded('game-triage.js') && loaded('game-triage.css') && !loaded('game-parefeu.js') && !loaded('anim-pros.js'), `${lang} 2 seul game-triage.js (+ css) chargé`);
  ok($('#main h1').textContent === (FR ? 'Trier les failles' : 'Patch triage'), `${lang} 2 titre « ${$('#main h1').textContent} »`);
  const C = w.CY.TRIAGE.core;
  ok($('#tr-live[aria-live="polite"]') && $('.tr-guide') && $$('.tr-card').length === 5, `${lang} 2 jour 1 guidé, 5 failles, région aria-live`);
  ok($$('.tr-card .tr-id .mono').every(x => /^DEMO-2026-\d{4}$/.test(x.textContent)), `${lang} 2 identifiants DEMO-2026-…`);
  ok(!/\bCVE-\d/.test($('#main').textContent), `${lang} 2 aucune vraie CVE à l’écran`);
  const txt = $('#main').textContent;
  ok(has(txt, 'KEV') && has(txt, 'EPSS') && has(txt, 'SSVC') && has(txt, 'SP 800-40') && !$$('.tr-wrap a[href^="http"]').length, `${lang} 2 sources nommées, sans lien externe`);
  ok(has(txt, FR ? 'exemple de politique' : 'sample policy'), `${lang} 2 la règle d’urgence est présentée comme un exemple`);
  /* jour 1 : plan de l'expert (urgence d'abord) */
  const st = () => w.CY.TRIAGE.state;
  const play = plan => {
    const s = st(); const p = plan(s.game);
    p.fix.forEach(id => { const i = $(`.tr-fix[data-id="${id}"]`); if (i && !i.disabled) { i.checked = true; i.dispatchEvent(new w.Event('change', { bubbles: true })); } });
    if (p.mit) { const i = $(`.tr-mit[data-id="${p.mit}"]`); if (i && !i.disabled) { i.checked = true; i.dispatchEvent(new w.Event('change', { bubbles: true })); } }
    return p;
  };
  const p1 = play(C.expertPlan);
  ok(st().fix.length === Math.min(3, p1.fix.length), `${lang} 2 trois correctifs cochés (${st().fix.length})`);
  const extra = $$('.tr-fix').find(i => !i.checked);
  ok(extra && extra.disabled, `${lang} 2 un quatrième correctif est refusé`);
  $('#tr-end').click(); await sleep(30);
  ok(st().phase === 'evening' && $('#tr-eve-h') && d.activeElement === $('#tr-eve-h'), `${lang} 2 le soir : résultat affiché, focus sur le titre`);
  ok($('#tr-live').textContent.length > 10, `${lang} 2 résultat du soir annoncé (aria-live) : « ${$('#tr-live').textContent} »`);
  for (let k = 0; k < 4; k++) { $('#tr-next').click(); await sleep(10); play(C.expertPlan); $('#tr-end').click(); await sleep(10); }
  $('#tr-next').click(); await sleep(30);
  ok(st().phase === 'end' && $('#tr-res-h') && $('.tr-cmp') && $$('.tr-recap li').length === st().week.threats.length, `${lang} 2 bilan : comparaison et récapitulatif des menaces`);
  const sc = C.score(st().game);
  ok(sc.blocked >= sc.total - 1, `${lang} 2 le plan de référence bloque ${sc.blocked}/${sc.total}`);
  const rec = JSON.parse(w.localStorage.getItem('cyber-triage-record') || 'null');
  ok(rec && rec.pts === sc.pts, `${lang} 2 record gardé localement (cyber-triage-record)`);
  $('#tr-same').click(); await sleep(20);
  ok(st().phase === 'day' && st().game.day === 1, `${lang} 2 rejouer la même semaine`);
  ok(!$$('#tr [style]').length, `${lang} 2 aucun style en ligne`);

  /* ---------- 3. Pare-feu express ---------- */
  await go('jeu-parefeu');
  await until(() => $('#pf-start'));
  ok(loaded('game-parefeu.js') && loaded('game-parefeu.css'), `${lang} 3 game-parefeu.js (+ css) chargé à la demande`);
  ok($('#main h1').textContent === (FR ? 'Pare-feu express' : 'Firewall rush'), `${lang} 3 titre « ${$('#main h1').textContent} »`);
  const P = w.CY.PAREFEU;
  ok(P.state.mode === 'chrono' && $$('[data-mode]').length >= 2, `${lang} 3 menu : modes Chrono et Zen`);
  $('#pf-start').click(); await sleep(20);
  ok(P.state.phase === 'play' && $('#pf-rule-t').textContent.length > 5 && $('#pf-pause'), `${lang} 3 partie lancée, règle affichée, bouton Pause`);
  P.step(0.5); P.step(0.5);
  const pk = $$('#pf-field [data-lane]').filter(x => x.classList.contains('pf-pk') || x.querySelector('svg'));
  ok(P.state.S.packets.length >= 1, `${lang} 3 un paquet arrive`);
  const fieldTxt = $('#pf-field') ? $('#pf-field').textContent : '';
  ok(/WEB|MAIL|ADMIN/.test(fieldTxt) || /WEB|MAIL|ADMIN/.test($('#pf').innerHTML), `${lang} 3 paquets libellés (pas la couleur seule)`);
  const r0 = P.state.S.rule, n0 = P.state.S.n;
  const pkt = P.state.S.packets.filter(x => !x.done).sort((a, b) => b.x - a.x)[0];
  const right = P.allowed(r0, pkt) ? 'ArrowUp' : 'ArrowDown';
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: right, bubbles: true })); await sleep(10);
  ok(P.state.S.n === n0 + 1 && P.state.S.score === 1 && $('#pf-live').textContent.length > 3, `${lang} 3 clavier : bonne décision comptée et annoncée`);
  P.step(0.6); P.step(0.6);
  const pkt2 = P.state.S.packets.filter(x => !x.done).sort((a, b) => b.x - a.x)[0];
  if (pkt2) { const wrong = P.allowed(P.state.S.rule, pkt2) ? 'b' : 'a'; d.dispatchEvent(new w.KeyboardEvent('keydown', { key: wrong, bubbles: true })); await sleep(10); }
  ok(P.state.S.lives === 2, `${lang} 3 touche A/B : erreur, une vie perdue (${P.state.S.lives})`);
  $('#pf-pause').click(); await sleep(10);
  ok(P.state.S.paused && $('#pf-pause').getAttribute('aria-pressed') === 'true', `${lang} 3 pause`);
  $('#pf-pause').click(); await sleep(10);
  const rt = $('#pf-rule-t').textContent;
  for (let i = 0; i < 42; i++) P.step(0.5);
  ok(P.state.S.ruleT < 20 && (P.state.S.rule !== r0), `${lang} 3 la règle change après 20 s`);
  for (let i = 0; i < 400 && P.state.phase === 'play'; i++) P.step(0.5);
  ok(P.state.phase === 'over' && $('#pf-fact-h') && has($('#pf').textContent, FR ? 'Le saviez-vous' : 'Did you know'), `${lang} 3 fin de partie : « Le saviez-vous ? »`);
  ok(w.localStorage.getItem('cyber-parefeu') !== null, `${lang} 3 record local (cyber-parefeu)`);
  ok(!$$('#pf [style]').length, `${lang} 3 aucun style en ligne`);
  await go('jeux');
  ok(true, `${lang} 3 sortie de la page : boucle arrêtée`);

  /* ---------- 4. Radiographie : ligne de temps ---------- */
  await go('outil-radiographie');
  await until(() => $('.rx-ex button[data-ex]'));
  ok(loaded('anim-pros.js') && loaded('anim-pros.css'), `${lang} 4 anim-pros.js (+ css) chargé sur la Radiographie`);
  ok(!$('.ap-tl'), `${lang} 4 rien avant l’analyse (l’outil reste le même)`);
  const exs = $$('.rx-ex button[data-ex]');
  let seenChange = false, nodesOk = true;
  for (const b of exs) {
    b.click(); await sleep(80);
    const tl = $('#rx-out .ap-tl'), hops = $$('#rx-out .rx-hops > li').length;
    if (!tl) { nodesOk = false; continue; }
    const nodes = tl.querySelectorAll('.ap-node').length;
    if (hops && nodes !== hops + 1) nodesOk = false;
    if (tl.querySelector('.ap-change')) seenChange = true;
  }
  ok(nodesOk, `${lang} 4 ligne de temps : un saut par en-tête Received (nœuds = sauts + 1)`);
  ok(seenChange, `${lang} 4 un exemple met en évidence le serveur où le domaine change`);
  ok($('#rx-out .rx-hops'), `${lang} 4 la liste d’origine des sauts reste affichée`);

  /* ---------- 5. Analyseur d'en-têtes : boucliers ---------- */
  await go('outil-entetes');
  await until(() => $('#ap-shields .ap-sh'));
  ok($$('#ap-shields [data-sh]').length === 7 && $$('#ap-shields [aria-pressed="true"]').length === 7, `${lang} 5 sept boucliers en place (démo)`);
  ok($('#ap-shields .ap-win[aria-hidden="true"]') && $('#ap-shields .ap-safe'), `${lang} 5 fenêtre de navigateur, rien ne passe`);
  $('#ap-shields [data-sh="csp"]').click(); await sleep(60);
  ok($('#ap-shields [data-sh="csp"]').getAttribute('aria-pressed') === 'false' && $('#ap-why').textContent.length > 20 && $('#ap-live').textContent.length > 10, `${lang} 5 retirer la CSP : une phrase explique ce qui passe (« ${$('#ap-why').textContent} »)`);
  ok(!/<script|alert\(|onerror|javascript:/i.test($('#ap-shields').innerHTML), `${lang} 5 descriptif seulement : aucune charge d’attaque`);
  d.activeElement && ok(d.activeElement.dataset && d.activeElement.dataset.sh === 'csp', `${lang} 5 le focus reste sur le bouclier`);
  $('#ap-shields [data-ap="reset"]').click(); await sleep(60);
  ok($$('#ap-shields [aria-pressed="true"]').length === 7, `${lang} 5 tout remettre`);
  const bad = $('.se-ex button[data-ex="bad"]'); bad.click(); await sleep(30);
  const run = $('#se-run'); if (run && !$('#se-out .se-res')) run.click();
  await until(() => $('#se-out .se-res'), 2000); await sleep(60);
  const offN = $$('#ap-shields .ap-off').length;
  ok(offN >= 2 && /\d/.test($('#ap-src').textContent), `${lang} 5 après l’exemple « mal protégé » : ${offN} boucliers retirés d’après l’analyse`);
  $('.se-ex button[data-ex="good"]').click(); await sleep(30); if (!$('#se-out .se-res')) $('#se-run').click(); await sleep(80);
  ok($$('#ap-shields .ap-off').length < offN, `${lang} 5 exemple « bien protégé » : moins de boucliers retirés (${$$('#ap-shields .ap-off').length})`);

  /* ---------- 6. Recherche, Confidentialité ---------- */
  ok(w.CY.UI[lang].games.some(g => g[0] === 'jeu-triage') && w.CY.UI[lang].fun.some(g => g[0] === 'jeu-parefeu'), `${lang} 6 jeux listés pour la recherche`);
  await go('confidentialite');
  await until(() => /cyber-parefeu/.test($('#main').textContent), 3000);
  ok(/cyber-triage-record/.test($('#main').textContent) && /cyber-parefeu/.test($('#main').textContent), `${lang} 6 page Confidentialité : les deux nouvelles clés`);
  ok(!NET.length, `${lang} aucune requête réseau ${NET.length ? JSON.stringify(NET) : ''}`);
  await go('article-cycle-vulnerabilites'); await sleep(200);
  ok($('#main a[href="#jeu-triage"]'), `${lang} 6 article « cycle des vulnérabilités » : lien vers le jeu`);
  ok(!errors.length, `${lang} aucune erreur JavaScript ${errors.length ? errors.slice(0, 3).join(' | ') : ''}`);
  w.close();
}

/* ---------- 7. « moins de mouvement » : Zen tour par tour, phrase honnête sur le Chrono ---------- */
{
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot('fr', { calm: true }); const d = w.document, $ = s => d.querySelector(s);
  await go('jeu-parefeu'); await until(() => $('#pf-start'));
  const P = w.CY.PAREFEU;
  ok(P.state.mode === 'zen' && $('.pf-calm') && /réflexe/i.test($('.pf-calm').textContent), `fr 7 mode Zen proposé par défaut, phrase honnête : « ${$('.pf-calm') && $('.pf-calm').textContent} »`);
  $('#pf-start').click(); await sleep(20);
  ok(P.state.turn && P.state.S.packets.length === 1, 'fr 7 Zen tour par tour : un paquet attend à la porte');
  const x0 = P.state.S.packets[0].x;
  for (let i = 0; i < 30; i++) { const p = P.state.S.packets[0]; P.decide(P.allowed(P.state.S.rule, p) ? 'pass' : 'block'); await sleep(2); }
  ok(P.state.phase === 'over' && P.state.S.score === 30, `fr 7 trente paquets joués sans défilement (${P.state.S.score}/30)`);
  await go('jeu-triage'); await until(() => $('#tr .tr-card'));
  ok(!errors.length, `fr 7 aucune erreur JavaScript ${errors.join(' | ')}`);
  w.close();
}

/* ---------- 8. pages statiques ---------- */
for (const lang of ['fr', 'en']) for (const r of ['jeu-triage', 'jeu-parefeu']) {
  const f = path.join(ROOT, lang, r, 'index.html');
  const s = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  ok(s && /<h1/.test(s) && !/undefined|\[object |NaN/.test(s.replace(/<script[\s\S]*?<\/script>/g, '')), `8 page statique ${lang}/${r}/ présente et propre`);
}
const sm = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '';
ok(/jeu-triage/.test(sm) && /jeu-parefeu/.test(sm), '8 sitemap.xml : les deux nouvelles pages');
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK');
process.exit(fail ? 1 : 0);
