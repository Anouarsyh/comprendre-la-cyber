/* Contrôle du lot F4 de la refonte (pages d'entrée : accueil, aide, débuter).
   Usage : node qa/f4-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande, comme qa/f3b-check.mjs), hors ligne.
   1. accueil FR et EN, mobile et ordinateur : un seul h1, UN seul bouton principal (c-cta) dans toute la page, placé dans l'en-tête
      avant toute autre section ; aucun ancien bouton principal ; « Ça m'arrive maintenant » vers #aide ; rien qui apparaît au
      défilement (ni .rv ni .fade-up, aucun module data-after, plus de hero.js ni de canvas) ; « Reprendre » quand le parcours est
      commencé (étape suivante, lien direct), identifiants d'étapes identiques à ceux de parcours.js
   2. premier écran mobile (500 × 900 et 360 × 740) : ESTIMATION de la position du bas du bouton principal (jsdom ne calcule aucune
      mise en page) : barre du haut + marge + lignes du titre + chapô + bouton, d'après les valeurs de v2/tokens.css et v2/coque.css,
      avec une largeur de caractère volontairement large (Instrument Serif 0,50 em, Inter 0,56 em) ; doit tenir au-dessus de la
      barre du bas. Même estimation pour les cinq situations de #aide.
   3. trois portes Lire / Outils / Jeux : vers #articles, #outils, #jeux, 2 ou 3 contenus chacune, tous de niveau Débutant d'après
      leur fiche F3 (v2/fiches.js), espace violet pour Lire et sarcelle pour Outils et Jeux, compteurs exacts
   4. « Par où commencer ? » : 3 questions (fieldset, legend, boutons radio), proposition pour chaque combinaison (table attendue),
      message d'attente tant qu'il manque une réponse, « Effacer mes réponses » ; AUCUNE requête réseau et AUCUNE écriture dans le
      stockage local pendant le questionnaire
   5. #aide FR et EN : 5 situations dans l'ordre (compte piraté, lien cliqué, code ou carte, faux conseiller, rançon), repliables
      natifs, chacune avec ses gestes numérotés repris mot pour mot de l'article (texte de la section), et ses liens vers une fiche
      et une section d'article qui existent ; lien direct #aide/aide-… : la situation s'ouvre ; recherche après les situations, qui
      ouvre la palette avec les mots tapés ; memo.js n'est plus chargé pour #aide
   6. #debuter FR et EN : 8 étapes numérotées dans l'ordre, durée de chaque étape ≥ somme des durées de ses ressources (fiches F3),
      format de chaque ressource tiré de la fiche ; une seule action principale (« Commencer l'étape 1 », puis « Reprendre
      l'étape n ») ; « Recommencer » caché tant que rien n'est fait ; progression gardée (clé cyber-parcours) et retrouvée
   7. pages statiques : sommaires fr/ et en/ (promesse, action principale vers debuter/, trois portes, aucun h1 en plus), aide
      (5 situations repliables, gestes, sans formulaire), débuter (8 étapes, sans case ni bouton) ; un h1 chacune ; index.html
      sans JavaScript (noscript) : liens vers les pages statiques de l'aide et de débuter
   8. accessibilité : titres sans saut de niveau ; cibles de 44 px au moins (règles CSS) ; contrastes AA des textes des trois
      pages, calculés sur les jetons (clair, sombre ; violet, sarcelle) ; aucune animation (@keyframes, animation) dans la section
      F4 de v2/coque.css ni dans v2/aide.css, transitions sur jetons de durée (coupés sous « réduire les animations ») ; au plus 3 dégradés
   9. poids (méthode de qa/f3-check.mjs) : accueil, aide et débuter pas plus lourds qu'en cb80988 (lot F3b), aucune autre page
      plus lourde non plus, FR et EN
   10. ?v=202612241100 partout ; aucune erreur JS sur 31 routes ; aucune requête hors du site ; ni « AYS », ni prix, ni traceur
      dans les fichiers du lot ; CSP inchangée
   Lot 3 V3 : jetons v2 devenus alias (contrastes via qa/v3-env.mjs, violet/sarcelle = Comprendre/Pratiquer), data-space → data-univers.
   NE MESURE PAS : le rendu réel (positions, retours à la ligne, polices), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { v2Env, resolveVar } from './v3-env.mjs';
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
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */, BASE = 'cb80988';   /* lots F5, F6 et F7 : nouvelle version */

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f3b-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { wide = true, store = {} } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [], writes = [];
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
      w.matchMedia = q => ({ matches: /min-width:\s*1024/.test(q) ? wide : /max-width:\s*(1023|767)/.test(q) ? !wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.Worker = class { postMessage() {} terminate() {} };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
      const SI = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { writes.push(k); return SI.call(this, k, v); };
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(80); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, writes, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
const W = {
  fr: { go: 'Commencer le parcours', help: 'Ça m’arrive maintenant', resume: /Reprendre le parcours · étape 3 sur 8/, doors: ['Lire', 'Outils', 'Jeux'],
        sit: ['Mon compte est piraté', 'J’ai cliqué sur un lien', 'J’ai donné mon code ou ma carte', 'Un faux conseiller m’appelle', 'Mes fichiers sont bloqués, on demande une rançon'],
        pcGo: 'Commencer l’étape 1', pcOn: 'Reprendre l’étape 2' },
  en: { go: 'Start the path', help: 'It’s happening to me now', resume: /Pick up the path · step 3 of 8/, doors: ['Read', 'Tools', 'Games'],
        sit: ['My account has been hacked', 'I clicked a link', 'I gave away a code or my card details', 'A fake adviser is calling me', 'My files are locked and someone wants a ransom'],
        pcGo: 'Start step 1', pcOn: 'Pick up step 2' }
};
const SIT_IDS = ['aide-compte', 'aide-lien', 'aide-code', 'aide-appel', 'aide-rancon'];
const norm = s => String(s).replace(/[\s\u00a0\u202f]+/g, ' ').trim();
/* niveaux de titres : aucun saut (h1 → h3 interdit) */
const jumps = root => { let prev = 0; const bad = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) bad.push(`${h.tagName} « ${txt(h).slice(0, 30)} »`); prev = n; } return bad; };

/* ====================================================================== jetons et règles CSS */
const TOK = rd('v2/tokens.css'), COQ = rd('v2/coque.css');
const F4 = COQ + '\n' + rd('v2/entrees.css') + '\n' + rd('v2/aide.css'); /* lot 3 V3 : coque v2 retirée, styles des pages d'entrée dans v2/coque.css et v2/entrees.css */
const _strip = E => Object.fromEntries(Object.entries(E).map(([k, v]) => [k, resolveVar(E, v)]));
/* lot 3 V3 : v2/tokens.css n'est plus qu'une couche d'alias vers v3/tokens.css ; tables résolues par qa/v3-env.mjs. Les anciens noms
   violet / sarcelle désignent désormais les accents des univers Comprendre / Pratiquer. */
const envT = th => { const C = _strip(v2Env(th, 'comprendre')), P = _strip(v2Env(th, 'pratiquer')); return { ...C, '--violet-text': C['--accent'], '--violet-soft': C['--accent-soft'], '--teal-text': P['--accent'], '--teal-soft': P['--accent-soft'], '--grad-violet-uni': C['--accent-uni'], '--grad-teal-uni': P['--accent-uni'] }; };
const LIGHT = envT('light'), DARK = envT('dark');
const px = (T, k) => parseFloat(T[k]);
const rules = [];
(function walk(list, media) { for (const r of list) { if (r.type === 4) walk(r.cssRules, r.media.mediaText); else if (r.type === 12) walk(r.cssRules, media); else if (r.type === 1) rules.push({ sel: r.selectorText, media, st: r.style }); } })(cssom.parse(F4).cssRules, '');
const decl = (selRe, prop, media = '') => { let v = ''; for (const r of rules) if (r.media === media && selRe.test(r.sel) && r.st.getPropertyValue(prop)) v = r.st.getPropertyValue(prop).trim(); return v; };

/* ====================================================================== 1, 3, 4. accueil */
const PC_PARCOURS = (() => { const m = /const STEPS = \[([\s\S]*?)\n\];/.exec(rd('parcours.js')); return [...m[1].matchAll(/^ \['([\w-]+)', \[/gm)].map(x => x[1]); })();
const PC_HOME = (() => { const m = /const PC_IDS = \[([^\]]*)\]/.exec(rd('app.js')); return m ? [...m[1].matchAll(/'([\w-]+)'/g)].map(x => x[1]) : []; })();
ok(PC_HOME.length === 8 && PC_HOME.join() === PC_PARCOURS.join(), `1 étapes connues de l'accueil (« Reprendre ») = étapes de parcours.js : ${PC_HOME.join(', ')}`);
const idx = rd('index.html');
ok(!/data-after="[^"]*accueil/.test(idx) && !/hero\.js/.test(idx) && !fs.existsSync(path.join(ROOT, 'hero.js')), '1 plus d\'animation d\'accueil chargée après l\'affichage (hero.js retiré, illustration statique)');
ok(/<script src="parcours\.js\?v=\d+" type="text\/x-lazy" data-routes="debuter article-\*" data-need="search" (?:data-css="v2\/entrees\.css" )?data-ready="CY\.PATH"><\/script>/.test(idx) && !/data-routes="[^"]*\baide\b[^"]*"[^>]*memo\.js|memo\.js[^>]*data-routes="[^"]*\baide\b/.test(idx), '1 parcours.js chargé à la demande (#debuter, articles, recherche) ; memo.js plus chargé pour #aide');
/* questionnaire : réponses [raison, temps, préférence] → lien attendu (null : message d'attente) */
const QT = [
  [[0, null, null], '#aide'], [[0, 1, 2], '#aide'], [[1, 1, null], '#debuter'], [[1, 1, 0], '#debuter'],
  [[1, 0, 0], '#article-reperer-phishing'], [[1, 0, 1], '#outil-mdp'], [[1, 0, 2], '#jeu-phishing'], [[1, 0, null], null], [[1, null, 0], null],
  [[2, null, 0], '#article-cycle-vulnerabilites'], [[2, 0, 1], '#outil-vulns'], [[2, 1, 2], '#jeu-triage'], [[2, 1, null], null], [[null, 0, 0], null]
];
for (const lang of ['fr', 'en']) for (const wide of [false, true]) {
  const B = await boot(lang, 'accueil', { wide }), { $, $$ } = B, w = W[lang], M = $('#main'), tag = `${lang} ${wide ? 'ordinateur' : 'mobile'}`;
  ok(B.errors.length === 0 && $$('#main h1').length === 1, `1 ${tag} accueil rendu sans erreur, un seul h1 : « ${txt($('#main h1'))} » ${B.errors.slice(0, 2).join(' | ')}`);
  const cta = $$('#main .c-cta, #main .btn.glow, #main .c-btn-primary, #main .btn-1');
  ok(cta.length === 1 && cta[0].classList.contains('c-cta') && txt(cta[0]).startsWith(w.go) && cta[0].getAttribute('href') === '#debuter', `1 ${tag} UN seul bouton principal : « ${txt(cta[0])} » → ${cta[0] && cta[0].getAttribute('href')}`);
  const hero = $('#main .c-h-hero'), all = [...M.querySelectorAll('a[href], button, input, select, textarea, summary')];
  ok(hero && hero.contains(cta[0]) && hero === M.querySelector('section') && all.indexOf(cta[0]) === 0, `1 ${tag} le bouton principal est dans l'en-tête, première commande de la page`);
  const help = $('#main .c-h-help');
  ok(help && help.getAttribute('href') === '#aide' && txt(help) === w.help && !help.matches('.c-cta, .c-cta2'), `1 ${tag} « ${txt(help)} » vers #aide, en lien (pas un 2e bouton)`);
  ok(!M.querySelector('.rv, .fade-up, canvas, [data-hero-count]') && !$$('#main *').some(e => /\bd[1-4]\b/.test(e.getAttribute('class') || '')), `1 ${tag} aucun bloc qui apparaît au défilement, aucun canvas`);
  ok(!B.has('hero.js') && !B.has('parcours.js') && !B.has('v2/fiches.js'), `1 ${tag} l'accueil ne charge ni animation, ni parcours.js, ni fiches (aucune attente avant l'affichage)`);
  const pic = $('#main .c-h-pic img'), svg = pic && fs.existsSync(path.join(ROOT, pic.getAttribute('src'))) ? rd(pic.getAttribute('src')) : '';
  ok(pic && pic.getAttribute('alt') === '' && pic.getAttribute('loading') === 'lazy' && pic.getAttribute('width') && /^<svg\b/.test(svg) && svg.length < 2048 && !/<(script|animate|foreignObject)\b|\bon\w+=|href=/i.test(svg), `1 ${tag} illustration statique décorative : ${pic && pic.getAttribute('src')} (${svg.length} o, sans script ni animation, alt vide, ordinateur seulement)`);
  /* 3. portes */
  const doors = $$('#main .c-door');
  ok(doors.length === 3 && doors.map(x => txt(x.querySelector('h3'))).join() === w.doors.join(), `3 ${tag} trois portes : ${doors.map(x => txt(x.querySelector('h3'))).join(' / ')}`);
  ok(doors.map(x => x.querySelector('.c-door-all').getAttribute('href')).join() === '#articles,#outils,#jeux' && doors.map(x => x.dataset.univers).join() === 'comprendre,pratiquer,pratiquer', `3 ${tag} portes vers #articles, #outils, #jeux ; violet pour Lire, sarcelle pour Outils et Jeux`);
  const counts = doors.map(x => +txt(x.querySelector('.c-door-n'))), real = [B.w.CY.D().ARTICLES.length, B.w.CY.TOOLS().length, B.w.CY.GAMES().length + B.w.CY.FUN().length];
  ok(counts.join() === real.join(), `3 ${tag} compteurs exacts : ${counts.join(' / ')}`);
  const items = doors.map(x => [...x.querySelectorAll('.c-door-l a')].map(a => a.getAttribute('href').slice(1)));
  ok(items.every(L => L.length >= 2 && L.length <= 3) && items[0].every(i => i.startsWith('article-')) && items[1].every(i => i.startsWith('outil-')) && items[2].every(i => i.startsWith('jeu-')), `3 ${tag} 2 ou 3 contenus par porte, du bon format : ${items.map(L => L.length).join(' / ')}`);
  if (!wide) {
    await B.w.CYLazy.need('palette');
    const lv = items.flat().map(i => [i, B.w.CY.FICHE(i)]);
    ok(lv.every(([, f]) => f && f.lv === 1 && !f.ap), `3 ${lang} contenus des portes : fiche F3 de niveau Débutant (${lv.map(([i, f]) => i + ' ' + (f ? f.lv : '?')).join(', ')})`);
  }
  /* 4. questionnaire */
  const Q = $('#main .c-q'), fs3 = $$('#main .c-q fieldset');
  ok(Q && fs3.length === 3 && fs3.every(f => f.querySelector('legend') && f.querySelectorAll('input[type=radio]').length >= 2) && $('#main .c-q-r[role="status"]'), `4 ${tag} questionnaire : 3 questions (fieldset, legend, boutons radio), zone de proposition annoncée`);
  ok(!Q.closest('form') && !Q.querySelector('form'), `4 ${tag} aucun formulaire : rien ne peut être envoyé`);
  const net0 = B.net.length, wr0 = B.writes.length, ls0 = JSON.stringify(Object.entries(B.w.localStorage));
  const set = a => { a.forEach((v, i) => { const R = $$(`#main input[name="hq${i}"]`); R.forEach(r => { r.checked = false; }); if (v != null) R[v].checked = true; }); Q.dispatchEvent(new B.w.Event('change', { bubbles: true })); };
  const bad = [];
  for (const [a, want] of QT) {
    set(a);
    const l = $('#main .c-q-r a'), got = l ? l.getAttribute('href') : null;
    if (got !== want) bad.push(`${JSON.stringify(a)} → ${got} (attendu ${want})`);
    if (!want && !$('#main .c-q-r .c-q-w')) bad.push(`${JSON.stringify(a)} : pas de message d'attente`);
    if (l && l.classList.contains('c-cta')) bad.push('proposition en bouton principal');
  }
  ok(!bad.length, `4 ${tag} ${QT.length} combinaisons : la bonne proposition, ou un message d'attente ${bad.join(' | ')}`);
  const x = $('#main .c-q-x');
  ok(x && !x.hidden, `4 ${tag} « Effacer mes réponses » visible dès qu'une réponse est donnée`);
  click(B.w, x);
  ok(!$$('#main .c-q input:checked').length && x.hidden && $('#main .c-q-r .c-q-w'), `4 ${tag} « Effacer mes réponses » : tout est décoché, le message d'attente revient`);
  ok(B.net.length === net0 && B.writes.length === wr0 && JSON.stringify(Object.entries(B.w.localStorage)) === ls0, `4 ${tag} questionnaire : aucune requête (${B.net.length - net0}), aucune écriture dans le stockage local (${B.writes.length - wr0})`);
  ok(!B.net.some(u => !u.startsWith('local ')), `10 ${tag} aucune requête hors du site ${B.net.filter(u => !u.startsWith('local ')).join(', ')}`);
  const hj = jumps(M); ok(!hj.length, `8 ${tag} titres sans saut de niveau ${hj.join(', ')}`);
}
/* « Reprendre » : parcours commencé, étapes 1 et 2 faites */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'accueil', { wide: false, store: { 'cyber-parcours': JSON.stringify({ v: 1, done: ['phishing', 'mdp'] }) } }), c = B.$$('#main .c-cta');
  ok(c.length === 1 && W[lang].resume.test(txt(c[0])) && c[0].getAttribute('href') === '#debuter/pc-mfa', `1 ${lang} parcours commencé : « ${txt(c[0])} » → ${c[0] && c[0].getAttribute('href')}`);
  const J = await boot(lang, 'accueil', { wide: false, store: { 'cyber-parcours': '{"v":1,"done":"<img src=x onerror=alert(1)>"}' } });
  ok(J.errors.length === 0 && txt(J.$('#main .c-cta')).startsWith(W[lang].go) && !J.$('[onerror]') && J.$$('#main img').length === 1, `1 ${lang} valeur inattendue dans cyber-parcours : ignorée, aucune erreur, rien d'injecté`);
}

/* ====================================================================== 2. premier écran mobile (ESTIMATION) */
{
  const T = LIGHT, top = px(T, '--topbar-h'), bar = 64, lh = 1.15;
  /* lignes d'un texte : largeur de caractère volontairement large, mot le plus long jamais coupé */
  const lines = (s, width, fs, k) => { const cpl = Math.max(1, Math.floor(width / (fs * k))); let n = 1, cur = 0; for (const wd of norm(s).split(' ')) { const l = wd.length; if (cur && cur + 1 + l > cpl) { n++; cur = l; } else cur += (cur ? 1 : 0) + l; } return n; };
  const homeTxt = { fr: [ 'La cybersécurité, en toute clarté.', 'Des gestes simples pour protéger vos comptes, repérer les arnaques et savoir quoi faire si ça arrive, sans jargon.' ], en: [ 'Cybersecurity, without the fog.', 'Simple steps to protect your accounts, spot scams and know what to do if something happens, without jargon.' ] };
  for (const [vw, vh] of [[500, 900], [360, 740]]) for (const lang of ['fr', 'en']) {
    const width = vw - 2 * 16, [h1, lead] = homeTxt[lang];
    /* barre du haut + marge haute (24) + titre (32 px, Instrument Serif) + 16 + chapô (17/28, Inter) + 24 + bouton (48, pleine largeur) */
    const bottom = top + 24 + lines(h1, width, 32, 0.5) * 32 * lh + 16 + lines(lead, width, 17, 0.56) * 28 + 24 + 48;
    ok(bottom <= vh - bar, `2 ${lang} ${vw} × ${vh} : bas du bouton principal ≈ ${Math.round(bottom)} px, au-dessus de la barre du bas (${vh - bar} px) — estimation`);
    /* #aide : en-tête (fil d'Ariane 24, surtitre 20, titre 24 px, chapô 16/23) puis 5 situations (48 px, titres en gras sur 1 ou 2 lignes) */
    const A = { fr: ['Ça m’arrive : que faire maintenant ?', 'Choisissez votre situation : les gestes s’affichent dans l’ordre, repris des articles du site.'], en: ['It’s happening to me: what do I do now?', 'Pick your situation: the steps appear in order, taken from the site’s articles.'] }[lang];
    let y = top + 16 + 24 + 8 + 20 + 8 + lines(A[0], width, 24, 0.5) * 24 * lh + 8 + lines(A[1], width, 16, 0.56) * 23 + 24;
    for (const s of W[lang].sit) y += Math.max(48, 16 + lines(s, width - 32 - 16 - 60 - 8, 16, 0.6) * 21) + 8;
    ok(y <= vh - bar, `2 ${lang} ${vw} × ${vh} : les 5 situations de #aide tiennent dans le premier écran ≈ ${Math.round(y)} px (${vh - bar}) — estimation`);
  }
}

/* ====================================================================== 5. #aide */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'aide', { wide: false }), { $, $$, w } = B;
  ok(B.errors.length === 0 && $$('#main h1').length === 1 && B.has('aide.js') && !B.has('memo.js'), `5 ${lang} #aide rendue sans erreur, un seul h1 (« ${txt($('#main h1'))} »), memo.js non chargé`);
  const S = $$('#main details.c-ai-s');
  ok(S.map(s => s.id).join() === SIT_IDS.join() && S.map(s => txt(s.querySelector('summary h2'))).join('|') === W[lang].sit.join('|'), `5 ${lang} 5 situations dans l'ordre : ${S.map(s => txt(s.querySelector('h2'))).join(' · ')}`);
  ok(S.every(s => !s.open) && S.every(s => s.querySelector('summary')), `5 ${lang} repliables natifs (details/summary), fermés au départ : les cinq titres d'abord`);
  /* gestes repris mot pour mot de l'article (texte de la section) */
  const A = w.CY.D().ARTICLES, lost = [], counts = [];
  for (const s of S) {
    const g = [...s.querySelectorAll('.c-ai-g > li')], art = s.querySelector('.c-ai-go a[href^="#article-"]'), slug = art && art.getAttribute('href').slice(9).split('/')[0], a = A.find(x => x.slug === slug);
    const body = a ? norm(a.corps.replace(/<[^>]+>/g, ' ').replace(/\s+([,.;:?!])/g, '$1')) : '';
    counts.push(g.length);
    for (const li of g) { const t = norm(li.textContent).replace(/\s+([,.;:?!])/g, '$1'); if (!body.includes(t)) lost.push(`${s.id} « ${t.slice(0, 50)} »`); }
  }
  ok(counts.every(n => n >= 3) && !lost.length, `5 ${lang} gestes numérotés (${counts.join(', ')}), tous repris mot pour mot de l'article ${lost.slice(0, 3).join(' | ')}`);
  ok(S.every(s => s.querySelector('ol.c-ai-g')) && decl(/\.c-ai-g li::before/, 'content') === 'counter(g)', `5 ${lang} gestes en liste ordonnée, numéro visible`);
  const links = S.map(s => [...s.querySelectorAll('.c-ai-go a')].map(a => a.getAttribute('href')));
  ok(links.every(L => L.some(h => /^#fiche-/.test(h) && w.CY.FICHE(h.slice(1))) && L.some(h => /^#article-[\w-]+\/s-/.test(h))), `5 ${lang} chaque situation : une fiche mémo et une section d'article`);
  const qs = $('#main .c-ai-q'), last = S[S.length - 1];
  ok(qs && last.compareDocumentPosition(qs) & 4 && qs.querySelector('input[type=search]') && qs.querySelector('label[for="ai-q"]') && qs.querySelector('button[type=submit]') && !qs.querySelector('.c-cta'), `5 ${lang} recherche après les situations (champ étiqueté, bouton secondaire)`);
  ok(!$$('#main .c-cta').length, `5 ${lang} aucune action principale en dégradé sur #aide (la situation est le choix)`);
  /* la recherche ouvre la palette avec les mots tapés */
  qs.querySelector('input').value = lang === 'fr' ? 'rançon' : 'ransom';
  qs.querySelector('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  for (let i = 0; i < 60 && !(w.CY.PAL && w.CY.PAL.isOpen()); i++) await sleep(50);
  await sleep(150);
  ok(w.CY.PAL && w.CY.PAL.isOpen() && $('#srch-q') && $('#srch-q').value === (lang === 'fr' ? 'rançon' : 'ransom') && B.$$('#srch-list [role=option]').length > 0, `5 ${lang} « ${lang === 'fr' ? 'Rechercher' : 'Search'} » ouvre la palette avec les mots tapés (${B.$$('#srch-list [role=option]').length} résultats)`);
  w.CY.PAL.close();
  /* lien direct vers une situation */
  await B.go('aide/aide-code');
  ok(B.$('#aide-code').open && !B.$('#aide-compte').open, `5 ${lang} #aide/aide-code : la situation s'ouvre`);
  /* les sections d'article visées existent */
  const miss = [];
  for (const h of [...new Set(links.flat().filter(h => /^#article-/.test(h)))]) { await B.go(h.slice(1)); if (!B.d.getElementById(h.split('/')[1])) miss.push(h); }
  ok(!miss.length, `5 ${lang} sections d'article visées présentes ${miss.join(', ')}`);
  await B.go('aide'); const hj = jumps(B.$('#main')); ok(!hj.length && !B.errors.length, `8 ${lang} #aide titres sans saut de niveau, aucune erreur JS ${hj.join(', ')} ${B.errors.slice(0, 2).join(' | ')}`);
}

/* ====================================================================== 6. #debuter */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'debuter', { wide: false }), { $, $$, w } = B;
  ok(B.errors.length === 0 && $$('#main h1').length === 1 && B.has('parcours.js') && B.has('v2/fiches.js'), `6 ${lang} #debuter rendue sans erreur, un seul h1 (« ${txt($('#main h1'))} »), parcours.js et fiches chargés`);
  const st = $$('#main .pc-step');
  ok(st.length === 8 && st.every((s, i) => txt(s.querySelector('.pc-num')) === String(i + 1)) && st.map(s => s.id.slice(3)).join() === PC_PARCOURS.join(), `6 ${lang} 8 étapes numérotées dans l'ordre`);
  const durBad = [], fmtBad = [];
  st.forEach((s, i) => {
    const m = /(\d+)\s*min/.exec(txt(s.querySelector('.pc-meta'))), n = m ? +m[1] : 0;
    const R = [...s.querySelectorAll('.pc-res a')].map(a => a.getAttribute('href').slice(1));
    const sum = R.reduce((k, id) => k + ((w.CY.minOf(id) || {}).n || 0), 0);
    if (!n || n < sum) durBad.push(`étape ${i + 1} : ${n} < ${sum}`);
    [...s.querySelectorAll('.pc-res a')].forEach(a => { const id = a.getAttribute('href').slice(1), f = txt(a.querySelector('.c-pc-f')); if (id !== 'glossaire' && !f.startsWith(w.CY.FMT(id))) fmtBad.push(id); });
  });
  ok(!durBad.length, `6 ${lang} durée de chaque étape ≥ somme des durées de ses ressources (fiches F3) ${durBad.join(', ')}`);
  ok(!fmtBad.length && st.every(s => s.querySelector('.pc-res a')), `6 ${lang} format de chaque ressource tiré de sa fiche ${fmtBad.join(', ')}`);
  let c = $$('#main .c-cta');
  ok(c.length === 1 && txt(c[0]).startsWith(W[lang].pcGo) && c[0].getAttribute('href') === '#debuter/pc-phishing', `6 ${lang} une seule action principale : « ${txt(c[0])} »`);
  ok($('#pc-reset').hidden && $('#pc-end').hidden, `6 ${lang} « Recommencer » caché tant qu'aucune étape n'est faite`);
  const cb = $$('#main input[data-pc]'); cb[0].checked = true; cb[0].dispatchEvent(new w.Event('change'));
  c = $$('#main .c-cta');
  ok(!$('#pc-reset').hidden && c.length === 1 && txt(c[0]).startsWith(W[lang].pcOn) && c[0].getAttribute('href') === '#debuter/pc-mdp' && $('.pc-bar').getAttribute('aria-valuenow') === '1', `6 ${lang} une étape faite : « ${txt(c[0])} », « Recommencer » visible, progression 1/8`);
  const keys = Object.keys(B.w.localStorage).filter(k => k.startsWith('cyber-')).sort();
  ok(JSON.parse(B.w.localStorage.getItem('cyber-parcours')).done.join() === 'phishing' && keys.join() === 'cyber-lang,cyber-parcours', `6 ${lang} progression gardée dans la seule clé cyber-parcours (${keys.join(', ')})`);
  await B.go('outils'); await B.go('debuter');
  ok(B.$$('#main input[data-pc]:checked').length === 1 && B.$('#pc-phishing').classList.contains('is-done') && B.$('#pc-mdp').classList.contains('is-cur'), `6 ${lang} progression retrouvée en revenant, étape en cours marquée`);
  B.$$('#main input[data-pc]').forEach(x => { if (!x.checked) { x.checked = true; x.dispatchEvent(new w.Event('change')); } });
  ok(!B.$('#pc-end').hidden && B.$('.c-pc-go').hidden && !B.$$('#main .c-cta').length, `6 ${lang} tout fait : message de fin, plus de bouton « Reprendre »`);
  click(w, B.$('#pc-reset'));
  ok(B.$('.pc-bar').getAttribute('aria-valuenow') === '0' && B.$('#pc-reset').hidden && B.$$('#main .c-cta').length === 1, `6 ${lang} « Recommencer » : tout est effacé, « Commencer l'étape 1 » revient`);
  const hj = jumps(B.$('#main')); ok(!hj.length, `8 ${lang} #debuter titres sans saut de niveau ${hj.join(', ')}`);
}

/* ====================================================================== 7. pages statiques */
for (const lang of ['fr', 'en']) {
  const H = rd(`${lang}/index.html`), main = H.split('<main')[1] || '';
  ok((main.match(/<h1\b/g) || []).length === 1 && /class="v2 c-home"/.test(main) && /<a class="c-cta" href="debuter\/">/.test(main) && (main.match(/class="c-door"/g) || []).length === 3 && !/<(form|input|button)\b/.test(main), `7 ${lang}/ : promesse, action principale vers debuter/, trois portes, un seul h1, sans formulaire`);
  const A = rd(`${lang}/aide/index.html`), am = A.split('<main')[1] || '';
  const ids = [...am.matchAll(/<details class="c-ai-s" id="([\w-]+)"/g)].map(m => m[1]);
  ok((am.match(/<h1\b/g) || []).length === 1 && ids.join() === SIT_IDS.join() && (am.match(/<ol class="c-ai-g">/g) || []).length === 5 && !/<(form|input|button)\b/.test(am), `7 ${lang}/aide/ : 5 situations repliables avec leurs gestes, sans formulaire (lisible sans JavaScript)`);
  const D = rd(`${lang}/debuter/index.html`), dm = D.split('<main')[1] || '';
  ok((dm.match(/<h1\b/g) || []).length === 1 && (dm.match(/class="pc-step"/g) || []).length === 8 && !/<(input|button)\b/.test(dm) && !/c-pc-ok|pc-side/.test(dm), `7 ${lang}/debuter/ : 8 étapes, sans case, bouton ni progression`);
}
{
  const ns = (/<noscript><section[\s\S]*?<\/noscript>/.exec(idx) || [''])[0];
  ok(/href="fr\/aide\/"/.test(ns) && /href="fr\/debuter\/"/.test(ns) && /href="en\/aide\/"/.test(ns) && /href="en\/debuter\/"/.test(ns), '7 index.html sans JavaScript : liens vers l\'aide et débuter statiques (FR, EN)');
}

/* ====================================================================== 8. accessibilité : cibles, contrastes, mouvement, dégradés */
{
  const tgt = [/\.c-cta\b/, /\.c-h-help/, /\.c-door-l a/, /\.c-door-all/, /\.c-q-c\b/, /\.c-ai-s > summary/, /\.c-ai-go a/, /\.c-ai-msg a/, /\.pc-res a/, /\.pc-check\b/];
  const low = tgt.filter(re => !/var\(--(cible|h-ctl-lg)\)/.test(decl(re, 'min-height')));
  ok(!low.length && px(LIGHT, '--cible') >= 44 && px(LIGHT, '--h-ctl-lg') >= 44, `8 cibles de 44 px au moins (min-height sur --cible ou --h-ctl-lg) ${low.map(String).join(', ')}`);
  ok(!/@keyframes|\banimation\s*:/.test(F4) && [...F4.matchAll(/transition:\s*([^;]+);/g)].every(m => /var\(--t-(court|moyen)\)/.test(m[1]) && !/\d+m?s/.test(m[1].replace(/var\([^)]*\)/g, ''))), '8 aucune animation ; transitions sur les jetons de durée (0 ms sous « réduire les animations »)');
  const grads = [...F4.replace(/@supports[^{]*\{/g, '{').matchAll(/([^{}]+)\{([^{}]*(--accent-grad|--halo|gradient\()[^{}]*)\}/g)].map(m => m[1].trim());
  const places = new Set(grads.map(s => /c-cta/.test(s) ? 'bouton principal' : /c-h-pic/.test(s) ? 'halo de l\'illustration' : s));
  ok(places.size <= 3 && [...places].every(p => /bouton principal|halo/.test(p)), `8 dégradés : ${[...places].join(', ')} (3 au plus, jamais derrière du texte)`);
  /* contrastes (WCAG 2.x) : couleurs des jetons, translucides composées sur leur fond */
  const hex = s => { s = s.replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
  const col = (v, under) => { v = v.trim(); if (v.startsWith('#')) return hex(v); const m = /rgba?\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\)/.exec(v); const c = [+m[1], +m[2], +m[3]], a = m[4] ? +m[4] : 1; return a === 1 || !under ? c : c.map((x, i) => Math.round(x * a + under[i] * (1 - a))); };
  const lum = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const res = (T, k) => { let v = T[k]; for (let i = 0; i < 4 && /^var\(/.test(v); i++) v = T[/var\((--[\w-]+)\)/.exec(v)[1]]; return v; };
  const bad = [];
  for (const [th, T] of [['clair', LIGHT], ['sombre', DARK]]) for (const sp of ['violet', 'teal']) {
    const S = Object.assign({}, T, { '--accent': T[`--${sp}-text`], '--accent-soft': T[`--${sp}-soft`], '--accent-uni': sp === 'violet' ? T['--grad-violet-uni'] : T['--grad-teal-uni'] });
    const surf = col(res(S, '--surface')), page = col(res(S, '--bg')), C = k => col(res(S, k), surf);
    const pairs = [['--text', '--surface'], ['--text-2', '--surface'], ['--text-2', '--bg-2'], ['--text-2', '--bg-3'], ['--accent', '--surface'], ['--accent', '--accent-soft'], ['--ok', '--ok-bg'], ['--on-accent', '--accent-uni'], ['--text', '--accent-soft']];
    for (const [f, b] of pairs) { const r = cr(C(f), col(res(S, b), surf)); if (r < 4.5) bad.push(`${th} ${sp} ${f} sur ${b} ${r.toFixed(2)}`); }
    const r2 = cr(col(res(S, '--text-2'), page), page); if (r2 < 4.5) bad.push(`${th} --text-2 sur la page ${r2.toFixed(2)}`);
    for (const g of [S['--accent-uni']]) { const r3 = cr(col(T['--on-accent']), hex(g)); if (r3 < 4.5) bad.push(`blanc sur ${g} ${r3.toFixed(2)}`); }
  }
  ok(!bad.length, `8 contrastes AA des textes des pages d'entrée (clair, sombre ; violet, sarcelle ; dégradé du bouton) ${bad.join(' | ')}`);
  /* les pages v2 n'ont pas de fond propre (comme les catalogues F3) : titres, chapôs et liens posés sur le fond de page de tokens.css */
  const OT = rd('tokens.css'), bgOf = re => { const m = re.exec(OT); return m && /--background:\s*(#[0-9a-fA-F]{3,8})/.exec(m[1])[1]; };
  const OLD = [['clair', LIGHT['--bg'], LIGHT], ['sombre', DARK['--bg'], DARK], ['terminal (migré en sombre)', DARK['--bg'], DARK]];
  const bad2 = [];
  for (const [th, bg, T] of OLD) { if (!bg) { bad2.push(th + ' : fond introuvable'); continue; } for (const k of ['--text', '--text-2', '--violet-text', '--teal-text']) { const r = cr(col(res(T, k), hex(bg)), hex(bg)); if (r < 4.5) bad2.push(`${th} ${k} sur ${bg} ${r.toFixed(2)}`); } }
  ok(!bad2.length, `8 contrastes AA sur le fond de page de la coque (clair, sombre, Terminal : ${OLD.map(o => o[1]).join(', ')}) ${bad2.join(' | ')}`);
}

/* ====================================================================== 9. poids */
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
/* valeurs de cb80988 (lot F3b) mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [117168, 148499], aide: [130150, 161481], debuter: [117515, 148846], articles: [126801, 157983], fiches: [137104, 168286], glossaire: [130963, 161713], outils: [126801, 157983], jeux: [126801, 157983], 'jeux-detente': [126801, 157983], 'article-reperer-phishing': [173972, 203983], 'fiche-faux-message': [127818, 159149], 'outil-vulns': [158136, 184408], 'outil-mdp': [134093, 165424], 'jeu-phishing': [139117, 165389], 'jeu-serpent': [127125, 158456], kit: [126435, 157766], contact: [121249, 152580] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f4-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note(`9 ${BASE} indisponible dans l'historique : valeurs notées`);
  const after = opener(ROOT), heavier = [], line = [];
  for (const r of Object.keys(FALLBACK)) for (const [i, l] of ['fr', 'en'].entries()) {
    const b = before ? before(r, l) : FALLBACK[r][i], a = after(r, l);
    if (a > b) heavier.push(`${r} ${l} +${a - b}`);
    if (['accueil', 'aide', 'debuter'].includes(r)) line.push(`${r} ${l} ${b} → ${a} (${a - b >= 0 ? '+' : ''}${a - b})`);
  }
  ok(!heavier.length, `9 accueil, aide, débuter et ${Object.keys(FALLBACK).length - 3} autres pages pas plus lourdes qu'en ${BASE} (gzip, FR et EN) : ${line.join(' ; ')} ${heavier.join(', ')}`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 10. routes, version, contenu du lot, CSP */
{
  const ROUTES = ['accueil', 'debuter', 'aide', 'articles', 'article-reperer-phishing', 'article-passkeys-mfa', 'article-faux-conseiller-bancaire', 'fiches', 'fiche-faux-message', 'fiche-compte-pirate',
    'glossaire', 'outils', 'outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-risques', 'outil-plan', 'outil-labo', 'jeux', 'jeux-pedagogiques', 'jeu-phishing', 'jeu-triage', 'jeu-ia', 'jeu-serpent',
    'jeu-cesar', 'a-propos', 'contact', 'confidentialite', 'kit', 'page-qui-n-existe-pas'];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'accueil'), bad = [];
    for (const r of ROUTES) { const e0 = B.errors.length; await B.go(r); if (B.errors.length > e0 || B.$$('#main h1').length !== 1 || B.$('#main .oops')) bad.push(`${r} (${B.errors.slice(e0).join(' ').slice(0, 120)})`); }
    ok(!bad.length && !B.net.some(u => !u.startsWith('local ')), `10 ${lang} ${ROUTES.length} routes : aucune erreur JS, un h1 chacune, aucune requête hors du site ${bad.join(', ')}`);
  }
  const vs = h => [...h.matchAll(/\?v=(\d+)/g)].map(m => m[1]), nf = rd('404.html');
  ok(vs(idx).length > 60 && vs(idx).every(v => v === VER) && vs(nf).length > 0 && vs(nf).every(v => v === VER), `10 ?v=${VER} partout dans index.html (${vs(idx).length}) et 404.html (${vs(nf).length})`);
  const LOT = ['app.js', 'aide.js', 'parcours.js', 'v2/coque.css', 'search.js'].map(rd).join('\n');
  ok(!/\bAYS\b/.test(LOT) && !/\d+[,.]\d{2}\s*(\$|€)|\b(tarif|prix|price)\b/i.test(LOT) && !/google-analytics|gtag\(|matomo|plausible|hotjar|sendBeacon\(/i.test(LOT), '10 ni « AYS », ni prix, ni traceur dans les fichiers du lot');
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`) && !/<script>(?!<\/script>)/.test(idx) && !/<script[^>]+src="https?:/.test(idx), '10 CSP inchangée, aucun script en ligne ni externe');
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
