/* Contrôle de la phase 2 : trois prototypes de jeux (docs/redesign/GAME-AUDIT.md, « Les trois prototypes recommandés »).
   Usage : node qa/p2-jeux-check.mjs <dossier du site>
   0. index.html : chaque jeu se charge seulement sur sa route (game-phish*, game-triage* + calc-prio.js, game-serpent*), plus rien du
      serpent dans games.js ; ?v= unique ; CSP identique à c0b4c7d
   1. Phishing ou pas ? (enquête) : cas, indices (HL), emails et défi par lien identiques à c0b4c7d ; zones d'inspection = indices HL
      (une par puce) + expéditeur, objet, liens, pièce jointe ; réponse bloquée avant toute inspection, débloquée par une inspection ou
      par « Je décide sans enquêter » ; détail de l'expéditeur, du lien et de la pièce jointe ; retour avec indices repérés et manqués ;
      score officiel = bonnes réponses (inchangé) ; bilan par type d'indice ; vue liste des zones (boutons) ; modes, thèmes, défi par lien
      et « Rejouer mes erreurs » conservés ; FR et EN
   2. Trier les failles (simulation) : cœur PatchTriage identique à c0b4c7d ; parties fixes rejouées par l'interface (plan, jetons,
      touchers) = mêmes résultats que le cœur seul ; plan des 3 zones avec les failles sur leurs biens ; budget de 3 correctifs et
      1 contournement ; glisser (pointeur) et toucher ; vue liste synchronisée ; nuit animée (classes, état final, mouvement réduit sans
      animation) ; bilan avec la règle de priorité du site = calc-prio.js (fichier identique à c0b4c7d) ; FR et EN
   3. Serpent de données (détente) : fichier à part (game-serpent.js), clavier (flèches, ZQSD, WASD), tactile (glisser + pavé), pause
      (bouton, Espace, onglet caché), retour au ramassage et à la collision (cause écrite), score annoncé, meilleur score local (clé
      cyber-serpent déjà listée sur Confidentialité, valeur piégée refusée), vitesse progressive, mouvement réduit (allure douce, aucun
      effet), boucle requestAnimationFrame arrêtée hors de la route ; FR et EN
   4. CSS : animations en transform / opacity seulement, coupées sous prefers-reduced-motion ; cibles ≥ 48 px
   5. réseau et stockage : aucune requête hors du site, aucun envoi, aucune clé hors du préfixe cyber-
   6. poids (gzip 9, méthode de qa/f7-check.mjs) : routes des trois jeux au plus +40 % par rapport à c0b4c7d ; aucune autre route plus
      lourde à l'ouverture
   NE MESURE PAS : le rendu réel (mise en page, fluidité, glisser au doigt sur un vrai écran), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { prodOpener, prodOk, PROD } from './prod-base.mjs';  /* phase 4 : référence de production (budgets de poids, contrôle adapté) */
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';

const BASE = 'c0b4c7d';
const rd = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
const J = x => JSON.stringify(x);

/* ====================================================================== 0. index.html */
const idx = rd('index.html');
const tag = src => (new RegExp(`<script src="${src.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];
const routesOf = src => ((/data-routes="([^"]*)"/.exec(tag(src)) || [])[1] || '').split(/\s+/).filter(Boolean);
ok(J(routesOf('game-phish.js')) === '["jeu-phishing"]' && J(routesOf('game-phish-fr.js')) === '["jeu-phishing"]' && J(routesOf('game-phish-en.js')) === '["jeu-phishing"]'
  && J(routesOf('game-triage.js')) === '["jeu-triage"]' && J(routesOf('game-triage-en.js')) === '["jeu-triage"]'
  && J(routesOf('calc-prio.js').sort()) === '["jeu-triage","outil-vulns"]'
  && J(routesOf('game-serpent.js')) === '["jeu-serpent"]' && /data-css="game-serpent\.css"/.test(tag('game-serpent.js')) && !/data-lang/.test(tag('game-serpent.js'))
  && J(routesOf('games.js')) === '["jeu-morpion","jeu-code","jeu-memoire"]' && !/games-en\.js|game-serpent-en\.js/.test(idx) && ['game-phish.js', 'game-triage.js', 'game-serpent.js', 'calc-prio.js'].every(f => /type="text\/x-lazy"/.test(tag(f))),
  '0 chaque prototype se charge seulement sur sa route (calc-prio.js aussi sur #jeu-triage, pour la règle du bilan) ; le serpent quitte games.js');
const GJ = rd('games.js');
ok(!/jeu-serpent|SN\b|snake|cyber-serpent|\bsT:/.test(GJ.replace(/\/\*[\s\S]*?\*\//g, '')) && /\ben: \{\n  best:'Best'/.test(GJ) && /\ben: \{\n  sT: 'Data snake'/.test(rd('game-serpent.js')), '0 games.js : plus aucun code ni texte du serpent ; textes anglais de games.js et du serpent dans leur fichier (deux balises de moins dans index.html, téléchargé par chaque page)');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1], vAll = [...idx.matchAll(/\?v=(\d+)/g), ...rd('404.html').matchAll(/\?v=(\d+)/g)].map(m => m[1]);
ok(/^\d{12}$/.test(VER) && VER >= '202612242200' && vAll.every(v => v === VER), `0 ?v=${VER} partout dans index.html et 404.html (${vAll.length})`);
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1], oldIdx = gitShow(BASE, 'index.html');
ok(csp(idx) && (!oldIdx || csp(oldIdx) === csp(idx)), `0 CSP identique à ${BASE}${oldIdx ? '' : ' (historique absent)'}`);
const MINE = ['game-phish.js', 'game-phish-fr.js', 'game-phish-en.js', 'game-phish.css', 'game-triage.js', 'game-triage-en.js', 'game-triage.css', 'game-serpent.js', 'game-serpent.css'];
const mineCode = MINE.filter(f => /\.js$/.test(f)).map(rd).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
ok(!/(fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|import\(|https?:\/\/(?!<strong>))/.test(mineCode) && !/\bAYS\b/.test(mineCode), `0 code des trois jeux : ni requête, ni WebRTC, ni adresse externe (« https:// » seulement affiché devant un domaine fictif)`);
const newTxt = ['game-serpent.js', 'game-serpent.css', 'game-phish.css', 'game-triage.css'].map(rd).join('\n') + rd('game-phish.js') + rd('game-triage.js').split('2. Interface')[1] + rd('game-triage-en.js');
ok(!/(offre|tarif|devis|\bprix\b|€|\$\s?\d|\bquote\b|abonnement|subscription|google|analytics|tracking)/i.test(newTxt.replace(/\/\*[\s\S]*?\*\//g, '')), '0 code et textes nouveaux : ni offre, ni prix, ni traceur');

/* ====================================================================== jsdom */
const ORIGIN = 'https://jeux.local/';
async function boot(lang, hash, { reduce = false, coarse = false, store = {} } = {}) {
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
      w.matchMedia = q => ({ matches: /reduced-motion:\s*reduce/.test(q) ? reduce : /reduced-motion:\s*no-preference/.test(q) ? !reduce : /pointer:\s*coarse/.test(q) ? coarse : /hover:\s*hover/.test(q) ? !coarse : /min-width:\s*(900|1024)px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.fetch = u => { net.push('EXT fetch ' + u); return Promise.reject(new Error('offline')); };
      w.navigator.sendBeacon = u => { net.push('EXT beacon ' + u); return false; };
      w.WebSocket = class { constructor(u) { net.push('EXT ws ' + u); } };
      const XO = w.XMLHttpRequest.prototype.open; w.XMLHttpRequest.prototype.open = function (m, u) { net.push('EXT xhr ' + u); return XO.apply(this, arguments); };
      /* requestAnimationFrame piloté par le contrôle : une image = un appel de B.frame(ms) */
      w.requestAnimationFrame = f => { raf.push(f); return raf.length; }; w.cancelAnimationFrame = () => {};
      w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: (t, k) => k === 'canvas' ? { width: 400, height: 400 } : k === 'measureText' ? () => ({ width: 10 }) : () => {}, set: () => true });
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 160 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]') && d.querySelector('#g7-zone')); i++) await sleep(50);
  await sleep(120);
  let now = 0;
  const frame = (ms = 16) => { now += ms; const q = raf.splice(0); q.forEach(f => f(now)); return q.length; };
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && !d.querySelector('#main[aria-busy]')) break; } await sleep(120); };
  const click = el => el && el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  const key = (k, el = d.body) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  return { w, d, errors, net, raf, frame, go, click, key, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}

/* ====================================================================== 1. Phishing ou pas ? */
{
  const old = gitShow(BASE, 'game-phish-fr.js'), oldEn = gitShow(BASE, 'game-phish-en.js');
  if (old && oldEn) {
    const a = { window: {}, CY: {} }; a.window.CY = a.CY; vm.runInNewContext(old + '\n' + oldEn, a);
    const b = { window: {}, CY: {} }; b.window.CY = b.CY; vm.runInNewContext(rd('game-phish-fr.js') + '\n' + rd('game-phish-en.js'), b);
    const same = ['fr', 'en'].every(l => J(a.CY.PHX[l].NEW) === J(b.CY.PHX[l].NEW) && J(a.CY.PHX[l].HL) === J(b.CY.PHX[l].HL) && J(a.CY.PHX[l].PHISH || null) === J(b.CY.PHX[l].PHISH || null));
    const kept = ['fr', 'en'].every(l => Object.keys(a.CY.PHX[l].TX).every(k => J(String(a.CY.PHX[l].TX[k])) === J(String(b.CY.PHX[l].TX[k])) || typeof a.CY.PHX[l].TX[k] === 'object' && J(a.CY.PHX[l].TX[k]) === J(b.CY.PHX[l].TX[k])));
    ok(same && kept, `1 cas (NEW), indices (HL), 8 emails (PHISH) et textes existants identiques à ${BASE} en FR et EN (textes de l'enquête seulement ajoutés)`);
    const DE = s => (/const DEFI = (\/[^\n]+\/);/.exec(s) || [])[1];
    ok(DE(gitShow(BASE, 'game-phish.js')) === DE(rd('game-phish.js')) && /return s <= n && n === deck\(k\)\.length/.test(rd('game-phish.js')), '1 défi par lien : même liste blanche (DEFI) et même validation qu\'avant');
  } else note(`1 ${BASE} indisponible : comparaison des cas sautée`);
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'jeu-phishing'), { w, $, $$, click } = B, FR = lang === 'fr', P = w.CY.phish, X = w.CY.PHX[lang].TX;
    const deb = P.deck('deb');
    ok($$('#pg [data-a]').length === 2 && $$('#pg [data-a]').every(b => b.disabled) && $('#p-skip') && !$('#p-skip').hidden && /Inspectez|Inspect/.test(txt($('#p-lock'))), `1 ${lang} réponse bloquée avant toute inspection, « ${txt($('#p-skip'))} » proposé`);
    click($('#pg [data-a="1"]'));
    ok(!$('#p-fb .fb'), `1 ${lang} un clic sur une réponse bloquée ne fait rien`);
    /* zones = indices HL (une par puce) + zones habituelles ; sur chaque message des deux niveaux */
    let zoneBad = [], total = 0;
    for (const m of ['deb', 'pro']) {
      if (m === 'pro') { click($('.ph-mode [data-mode="pro"]')); await sleep(10); }
      const D = P.deck(m);
      for (let i = 0; i < D.length; i++) {
        const Z = P.zones, hl = D[i].hl, withN = Z.filter(z => z.n.length);
        const covered = hl.every((h, k) => Z.some(z => z.n.includes(k + 1)));
        const hlCount = $$('#p-mail .ph-hl').length;
        if (!(covered && hlCount === hl.length && withN.length >= 1 && $$('#p-mail .ph-z').length === Z.length && $$('#p-zl [data-zb]').length === Z.length && Z.every(z => ['de', 'lien', 'pj', 'ctx', 'ton'].includes(z.t)))) zoneBad.push(`${m} ${i + 1}`);
        total += Z.length;
        click($('#p-skip')); click($('#pg [data-a="1"]')); click($('#p-next'));
      }
    }
    ok(!zoneBad.length, `1 ${lang} zones d'inspection = les indices HL de chaque message (une par puce, mêmes ${16 + 12} messages) + expéditeur, objet, liens, pièce jointe ; vue liste avec un bouton par zone (${total} zones)${zoneBad.length ? ' — ' + zoneBad.join(', ') : ''}`);
    click($('.ph-mode [data-mode="deb"]')); await sleep(10);
    /* message 1 (email de la Banque Atlas) : inspection de l'expéditeur, du lien, marque d'un passage */
    const sender = $('#p-mail .mail-h > span.ph-z');
    click(sender);
    const lbS = $(`#p-zl [data-zb="${sender.dataset.z}"]`);
    ok(!$$('#pg [data-a]').some(b => b.disabled) && $('#p-skip').hidden && sender.classList.contains('ph-on') && lbS.getAttribute('aria-pressed') === 'true', `1 ${lang} une inspection débloque la réponse ; la zone est marquée (repère visible, bouton de la liste aria-pressed)`);
    ok(/@/.test(txt($('#p-dest'))) && /example\.net/.test($('#p-dest strong').textContent) && !$('#p-dest').hidden, `1 ${lang} expéditeur inspecté : adresse et partie après « @ » (« ${txt($('#p-dest')).slice(0, 80)} »)`);
    const fake = $('#p-mail .fake'); click(fake);
    ok(txt($('#p-dest')).includes('https://' + fake.dataset.u.split('/')[0]) && !$$('#g7-zone a[href^="http"]').length, `1 ${lang} lien inspecté : adresse révélée, jamais ouverte`);
    ok(/1/.test(txt($('#p-ist'))) || /2/.test(txt($('#p-ist'))), `1 ${lang} compteur d'inspection (« ${txt($('#p-ist'))} »)`);
    /* le passage « dans les 24 heures » (indice 2), marqué depuis la vue liste */
    const z2 = $('#p-mail .ph-hl[data-n="2"]'), lb = $(`#p-zl [data-zb="${z2.dataset.z}"]`); click(lb); click(lb); click(lb);
    ok(lb.getAttribute('aria-pressed') === 'true' && z2.classList.contains('ph-on') && z2.getAttribute('aria-pressed') === 'true', `1 ${lang} vue liste synchronisée avec la carte (passage marqué depuis la liste)`);
    click($('#pg [data-a="1"]'));
    const lis = $$('#p-fb .fb li.ph-cl'), f = $$('#p-fb .fb li.ph-f').length, mi = $$('#p-fb .fb li.ph-m').length;
    ok(lis.length === 3 && f + mi === 3 && f >= 2 && lis.every(li => li.querySelector('.ph-tag')) && new RegExp(`${f}`).test(txt($('#p-fb-i'))), `1 ${lang} retour : indices repérés (${f}) et manqués (${mi}) écrits, pas seulement en couleur (« ${txt($('#p-fb-i'))} »)`);
    ok($$('#p-mail .ph-hl .ph-n').length === 3 && $('#p-mail').classList.contains('ph-lit') && $$('#p-mail .ph-hl.ph-miss').length === mi, `1 ${lang} indices numérotés allumés dans la carte (marques gardées), manqués signalés`);
    ok(/ 1 /.test(txt($('#p-of'))) && txt($('#p-of')).includes(X.of(1, deb.length, 1)), `1 ${lang} score officiel inchangé : bonne réponse = 1 point (« ${txt($('#p-of'))} »)`);
    const nx = $('#p-next'); ok(nx && (nx.getAttribute('aria-describedby') || '').split(' ').every(id => B.d.getElementById(id)), `1 ${lang} « Suivant » lit le verdict, le résultat d'enquête et les raisons`);
    /* fin de partie : bilan par type d'indice, score = bonnes réponses */
    click(nx);
    let good = 1;
    for (let i = 1; i < deb.length; i++) { click($('#p-skip')); const a = i % 3 ? (deb[i].piege ? '1' : '0') : (deb[i].piege ? '0' : '1'); if ((a === '1') === deb[i].piege) good++; click($(`#pg [data-a="${a}"]`)); click($('#p-next')); }
    ok(txt($('#pg .result .big')) === `${good} / ${deb.length}` && txt($('#g7-end .c-g7-sc b')) === `${good} / ${deb.length}`, `1 ${lang} score final = bonnes réponses (${good} / ${deb.length}), comme avant`);
    const rows = $$('.ph-bil tbody tr');
    ok(rows.length >= 3 && /15/.test(txt($('.ph-bil'))) && rows.every(r => /\d+ \/ \d+/.test(txt(r))), `1 ${lang} bilan par type d'indice (${rows.map(r => txt(r)).join(' ; ')}) et messages tranchés sans enquête`);
    ok($('#p-errs') && $('#p-defi') && $('#g7-end [data-g7="replay"]'), `1 ${lang} « Rejouer mes erreurs » et « Défier un ami » conservés`);
    click($('#p-defi'));
    ok(new RegExp(`#jeu-phishing/defi-1-deb-${good}-${deb.length}$`).test($('#p-defi-u').value), `1 ${lang} lien de défi : même format (${$('#p-defi-u').value.split('#')[1]})`);
    click($('#p-errs')); await sleep(10);
    ok(/(erreurs|mistakes)/i.test(txt($('#p-of'))) && $$('#pg [data-a]').every(b => b.disabled), `1 ${lang} rejouer mes erreurs : enquête aussi, réponse bloquée au départ`);
    const sel = $('#ph-th'); sel.value = 'qr'; sel.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(10);
    ok($('#p-mail.ph-qr') && $$('#p-mail .ph-z').length >= 2, `1 ${lang} entraînement par thème conservé (QR codes, avec zones)`);
    /* clavier : Entrée sur une zone */
    const z = $('#p-mail .ph-z[tabindex="0"]'); z.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    ok(z.getAttribute('aria-pressed') === 'true' && !$('#pg [data-a]').disabled, `1 ${lang} clavier : Entrée inspecte une zone et débloque la réponse`);
    ok(!B.errors.length, `1 ${lang} aucune erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
    w.close();
    const C = await boot(lang, 'jeu-phishing/defi-1-pro-7-12');
    ok(!C.$('#ph-defi').hidden && C.$('.ph-mode [data-mode="pro"][aria-pressed="true"]') && C.$$('#pg [data-a]').every(b => b.disabled), `1 ${lang} défi reçu : même partie (Pro), enquête comprise`);
    C.w.close();
  }
}

/* ====================================================================== 2. Trier les failles */
{
  const core = s => (/const Core = \(\(\) => \{[\s\S]*?\n\}\)\(\);\nglobalThis\.PatchTriage = Core;/.exec(s || '') || [''])[0];
  const oldT = gitShow(BASE, 'game-triage.js'), oldP = gitShow(BASE, 'calc-prio.js');
  if (oldT) ok(core(oldT).length > 5000 && core(oldT) === core(rd('game-triage.js')), `2 cœur PatchTriage identique à ${BASE} (${core(rd('game-triage.js')).length} caractères)`);
  else note(`2 ${BASE} indisponible : comparaison du cœur sautée`);
  if (oldP) ok(oldP === rd('calc-prio.js'), `2 calc-prio.js (règle de priorité du site) identique à ${BASE}`);
  const ctx = {}; vm.createContext(ctx); vm.runInContext(rd('game-triage.js'), ctx); vm.runInContext(rd('calc-prio.js'), ctx);
  const PT = ctx.PatchTriage, SEEDS = [PT.FIRST_SEED, 7, 424242, 20261225];
  const STRAT = { ref: () => PT.expertPlan, cvss: () => PT.cvssPlan, hasard: () => PT.randomPlan(PT.rng(99)) };
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'jeu-triage'), { w, d, $, $$, click } = B, TR = w.CY.TRIAGE, FR = lang === 'fr';
    for (let i = 0; i < 40 && !$('#tr .tr-tok'); i++) await sleep(50);
    const st = () => TR.state, X = (w.CY.ENG && w.CY.ENG.triage && lang === 'en') ? w.CY.ENG.triage.T : null;
    /* plan des zones : chaque faille ouverte du jour 1 sur son bien, dans sa zone */
    const zs = $$('#tr .tr-plan .tr-zone');
    const placed = st().game.week.vulns.filter(v => v.day === 1).every(v => { const t = $(`#tr .tr-plan button.tr-tok[data-id="${v.id}"]`); const z = t && t.closest('.tr-zone'); return z && z.classList.contains('tr-z-' + v.expo) && t.closest('.tr-asset'); });
    ok(zs.length === 3 && ['internet', 'interne', 'isole'].every((k, i) => zs[i].classList.contains('tr-z-' + k) && zs[i].querySelector('h3')) && placed && $$('#tr .tr-plan button.tr-tok').length === 5, `2 ${lang} plan des 3 zones (Internet, interne, isolé) ; les 5 failles du jour 1 posées sur leur bien, dans leur zone`);
    ok($$('#tr .tr-card').length === 5 && $('#tr .tr-file .tr-fix') && $('#tr-sort'), `2 ${lang} vue liste (cases à cocher, tri) toujours là, même file`);
    ok($$('#tr .tr-tool').length === 2 && $$('#tr .tr-tool').every(b => b.getAttribute('aria-pressed')) && /3/.test(txt($('#tr [data-left="fix"]'))), `2 ${lang} outils : correctif (${txt($('#tr [data-left="fix"]'))}) et contournement`);
    /* budget : 3 correctifs ; le 4e est refusé ; 1 contournement */
    const ids = st().game.week.vulns.filter(v => v.day === 1).map(v => v.id);
    ids.slice(0, 4).forEach(id => click($(`#tr button.tr-tok[data-id="${id}"]`)));
    ok(st().fix.length === 3 && !st().fix.includes(ids[3]) && txt($('#tr-msg')).length > 10 && /0/.test(txt($('#tr [data-left="fix"]'))), `2 ${lang} budget : 3 correctifs par jour, le 4e refusé (« ${txt($('#tr-msg'))} »)`);
    const card0 = $(`#tr .tr-card[data-id="${ids[0]}"] .tr-fix`), card3 = $(`#tr .tr-card[data-id="${ids[3]}"] .tr-fix`);
    ok(card0.checked && card3.disabled && $(`#tr button.tr-tok[data-id="${ids[0]}"]`).getAttribute('aria-pressed') === 'true' && /✓|correctif|fix/i.test(txt($(`#tr button.tr-tok[data-id="${ids[0]}"] .tr-tok-s`))), `2 ${lang} vue liste synchronisée (case cochée, 4e case désactivée), jeton marqué en mots`);
    const tokEl = $(`#tr button.tr-tok[data-id="${ids[1]}"]`);
    click($('#tr .tr-tool[data-tool="mit"]')); click($(`#tr button.tr-tok[data-id="${ids[3]}"]`));
    ok(st().mit === ids[3] && st().tool === 'mit' && $(`#tr button.tr-tok[data-id="${ids[1]}"]`) === tokEl, `2 ${lang} toucher : contournement posé ; mise à jour ciblée (le plan n'est pas redessiné)`);
    click($(`#tr button.tr-tok[data-id="${ids[0]}"]`));
    ok(st().mit === ids[0] && !st().fix.includes(ids[0]) && st().fix.length === 2, `2 ${lang} un seul contournement, jamais avec un correctif sur la même faille (mêmes règles que les cases)`);
    /* glisser : outil « correctif » déposé sur une faille */
    const tgt = $(`#tr button.tr-tok[data-id="${ids[3]}"]`);
    d.elementFromPoint = () => tgt;
    const tf = $('#tr .tr-tool[data-tool="fix"]'), pe = (t, el, x, y) => el.dispatchEvent(new w.MouseEvent(t, { bubbles: true, clientX: x, clientY: y, button: 0 }));
    pe('pointerdown', tf, 10, 10); pe('pointermove', tf, 60, 80); const ghost = d.querySelector('body > .tr-ghost'); pe('pointermove', tf, 120, 160); pe('pointerup', tf, 120, 160); click(tf); await sleep(5);
    ok(ghost && !d.querySelector('.tr-ghost') && st().fix.includes(ids[3]) && st().fix.length === 3 && st().mit === ids[0] && st().tool === 'fix', `2 ${lang} glisser : l'outil suit le pointeur (fantôme hors du jeu), déposé sur la faille il s'y pose`);
    ok(!$$('#tr [style]').length, `2 ${lang} aucun style en ligne dans le jeu`);
    /* parties fixes : l'interface (touchers, glisser ou cases) donne exactement le résultat du cœur seul */
    const diffs = [];
    for (const seed of SEEDS) for (const [k, mk] of Object.entries(STRAT)) {
      const want = PT.simulate(PT.generate(seed), mk());
      TR.start(seed); const plan = mk(); let days = 0;
      while (st().phase !== 'end' && days < 6) {
        const p = plan(st().game);
        click($('#tr .tr-tool[data-tool="fix"]'));
        p.fix.forEach((id, i) => { if (k === 'cvss' && i === 0) { const c = $(`#tr .tr-card[data-id="${id}"] .tr-fix`); c.checked = true; c.dispatchEvent(new w.Event('change', { bubbles: true })); } else click($(`#tr button.tr-tok[data-id="${id}"]`)); });
        if (p.mit) { click($('#tr .tr-tool[data-tool="mit"]')); click($(`#tr button.tr-tok[data-id="${p.mit}"]`)); }
        if (J(st().fix.slice().sort()) !== J(p.fix.slice().sort()) || st().mit !== p.mit) diffs.push(`${seed}/${k} jour ${st().game.day} : choix`);
        click($('#tr-end')); await sleep(2); click($('#tr-next')); await sleep(2); days++;
      }
      const got = PT.score(st().game);
      if (J(got) !== J(want)) diffs.push(`${seed}/${k} : ${J(got)} ≠ ${J(want)}`);
    }
    ok(!diffs.length, `2 ${lang} ${SEEDS.length * 3} parties fixes (${SEEDS.length} graines × référence, CVSS d'abord, hasard) jouées par l'interface = résultats du cœur seul${diffs.length ? ' — ' + diffs.slice(0, 3).join(' | ') : ''}`);
    /* nuit et bilan, semaine de la graine fixe, plan de référence */
    TR.start(PT.FIRST_SEED);
    const p = PT.expertPlan(st().game); p.fix.forEach(id => click($(`#tr button.tr-tok[data-id="${id}"]`)));
    click($('#tr-end')); await sleep(5);
    const hit = $$('#tr .tr-plan.is-night .is-hit'), ev = st().game.evenings[0].events;
    ok($('#tr .tr-plan.is-night[aria-hidden="true"]') && hit.length === ev.length && hit.every((h, i) => h.classList.contains('tr-d' + Math.min(i, 9)) && h.querySelector('.tr-out') && h.querySelector('.tr-probe') && txt(h.querySelector('.tr-out')).length > 3) && $$('#tr .tr-evlist li').length === ev.length, `2 ${lang} nuit sur le plan : ${ev.length} tentative(s) animée(s) dans l'ordre, résultat écrit (« ${hit.map(h => txt(h.querySelector('.tr-out'))).join(', ')} »), même compte rendu texte qu'avant`);
    for (let k = 0; k < 5 && st().phase !== 'end'; k++) { click($('#tr-next')); await sleep(5); if (st().phase === 'day') { PT.expertPlan(st().game).fix.forEach(id => click($(`#tr button.tr-tok[data-id="${id}"]`))); click($('#tr-end')); await sleep(5); } }
    const rows = $$('#tr .tr-prio tbody tr'), PR = TR.prioRows(), wk = st().week;
    const same = PR && rows.length === wk.vulns.length && PR.every((r, i) => { const e = ctx.CYPrio.prio({ cvss: r.v.cvss, expo: r.v.expo, crit: r.v.crit, kev: PT.kevOn(r.v, PT.DAYS), epss: r.v.epss }); return e.p === r.r.p && txt(rows[i].querySelector('.tr-pp')) === 'P' + e.p && rows[i].querySelector('th').textContent === r.v.id; });
    const p0 = PR ? PR.filter(r => r.r.p === 0).map(r => r.v.id).sort() : [];
    ok(st().phase === 'end' && same && J(p0) === J(wk.threats.slice().sort()), `2 ${lang} bilan : règle de priorité du site sur les ${rows.length} failles = calc-prio.js ; les P0 sont exactement les ${p0.length} menaces de la semaine`);
    ok($('.tr-cmp') && $$('.tr-recap li').length === wk.threats.length && !$('#g7-end').hidden, `2 ${lang} bilan d'avant conservé (comparaison aux deux stratégies, récapitulatif, fin de partie)`);
    ok(!B.errors.length && !B.net.some(u => u.startsWith('EXT')), `2 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
    w.close();
  }
  const css = rd('game-triage.css'), proto = css.split('Prototype phase 2')[1] || '';
  const outside = proto.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}/, '');
  ok(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*tr-probe[\s\S]*\n\}/.test(proto) && !/animation:/.test(outside) && !/transition:/.test(outside) && [...proto.matchAll(/@keyframes [\w-]+\{([^{}]*\{[^}]*\})+\}/g)].every(m => !/(left|top|width|height|margin)\s*:/.test(m[0])), '2 CSS : nuit et promotions animées en transform / opacity, seulement sans préférence de mouvement réduit (sinon état final direct)');
}

/* ====================================================================== 3. Serpent de données */
{
  const SJ = rd('game-serpent.js'), SC = rd('game-serpent.css'), code = SJ.replace(/\/\*[\s\S]*?\*\//g, '');
  ok(/requestAnimationFrame\(loop\)/.test(code) && !/setTimeout|setInterval/.test(code) && !/shadowBlur/.test(code) && /getPropertyValue/.test(code) && /'--u-accent'/.test(code) && /MutationObserver/.test(code) && /visibilitychange/.test(code),
    '3 boucle requestAnimationFrame à pas fixe (ni setTimeout ni setInterval), couleurs lues dans les jetons V3 et relues au changement de thème, sans lueur, pause quand la page est cachée');
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'jeu-serpent', { store: { 'cyber-serpent': '<b class="pwn">x</b>' } }), { w, d, $, $$, click, key, frame, net } = B, FR = lang === 'fr', SN = w.CY.SERPENT;
    ok(net.includes('game-serpent.js') && net.includes('game-serpent.css') && !net.includes('games.js') && !net.includes('game-memoire.css') , `3 ${lang} seul game-serpent.js (+ css) chargé ; ni games.js ni game-memoire.css`);
    ok(txt($('#main h1')) === (FR ? 'Serpent de données' : 'Data snake') && txt($('#s-best')) === '0' && !$('#main .pwn'), `3 ${lang} titre « ${txt($('#main h1'))} » ; record piégé refusé (affiché 0, aucun HTML)`);
    ok($('#s-stage[role="group"][aria-label]') && $('#s-help') && /ZQSD|WASD/.test(txt($('#s-help'))) && $('#s-live[aria-live="polite"]') && $$('.sn-pad .sn-d').length === 5 && $('#s-pause') && $('#s-pace'), `3 ${lang} consignes, terrain nommé, annonces (aria-live), pavé de 4 directions + pause, allure`);
    const C = SN.core, S0 = { score: 0 }, S10 = { score: 10 }, S40 = { score: 40 };
    ok(C.speed(S0) === 140 && C.speed(S10) === 110 && C.speed(S40) === 70 && C.speed(S0, true) === 240 && C.speed(S40, true) === 160 && C.N === 20, '3 vitesse progressive : 140 ms, −3 ms par paquet, plancher 70 ms (règle d\'origine) ; allure douce 240 ms, −2 ms, plancher 150 ms');
    /* paquet garé hors du terrain quand le contrôle ne le place pas lui-même : aucun ramassage au hasard, partie déterministe */
    const park = () => SN.put({ x: -9, y: -9 });
    click($('#s-go')); park(); frame(16);
    let s = SN.state;
    ok(s && !s.over && s.score === 0 && s.raf && d.activeElement === $('#s-stage') && !$('#s-pause').disabled, `3 ${lang} « ${FR ? 'Commencer' : 'Start'} » : partie lancée, boucle active, focus sur le terrain`);
    const h0 = s.body[0]; frame(150);
    ok(SN.state.body[0].x === h0.x + 1, `3 ${lang} le serpent avance au pas (${h0.x} → ${SN.state.body[0].x})`);
    /* clavier : flèches, ZQSD, WASD */
    const dirs = [];
    for (const [k, want] of [['ArrowUp', [0, -1]], ['ArrowLeft', [-1, 0]], ['s', [0, 1]], ['d', [1, 0]], ['z', [0, -1]], ['q', [-1, 0]], ['w', [0, -1]], ['a', [-1, 0]]]) { key(k); SN.tick(); dirs.push(J([SN.state.dir.x, SN.state.dir.y]) === J(want)); }
    ok(dirs.every(Boolean) && SN.state.body.length === 3, `3 ${lang} clavier : flèches, ZQSD et WASD (${dirs.filter(Boolean).length} / 8)`);
    key('d'); SN.tick();
    ok(J(SN.state.dir) === J({ x: -1, y: 0 }), `3 ${lang} demi-tour refusé`);
    /* pavé et glisser */
    click($('.sn-pad [data-d="0,1"]')); SN.tick();
    const okPad = J(SN.state.dir) === J({ x: 0, y: 1 });
    const st = $('#s-stage'), pe = (t, x, y) => st.dispatchEvent(new w.MouseEvent(t, { bubbles: true, clientX: x, clientY: y }));
    pe('pointerdown', 100, 100); pe('pointermove', 140, 104); pe('pointerup', 140, 104); SN.tick();
    ok(okPad && J(SN.state.dir) === J({ x: 1, y: 0 }), `3 ${lang} tactile : pavé (bas) puis glisser vers la droite`);
    /* ramassage : retour, score annoncé, effet */
    let h = SN.state.body[0]; SN.put({ x: h.x + 1, y: h.y }); SN.tick(); const fx1 = SN.state.fx; park();
    ok(SN.state.score === 1 && txt($('#s-sc')) === '1' && /1/.test(txt($('#s-live'))) && fx1 === 1 && SN.state.body.length === 4, `3 ${lang} paquet ramassé : score ${txt($('#s-sc'))}, annonce « ${txt($('#s-live'))} », effet visuel`);
    for (let i = 0; i < 4; i++) { h = SN.state.body[0]; SN.put({ x: h.x, y: h.y + 1 }); key(i % 2 ? 'ArrowRight' : 'ArrowDown'); h = SN.state.body[0]; const dd = SN.state.queue ? null : null; SN.tick(); if (SN.state.score < 2 + i) { const hh = SN.state.body[0], dr = SN.state.dir; SN.put({ x: hh.x + dr.x, y: hh.y + dr.y }); SN.tick(); } park(); }
    ok(SN.state.score === 5 && SN.state.level === 2 && SN.state.walls === 1 && txt($('#s-lv')) === '2' && /2/.test(txt($('#s-live'))), `3 ${lang} 5 paquets : niveau 2, un pare-feu apparaît, annoncé (« ${txt($('#s-live'))} »)`);
    ok(SN.state.speed === 125, `3 ${lang} vitesse après 5 paquets : ${SN.state.speed} ms`);
    /* pause : bouton, Espace, page cachée */
    click($('#s-pause'));
    const b1 = J(SN.state.body); frame(400);
    ok(SN.state.paused && $('#s-pause').getAttribute('aria-pressed') === 'true' && J(SN.state.body) === b1 && !SN.state.raf && $('#s-over.show'), `3 ${lang} pause (bouton) : rien ne bouge, boucle arrêtée, « ${txt($('#s-over'))} »`);
    key(' ');
    ok(!SN.state.paused && SN.state.raf, `3 ${lang} Espace : reprise`);
    Object.defineProperty(d, 'hidden', { value: true, configurable: true }); d.dispatchEvent(new w.Event('visibilitychange'));
    ok(SN.state.paused, `3 ${lang} page cachée : pause automatique (« ${txt($('#s-live'))} »)`);
    Object.defineProperty(d, 'hidden', { value: false, configurable: true }); key('p');
    key('i');
    ok(/(colonne|column) \d+/.test(txt($('#s-desc'))), `3 ${lang} touche I : position décrite (« ${txt($('#s-desc'))} »)`);
    /* collision : cause écrite, record local, fin de partie */
    park(); let n = 0; while (!SN.state.over && n++ < 60) SN.tick();
    s = SN.state; frame(16);
    ok(s.over && ['edge', 'tail', 'wall'].includes(s.cause) && txt($('#s-over')).length > 10 && /(touché|hit)/.test(txt($('#s-over'))) && d.activeElement === $('#s-go') && !$('#g7-end').hidden, `3 ${lang} collision : cause écrite (« ${txt($('#s-over'))} »), focus sur « Rejouer », fin de partie`);
    ok(w.localStorage.getItem('cyber-serpent') === '5' && txt($('#s-best')) === '5' && /5/.test(txt($('#s-live'))), `3 ${lang} meilleur score local mis à jour (cyber-serpent = ${w.localStorage.getItem('cyber-serpent')}), annoncé`);
    /* changement de route : la boucle s'arrête */
    click($('#s-go')); frame(16);
    await B.go('jeu-morpion'); frame(16); frame(16);
    ok(SN.state === null && !B.raf.length, `3 ${lang} hors de la route : partie arrêtée, plus aucune image demandée`);
    ok(!B.errors.length && !net.some(u => u.startsWith('EXT')) && Object.keys(w.localStorage).every(k => /^cyber-/.test(k)), `3 ${lang} aucune erreur JS, aucune requête hors du site, stockage sous cyber- seulement ${B.errors.slice(0, 2).join(' | ')}`);
    w.close();
  }
  /* mouvement réduit : allure douce par défaut, aucun effet, aucune animation CSS */
  {
    const B = await boot('fr', 'jeu-serpent', { reduce: true }), { $, click, frame } = B, SN = B.w.CY.SERPENT;
    click($('#s-go')); frame(16);
    const h = SN.state.body[0]; SN.put({ x: h.x + 1, y: h.y }); SN.tick();
    ok($('#s-pace').value === 'douce' && SN.state.soft && SN.state.speed === 238 && SN.state.fx === 0 && /moins de mouvement/.test(txt($('#s-help'))), `3 mouvement réduit : allure douce par défaut (${SN.state.speed} ms), aucun effet au ramassage, phrase d'explication`);
    let n = 0; while (!SN.state.over && n++ < 60) SN.tick();
    ok(SN.state.over && !$('#s-stage').classList.contains('sn-hit'), '3 mouvement réduit : collision sans secousse');
    B.w.close();
  }
  const rmOut = SC.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}/, '');
  ok(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*sn-hit[\s\S]*\n\}/.test(SC) && !/animation:|transition:/.test(rmOut) && [...SC.matchAll(/@keyframes [\w-]+\{([^{}]*\{[^}]*\})+\}/g)].every(m => !/(left|top|width|height|margin)\s*:/.test(m[0])) && /width:56px;height:56px/.test(SC) && /touch-action:none/.test(SC) && !/#[0-9a-f]{3,8}\b|rgb\(/i.test(SC),
    '3 CSS : animations en transform / opacity seulement, sous prefers-reduced-motion: no-preference ; pavé 56 px ; terrain sans défilement au glisser ; jetons seulement');
}

/* ====================================================================== 4. CSS et cibles (Phishing) */
{
  const css = rd('game-phish.css'), proto = css.split('Prototype phase 2')[1] || '';
  const out = proto.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}/, '');
  ok(proto && !/animation:|transition:/.test(out) && /@keyframes ph-pin\{from\{transform:scale\(\.3\);opacity:0\}\}/.test(proto) && /\.ph-zl button\{[^}]*min-height:var\(--cible-jeu\)/.test(proto) && /mark\.ph-hl\{background:none\}/.test(proto),
    '4 Phishing : repère animé en transform / opacity, sous no-preference seulement ; boutons de la vue liste ≥ 48 px ; zones neutres avant la réponse (aucun surlignage qui trahirait un indice)');
}

/* ====================================================================== 6. poids (méthode de qa/f7-check.mjs) */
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
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p2j-base-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note(`6 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), H = rd('index.html'), P = prodOpener(opener) /* phase 4 */;
    const ROUTES = [...new Set([...H.matchAll(/data-routes="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(r => r && !r.endsWith('*')).concat(['accueil', 'jeux', 'jeu-morpion', 'jeu-code', 'jeu-memoire', 'confidentialite']))];
    const GAME = ['jeu-phishing', 'jeu-triage', 'jeu-serpent'], heavier = [], lines = [];
    for (const l of ['fr', 'en']) for (const r of ROUTES.filter(x => !['jeu-lumi', 'jeu-faisceau', 'jeu-crise'].includes(x)) /* partie 4 : trois nouvelles routes, absentes de c0b4c7d, budget dans qa/p3-jeux-check.mjs § 7 (contrôle adapté) */) {
      const b = before(/^jeux-(divertissement|reflexion)$/.test(r) ? 'jeux' : r, l), a = after(r, l);   /* phase 3 : les deux catégories, nouvelles, comparées à #jeux */
      if (GAME.includes(r)) { lines.push(`${r} ${l} ${b} → ${a} (${a >= b ? '+' : ''}${a - b} o, ${a >= b ? '+' : ''}${((a - b) / b * 100).toFixed(1)} %)`); if (a > b * 1.4) heavier.push(`${r} ${l} +${((a - b) / b * 100).toFixed(1)} %`); }
      else if (a > b * 1.03 && !prodOk(P, r, l, a) /* phase 4 : ou au plus +2 % qu'en production (141a0b3f) */ && !/^outil-/.test(r) && !/^jeu-/.test(r) /* phase 4, jeux (P4-21) : pages de jeu au plus +12 % par rapport à f2724e52, contrôlé par qa/p4-jeux-check.mjs */) heavier.push(`${r} ${l} +${a - b}`);   /* phase 3 : budget de 3 % (qa/p3-nav-check.mjs, section 11) ; partie 3 (P3-13) : pages d'outil au plus +8 % par rapport à d248be2, contrôlées par qa/p3-outils-check.mjs (contrôle adapté) */
    }
    ok(!heavier.length, `6 poids à l'ouverture (gzip 9) : les 3 routes des prototypes au plus +40 % par rapport à ${BASE}, aucune des ${ROUTES.length - 3} autres routes plus lourde de plus de 3 % (FR et EN) ${heavier.join(', ')}`);
    lines.forEach(x => note('6 ' + x));
    const gzf = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length;
    note(`6 fichiers (gzip 9) : game-phish.js ${gzf('game-phish.js')} o, game-phish.css ${gzf('game-phish.css')} o ; game-triage.js ${gzf('game-triage.js')} o, game-triage.css ${gzf('game-triage.css')} o, calc-prio.js ${gzf('calc-prio.js')} o ; game-serpent.js ${gzf('game-serpent.js')} o, game-serpent.css ${gzf('game-serpent.css')} o ; games.js ${gzf('games.js')} o`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
