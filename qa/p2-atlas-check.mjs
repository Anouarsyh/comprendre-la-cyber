/* Contrôle de la phase 2 : Cyber Atlas (accueil), signature AYS, accès aux jeux de détente.
   Usage : node qa/p2-atlas-check.mjs <dossier du site>
   1. index.html : v3/cyber-atlas.js (+ v3/cyber-atlas.css) et v3/detente.js chargés à la demande (data-need="accueil-bas"), jamais à
      l'ouverture ; plus d'image images/v3/cyber-atlas.svg ; ?v= unique ; CSP inchangée par rapport à origin/main
   2. sources : SVG en ligne au trait (4 territoires data-t, 5 liaisons data-r, aucune couleur écrite en dur, ni dégradé, ni filtre, ni
      texte, ni image) ; IntersectionObserver sur les chapitres, aucun écouteur de défilement, aucun requestAnimationFrame ; textes FR et EN
      complets, ni « AYS / DIGITAL WORLDS », ni service, ni offre, ni prix
   3. CSS : caméra (transform du SVG entier) pour les 4 étapes, durées et courbes des jetons, mouvement réduit sans caméra ni transition,
      mobile (< 900 px) sans visuel collant et avec vignettes, chapitres jamais estompés (aucune opacité), estompage des territoires
      seulement quand le script a pris la main ([data-atlas-pret]) ; aucune couleur hors jetons
   4. accueil (jsdom, FR et EN, ordinateur) : emplacement vide à l'ouverture ; à l'approche (IntersectionObserver simulé) le module se
      charge et remplit la section ; l'étape suit le chapitre qui croise le milieu de l'écran (aria-current="step" sur un seul chapitre,
      caméra data-stage, territoires vus / actif, liaisons tracées, légende), retour à la vue d'ensemble au-dessus du premier chapitre,
      focus clavier suivi ; écritures seulement au changement d'étape ; section « Jeux de détente » : les 4 jeux cités, dans l'ordre,
      lien vers #pratiquer/p-detente ; départ de la route : observateur déconnecté ; aller-retour et bascule de langue sans erreur
   5. mobile (< 900 px) et mouvement réduit : pas de contrôleur sur mobile (aucun état), vignettes recadrées du même dessin ; sous mouvement
      réduit, états affichés sans caméra (règle CSS)
   6. pages statiques fr/ et en/ : quatre chapitres pleins (titre, texte, lien), carte entière, vignettes, aucun état figé
      (data-atlas-pret, data-stage, aria-current, data-etat), feuille v3/cyber-atlas.css liée ; signature AYS dans le pied
   7. signature AYS : styles dans v3/coque.css seulement (chargée partout), traits en currentColor, point en accent, contrastes ≥ 3:1
      dans les deux thèmes ; plus aucune trace de l'ancien .cc-ays-mark ; nom accessible FR et EN ; favicon.svg sobre (ni dégradé)
   8. #pratiquer : entrée « Jeux de détente » dans le panneau d'univers ; ancre #p-detente
   9. poids : Cyber Atlas (script + feuille, gzip 9) ≤ 9 Ko ; accueil à l'ouverture (méthode de qa/f2-check.mjs) ≤ origin/main en FR et EN
   Phase 4 (26 déc. 2026, contrôles adaptés) : la carte au trait (territoires data-t, liaisons data-r, caméra CSS, vignettes recadrées)
   est remplacée par le globe animé de v3/monde.js en quatre séquences (data-monde="atlas", data-monde-etat 0 à 4) ; les points 2 à 6
   vérifient désormais cette structure (scène décrite, état transmis, scènes par chapitre sur mobile) ; le moteur est contrôlé dans
   qa/p4-monde-check.mjs.
   NE MESURE PAS : le rendu réel (globe, transitions, mise en page), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gz = (f, dir = ROOT) => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const tag = src => (new RegExp(`<script src="${src.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\?v=\\d+"[^>]*>`).exec(idx) || [''])[0];
const ta = tag('v3/cyber-atlas.js'), td = tag('v3/detente.js');
ok(/type="text\/x-lazy"/.test(ta) && /data-need="accueil-bas"/.test(ta) && /data-css="v3\/cyber-atlas\.css"/.test(ta) && !/data-routes=|data-after=/.test(ta)
  && /type="text\/x-lazy"/.test(td) && /data-need="accueil-bas"/.test(td) && /data-css="v3\/detente\.css"/.test(td) && !/data-routes=|data-after=/.test(td) && !/cyber-atlas\.css/.test(idx.replace(ta, '')),
  '1 Cyber Atlas et la section détente de l\'accueil : modules à la demande (data-need="accueil-bas"), rien au premier affichage');
ok(!fs.existsSync(path.join(ROOT, 'images/v3/cyber-atlas.svg')) && !/cyber-atlas\.svg/.test(rd('app.js') + rd('v3/cyber-atlas.js') + rd('v3/visuels.js')), '1 ancienne image images/v3/cyber-atlas.svg supprimée et plus citée');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1], vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
/* prototypes de jeux (25 déc. 2026) : ?v= passé à 202612250100 ; contrôle adapté (version au moins celle de la phase 2) */
ok(+VER >= 202612242300 && vAll.every(v => v === VER), `1 ?v=${VER} partout dans index.html et 404.html (${vAll.length})`);
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1], oldIdx = gitShow('origin/main', 'index.html');
ok(csp(idx) && (!oldIdx || csp(oldIdx) === csp(idx)) && !/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx),
  `1 CSP identique à origin/main${oldIdx ? '' : ' (historique absent)'}, aucun script ni gestionnaire en ligne`);

/* ====================================================================== 2. sources */
const AJS = rd('v3/cyber-atlas.js'), ACSS = rd('v3/cyber-atlas.css'), DJS = rd('v3/detente.js'), VJS = rd('v3/visuels.js');
const code = AJS.replace(/\/\*[\s\S]*?\*\//g, '');
const art = (code.match(/'(<[^']*)'/g) || []).join('');
ok(/new IntersectionObserver\(/.test(code) && !/addEventListener\(\s*'scroll'/.test(code) && !/requestAnimationFrame|getBoundingClientRect\(\)\.|scrollY|offsetHeight|getComputedStyle/.test(code),
  '2 étape pilotée par IntersectionObserver sur les chapitres : aucun écouteur de défilement, aucun calcul de position à chaque image');
ok(/if \(n === stage\) return;/.test(code), '2 écritures seulement quand l\'étape change');
/* phase 4 : globe animé à la place de la carte au trait (contrôle adapté) */
ok(!/<svg class="at|data-t=|data-r=|const VB =/.test(code) && /data-monde="atlas" data-monde-etat="\$\{n\}"/.test(code) && /host\.__monde\.to\(n\)/.test(code) && !/#[0-9a-f]{3,8}\b|rgb\(|hsl\(|<img|style=/i.test(art),
  '2 phase 4 : plus de carte au trait ; scène du globe (data-monde="atlas") à qui l\'étape est transmise (data-monde-etat, puis moteur) ; aucune couleur en dur, ni image, ni style en ligne');
const AT = new Function('return ' + (/const TX = (\{[\s\S]*?\n\});/.exec(AJS) || [])[1])();
const allTxt = JSON.stringify([AT.fr, AT.en]) + AT.fr.e(2) + AT.en.e(2);
ok(['fr', 'en'].every(l => AT[l].a.length === 5 && AT[l].a.every(a => a.length > 60)), '2 phase 4 : cinq textes alternatifs du globe par langue (vue d\'ensemble et quatre séquences)');
ok(['fr', 'en'].every(l => AT[l].c.length === 4 && AT[l].c.every(c => c.length === 4 && c[1].length > 60 && /^#[a-z0-9-]+$/.test(c[2]))) && !/DIGITAL WORLDS|\bAYS\b/.test(AJS) && !/\bservices?\b|\boffres?\b|\boffers?\b|\bprix\b|\bprices?\b|tarif|€|\$\s?\d/i.test(allTxt),
  '2 textes FR et EN complets (4 chapitres : titre, texte, lien), sans « AYS / DIGITAL WORLDS », sans service, offre ni prix');

/* ====================================================================== 3. CSS */
/* phase 4 : plus de caméra CSS ni d'estompage des territoires ; scène collante sur ordinateur, une scène par chapitre sur mobile (contrôle adapté) */
ok(!/cc-atlas__art|\[data-t\]|\.at-/.test(ACSS) && /\.cc-atlas__scene \.cc-monde__scene \{[^}]*aspect-ratio: 5 \/ 4;/.test(ACSS), '3 phase 4 : caméra et territoires supprimés ; boîte réservée de la scène du globe (5 / 4)');
ok(![...ACSS.matchAll(/(transition|animation)[^;]*?\b\d+m?s\b/g)].length && !/\binfinite\b/.test(ACSS) && !/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(ACSS), '3 durées et délais tirés des jetons, aucune animation infinie, aucune couleur hors jetons');
const rm = (/@media \(prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/.exec(ACSS) || [])[1] || '';
ok(/transition: none/.test(rm), '3 mouvement réduit : transitions coupées (le moteur montre des images fixes)');
const mob = (/@media \(max-width: 899px\) \{([\s\S]*?)\n\}/.exec(ACSS) || [])[1] || '';
ok(/\.cc-atlas__visual \{ display: none; \}/.test(mob) && /\.cc-atlas__vignette \{ display: block; \}/.test(mob) && /min-block-size: 0/.test(mob) && /\.cc-atlas__vignette \{ display: none; \}/.test(ACSS),
  '3 mobile (< 900 px) : pas de scène collante, une scène par chapitre dans le flux, chapitres à hauteur naturelle');
ok(!/cc-atlas__chapters li[^{]*\{[^}]*opacity/.test(ACSS) && /\.cc-atlas__visual \{ position: sticky;/.test(ACSS),
  '3 chapitres jamais estompés (contraste AA garanti) ; scène collante sur ordinateur');

/* ====================================================================== jsdom */
const ORIGIN = 'https://atlas.local/';
async function boot(lang, { wide = true, reduce = false } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [], ios = [], scrollL = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push(rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#accueil', runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /reduced-motion/.test(q) ? reduce : /min-width:\s*900px/.test(q) ? wide : /min-width:\s*1024px/.test(q) ? wide : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800;
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.IntersectionObserver = class { constructor(cb, o) { this.cb = cb; this.o = o || {}; this.els = new Set(); this.off = false; ios.push(this); } observe(el) { this.els.add(el); } unobserve(el) { this.els.delete(el); } disconnect() { this.off = true; this.els.clear(); } };
      const add = w.addEventListener.bind(w); w.addEventListener = (t, f, o) => { if (t === 'scroll') scrollL.push(f); return add(t, f, o); };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window, d = w.document;
  for (let i = 0; i < 160 && !(w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]') && w.CY.VISUELS); i++) await sleep(50);
  await sleep(150);
  const fire = (io, el, inter, top = 100) => io.cb([{ target: el, isIntersecting: inter, boundingClientRect: { top } }], io);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 100; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && !d.querySelector('#main[aria-busy]')) break; } await sleep(150); };
  return { w, d, errors, net, ios, scrollL, fire, go, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const nearIO = B => B.ios.find(io => !io.off && [...io.els].some(e => e.matches && e.matches('[data-cyber-atlas]')));
const stepIO = B => B.ios.find(io => !io.off && [...io.els].some(e => e.matches && e.matches('[data-atlas-step]')));
async function approach(B) {
  const io = nearIO(B); if (!io) return false;
  B.fire(io, [...io.els][0], true);
  for (let i = 0; i < 100 && !(B.w.CY.ATLAS && B.w.CY.DETENTE && B.$('#main .cc-atlas__chapters')); i++) await sleep(30);
  await sleep(60);
  return true;
}

/* ====================================================================== 4. accueil, ordinateur */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang), { $, $$, w } = B, X = AT[lang];
  const ph = $('#main [data-cyber-atlas]');
  ok(ph && !ph.firstChild && !B.net.some(u => /cyber-atlas|detente/.test(u)) && !$('#main .cc-acc-detente'), `4 ${lang} ouverture : emplacement vide, ni Cyber Atlas ni section détente téléchargés`);
  const io0 = nearIO(B);
  ok(io0 && /100%/.test(io0.o.rootMargin || ''), `4 ${lang} chargement demandé à l'approche de la section (marge ${io0 && io0.o.rootMargin})`);
  const scroll0 = B.scrollL.length;
  ok(await approach(B) && io0.off, `4 ${lang} à l'approche : modules chargés, observateur d'approche déconnecté`);
  const sec = $('#main .cc-atlas'), steps = $$('#main [data-atlas-step]'), vis = $('#main .cc-atlas__visual'), host = $('#main .cc-atlas__visual [data-monde="atlas"]');
  ok(sec && sec.getAttribute('aria-labelledby') === 'atlas-t' && txt($('#atlas-t')) === X.h && sec.classList.contains('cc-section') && steps.length === 4 && steps.every((li, i) => txt(li.querySelector('h3')) === X.c[i][0] && li.querySelector(`a[href="${X.c[i][2]}"]`)),
    `4 ${lang} section remplie : « ${txt($('#atlas-t'))} », 4 chapitres (${steps.map(li => txt(li.querySelector('h3'))).join(' · ')})`);
  /* phase 4 : globe animé décrit (role="img") au lieu de la carte au trait décorative (contrôle adapté) */
  ok(vis && host && host.dataset.mondeEtat === '0' && host.querySelector('.cc-monde__scene[role="img"]').getAttribute('aria-label') === AT[lang].a[0] && !vis.querySelector('a, [tabindex], svg:not(.cc-i)'),
    `4 ${lang} scène du globe (data-monde="atlas") décrite, vue d'ensemble ; plus de carte au trait`);
  ok(sec.hasAttribute('data-atlas-pret') && vis.dataset.stage === '0' && !$$('#main [data-atlas-step][aria-current]').length && txt($('[data-atlas-cap]')) === X.e(0), `4 ${lang} contrôleur actif : vue d'ensemble avant le premier chapitre (« ${txt($('[data-atlas-cap]'))} »)`);
  const io = stepIO(B);
  ok(io && io.els.size === 4 && /-45%/.test(io.o.rootMargin || ''), `4 ${lang} un IntersectionObserver sur les 4 chapitres, bande médiane (${io && io.o.rootMargin})`);
  const state = () => ({ stage: vis.dataset.stage, cur: $$('#main [data-atlas-step][aria-current="step"]').map(li => li.dataset.atlasStep).join(), etat: host.dataset.mondeEtat, alt: host.querySelector('.cc-monde__scene').getAttribute('aria-label'), cap: txt($('[data-atlas-cap]')) });
  B.fire(io, steps[1], true);
  let s = state();
  ok(s.stage === '2' && s.cur === '2' && s.etat === '2' && s.alt === AT[lang].a[2] && s.cap === X.e(2), `4 ${lang} chapitre 2 au milieu de l'écran : globe en séquence 2 (data-monde-etat), aria-current sur le seul chapitre 2, texte alternatif de la séquence, « ${s.cap} »`);
  let writes = 0; const mo = new w.MutationObserver(r => { writes += r.length; }); mo.observe(sec, { attributes: true, subtree: true, childList: true, characterData: true });
  B.fire(io, steps[1], true); await sleep(5);
  ok(writes === 0, `4 ${lang} même étape signalée deux fois : aucune écriture (${writes})`);
  mo.disconnect();
  B.fire(io, steps[3], true); s = state();
  ok(s.stage === '4' && s.cur === '4' && s.etat === '4', `4 ${lang} chapitre 4 : globe en séquence 4 (défense et résilience)`);
  B.fire(io, steps[0], true); B.fire(io, steps[0], false, 500); s = state();
  ok(s.stage === '0' && s.cur === '' && s.etat === '0', `4 ${lang} retour au-dessus du premier chapitre : vue d'ensemble, aucune étape`);
  steps[2].querySelector('a').dispatchEvent(new w.FocusEvent('focusin', { bubbles: true })); s = state();
  ok(s.stage === '3' && s.cur === '3', `4 ${lang} clavier : le focus sur le lien du chapitre 3 en fait l'étape active`);
  ok(B.scrollL.length === scroll0, `4 ${lang} aucun écouteur de défilement ajouté par Cyber Atlas`);
  const det = $('#main .cc-acc-detente'), cards = det ? [...det.querySelectorAll('.cc-card-jeu')] : [];
  ok(det && cards.map(c => c.querySelector('h3 a').getAttribute('href')).join() === '#jeu-morpion,#jeu-serpent,#jeu-code,#jeu-memoire' && cards.every(c => c.querySelector(`.cc-card-jeu__decor > img[src="images/v5/${c.querySelector('h3 a').getAttribute('href').slice(1)}.svg"][alt=""][loading="lazy"]`) /* phase 5 : vignettes animées */ && c.querySelector('.cc-niveau'))
    && det.querySelector('a.cc-btn[href="#jeux-divertissement"]') && det.querySelector('a.cc-btn[href="#jeux-reflexion"]') /* phase 3 : vers les deux catégories */ && det.previousElementSibling && det.previousElementSibling.matches('[data-ill="apercus"]'),
    `4 ${lang} accueil : section « ${txt(det && det.querySelector('h3'))} », Morpion, Serpent de données, Casse-code, Mémoire sécurité d'abord, lien « ${txt(det && det.querySelector('a.cc-btn'))} »`);
  await B.go('articles');
  ok(io.off, `4 ${lang} départ de l'accueil : observateur des chapitres déconnecté`);
  await B.go('accueil');
  ok($$('#main [data-atlas-step]').length === 4 && $('#main [data-atlas-pret]') && $$('#main .cc-acc-detente').length === 1, `4 ${lang} retour sur l'accueil : scène et section détente rendues de nouveau, une seule fois`);
  if (lang === 'fr') {
    B.$('.lang button[data-l="en"], .cc-langue button[data-l="en"]') && B.$('.cc-langue button[data-l="en"], .lang button[data-l="en"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    for (let i = 0; i < 80 && w.CY.LANG !== 'en'; i++) await sleep(30);
    await sleep(200);
    ok(w.CY.LANG !== 'en' || txt($('#atlas-t')) === AT.en.h, `4 bascule FR → EN sur l'accueil : scène en anglais (« ${txt($('#atlas-t'))} »)`);
  }
  ok(!B.errors.length && !B.net.some(u => /^https?:/i.test(u)), `4 ${lang} aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  B.w.close();
}

/* ====================================================================== 5. mobile, mouvement réduit */
{
  const B = await boot('fr', { wide: false });
  await approach(B);
  const sec = B.$('#main .cc-atlas'), vg = B.$$('#main .cc-atlas__vignette [data-monde="atlas"]');
  ok(sec && !sec.hasAttribute('data-atlas-pret') && !stepIO(B) && !B.$$('#main [aria-current="step"], #main [data-stage]').length, '5 mobile : aucun contrôleur, aucune étape (chapitres entiers)');
  /* phase 4 : une petite scène du globe par chapitre, dans sa séquence (contrôle adapté) */
  ok(vg.length === 4 && vg.every((v, i) => v.dataset.mondeEtat === String(i + 1) && v.querySelector('.cc-monde__scene[role="img"][aria-label]')), '5 mobile : une scène du globe par chapitre, chacune dans sa séquence (1 à 4), décrite');
  B.w.close();
  const Rm = await boot('fr', { reduce: true });
  await approach(Rm);
  const io = stepIO(Rm);
  if (io) Rm.fire(io, Rm.$$('#main [data-atlas-step]')[2], true);
  ok(Rm.$('#main .cc-atlas__visual').dataset.stage === '3' && Rm.$('#main [data-atlas-step="3"][aria-current="step"]') && Rm.$('#main .cc-atlas__visual [data-monde="atlas"]').dataset.mondeEtat === '3', '5 mouvement réduit : étape affichée directement (image fixe de la séquence par le moteur)');
  ok(!B.errors.length && !Rm.errors.length, '5 aucune erreur JS (mobile, mouvement réduit)');
  Rm.w.close();
}

/* ====================================================================== 6. pages statiques */
for (const l of ['fr', 'en']) {
  const H = rd(`${l}/index.html`), d = new JSDOM(H).window.document, sec = d.querySelector('main .cc-atlas'), X = AT[l];
  const steps = sec ? [...sec.querySelectorAll('[data-atlas-step]')] : [];
  ok(sec && steps.length === 4 && steps.every((li, i) => txt(li.querySelector('h3')) === X.c[i][0] && txt(li.querySelector('p')).length > 60 && li.querySelector('a[href]') && li.querySelector('.cc-atlas__vignette .cc-monde__scene[role="img"]'))
    && !sec.querySelector('canvas, [data-atlas-pret], [data-stage], [aria-current], .on') /* phase 4 : scènes du globe sans canevas (disque d'attente) */ && !sec.hasAttribute('data-atlas-pret') && /v3\/cyber-atlas\.css\?v=/.test(H) && /v3\/detente\.css\?v=/.test(H),
    `6 ${l}/ sans JavaScript : 4 chapitres pleins, scènes décrites sans canevas, aucun état figé, feuille liée`);
  const mk = d.querySelectorAll('svg.cc-ays');
  ok(mk.length === 1 && d.querySelector('.cc-pied__marque svg.cc-ays[role="img"][aria-label]') && d.querySelectorAll('.cc-acc-detente .cc-card-jeu').length === 4, `6 ${l}/ signature AYS dans le pied (une seule) ; section détente (4 jeux)`);
}

/* ====================================================================== 7. signature AYS */
{
  const COQ = rd('v3/coque.css'), cssFiles = fs.readdirSync(path.join(ROOT, 'v3')).filter(f => f.endsWith('.css')).map(f => 'v3/' + f).concat(['style.css', 'ui.css', 'v2/coque.css']);
  ok(/\.v3 \.cc-ays \{[^}]*inline-size: 32px;[^}]*stroke: currentColor;/.test(COQ) && /\.v3 \.cc-ays circle \{ fill: var\(--u-accent\); stroke: none; \}/.test(COQ) && cssFiles.filter(f => f !== 'v3/coque.css').every(f => !/\.cc-ays/.test(rd(f))),
    '7 styles de la signature dans v3/coque.css seulement (chargée partout) : 32 px, traits en currentColor, point en accent');
  ok(!/cc-ays-mark|ays-mark\.svg/.test(rd('app.js') + rd('index.html') + cssFiles.map(rd).join('')) && /aria-label="\$\{t\('aysL'\)\}"/.test(rd('app.js')) && /aysL:'Signature AYS'/.test(rd('app.js')) && /aysL:'AYS signature'/.test(rd('data-en.js')),
    '7 ancien monogramme (image 76 × 44) retiré ; nom accessible FR « Signature AYS », EN « AYS signature »');
  const TOK = rd('v3/tokens.css'), block = sel => (new RegExp(sel.replace(/[[\]().*+?^$|]/g, '\\$&') + '[^{]*\\{([^}]*)\\}').exec(TOK) || [])[1] || '';
  const light = block(':root'), dark = (/:root:is\(\[data-theme="dark"\][^{]*\{([^}]*)\}/.exec(TOK) || [])[1] || '';
  const val = (b, k) => (new RegExp(`${k}:\\s*(#[0-9A-Fa-f]{6})`).exec(b) || [])[1];
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const rows = [['clair', light], ['sombre', dark]].map(([n, b]) => [n, cr(val(b, '--text-2'), val(b, '--bg-creux')), cr(val(b, '--bleu'), val(b, '--bg-creux'))]);
  ok(rows.every(([, a, b]) => a >= 3 && b >= 3), `7 contrastes de la signature sur le pied (≥ 3:1) : ${rows.map(([n, a, b]) => `${n} traits ${a.toFixed(2)}:1, point ${b.toFixed(2)}:1`).join(' ; ')}`);
  const fav = rd('images/favicon.svg');
  ok(!/Gradient|filter/i.test(fav) && /#171D29/i.test(fav) && /#F7F6F2/i.test(fav) && fav.length < 600 && fs.existsSync(path.join(ROOT, 'images/favicon-32.png')) && /icon-192\.png/.test(rd('manifest.webmanifest')),
    `7 favicon.svg sobre (encre, ivoire, sans dégradé, ${fav.length} o) ; PNG et manifeste inchangés`);
}

/* ====================================================================== 8. #pratiquer */
{
  const B = await boot('fr');
  /* phase 3 : l'entrée « Jeux de détente » devient « Divertissement » (#jeux-divertissement) ; #pratiquer/p-detente y mène (alias) */
  ok(B.$('#pn-pratiquer .cc-panneau__item[href="#jeux-divertissement"]') && B.$('#tiroir a[href="#jeux-divertissement"]'), '8 entrée « Divertissement » dans le panneau Pratiquer et dans le tiroir');
  await B.go('pratiquer/p-detente'); for (let i = 0; i < 30 && B.w.location.hash !== '#jeux-divertissement'; i++) await sleep(30); await sleep(80);
  const lis = B.$$ ? B.$$('#main .cc-jx-grille > li') : [...B.d.querySelectorAll('#main .cc-jx-grille > li')];
  ok(B.w.location.hash === '#jeux-divertissement' && lis.length === B.w.CY.FUN().length && ['jeu-morpion', 'jeu-serpent', 'jeu-code', 'jeu-memoire'].every(id => lis.some(li => li.querySelector(`h3 a[href="#${id}"]`))),
    `8 #pratiquer/p-detente → #jeux-divertissement : les ${lis.length} jeux en cartes, dont les 4 cités`);
  ok(!B.errors.length, '8 aucune erreur JS');
  B.w.close();
}

/* ====================================================================== 9. poids */
{
  const atlas = gz('v3/cyber-atlas.js') + gz('v3/cyber-atlas.css');
  ok(atlas <= 9216, `9 Cyber Atlas : ${atlas} o gzip (script ${gz('v3/cyber-atlas.js')} + feuille ${gz('v3/cyber-atlas.css')}) ≤ 9 Ko ; section détente de l'accueil : ${gz('v3/detente.js')} o, à la demande`);
  function weigh(dir) {
    const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
    const js = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].filter(m => !/text\/x-lazy/.test(m[0]) || /data-after="[^"]*\baccueil\b/.test(m[0]) || /data-routes="[^"]*\baccueil\b/.test(m[0])).map(m => m[1]);
    return gz('index.html', dir) + [...css, ...js].reduce((t, f) => t + gz(f, dir), 0);
  }
  let tmp = null, base = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p2-')); execFileSync('bash', ['-c', 'git -C "$1" archive origin/main | tar -x -C "$2"', '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); base = weigh(tmp); }
  catch { base = null; }
  const now = weigh(ROOT), en = tmp && base ? [now + gz('data-en.js'), base + gz('data-en.js', tmp)] : null;
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  if (base == null) note('9 origin/main indisponible : poids de l\'accueil comparé dans qa/f2-check.mjs seulement');
  /* phase 3, partie 3 (P3-13) : balises des textes de chaque outil dans index.html ; accueil au plus +1 % par rapport à origin/main (contrôle adapté) */
  else ok(now <= base * 1.01 && en[0] <= en[1] * 1.01, `9 accueil à l'ouverture : FR ${now} o ≤ ${base} (origin/main) + 1 %, EN ${en[0]} ≤ ${en[1]} + 1 % ; Cyber Atlas et détente arrivent ensuite, à l'approche`);
}

console.log(fail ? `✗ ${fail} échec(s)` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
