/* Contrôle jsdom du lot jeux 2 (« les outils deviennent réactifs » + « Pixels cachés »), FR et EN :
   - chargement à la demande : rien de nouveau sur l’accueil ; game-pixels.js sur jeu-pixels, anim-outils.js sur les quatre outils ;
   - Pixels cachés : grilles à solution unique, clavier, appui long, partie gagnée, lien de l’icône, record local ;
   - Phishing ou pas ? : chaque puce de l’explication reliée à un indice allumé, dans tous les messages des deux niveaux ;
   - email : le sort de l’usurpation suit la politique collée (none, quarantine, reject, t=y, pct, +all) ;
   - vulnérabilités : faille qui fait le tour de l’anneau, Pause, flèches de mouvement au changement de tri ;
   - labo : course sur échelle logarithmique avec les vitesses de CY.CRACK, jamais le mot de passe tapé ;
   - risques : flèche inhérent → résiduel ; Confidentialité : toutes les clés cyber-… ; mouvement réduit ;
   - pages statiques ; aucune requête réseau, aucune erreur JavaScript. */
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
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(200); };
  return { w, go, errors };
}
const until = async (f, ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(30); } return false; };

const NEW = ['game-pixels.js', 'game-pixels.css', 'anim-outils.js', 'anim-outils.css'];
const loaded = f => LOADED.some(x => x.split('?')[0] === f);
const bare = x => String(x).replace(/[^\p{L}\p{N}]/gu, '');
const has = (a, b) => bare(a).includes(bare(b));
const flat = s => String(s).replace(/[\u00a0\u202f]/g, ' ');
const fire = (w, el, type, init = {}) => el.dispatchEvent(new w.Event(type, { bubbles: true, cancelable: true, ...init }));
const key = (w, el, k) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

/* ---------- 0. index.html et fichiers ---------- */
const tag = f => (html.match(new RegExp(`<script src="${f.replace('.', '\\.')}\\?v=[^"]+"[^>]*>`)) || [''])[0];
ok(/type="text\/x-lazy"/.test(tag('game-pixels.js')) && /data-routes="jeu-pixels"/.test(tag('game-pixels.js')) && /data-css="game-pixels\.css"/.test(tag('game-pixels.js')), '0 game-pixels.js : balise inerte, route jeu-pixels, style game-pixels.css');
ok(/type="text\/x-lazy"/.test(tag('anim-outils.js')) && /data-routes="outil-email outil-vulns outil-labo outil-risques"/.test(tag('anim-outils.js')) && /data-css="anim-outils\.css"/.test(tag('anim-outils.js')) && /data-ready="CY\.ANIM"/.test(tag('anim-outils.js')), '0 anim-outils.js : balise inerte, quatre routes, data-ready CY.ANIM');
ok(!/three|scene3d/.test(tag('anim-outils.js') + tag('game-pixels.js')), '0 aucun Three.js dans le lot');
for (const f of NEW) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  ok(!/https?:\/\/(?!www\.w3\.org)/.test(s.replace(/\/\*[\s\S]*?\*\//g, '')), `0 ${f} : aucune adresse externe dans le code`);
  if (f.endsWith('.css')) ok(!/#[0-9a-f]{3,8}\b|rgba?\(/i.test(s.replace(/\/\*[\s\S]*?\*\//g, '')), `0 ${f} : aucune couleur codée en dur`);
}
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
ok(!/function initEmail|emailFlow|PixelsCore/.test(app), '0 rien du lot dans app.js à part les libellés du jeu');
ok(!/style="/.test(fs.readFileSync(path.join(ROOT, 'anim-outils.js'), 'utf8')), '0 anim-outils.js : aucun style= en ligne');

for (const lang of ['fr', 'en']) {
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot(lang); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  const FR = lang === 'fr';
  ok(NEW.every(f => !loaded(f)), `${lang} accueil : aucun fichier du lot chargé (${LOADED.filter(f => NEW.includes(f.split('?')[0])).join(', ') || 'aucun'})`);
  NET.length = 0;

  /* ---------- 1. Pixels cachés ---------- */
  await go('jeu-pixels');
  ok(loaded('game-pixels.js') && loaded('game-pixels.css') && !loaded('anim-outils.js'), `${lang} 1 jeu-pixels : game-pixels.js et .css chargés à la demande, rien d’autre`);
  ok(has($('#main h1').textContent, FR ? 'Pixels cachés' : 'Hidden pixels'), `${lang} 1 titre « ${$('#main h1').textContent} »`);
  const PX = w.CY.PIXELS;
  ok(PX && PX.ok.size === 12 && PX.PUZZLES.every(p => PX.solve(...Object.values(PX.cluesOf(PX.toGrid(p.rows))), 2).n === 1), `${lang} 1 douze grilles, toutes à solution unique`);
  ok($$('.px-size [data-size]').length === 3 && $('#px-grid[role=grid]') && $$('#px-grid .px-c').length === 25, `${lang} 1 trois tailles, grille 5 × 5 en role=grid`);
  /* clavier */
  let c0 = $('.px-c[data-r="0"][data-c="0"]'); c0.focus();
  key(w, c0, 'ArrowRight');
  ok(d.activeElement && d.activeElement.dataset.c === '1' && d.activeElement.tabIndex === 0 && c0.tabIndex === -1, `${lang} 1 flèche droite : le focus passe à la case suivante (tabindex mobile)`);
  key(w, d.activeElement, 'x');
  ok($('.px-c[data-r="0"][data-c="1"]').classList.contains('s2'), `${lang} 1 touche X : croix`);
  key(w, d.activeElement, ' ');
  ok($('.px-c[data-r="0"][data-c="1"]').classList.contains('s1'), `${lang} 1 Espace : case noircie`);
  key(w, d.activeElement, 'Delete');
  ok($('.px-c[data-r="0"][data-c="1"]').classList.contains('s0'), `${lang} 1 Suppr : case vidée`);
  /* appui long = croix */
  const c2 = $('.px-c[data-r="1"][data-c="1"]');
  fire(w, c2, 'pointerdown'); await sleep(520);
  ok($('.px-c[data-r="1"][data-c="1"]').classList.contains('s2'), `${lang} 1 appui long : croix`);
  fire(w, $('.px-c[data-r="1"][data-c="1"]'), 'click');
  ok($('.px-c[data-r="1"][data-c="1"]').classList.contains('s2'), `${lang} 1 le clic qui suit l’appui long est ignoré`);
  /* partie gagnée */
  const P = PX.state.P;
  P.rows.forEach((row, r) => [...row].forEach((ch, c) => { const b = $(`.px-c[data-r="${r}"][data-c="${c}"]`); const on = b.classList.contains('s1'); if ((ch === '#') !== on && !PX.state.won) b.click(); }));
  const win = $('#px-win');
  ok(PX.state.won && !win.hidden && $('#px-grid').classList.contains('won') && !$$('.px-c.s2').length, `${lang} 1 grille résolue : victoire, croix effacées`);
  const link = win.querySelector('a.btn');
  const target = link && link.getAttribute('href').slice(1);
  ok(link && (w.CY.ROUTES[target] || target.startsWith('article-') || target.startsWith('fiche-')), `${lang} 1 l’icône révélée renvoie vers ${link && link.getAttribute('href')}`);
  const rec = JSON.parse(w.localStorage.getItem('cyber-pixels') || '{}');
  ok(rec[P.id] >= 0 && typeof rec[P.id] === 'number', `${lang} 1 record local enregistré (cyber-pixels)`);
  ok($('#px-next'), `${lang} 1 bouton « Grille suivante »`);
  $('#px-next').click();
  ok(PX.state.P.id !== P.id && !PX.state.won, `${lang} 1 grille suivante chargée`);
  $('.px-size [data-size="10"]').click();
  ok($$('#px-grid .px-c').length === 100 && $$('#px-pick [data-p]').length === 4, `${lang} 1 taille 10 × 10 : 100 cases, 4 grilles`);
  for (const p of PX.PUZZLES) {
    const k = w.CY.t ? null : null;
    const h = p.href.slice(1);
    if (!(w.CY.ROUTES[h] || h.startsWith('article-') || h.startsWith('fiche-'))) ok(false, `${lang} 1 lien ${p.href} inconnu`);
  }
  await go('jeux');
  ok($('#main a[href="#jeu-pixels"]'), `${lang} 1 la page Jeux cite Pixels cachés`);
  ok([...d.querySelectorAll('footer a[href="#jeu-pixels"], .site-foot a[href="#jeu-pixels"]')].length > 0 || /jeu-pixels/.test(d.body.innerHTML), `${lang} 1 lien présent dans le site (pied de page ou plan)`);

  /* ---------- 2. Phishing : indices allumés ---------- */
  await go('jeu-phishing');
  for (const m of ['deb', 'pro']) {
    if (m === 'pro') $('.ph-mode [data-mode="pro"]').click();
    const n = w.CY.phish.deck(m).length; let all = true, bad = [];
    for (let i = 0; i < n; i++) {
      $('#pg [data-a="1"]').click();
      const lis = $$('#p-fb .fb li'), lit = $$('#p-fb .fb li.ph-cl');
      const marks = $$('#p-mail .ph-hl');
      const linked = lit.every(li => d.querySelector(`#p-mail .ph-hl[data-n="${li.dataset.n}"]`) && li.querySelector('.ph-n'));
      if (!(lis.length && lit.length === lis.length && marks.length === lis.length && linked)) { all = false; bad.push(i + 1); }
      $('#p-next').click();
    }
    ok(all, `${lang} 2 ${m} : chaque puce de l’explication a sa bulle numérotée et son indice allumé dans le message (${n} messages)${bad.length ? ' — échecs : ' + bad.join(', ') : ''}`);
  }
  $('#pg #p-again').click();
  $('#pg [data-a="0"]').click();
  const li1 = $('#p-fb .ph-cl');
  fire(w, li1, 'mouseover');
  ok(d.querySelector(`#p-mail .ph-hl[data-n="${li1.dataset.n}"]`).classList.contains('hot'), `${lang} 2 survol d’une puce : l’indice correspondant s’allume`);
  ok($('#p-mail').classList.contains('ph-lit') && ($('#p-mail').classList.contains('ph-trap') || $('#p-mail').classList.contains('ph-safe')), `${lang} 2 couleur selon la réponse (piège ou légitime)`);

  /* ---------- 3. Vérificateur email ---------- */
  await go('outil-email');
  ok(loaded('anim-outils.js') && loaded('anim-outils.css'), `${lang} 3 outil-email : anim-outils.js et .css chargés à la demande`);
  ok($('#ao-mail svg.ao-mail-svg') && $$('#ao-mail .ao-gate').length === 3 && $$('#ao-mail .ao-dest').length === 3 && $$('#ao-mail .ao-env').length === 2, `${lang} 3 schéma : 3 contrôles, 3 destinations, 2 emails`);
  const sum = () => flat($('#ao-mail-sum').textContent);
  const DN = FR ? {inbox: 'boîte de réception', junk: 'courrier indésirable', reject: 'rejeté'} : {inbox: 'inbox', junk: 'junk folder', reject: 'rejected'};
  const spoofTo = dn => flat(($('#ao-mail-sum .ao-l1') || {textContent: ''}).textContent).includes('→ ' + dn);
  /* lot 0 (23 déc.) : champs vides, aucun verdict (avant : « ne passe ni SPF ni DKIM ») ; le schéma reste neutre */
  ok(!sum() && !/ni SPF ni DKIM|neither SPF nor DKIM/.test(flat($('#ao-mail-why').textContent)) && /Collez vos enregistrements|Paste your records/.test(flat($('#ao-mail-why').textContent)), `${lang} 3 champs vides : aucun verdict, schéma neutre (« ${flat($('#ao-mail-why').textContent)} »)`);
  await (async () => { const e = $('#em-spf'); e.value = 'v=spf1 -all'; fire(w, e, 'input'); await sleep(520); })();
  ok(spoofTo(DN.inbox) && /décide seul|decides on its own/.test(sum()), `${lang} 3 SPF seul : pas de DMARC, le serveur décide seul (« ${flat($('#ao-mail-sum .ao-l1').textContent)} »)`);
  $('.em-ex [data-ex="strong"]').click(); await sleep(30);
  ok(spoofTo(DN.reject) && flat($('#ao-mail-sum .ao-l0').textContent).includes('→ ' + DN.inbox), `${lang} 3 exemple solide (p=reject) : usurpation rejetée, email légitime livré`);
  $('.em-ex [data-ex="weak"]').click(); await sleep(30);
  ok(spoofTo(DN.inbox) && /p=none/.test(flat($('#ao-mail-why').textContent)), `${lang} 3 exemple faible (p=none) : usurpation livrée, explication p=none`);
  const setF = async (k, v) => { const e = $('#em-' + k); e.value = v; fire(w, e, 'input'); await sleep(520); };
  await setF('dmarc', 'v=DMARC1; p=quarantine');
  ok(spoofTo(DN.junk), `${lang} 3 p=quarantine collé : mise à jour, usurpation en indésirables`);
  await setF('dmarc', 'v=DMARC1; p=reject; t=y');
  ok(spoofTo(DN.junk) && /t=y/.test(flat($('#ao-mail-why').textContent)), `${lang} 3 p=reject avec t=y : cran inférieur (indésirables)`);
  await setF('dmarc', 'v=DMARC1; p=reject; pct=50');
  ok(spoofTo(DN.reject) && /50/.test(flat($('#ao-mail-sum .ao-l1').textContent)), `${lang} 3 p=reject pct=50 : rejet pour 50 % des emails en échec`);
  await setF('dmarc', 'v=DMARC1; p=reject');
  await setF('spf', 'v=spf1 +all');
  ok(spoofTo(DN.inbox) && $('#ao-mail-why').textContent.length > 0 && /SPF/.test($('#ao-mail-why').textContent), `${lang} 3 SPF +all : l’usurpateur passe SPF et DMARC, avertissement`);
  await setF('spf', ''); await setF('dkim', '');
  ok(spoofTo(DN.reject) && flat($('#ao-mail-sum .ao-l0').textContent).includes('→ ' + DN.reject), `${lang} 3 sans SPF ni DKIM avec p=reject : votre email aussi serait rejeté`);
  ok($('#ao-mail-live').textContent.length > 0, `${lang} 3 résumé annoncé aux lecteurs d’écran`);
  ok($('#ao-mail .ao-bar button'), `${lang} 3 bouton Rejouer`);
  const A = w.CY.ANIM, EA = w.EmailAuthCore;
  const fl = (spf, dmarc, dkim = '') => A.emailFlow(EA.analyse({domain: 'example.com', spf, dmarc, dkim}));
  ok(fl('v=spf1 include:_spf.example.net -all', 'v=DMARC1; p=quarantine; t=y').spoof.dest === 'inbox', `${lang} 3 logique : quarantine + t=y → livré`);
  ok(fl('v=spf1 include:_spf.example.net -all', 'v=DMARC1; p=none').legit.dmarc === 'pass', `${lang} 3 logique : SPF valide → DMARC réussi pour l’email légitime`);
  ok(fl('v=spf1 ip4:0.0.0.0/0 -all', 'v=DMARC1; p=reject').spoof.dest === 'inbox', `${lang} 3 logique : SPF ouvert à tout Internet → usurpation livrée`);

  /* ---------- 4. Cycle des vulnérabilités ---------- */
  await go('outil-vulns');
  ok($('#ring-box #ao-orbit') && $('#ring-box .ao-bug') && $('#ring-box .ao-arc'), `${lang} 4 anneau : faille fictive et arc de l’étape posés sur l’anneau`);
  const cap = () => flat($('.ao-orbit-cap').textContent);
  ok(/DEMO-2026-0420/.test(cap()), `${lang} 4 légende : « ${cap()} »`);
  const pp = $('.ao-pp');
  ok(pp && /Pause/.test(pp.textContent), `${lang} 4 boucle de plus de 5 s : bouton Pause`);
  pp.click(); ok(/Lecture|Play/.test(pp.textContent), `${lang} 4 Pause : la boucle s’arrête (bouton « ${pp.textContent} »)`);
  pp.click();
  $('#ring-box [data-i="4"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(30);
  ok($('#ring-box #ao-orbit') && $('#ring-box .ao-orbit-bar'), `${lang} 4 après un clic sur une étape (anneau redessiné), l’animation reste en place`);
  $('#i-name').value = 'Faille de test'; $('#i-id').value = 'DEMO-2026-7777'; $('#i-go').click(); await sleep(30);
  ok(/DEMO-2026-7777/.test(cap()), `${lang} 4 faille injectée : elle fait le tour (« ${cap()} »)`);
  $('.bc-tabs [data-v="combo"]').click();
  const shiftsB = $$('#bc-list .bc-row .bc-shift');
  ok(shiftsB.length === 6 && shiftsB.some(b => b.classList.contains('up')) && shiftsB.some(b => b.classList.contains('down')), `${lang} 4 changement de tri : une flèche de mouvement par ligne (${shiftsB.map(b => b.textContent).join(' ')})`);
  const Sx = A.shifts(['a', 'b', 'c'], ['c', 'a', 'b']);
  ok(Sx.c === 2 && Sx.a === -1 && Sx.b === -1, `${lang} 4 logique des flèches (monte de 2, descend de 1)`);
  $('.bc-tabs [data-v="combo"]').focus(); key(w, $('.bc-tabs [data-v="combo"]'), 'ArrowRight');
  ok($('.bc-tabs [data-v="cvss"]').getAttribute('aria-selected') === 'true' && $$('#bc-list .bc-shift').length === 6, `${lang} 4 au clavier aussi (flèche droite sur les onglets)`);
  ok(Math.abs(A.orbitPos(0, 6).a - (-60)) < 1e-9 && A.orbitPos(2.2 * 6, 6).stage === 0 && A.orbitPos(2.2 * 2 + 0.1, 6).stage === 2, `${lang} 4 logique de l’orbite`);

  /* ---------- 5. Labo de cassage ---------- */
  await go('outil-labo');
  const race = $('#ao-race');
  ok(race && $('#lb-slow-out').nextElementSibling === race && $$('#ao-race .ao-race-ex [data-ex]').length === 3, `${lang} 5 course posée après le test du hachage lent, trois exemples`);
  const C = w.CY.CRACK;
  ok(C.sha256 === 2e10 && C.pbkdf2 === Math.round(2e10 / 1.2e6) && C.pbkdf2Iter === 600000, `${lang} 5 vitesses reprises de CY.CRACK (lot 2)`);
  const nfm = n => Math.round(n).toLocaleString(FR ? 'fr-FR' : 'en-GB');
  ok(has(race.textContent, nfm(C.sha256)) && has(race.textContent, nfm(C.pbkdf2)), `${lang} 5 la note cite les mêmes vitesses que le tableau`);
  ok($$('#ao-race .ao-mark').length === 3 && ['1 s', FR ? '1 jour' : '1 day', FR ? '1 siècle' : '1 century'].every(s => has(race.textContent, s)), `${lang} 5 repères 1 s, 1 jour, 1 siècle`);
  $('#ao-race [data-ex="low"]').click();
  const want = w.CY.dur(8 * Math.log2(26), C.sha256), want2 = w.CY.dur(8 * Math.log2(26), C.pbkdf2);
  ok(has($('#ao-race .ao-race-sum').textContent, want) && has($('#ao-race .ao-race-sum').textContent, want2), `${lang} 5 8 minuscules : ${want} / ${want2}`);
  ok(A.xOf(1) < A.xOf(86400) && A.xOf(86400) < A.xOf(3155760000) && Math.abs((A.xOf(10) - A.xOf(1)) - (A.xOf(100) - A.xOf(10))) < 1e-9, `${lang} 5 échelle logarithmique`);
  const before = race.textContent;
  $('#lb-pw').value = 'ZzTest-Visiteur-42'; fire(w, $('#lb-pw'), 'input');
  ok(race.textContent === before && !race.textContent.includes('ZzTest') && !race.textContent.includes(FR ? 'soleil2026' : 'sunshine2026'), `${lang} 5 jamais le mot de passe tapé par le visiteur`);

  /* ---------- 6. Matrice des risques ---------- */
  await go('outil-risques');
  ok($('#ao-risk') && $('#ao-risk .ao-ar-l') && $('#ao-risk .ao-ar-h'), `${lang} 6 flèche posée sur la matrice`);
  ok(/→/.test($('#ao-risk-leg').textContent) && /R\d/.test($('#ao-risk-leg').textContent), `${lang} 6 légende : « ${flat($('#ao-risk-leg').textContent)} »`);
  ['r-p', 'r-i'].forEach(id => { $('#' + id).value = '5'; });
  $('#r-rp').value = '2'; $('#r-ri').value = '3'; fire(w, $('#r-ri'), 'change');
  ok(/25/.test($('#ao-risk-leg').textContent) && /6/.test($('#ao-risk-leg').textContent) && /Formulaire|Form/.test($('#ao-risk-leg').textContent), `${lang} 6 champs du formulaire : flèche de 25 vers 6 (« ${flat($('#ao-risk-leg').textContent)} »)`);
  ok(A.cellIndex(1, 5) === 1 && A.cellIndex(5, 1) === 29 && d.querySelector('#heat').children[A.cellIndex(5, 5)].classList.contains('cell'), `${lang} 6 logique des cases de la matrice`);

  /* ---------- 7. Confidentialité ---------- */
  await go('confidentialite');
  const keysUsed = new Set();
  for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.js'))) for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)) keysUsed.add(m[1]);
  const conf = $('#main').textContent;
  const cacheOnly = k => /^cyber-v\d|^cyber-cache/.test(k);
  const missing = [...keysUsed].filter(k => !cacheOnly(k) && !conf.includes(k));
  ok(!missing.length, `${lang} 7 Confidentialité : toutes les clés cyber-… citées (${missing.join(', ') || 'aucune manquante'})`);
  ok(conf.includes('cyber-pixels'), `${lang} 7 Confidentialité : clé cyber-pixels`);

  ok(!NET.length, `${lang} aucune requête réseau ${NET.length ? JSON.stringify(NET.slice(0, 3)) : ''}`);
  ok(!errors.length, `${lang} aucune erreur JavaScript ${errors.length ? errors.slice(0, 3).join(' | ') : ''}`);
  w.close();
}

/* ---------- 8. Mouvement réduit : image finale, rien d’automatique ---------- */
{
  LOADED.length = 0; NET.length = 0;
  const { w, go, errors } = await boot('fr', { calm: true }); const d = w.document, $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];
  await go('outil-email');
  $('.em-ex [data-ex="strong"]').click(); await sleep(30);
  ok($('#ao-mail .ao-d-reject').classList.contains('hit-s') && $('#ao-mail .ao-d-inbox').classList.contains('hit-l') && $$('#ao-mail .ao-mk.pass, #ao-mail .ao-mk.fail').length === 6, 'fr 8 email : image finale tout de suite (usurpation au rejet, email livré, 6 contrôles marqués)');
  await go('outil-vulns');
  const pp = $('.ao-pp'), c1 = $('.ao-orbit-cap').textContent;
  ok(/Étape suivante/.test(pp.textContent), 'fr 8 anneau : pas de boucle automatique, bouton « Étape suivante »');
  await sleep(300);
  ok($('.ao-orbit-cap').textContent === c1, 'fr 8 anneau immobile');
  pp.click();
  ok($('.ao-orbit-cap').textContent !== c1 && flat($('.ao-orbit-cap').textContent).endsWith(': ' + w.CY.D().CYCLE[1].nom) && !/étape \d/.test(flat($('.ao-orbit-cap').textContent)), 'fr 8 « Étape suivante » avance d’une étape (lot 0 : la légende nomme la phase, sans second compteur)');
  await go('outil-labo');
  ok($$('#ao-race .ao-run.done').length === 2 && $$('#ao-race .ao-val').every(t => t.textContent), 'fr 8 course : résultat final affiché sans animation');
  ok(!errors.length, `fr 8 aucune erreur JavaScript ${errors.slice(0, 2).join(' | ')}`);
  w.close();
}

/* ---------- 9. Pages statiques ---------- */
for (const lang of ['fr', 'en']) {
  const f = path.join(ROOT, lang, 'jeu-pixels', 'index.html');
  const ex = fs.existsSync(f), s = ex ? fs.readFileSync(f, 'utf8') : '';
  ok(ex && /<h1[^>]*>[^<]*(Pixels cachés|Hidden pixels)/.test(s) && !/\b(undefined|NaN)\b/.test(s.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')) && !/px-grid|<button/.test(s), `9 page statique ${lang}/jeu-pixels : titre, rien de cassé`);
}
const sm = fs.existsSync(path.join(ROOT, 'sitemap.xml')) ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8') : '';
ok(/fr\/jeu-pixels\//.test(sm) && /en\/jeu-pixels\//.test(sm), '9 sitemap : fr et en jeu-pixels');

console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK');
process.exit(fail ? 1 : 0);
