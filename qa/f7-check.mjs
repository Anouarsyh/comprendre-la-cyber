/* Contrôle du lot F7 de la refonte (Jeux : gabarit unique, Phishing renforcé, Désamorcez la fraude en duo, Mot mystère du jour)
   et de la correction de l'outil Vulnérabilités (étapes du calcul). Usage : node qa/f7-check.mjs <dossier du site>
   Rendu dans jsdom (fichiers lus sur disque, balises « text/x-lazy » chargées à la demande, comme qa/f6-check.mjs), hors ligne.
   0. chargement : v2/jeu.js et v2/jeu.css sur les seules pages de jeu ; chaque jeu charge son seul code, ses textes anglais
      seulement en anglais ; 3D de la chaîne d'attaque jamais chargée à l'ouverture
   1. gabarit sur les 18 jeux, FR et EN : en-tête (fil d'Ariane, puces dont solo / duo / défi, un h1, règle en 1 ou 2 phrases,
      « Jouer » en action principale), zone de jeu, fin de partie (cachée au début), contenus liés F3 du même thème, une seule
      action principale ; « Jouer » mène à la zone ; premier écran mobile (500 × 900 et 360 × 740) : position ESTIMÉE de « Jouer »
   2. nouveaux cas du 24 décembre intégrés (données identiques à origin/main 33f4a7e) ; Phishing : liens fictifs révélés (survol,
      toucher, clavier ; jamais un vrai lien), « Rejouer mes erreurs », entraînement par thème, défi par lien (format, liste blanche,
      aucune donnée personnelle, rien d'envoyé), fin de partie du gabarit
   3. Vérifier avant d'agir : fin de partie et « Rejouer mes erreurs » (seulement les scénarios manqués, hors record)
   4. Désamorcez la fraude : code de 4 signes (contrôle d'erreur), même scénario pour un même code sur deux « appareils »,
      appelant et cible, solo, aucune connexion entre appareils, script sans numéro ni lien
   5. Mot mystère : mot du jour déterministe par date locale, mots tirés du glossaire, notation des lettres (doubles), partage
      sans le mot, définition chargée en fin de partie
   6. catalogue #jeux et fiches : 18 jeux, les 2 nouveaux avec thème, niveau, durée, badge solo / duo / défi
   7. pages statiques fr/ et en/ des 18 jeux : règle lisible sans JavaScript, ni bouton ni champ
   8. accessibilité : un seul h1, titres sans saut, champs étiquetés, feuilles du lot sans animation, jetons v2 dans v2/jeu.css
   9. Vulnérabilités : la pastille du score montre le palier, puis chaque relèvement (EPSS, plancher, urgence) et sa raison
   10. poids (méthode de qa/f6-check.mjs) : aucune page plus lourde à l'ouverture qu'en b146974 (FR : accueil, #jeux, 16 jeux) ;
      nouveaux jeux et jeux refaits notés
   11. aucune erreur JS ni requête hors du site sur les routes FR et EN ; aucun stockage hors du préfixe cyber- ; ?v= ; CSP ;
      ni « AYS », ni prix, ni traceur
   NE MESURE PAS : la mise en page réelle, un lecteur d'écran, un vrai téléphone, deux vrais appareils côte à côte. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import zlib from 'zlib'; import fs from 'fs'; import path from 'path'; import vm from 'vm';

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */, BASE = 'b146974', MAIN = '33f4a7e';
const idx = rd('index.html');
const GAMES = ['jeu-phishing', 'jeu-attaque', 'jeu-config', 'jeu-ia', 'jeu-verifier', 'jeu-triage', 'jeu-fraude', 'jeu-morpion', 'jeu-serpent', 'jeu-code', 'jeu-memoire', 'jeu-cablage', 'jeu-cesar', 'jeu-bits', 'jeu-mots-meles', 'jeu-pixels', 'jeu-parefeu', 'jeu-mot'];
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f5-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { store = {} } = {}) {
  const vc = new VirtualConsole(); const errors = [], net = [], clicks = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented: (window\.print|HTMLCanvasElement)/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')));
  class Loader extends (createRequire(import.meta.url)('jsdom').ResourceLoader) {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /max-width:\s*(1023|767|720)/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
      w.HTMLCanvasElement.prototype.toBlob = function (cb) { setTimeout(() => cb(new w.Blob(['png'], { type: 'image/png' })), 0); };
      w.URL.createObjectURL = () => 'blob:' + ORIGIN + 'local'; w.URL.revokeObjectURL = () => {};
      const AC = w.HTMLAnchorElement.prototype.click; w.HTMLAnchorElement.prototype.click = function () { clicks.push({ href: this.getAttribute('href'), download: this.getAttribute('download') }); if (!this.hasAttribute('download')) return AC.call(this); };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('beacon ' + u); return false; };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('xhr ' + u); return XO.apply(this, arguments); };
      w.WebSocket = class { constructor(u) { net.push('ws ' + u); } };
      w.EventSource = class { constructor(u) { net.push('sse ' + u); } };
      w.print = () => {};
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 80 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]')); i++) await sleep(100);
  await sleep(120);
  const go = async r => { w.location.hash = '#' + r; for (let i = 0; i < 60; i++) { await sleep(50); if (w.CY.here() === r.split('/')[0] && !d.querySelector('#main[aria-busy]') && d.querySelector('#main h1')) break; } await sleep(80); };
  const has = f => net.includes('local ' + f) || net.some(u => u.startsWith('local ' + f + '?'));
  return { w, d, errors, net, clicks, go, has, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
/* phase 2 (prototype « enquête » de Phishing) : la réponse se débloque après une inspection ou « Je décide sans enquêter » ;
   les parties jouées ici décident sans enquêter, comme avant (contrôle adapté, la mécanique d'enquête est dans qa/p2-jeux-check.mjs) */
const ans = (w, $, a) => { const k = $('#p-skip'); if (k && !k.hidden) click(w, k); click(w, $(`#pg [data-a="${a}"]`)); };
const setv = (w, el, v) => { el.value = v; fire(w, el, 'input'); };
const pick = (w, d, name, v) => { const el = d.querySelector(`input[name="${name}"][value="${v}"]`); el.checked = true; fire(w, el, 'change'); };
const jumps = root => { let prev = 0; const bad = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) bad.push(`${h.tagName} « ${txt(h).slice(0, 30)} »`); prev = n; } return bad; };
const storeKeys = w => Object.keys(w.localStorage).filter(k => !['cyber-lang', 'cyber-theme'].includes(k)).sort().join();


/* ====================================================================== 0. chargement */
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.]/g, '\\.')}\\?v=[^"]+"[^>]*>`).exec(idx) || [''])[0];
{
  const t = tagOf('v2/jeu.js');
  ok(/type="text\/x-lazy"/.test(t) && /data-routes="jeu-\*"/.test(t) && /data-css="(?:v2\/tokens\.css v2\/coque\.css )?v2\/jeu\.css"/.test(t) /* lot 4 de la V3 : couches v2 chargées avec le module (V3-22) */, '0 v2/jeu.js et v2/jeu.css : à la demande, sur les seules pages de jeu');
  /* phase 2 (prototype du serpent, 25 déc. 2026) : games.js (morpion, casse-code, mémoire) et game-serpent.js gardent leurs textes anglais
     dans le même fichier, pour retirer deux balises d'index.html (téléchargé par chaque page) ; contrôle adapté, voir DECISIONS.md P2-8 */
  const EN = ['game-bits', 'game-cablage', 'game-cesar', 'game-config', 'game-ia', 'game-motsmeles', 'game-pixels', 'game-parefeu', 'game-triage', 'game-chaine', 'game-fraude', 'game-mot'];
  ok(EN.every(b => /data-lang="en"/.test(tagOf(b + '-en.js')) && !/data-lang/.test(tagOf(b + '.js'))) && ['game-phish', 'game-verif'].every(b => /data-lang="fr"/.test(tagOf(b + '-fr.js')) && /data-lang="en"/.test(tagOf(b + '-en.js'))), `0 textes anglais des ${EN.length + 2} jeux dans leur fichier, chargés seulement en anglais (Phishing et Vérifier : une langue à la fois)`);
  ok(/data-routes="jeu-attaque"/.test(tagOf('data-pratique.js')) && !/jeu-phishing/.test(tagOf('data-pratique.js')), '0 data-pratique.js plus chargé sur Phishing (ses emails sont dans game-phish-fr.js)');
  ok(/data-need="search mot"/.test(tagOf('glossaire-fr.js')) && /data-need="search mot"/.test(tagOf('glossaire-en.js')), '0 définitions du glossaire demandées par le Mot mystère seulement en fin de partie (data-need « mot »)');
}
const OWN = { 'jeu-phishing': ['game-phish.js', 'game-phish-fr.js'], 'jeu-bits': ['game-bits.js'], 'jeu-fraude': ['game-fraude.js'], 'jeu-mot': ['game-mot.js'], 'jeu-attaque': ['game-chaine.js', 'data-pratique.js'] };
/* data-pratique.js : données françaises seulement (en anglais : data-en.js, chargé avec la langue) */
for (const lang of ['fr', 'en']) {
  for (let [r, files] of Object.entries(OWN)) {
    if (lang === 'en' && r === 'jeu-attaque') files = ['game-chaine.js'];
    const B = await boot(lang, r), lazy = B.net.filter(u => /^local (game|games|data-pratique|v2\/jeu|glossaire)/.test(u)).map(u => u.slice(6).split('?')[0]);
    const want = [...files, 'v2/jeu.js', 'v2/jeu.css', ...(lang === 'en' ? files.filter(f => /^game/.test(f) && !/-fr\.js$/.test(f)).map(f => f.replace(/\.js$/, '-en.js').replace('game-phish-en-en.js', '')) : [])].filter(Boolean);
    const other = lazy.filter(f => !want.includes(f) && !/\.css$/.test(f) && !(lang === 'en' && /-en\.js$/.test(f) && files.some(x => f.startsWith(x.replace(/(-fr)?\.js$/, '')))));
    ok(files.every(f => lang === 'en' && f === 'game-phish-fr.js' ? B.has('game-phish-en.js') && !B.has('game-phish-fr.js') : B.has(f)) && !other.length && !B.net.some(u => /scene3d|three-r/.test(u)), `0 ${lang} ${r} : son seul code (${lazy.filter(f => /\.js$/.test(f)).join(', ')})${other.length ? ' — en trop : ' + other.join(', ') : ''}`);
    if (r === 'jeu-attaque') ok(!B.net.some(u => /scene3d|three-r/.test(u)) && B.$('[data-v="3d"]') && B.$('[data-v="flat"][aria-pressed="true"], [data-v]:not([data-v="3d"])[aria-pressed="true"]'), `0 ${lang} chaîne d'attaque : vue simple par défaut, 3D (three.js) chargée seulement au clic`);
    B.w.close();
  }
}

/* ====================================================================== 1. gabarit sur les 18 jeux */
const sentences = s => (s.replace(/\b(etc|ex|p|n°)\.\s/gi, '').match(/[.!?…](\s|$)/g) || []).length || 1;
const FIRST = {};
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeux'), { w, $, $$ } = B;
  const PL = { fr: ['Solo', 'Solo ou duo', 'Solo ou défi'], en: ['Solo', 'Solo or duo', 'Solo or challenge'] }[lang];
  const bad = [], rel = [], play = [];
  for (const r of GAMES) {
    await B.go(r);
    const g = $('#main #g7'), m = $('#main'), errs = [];
    if (!g) { bad.push(r + ' sans gabarit'); continue; }
    const kids = [...g.children].map(e => e.id || e.className.split(' ')[0]);
    if (kids.join() !== ['c-g7-hd', 'g7-zone', 'g7-end', 'c-g7-s', 'c-g7-loc'].join() && kids.join() !== ['c-g7-hd', 'g7-zone', 'g7-end', 'c-g7-loc'].join()) errs.push('ordre ' + kids.join('/'));
    const hd = g.querySelector('.c-g7-hd'), meta = [...hd.querySelectorAll('.c-g7-meta li')].map(li => { const c = li.cloneNode(true); c.querySelectorAll('.sr').forEach(x => x.remove()); return txt(c); }) /* phase 8 : « Niveau : » lu par les lecteurs d'écran seulement, comme sur les outils */, f = w.CY.FICHE(r);
    if (!hd.querySelector('.crumbs') || meta.length < 4 || meta[0] !== w.CY.FMT(r) || !meta.includes(w.CY.t('TH')[f.th]) || !meta.includes(w.CY.LV(f.lv)) || !PL.includes(meta[meta.length - 1])) errs.push('puces ' + meta.join('|'));
    if (m.querySelectorAll('h1').length !== 1 || !hd.querySelector('h1')) errs.push('h1');
    const rule = txt($('#g7-rule')); if (!rule || sentences(rule) > 2 || rule.length > 220) errs.push(`règle (${sentences(rule)} phrases, ${rule.length} signes)`);
    const cta = m.querySelectorAll('.c-cta'); if (cta.length !== 1 || !cta[0].matches('[data-g7-play]') || !/^(Jouer|Play)\b/.test(txt(cta[0]))) errs.push('action principale ' + cta.length);
    if (!$('#g7-zone').children.length || !$('#g7-end').hidden) errs.push('zone ou fin de partie');
    if (jumps(m).length) errs.push('titres ' + jumps(m).join(','));
    const links = $$('#main .c-g7-rel .c-g7-rl a').map(a => a.getAttribute('href').slice(1));
    if (!f.ap && (!links.length || links.some(id => w.CY.themeOf(id) !== f.th))) rel.push(`${r} (${links.join(',')})`);
    if (f.ap && !$('#main .c-g7-rel .pager')) rel.push(r + ' sans Précédent / Suivant');
    click(w, $('[data-g7-play]')); await sleep(20);
    if (!w.document.activeElement || !w.document.activeElement.closest('#g7-zone')) play.push(r);
    if (lang === 'fr') FIRST[r] = m.innerHTML;
    if (errs.length) bad.push(`${r} : ${errs.join(', ')}`);
  }
  ok(!bad.length, `1 ${lang} gabarit sur les ${GAMES.length} jeux : en-tête (fil d'Ariane, puces format · thème · niveau · durée · solo / duo / défi, un h1, règle en 1 ou 2 phrases, « Jouer » seule action principale), zone, fin de partie cachée au début, contenus liés, titres sans saut${bad.length ? ' — ' + bad.join(' ; ') : ''}`);
  ok(!rel.length, `1 ${lang} contenus liés F3 du même thème sur chaque jeu (Précédent / Suivant pour les jeux de détente d'appoint)${rel.length ? ' — ' + rel.join(' ; ') : ''}`);
  ok(!play.length, `1 ${lang} « Jouer » met le focus dans la zone de jeu${play.length ? ' — ' + play.join(', ') : ''}`);
  ok(!B.errors.length, `1 ${lang} aucune erreur JS sur les ${GAMES.length} jeux ${B.errors.slice(0, 2).join(' | ')}`);
  B.w.close();
}
/* premier écran mobile : estimation (hauteurs de ligne des jetons, largeur moyenne des caractères), comme qa/f6-check.mjs section 2 */
{
  const est = (html, W, H) => {
    const D = new JSDOM(`<main>${html}</main>`).window.document, cw = W - 32, cpl = px => Math.max(10, Math.floor(cw / (px * 0.5)));
    const lines = (s, px) => Math.max(1, Math.ceil(s.length / cpl(px)));
    let y = 56 + 16 + 20 + 8;                                                     /* barre du haut, marge, fil d'Ariane */
    y += Math.ceil([...D.querySelectorAll('.c-g7-meta li')].reduce((t, li) => t + txt(li).length + 4, 0) / Math.max(1, cw / 7.5)) * 30 + 8;
    y += lines(txt(D.querySelector('.c-g7-h1')), 24) * 24 * 1.15 + 8;
    y += lines(txt(D.querySelector('#g7-rule')), 16) * 16 * 1.45 + 8;
    return { bottom: y + 48, avail: H - 64 };
  };
  for (const [W, H] of [[500, 900], [360, 740]]) {
    const out = GAMES.map(r => [r, est(FIRST[r], W, H)]).filter(([, e]) => e.bottom > e.avail);
    ok(!out.length, `1 « Jouer » dans le premier écran mobile à ${W} × ${H} (estimation, barre du bas déduite) sur les ${GAMES.length} jeux${out.length ? ' — ' + out.map(([r, e]) => `${r} ${Math.round(e.bottom)} > ${e.avail}`).join(', ') : ''}`);
  }
}

/* ====================================================================== 2. nouveaux cas et Phishing renforcé */
{
  /* données des cas identiques à origin/main (33f4a7e) : on compare les objets, pas le texte des fichiers (découpés par langue) */
  const mainPh = gitShow(MAIN, 'game-phish.js'), mainVf = gitShow(MAIN, 'game-verif.js'), mainData = gitShow(MAIN, 'data.js');
  if (!mainPh || !mainVf) note(`2 ${MAIN} indisponible dans l'historique : comparaison des cas sautée`);
  else {
    const ctx = { CY: { $: () => null, esc: x => x, head: () => '', t: () => '', D: () => ({ PHISH: [] }), route() {}, LANG: 'fr', hooks: [] } };
    vm.runInNewContext(mainPh, ctx);
    const old = ctx.CY.phish, nctx = { window: {}, CY: {} }; nctx.window.CY = nctx.CY;
    vm.runInNewContext(rd('game-phish-fr.js') + rd('game-phish-en.js'), nctx);
    const PX = nctx.CY.PHX, J = x => JSON.stringify(x);
    ok(['fr', 'en'].every(l => J(PX[l].NEW) === J(old.NEW[l]) && J(PX[l].HL) === J(old.HL[l])), `2 Phishing : cas (NEW) et indices (HL) FR et EN identiques à ${MAIN} (${PX.fr.NEW.deb.length} Débutant + 8 emails, ${PX.fr.NEW.pro.length} Pro)`);
    const oldPhish = vm.runInNewContext(`${mainData.match(/const PHISH = \[[\s\S]*?\n\];/)[0]} PHISH`);
    ok(J(PX.fr.PHISH) === J(oldPhish), '2 Phishing : les 8 emails français (PHISH) identiques à ceux de data.js sur main');
    const S0 = vm.runInNewContext(`${mainVf.match(/const S = \{[\s\S]*?\n\};/)[0]} S`), vctx = { window: {}, CY: {} }; vctx.window.CY = vctx.CY;
    vm.runInNewContext(rd('game-verif-fr.js') + rd('game-verif-en.js'), vctx);
    ok(['fr', 'en'].every(l => J(vctx.CY.VFX[l].S) === J(S0[l])) && vctx.CY.VFX.fr.S.perso.length === 16 && vctx.CY.VFX.fr.S.travail.length === 16, `2 Vérifier avant d'agir : 16 + 16 scénarios FR et EN identiques à ${MAIN}`);
  }
}
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-phishing'), { w, $, $$ } = B, FR = lang === 'fr';
  const P = w.CY.phish;
  ok(P.deck('deb').length === 16 && P.deck('pro').length === 12, `2 ${lang} Phishing : 16 messages en Débutant, 12 en Pro`);
  /* liens révélés : le texte reste un <span>, jamais un lien ; survol, toucher (clic) et clavier montrent la destination */
  let seen = 0, kinds = new Set(), badLink = [];
  const n = P.deck('deb').length;
  for (let i = 0; i < n; i++) {
    const f = $$('#p-mail .fake');
    if (f.length) {
      kinds.add('ok'); seen++;
      const el = f[0];
      if (el.closest('a') || el.localName === 'a' || el.getAttribute('tabindex') !== '0' || el.getAttribute('role') !== 'button') badLink.push('attributs ' + i);
      el.dispatchEvent(new w.MouseEvent('mouseenter')); const d1 = txt($('#p-dest'));
      $('#p-dest').hidden = true; click(w, el); const d2 = $('#p-dest').hidden ? '' : txt($('#p-dest'));
      $('#p-dest').hidden = true; el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); const d3 = $('#p-dest').hidden ? '' : txt($('#p-dest'));
      const host = el.dataset.u.split('/')[0];
      if (![d1, d2, d3].every(d => d.includes('https://' + host) && /example|\.test|\.invalid/.test(host))) badLink.push(`${i} « ${d1.slice(0, 60)} »`);
    }
    ans(w, $, 1); click(w, $('#p-next'));
  }
  ok(seen >= 6 && !badLink.length && !$$('#main #g7-zone a[href^="http"]').length, `2 ${lang} liens fictifs révélés au survol, au toucher et au clavier (${seen} messages) : adresse complète, domaine en gras, réservé (example) ; aucun vrai lien${badLink.length ? ' — ' + badLink.join(', ') : ''}`);
  /* fin de partie : la partie « tout phishing » se trompe sur les messages légitimes → rejouer les erreurs */
  const legit = P.deck('deb').filter(e => !e.piege).length;
  ok($('#pg .result') && !$('#g7-end').hidden && txt($('#g7-end .c-g7-sc b')) === `${n - legit} / ${n}`, `2 ${lang} fin de partie du gabarit : score ${txt($('#g7-end .c-g7-sc b'))}`);
  const rep = $('#g7-end [data-g7="replay"]');
  ok(rep && txt(rep).includes(`(${legit})`) && $('#p-errs'), `2 ${lang} « Rejouer mes erreurs (${legit}) » dans la fin de partie et dans le jeu`);
  click(w, rep); await sleep(10);
  const rp = []; for (let i = 0; i < legit; i++) { rp.push(P.deck('deb').length && txt($('#p-subj'))); ans(w, $, 0); click(w, $('#p-next')); }
  ok(/(erreurs|mistakes)/i.test(txt($('#p-of')) || 'x') || txt($('#pg .result .big')) === `${legit} / ${legit}`, `2 ${lang} rejouer : seulement les ${legit} messages manqués, puis score ${txt($('#pg .result .big'))}`);
  ok(!$('#p-defi'), `2 ${lang} pas de défi par lien sur une partie « erreurs »`);
  /* entraînement par thème */
  const sel = $('#ph-th'), opts = [...sel.options].map(o => o.value);
  ok(opts.join() === 'all,mail,sms,qr,mfa,page', `2 ${lang} entraînement par thème : ${opts.join(', ')}`);
  sel.value = 'qr'; fire(w, sel, 'change'); await sleep(10);
  const qr = P.deck('qr');
  ok(qr.length >= 2 && qr.every(e => e.kind === 'qr') && /\d+ /.test(txt($('#ph-mode-d'))) && $('#p-mail.ph-qr'), `2 ${lang} thème QR codes : ${qr.length} messages des deux niveaux, tous des QR codes`);
  ok(['mail', 'sms', 'qr', 'mfa', 'page'].reduce((t, k) => t + P.deck(k).length, 0) === 28, `2 ${lang} les 5 thèmes couvrent les 28 messages des deux niveaux`);
  /* défi par lien */
  for (let i = 0; i < qr.length; i++) { ans(w, $, 1); click(w, $('#p-next')); }
  click(w, $('#p-defi')); await sleep(10);
  const url = $('#p-defi-u').value, frag = url.split('#')[1] || '';
  ok(/^jeu-phishing\/defi-1-qr-\d{1,2}-\d{1,2}$/.test(frag) && url.startsWith('https://site.test/') && !/[?&]/.test(url.split('#')[0].replace('https://site.test/index.html', '')), `2 ${lang} lien de défi : « …#${frag} » (jeu, partie, score, total ; rien avant le #)`);
  ok(!/@|lea|nom|name|pseudo/i.test(frag) && frag.length <= 40, `2 ${lang} le lien ne contient aucune donnée personnelle (ni nom ni pseudo)`);
  w.navigator.clipboard = { writeText: v => { B.copied = v; return Promise.resolve(); } };
  click(w, $('#p-copy')); await sleep(10);
  ok(B.copied === url && /copi|Copied/i.test(txt($('#p-copy-m'))), `2 ${lang} « Copier le lien » met le lien dans le presse-papiers (rien n'est envoyé)`);
  w.close();
  /* ouverture d'un lien de défi : écran qui dit ce que contient le lien, même partie, comparaison à la fin */
  const C = await boot(lang, 'jeu-phishing/defi-1-pro-7-12');
  ok(!C.$('#ph-defi').hidden && /7/.test(txt(C.$('#ph-defi'))) && /12/.test(txt(C.$('#ph-defi'))) && C.$('.ph-mode [data-mode="pro"][aria-pressed="true"]') && /site\.test/.test(txt(C.$('#ph-defi'))) && /(non vérifié|Unverified)/i.test(txt(C.$('#ph-defi'))), `2 ${lang} défi reçu : contenu du lien annoncé (score 7 sur 12, niveau Pro), « score non vérifié », adresse du site à vérifier ; même partie`);
  for (let i = 0; i < 12; i++) { ans(C.w, C.$, 1); click(C.w, C.$('#p-next')); }
  ok(C.$('.ph-cmp') && /7/.test(txt(C.$('.ph-cmp'))), `2 ${lang} fin du défi : les deux scores côte à côte (« ${txt(C.$('.ph-cmp'))} »)`);
  C.w.close();
  for (const bad of ['defi-1-pro-13-12', 'defi-1-xx-1-12', 'defi-1-pro-3-9', 'defi-1-deb-5-16-Lea', 'defi-1-deb-<b>x</b>-16', 'defi-%E0%A4%A']) {
    const D = await boot(lang, 'jeu-phishing/' + bad);
    if (!D.$('#ph-defi') || D.$('#ph-defi').hidden || D.$('#ph-defi b, #ph-defi script') || !D.$('.ph-mode [data-mode="deb"][aria-pressed="true"]') || D.errors.length) { ok(false, `2 ${lang} lien de défi invalide « ${bad} » : refusé, partie habituelle`); }
    D.w.close();
  }
  ok(true, `2 ${lang} 6 liens de défi invalides ou piégés (score > total, partie inconnue, total d'une autre version, nom ajouté, balise, encodage cassé) : refusés, affichés en texte, partie habituelle`);
}

/* ====================================================================== 3. Vérifier avant d'agir : fin de partie, rejouer mes erreurs */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'jeu-verifier'), { w, $ } = B;
  const best = () => JSON.stringify(w.localStorage.getItem('cyber-verifier-record'));
  for (let i = 0; i < 8; i++) { click(w, $('#vf .vf-b.vf-run')); click(w, $('#vf-next')); }
  const errs = $('#g7-end [data-g7="replay"]'), r0 = best();
  ok(!$('#g7-end').hidden && errs && /\((\d)\)/.test(txt(errs)), `3 ${lang} fin de partie du gabarit et « ${txt(errs)} »`);
  const n = +/\((\d)\)/.exec(txt(errs))[1];
  click(w, errs); await sleep(10);
  ok(/ 1 (sur|of) \d/.test(txt($('.ia-hud-r'))) && new RegExp(`(sur|of) ${n}`).test(txt($('.ia-hud-r'))), `3 ${lang} rejouer : ${n} scénario(s) manqué(s) seulement (« ${txt($('.ia-hud-r'))} »)`);
  for (let i = 0; i < n && $('#vf .vf-b.vf-call'); i++) { click(w, $('#vf .vf-b.vf-call')); if ($('#vf-next')) click(w, $('#vf-next')); }
  ok($('#vf .result') && best() === r0, `3 ${lang} la partie « erreurs » ne change pas le record (${r0} → ${best()}, bilan ${!!$('#vf .result')})`);
  w.close();
}

/* ====================================================================== 4. Désamorcez la fraude */
{
  const A = await boot('fr', 'jeu-fraude'), Bd = await boot('fr', 'jeu-fraude'), F = A.w.CY.FRAUDE;
  const codes = Array.from({ length: 200 }, () => F.make());
  ok(codes.every(c => /^[A-Z0-9]{4}$/.test(c) && F.read(c)), `4 200 codes de partie de 4 signes, tous valides`);
  const typo = codes.slice(0, 60).flatMap(c => [c.slice(0, 1) + F.A[(F.A.indexOf(c[1]) + 1) % F.A.length] + c.slice(2), c[1] + c[0] + c.slice(2)].filter(x => x !== c));
  ok(typo.every(c => !F.read(c)), `4 un signe changé ou deux signes inversés : code refusé (${typo.length} essais)`);
  ok(!F.read('K7Q') && !F.read('0O1I') && !F.read('<b>x') && F.read(codes[0].toLowerCase()) && F.read(codes[0].slice(0, 2) + ' ' + codes[0].slice(2)), '4 code trop court, signes ambigus, balise : refusés ; minuscules et espace : acceptés');
  const all = new Set(codes.map(c => F.read(c).sc)); ok(all.size === 3, `4 les 3 scénarios sont tirés (${[...all].join(', ')})`);
  /* deux « appareils » : l'appelant crée la partie, la cible saisit le code ; aucune connexion entre eux */
  click(A.w, A.$('[data-m="caller"]')); await sleep(10);
  const code = txt(A.$('#fd-code'));
  click(Bd.w, Bd.$('[data-m="target"]')); await sleep(10);
  Bd.$('#fd-in').value = code[0] + code[1] + 'Z' + code[3]; Bd.$('#fd-form').dispatchEvent(new Bd.w.Event('submit', { cancelable: true, bubbles: true })); await sleep(10);
  ok(txt(Bd.$('#fd-err')) && Bd.$('#fd-in').getAttribute('aria-invalid') === 'true', `4 code mal recopié : message « ${txt(Bd.$('#fd-err'))} »`);
  Bd.$('#fd-in').value = code; Bd.$('#fd-form').dispatchEvent(new Bd.w.Event('submit', { cancelable: true, bubbles: true })); await sleep(10);
  const sa = F.scenario(code), sb = Bd.w.CY.FRAUDE.scenario(code);
  ok(sa.sc === sb.sc && sa.v === sb.v && txt(A.$('.fd-line')) === sa.first.replace(/\s+/g, ' ') && txt(Bd.$('.fd-ctx')), `4 même code « ${code} » sur deux appareils : même scénario (« ${sa.t} ») et même variante ; l'appelant lit la réplique 1`);
  ok(!Bd.$('.fd-line'), '4 la cible ne voit pas le script (elle l\'entend)');
  for (let k = 0; k < 3; k++) { click(A.w, A.$('#fd-next-line')); click(Bd.w, Bd.$('.fd-b[data-i="0"]')); click(Bd.w, Bd.$('#fd-next')); }
  ok(A.$('.fd-ges li') && A.$$('.fd-ges li').length === 4 && Bd.$('#main .result') && !Bd.$('#g7-end').hidden, '4 fin : l\'appelant voit la procédure en 4 gestes, la cible son score (fin de partie du gabarit)');
  const net = [...A.net, ...Bd.net].filter(u => !u.startsWith('local '));
  ok(!net.length && [A, Bd].every(x => !Object.keys(x.w.localStorage).some(k => !/^cyber-/.test(k))), '4 aucune requête ni connexion (ni réseau, ni stockage partagé) entre les deux appareils');
  A.w.close(); Bd.w.close();
  /* solo et contenu */
  for (const lang of ['fr', 'en']) {
    const S = await boot(lang, 'jeu-fraude'), { w, $, $$ } = S;
    click(w, $('[data-m="solo"]')); await sleep(10);
    ok($('.fd-line') && $$('.fd-b').length === 3, `4 ${lang} solo : la réplique s'affiche, 3 réponses`);
    for (let k = 0; k < 3; k++) { const b = $$('.fd-b').find(x => true); const ch = $$('.fd-b'); click(w, ch[0]); ok(true, ''); click(w, $('#fd-next')); }
    ok($('#main .result .big'), `4 ${lang} solo : bilan`);
    const src = rd(lang === 'fr' ? 'game-fraude.js' : 'game-fraude-en.js');
    const T = (() => { const c = { window: {}, CY: { ENG: {} } }; c.window.CY = c.CY; vm.runInNewContext(rd('game-fraude-en.js'), c); return c.CY.ENG.fraude.T; })();
    const lines = lang === 'en' ? T.S.flatMap(s => [s.ctx, s.role, s.who, ...s.L.flatMap(([l, ch]) => [l, ...ch.flat().filter(x => typeof x === 'string')])]).join(' ') : (src.replace(/\/\*[\s\S]*?\*\//g, '').match(/'(?:[^'\\\n]|\\.)*'/g) || []).join(' ');
    ok(!/https?:|www\.|\d{2}[ .]\d{2}[ .]\d{2}|\+\d{2}|€|\$/.test(lines.replace(/\/\*[\s\S]*?\*\//g, '')), `4 ${lang} script sans lien, sans numéro de téléphone, sans « € » ni « $ »`);
    ok(!/(voix (clonée|imitée) avec|logiciel|application d'appel|spoof|clone a voice with)/i.test(lines.replace(/\/\*[\s\S]*?\*\//g, '')), `4 ${lang} aucune technique décrite (ni outil, ni imitation de voix ou de numéro expliquée)`);
    w.close();
  }
}

/* ====================================================================== 5. Mot mystère du jour */
{
  const B = await boot('fr', 'jeu-mot'), { w, $, $$ } = B, M = w.CY.MOT;
  const GL = l => { const c = { window: {}, CY: {} }; c.window.CY = c.CY; vm.runInNewContext(rd(`glossaire-${l}.js`), c); return c.CY.GL[l]; };
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const Wen = (() => { const c = { window: {}, CY: { ENG: {} } }; c.window.CY = c.CY; vm.runInNewContext(rd('game-mot-en.js'), c); return c.CY.ENG.mot.W; })();
  const lists = { fr: M.W.fr, en: Wen };
  for (const l of ['fr', 'en']) {
    const G = GL(l), bad = lists[l].filter(([wd, id]) => !G[id] || ![G[id][0], ...G[id][1]].some(n => fold(n) === wd || fold(n).split(/[^A-Z]+/).includes(wd)) || !/^[A-Z]{5,7}$/.test(wd));
    ok(lists[l].length >= 10 && !bad.length, `5 ${l} ${lists[l].length} mots de 5 à 7 lettres, chacun nom ou synonyme d'un terme du glossaire${bad.length ? ' — ' + bad.map(x => x[0]).join(', ') : ''}`);
  }
  const d1 = new Date(2026, 11, 24, 0, 5), d2 = new Date(2026, 11, 24, 23, 55), d3 = new Date(2026, 11, 25, 8);
  ok(M.wordOf(d1, 'fr')[0] === M.wordOf(d2, 'fr')[0] && M.wordOf(d1, 'fr')[0] === M.wordOf(new Date(2026, 11, 24, 12), 'fr')[0], `5 même mot toute la journée locale (24 déc. : ${M.wordOf(d1, 'fr')[0]})`);
  const days = Array.from({ length: 30 }, (_, i) => M.wordOf(new Date(2027, 0, 1 + i), 'fr')[0]);
  ok(M.wordOf(d3, 'fr')[0] !== M.wordOf(d1, 'fr')[0] && new Set(days).size === M.W.fr.length, `5 le mot change chaque jour et passe par toute la liste (${new Set(days).size} mots en 30 jours)`);
  ok(M.wordOf(new Date(2026, 2, 29, 1), 'fr')[0] === M.wordOf(new Date(2026, 2, 29, 23), 'fr')[0] && M.dayNo(new Date(2026, 2, 30)) - M.dayNo(new Date(2026, 2, 29)) === 1, '5 changement d\'heure : un seul mot par jour');
  ok(JSON.stringify(M.score('RISQUE', 'RISQUE')) === '[2,2,2,2,2,2]' && JSON.stringify(M.score('EEEEEE', 'RISQUE')) === '[0,0,0,0,0,2]' && JSON.stringify(M.score('SSAAAA', 'PASSKEY'.slice(0, 6))) === '[1,1,1,0,0,0]', '5 notation : bien placée, mal placée, absente ; une lettre en double comptée autant de fois qu\'elle est dans le mot');
  /* partie : 6 essais faux, puis définition chargée et partage sans le mot */
  const wd = M.wordOf(new Date(), 'fr')[0], fake = 'Z'.repeat(wd.length);
  $('#mot-in').value = 'ab1'; $('#mot-form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); await sleep(10);
  ok(txt($('#mot-err')) && $('#mot-in').getAttribute('aria-invalid') === 'true', `5 essai invalide : « ${txt($('#mot-err'))} »`);
  for (let i = 0; i < 6; i++) { $('#mot-in').value = fake; $('#mot-form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); await sleep(5); }
  for (let i = 0; i < 40 && !txt($('#mot-def')); i++) await sleep(50);
  ok($$('.mot-row[aria-label]').length === 6 && !$('#mot-form') && txt($('#mot-def')) && B.has('glossaire-fr.js') && !B.has('glossaire-en.js'), `5 perdu en 6 essais : définition du glossaire chargée à la fin (« ${txt($('#mot-def')).slice(0, 60)}… »)`);
  const share = M.shareTxt();
  ok(share && !share.includes(wd) && /X\/6/.test(share) && share.split('\n').length === 7 && /⬜/.test(share), `5 résultat à partager : carrés seulement, sans le mot (${share.split('\n')[0]})`);
  ok(!$('#g7-end').hidden && !Object.keys(w.localStorage).some(k => !['cyber-lang'].includes(k)), '5 fin de partie du gabarit ; rien d\'enregistré');
  B.w.close();
  const E = await boot('en', 'jeu-mot');
  ok(E.has('game-mot-en.js') && E.w.CY.MOT.W.en.length === Wen.length && txt(E.$('#main h1')) === 'Mystery word of the day', '5 en : mots et textes anglais');
  E.w.close();
}

/* ====================================================================== 6. catalogue et fiches */
for (const lang of ['fr', 'en']) {
  /* phase 3 : plus de catalogue v2 ; les 18 jeux sont dans les deux catégories (v3/jeux.js), badge .cc-mode ; mots-clés des fiches
     chargés avec la palette (v2/fiches-fr.js / -en.js ne viennent plus avec #jeux) */
  const B = await boot(lang, 'jeux-reflexion'), { w, $, $$ } = B, pls = {};
  const grab = () => $$('#main .cc-vg-carte').forEach(c => { pls[c.querySelector('h3 a').getAttribute('href').slice(1)] = txt(c.querySelector('.cc-mode')); });
  grab(); await B.go('jeux-divertissement'); grab(); await w.CYLazy.need('palette');
  const cards = Object.keys(pls);
  ok(GAMES.every(g => cards.includes(g)) && cards.filter(c => c.startsWith('jeu-')).length === 22 /* partie 4 de la phase 3 : 18 + Lumi, Faisceau, Cellule de crise (qa/p3-jeux-check.mjs) ; phase 6 : + Ma maison numérique (qa/p6-maison-check.mjs) */, `6 ${lang} #jeux-divertissement et #jeux-reflexion : ${cards.filter(c => c.startsWith('jeu-')).length} jeux (18 du lot F7, 3 de la partie 4, 1 de la phase 6)`);
  const pl = id => pls[id];
  const W = { fr: ['Solo ou duo', 'Solo ou défi', 'Solo'], en: ['Solo or duo', 'Solo or challenge', 'Solo'] }[lang];
  ok(pl('jeu-fraude') === W[0] && pl('jeu-phishing') === W[1] && pl('jeu-bits') === W[2], `6 ${lang} badges : « ${pl('jeu-fraude')} », « ${pl('jeu-phishing')} », « ${pl('jeu-bits')} »`);
  const f1 = w.CY.FICHE('jeu-fraude'), f2 = w.CY.FICHE('jeu-mot');
  ok(f1 && f1.f === 'p' && f1.th === 'arnaques' && f1.lv === 1 && f1.min === 5 && f1.k && f2 && f2.f === 'd' && f2.min === 3 && f2.k, `6 ${lang} fiches des 2 nouveaux jeux : format, thème, niveau, durée, mots-clés`);
  ok(w.CY.REL('jeu-fraude').length >= 2 && w.CY.REL('jeu-fraude').every(id => w.CY.themeOf(id) === 'arnaques'), `6 ${lang} contenus liés de « Désamorcez la fraude » : ${w.CY.REL('jeu-fraude').join(', ')}`);
  B.w.close();
}

/* ====================================================================== 7. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) for (const g of GAMES) {
    const f = path.join(ROOT, l, g, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${l}/${g} absente`); continue; }
    const D = new JSDOM(fs.readFileSync(f, 'utf8')).window.document, m = D.querySelector('main');
    if (!m.querySelector('.v2.c-g7 .c-g7-hd h1') || !txt(m.querySelector('.c-g7-rule')) || m.querySelector('button, input, select, textarea, script, [role=status]') || !D.querySelector('link[href*="v2/jeu.css"]') || !m.querySelector('.st-cta a[href*="#' + g + '"]')) bad.push(`${l}/${g}`);
  }
  ok(!bad.length, `7 pages statiques fr/ et en/ des 18 jeux : règle lisible sans JavaScript, lien « Lancer le jeu », ni bouton ni champ${bad.length ? ' — ' + bad.join(', ') : ''}`);
}

/* ====================================================================== 8. accessibilité et feuilles */
{
  const css = rd('v2/jeu.css');
  const vals = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/:\s*[^;{}]+;/g) || [];
  const hors = vals.filter(v => /#[0-9a-f]{3,8}\b|rgb|hsl/i.test(v));
  ok(!hors.length && !/animation|transition/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), '8 v2/jeu.css : couleurs par jetons seulement, aucune animation ni transition');
  ok(['game-fraude.css', 'game-mot.css'].every(f => !/animation|transition/.test(rd(f))), '8 feuilles des 2 nouveaux jeux : aucune animation ni transition');
  ok(/line-through/.test(rd('game-mot.css')) && /dashed/.test(rd('game-mot.css')), '8 Mot mystère : l\'état d\'une lettre se lit aussi par la forme (pointillé, barré), pas seulement la couleur');
  const B = await boot('fr', 'jeu-mot');
  const lab = () => B.$$('#main input, #main select').filter(e => !(e.id && B.d.querySelector(`label[for="${e.id}"]`)) && !e.closest('label') && !e.getAttribute('aria-label'));
  const unl = lab(); await B.go('jeu-fraude'); click(B.w, B.$('[data-m="target"]')); await sleep(10); unl.push(...lab());
  ok(!unl.length, '8 champs des nouveaux jeux étiquetés (Mot mystère, code de partie)');
  await B.go('jeu-phishing');
  ok(B.$('#ph-th') && B.d.querySelector('label[for="ph-th"]') && B.$$('#p-mail .fake').every(f => f.getAttribute('aria-label') && f.getAttribute('aria-controls') === 'p-dest'), '8 Phishing : liste des thèmes étiquetée ; chaque lien fictif annonce son rôle et la zone qu\'il remplit');
  B.w.close();
}

/* ====================================================================== 9. Vulnérabilités : étapes du calcul */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'outil-vulns'), { w, $ } = B;
  const set = async (vec, o) => { const v = $('#v-vec'); v.value = vec; fire(w, v, 'input'); for (const [n, x] of Object.entries(o)) { const el = w.document.querySelector(`input[name="${n}"][value="${x}"]`); if (el){ el.checked = true; fire(w, el, 'change'); } } if (o.epss != null){ const e = $('#v-epss'); e.value = o.epss; fire(w, e, 'input'); } await sleep(20); };
  const pills = () => [...$('#v-eq').querySelectorAll(':scope > span:not(.c-t6-to)')].map(s => [txt(s.firstChild ? s : s), txt(s.querySelector('small'))]);
  /* exemple vu en ligne : score 14,16, exploitée et sur Internet → palier P1, puis urgence P0 */
  const ex = B.$$('[data-ex]').map(b => b.dataset.ex);
  await set('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N', { 'v-kev': 'non', 'v-expl': 'actif', 'v-expo': 'internet', 'v-crit': 'critique', epss: '' });
  const eq = txt($('#v-eq')), why = txt($('#v-why'));
  const P = lang === 'fr' ? /palier P1/ : /band P1/, U = lang === 'fr' ? /urgence/ : /urgent/;
  ok(P.test(eq) && U.test(eq) && /P0/.test(eq) && /→/.test(eq) && P.test(why) && /P0/.test(why), `9 ${lang} exploitée + Internet : « … = ${eq.split('=').pop().trim()} » et la justification nomme le palier P1 puis l'urgence P0`);
  ok(!/=\s*[\d,.]+\s*P0/.test(eq.replace(/\s+/g, ' ')), `9 ${lang} la pastille sous le score ne dit plus « P0 » directement`);
  await set('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N', { 'v-kev': 'non', 'v-expl': 'actif', 'v-expo': 'interne', 'v-crit': 'standard', epss: '' });
  const eq2 = txt($('#v-eq'));
  ok(/P1/.test(eq2) && /(plancher|floor)/i.test(eq2) && /plancher|floor/i.test(txt($('#v-why'))), `9 ${lang} exploitée hors Internet : « ${eq2.split('=').pop().trim()} » (plancher)`);
  await set('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N', { 'v-kev': 'non', 'v-expl': 'aucun', 'v-expo': 'interne', 'v-crit': 'standard', epss: '50' });
  const eq3 = txt($('#v-eq'));
  ok(/EPSS/.test(eq3) && (eq3.match(/→/g) || []).length === 1, `9 ${lang} EPSS 50 % : « ${eq3.split('=').pop().trim()} » (un cran)`);
  await set('CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:L/VI:N/VA:N/SC:N/SI:N/SA:N', { 'v-kev': 'non', 'v-expl': 'aucun', 'v-expo': 'interne', 'v-crit': 'standard', epss: '' });
  ok(!/→/.test(txt($('#v-eq'))), `9 ${lang} sans relèvement : une seule pastille (« ${txt($('#v-eq')).split('=').pop().trim()} »)`);
  ok(!B.errors.length, `9 ${lang} aucune erreur JS`);
  w.close();
}
/* ====================================================================== 10. poids (méthode de qa/f6-check.mjs) */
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
/* valeurs de b146974 (lot F6) mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [94504, 125835], jeux: [112376, 143707], 'jeu-phishing': [124477, 150748], 'jeu-attaque': [115845, 142116], 'jeu-config': [112013, 143344], 'jeu-ia': [122777, 154108], 'jeu-verifier': [126188, 157519], 'jeu-triage': [119767, 151098], 'jeu-morpion': [112485, 143816], 'jeu-serpent': [112485, 143816], 'jeu-code': [112485, 143816], 'jeu-memoire': [112485, 143816], 'jeu-cablage': [110237, 141568], 'jeu-cesar': [111032, 142363], 'jeu-bits': [108688, 140019], 'jeu-mots-meles': [112086, 143417], 'jeu-pixels': [113552, 144883], 'jeu-parefeu': [113750, 145081], 'outil-vulns': [149909, 176181] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f7-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note(`10 ${BASE} indisponible dans l'historique : valeurs notées`);
  const after = opener(ROOT), heavier = [], fr = [], en = [];
  for (const r of Object.keys(FALLBACK)) {
    const b = before ? before(r, 'fr') : FALLBACK[r][0], a = after(r, 'fr'), be = before ? before(r, 'en') : FALLBACK[r][1], ae = after(r, 'en');
    if (a > b) heavier.push(`${r} +${a - b}`);
    fr.push(`${r} ${b} → ${a} (${a - b >= 0 ? '+' : ''}${a - b})`); en.push(`${r} ${ae - be >= 0 ? '+' : ''}${ae - be}`);
  }
  ok(!heavier.length, `10 aucune page plus lourde à l'ouverture qu'en ${BASE} (gzip, FR, ${Object.keys(FALLBACK).length} pages : accueil, #jeux, 16 jeux existants, outil Vulnérabilités ; cas du 24 déc. compris) ${heavier.join(', ')}`);
  note('10 FR : ' + fr.join(' ; '));
  note('10 EN (écart) : ' + en.join(' ; '));
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
  note(`10 nouveaux ou refaits (gzip, FR) : Désamorcez la fraude ${after('jeu-fraude', 'fr')} o à l'ouverture (game-fraude.js ${gz('game-fraude.js')} + css ${gz('game-fraude.css')}) ; Mot mystère ${after('jeu-mot', 'fr')} o (game-mot.js ${gz('game-mot.js')} + css ${gz('game-mot.css')}) ; Phishing ${after('jeu-phishing', 'fr')} o (game-phish.js ${gz('game-phish.js')} + game-phish-fr.js ${gz('game-phish-fr.js')}) ; gabarit v2/jeu.js ${gz('v2/jeu.js')} + v2/jeu.css ${gz('v2/jeu.css')}`);
  ok(after('jeu-fraude', 'fr') - after('accueil', 'fr') <= 25000 && after('jeu-mot', 'fr') - after('accueil', 'fr') <= 25000, `10 nouveaux jeux sous le budget « jeu simple » (démarrage + 25 Ko) : +${after('jeu-fraude', 'fr') - after('accueil', 'fr')} et +${after('jeu-mot', 'fr') - after('accueil', 'fr')} o`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. routes, réseau, stockage, version, CSP, contenu */
{
  const ROUTES = ['accueil', 'jeux', 'jeux-pedagogiques', 'jeux-detente', ...GAMES, 'outil-vulns', 'article-reperer-phishing', 'confidentialite'];
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'accueil'), errs = [];
    for (const r of ROUTES) { await B.go(r); if (!B.$('#main h1') || B.$('#main .oops')) errs.push(r); }
    /* on joue un peu à chaque nouveau jeu */
    await B.go('jeu-fraude'); click(B.w, B.$('[data-m="solo"]')); click(B.w, B.$('.fd-b')); await B.go('jeu-mot'); B.$('#mot-in').value = 'ABCDE'.slice(0, B.w.CY.MOT.wordOf(new Date(), lang)[0].length); B.$('#mot-form').dispatchEvent(new B.w.Event('submit', { cancelable: true, bubbles: true }));
    await B.go('jeu-phishing'); ans(B.w, B.$, 1);
    const ext = B.net.filter(u => !u.startsWith('local '));
    const keys = Object.keys(B.w.localStorage).filter(k => !/^cyber-/.test(k));
    ok(!errs.length && !B.errors.length, `11 ${lang} ${ROUTES.length} routes sans erreur JS ${errs.join(', ')} ${B.errors.slice(0, 2).join(' | ')}`);
    ok(!ext.length, `11 ${lang} aucune requête hors du site (fetch, XHR, sendBeacon, WebSocket, EventSource, ressource externe) ${ext.slice(0, 3).join(', ')}`);
    ok(!keys.length, `11 ${lang} aucun stockage hors du préfixe cyber- ${keys.join(', ')}`);
    B.w.close();
  }
  const v = [...idx.matchAll(/\?v=(\d+)/g)].map(m => m[1]), v4 = [...rd('404.html').matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(v.length > 90 && v.every(x => x === VER) && v4.length && v4.every(x => x === VER), `11 ?v=${VER} partout dans index.html (${v.length}) et 404.html (${v4.length})`);
  const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h) || [])[1];
  const old = gitShow(BASE, 'index.html');
  ok(csp(idx) && (!old || csp(old) === csp(idx)), '11 CSP de index.html inchangée');
  const NEWF = ['v2/jeu.js', 'v2/jeu.css', 'game-fraude.js', 'game-fraude-en.js', 'game-fraude.css', 'game-mot.js', 'game-mot-en.js', 'game-mot.css', 'game-phish.js', 'game-phish-fr.js', 'game-phish-en.js', 'game-verif-fr.js', 'game-verif-en.js'];
  const all = NEWF.map(rd).join('\n');
  ok(!/\bAYS\b/.test(all) && !/(fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|import\(|https?:\/\/(?!<strong>))/.test(all.replace(/\/\*[\s\S]*?\*\//g, '')), `11 fichiers du lot : ni « AYS », ni requête, ni WebRTC, ni adresse externe (${NEWF.length} fichiers ; « https:// » seulement affiché devant le domaine fictif d'un lien révélé)`);
  /* les montants en euros des cas fictifs existants (Phishing, Vérifier) font partie des scénarios : contrôle sur le code et les textes nouveaux du lot */
  const mine = ['v2/jeu.js', 'v2/jeu.css', 'game-fraude.js', 'game-fraude-en.js', 'game-mot.js', 'game-mot-en.js', 'game-phish.js'].map(rd).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  ok(!/(offre|tarif|devis|\bprix\b|€|\$\s?\d|\bquote\b|abonnement|subscription|google|analytics|pixel de suivi|tracking pixel)/i.test(mine), '11 code et textes nouveaux du lot : ni offre, ni prix, ni traceur');
}
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
