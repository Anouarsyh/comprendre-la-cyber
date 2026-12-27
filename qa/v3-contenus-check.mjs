/* Contrôle du lot 5 de la refonte V3 (contenus de Comprendre).
   Usage : node qa/v3-contenus-check.mjs <dossier du site>
   1. index.html : corps des 16 articles en fichiers chargés à la demande (articles/fr|en/<slug>.js, data-corps : leur route, l'Aide qui en
      cite quatre, la recherche) ; bibliothèque, couvertures (après l'affichage d'un article), v3/lire.css pour les articles, fiches,
      glossaire et parcours ; plus aucune feuille v2/lire.css, v2/article.css, v2/fiche.css, ni pro.css pour ces pages ; ?v= de 12 chiffres
      unique ; CSP identique à db25803 ; aucun script en ligne
   2. textes inchangés : chaque corps identique à celui de data.js / data-en.js de db25803, « L'essentiel » et sources identiques à
      extras.js de db25803 (désormais dans le fichier de chaque article) ; data.js et data-en.js sans corps ; « min » =
      mots du corps ÷ 220 ; ancres anglaises (CORPS.ids) = ancres calculées sur les intertitres français ; recherche : un mot présent
      seulement dans un corps trouve l'article (FR, EN)
   3. articles (16 × FR, EN) : deux mises en page selon le niveau F3 (intro = Débutant, dossier = Intermédiaire ou Avancé), un h1, fil
      d'Ariane, type · thème, fiche d'identité (type, thème, niveau, lecture = min, publication, mise à jour seulement si maj), objectifs
      = questions du quiz qui se comprennent seules, sommaire (une entrée par intertitre, ancres identiques FR / EN, numéroté en dossier,
      lien vers le quiz), colonne « Dans ce thème » en dossier seulement, progression de lecture, L'essentiel, Attention, Essayez (route
      existante), sources (autant que dans le fichier de l'article), fiche mémo liée, contenus associés, Précédent / Suivant, couverture remplie après
      l'affichage ; texte du corps affiché identique au fichier ; aucun saut de niveau de titre ; aucun attribut style
   4. quiz fonctionnel (3 bonnes réponses : 3 sur 3, meilleur score gardé dans cyber-quiz) ; sommaire : clic → section marquée, adresse
   5. bibliothèque #articles : à la une = le plus récent, sélection de 3 sur d'autres thèmes, sommaire complet trié, filtres par thème et
      par niveau et recherche (vrai filtrage, message si vide), couvertures remplies, un seul lien par carte ; #fiches : 6 feuillets
   6. fiche mémo : feuillet (un h1, une action principale « Imprimer » qui appelle window.print, fiche d'identité), impression A4
      (@page mm-a4, menus et actions masqués, deux colonnes, adresse en tête)
   7. glossaire : index A–Z complet (lettres sans terme inactives), recherche instantanée, filtres par thème, cartes (définition,
      « À lire », « En pratique » vers un outil ou un jeu existant, « Voir aussi » vers des termes existants), 65 termes FR et EN
   8. parcours : présentation, fiche d'identité (niveau, durée, étapes, prérequis), objectifs = titres des 8 étapes, progression en
      8 segments (clé cyber-parcours inchangée), étape en cours marquée et bouton « Reprendre » vers elle, bilan quand tout est fait
   9. CSS v3/lire.css : portée .v3, aucune couleur hors jetons (impression et couleurs forcées exceptées), cibles de 44 px, aucune
      largeur fixe au-delà de 360 px hors media query, mouvement en transform / opacity, coupé sous prefers-reduced-motion
   10. poids à l'ouverture (méthode de qa/v3-accueil-check.mjs : gzip 9, FR et EN, modules data-after comptés) : aucune des 66 routes
       plus lourde qu'à db25803 ; poids avant / après des 8 pages du lot ; la page d'article nettement plus légère
   11. pages statiques fr/ et en/ (bibliothèque, articles intro et dossier, fiche, glossaire, parcours) : lisibles sans JS, v3/lire.css,
       ni bouton ni champ ni script (sauf données structurées)
   12. aucune erreur JS ; aucune requête hors du site ; ni « AYS », ni prix, ni service, ni employeur dans les fichiers du lot ;
       aucune clé de stockage nouvelle
   Phase 7 (27 déc. 2026) : les couvertures au trait (v3/couvertures.js, retiré) sont remplacées par les couvertures animées
      images/v5/article-<slug>.svg, données par CY.couv (app.js) ; les contrôles 1, 3 et 5 attendent ces images (contrôle détaillé :
      qa/p7-couvertures-check.mjs).
   NE MESURE PAS : le rendu réel (mise en page, polices, couvertures, impression sur papier), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm';
const cssom = createRequire(createRequire(import.meta.url).resolve('jsdom'))('rrweb-cssom');

const BASE = 'db25803';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const gitShow = (ref, f) => { try { return execFileSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch { return null; } };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);
const txt = el => (el ? el.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
const plainOf = h => { const D = new JSDOM('<body>' + h + '</body>'); return txt(D.window.document.body); };
const readMin = h => Math.max(1, Math.round(h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / 220));
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const slugId = t => 's-' + (fold(t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'section');
const ALL_ERR = [];

/* ====================================================================== 1. index.html */
const idx = rd('index.html'), v404 = rd('404.html');
const VER = (/\?v=(\d+)/.exec(idx) || [])[1];
const tags = [...idx.matchAll(/<script src="([^"?]+)\?v=\d+"[^>]*>/g)].map(m => ({ src: m[1], t: m[0] }));
const tag = src => (tags.find(x => x.src === src) || { t: '' }).t;
const attr = (t, a) => (new RegExp(`\\s${a}="([^"]*)"`).exec(t) || [])[1];
/* données : ARTICLES / EN.ARTICLES et corps (bac à sable) */
function load(files) { const ctx = vm.createContext({}); for (const f of files) vm.runInContext(f, ctx); return ctx; }
const ctx = load([rd('data.js'), rd('data-en.js'), ...fs.readdirSync(path.join(ROOT, 'articles/fr')).map(f => rd('articles/fr/' + f)), ...fs.readdirSync(path.join(ROOT, 'articles/en')).map(f => rd('articles/en/' + f))]);
const ARTS = vm.runInContext('ARTICLES.map(a => ({slug: a.slug, pub: a.pub, maj: a.maj, titre: a.titre, min: a.min, corps: a.corps, outil: a.outil}))', ctx);
const ARTS_EN = vm.runInContext('EN.ARTICLES.map(a => ({slug: a.slug, pub: a.pub, maj: a.maj, titre: a.titre, min: a.min, corps: a.corps, outil: a.outil}))', ctx);
const IDS = vm.runInContext('CORPS.ids', ctx);
const SLUGS = ARTS.map(a => a.slug);
const corpsTags = tags.filter(x => /\sdata-corps(\s|>|=)/.test(x.t));
ok(corpsTags.length === 32 && ['fr', 'en'].every(l => SLUGS.every(s => { const t = tag(`articles/${l}/${s}.js`); return /type="text\/x-lazy"/.test(t) && attr(t, 'data-lang') === l && attr(t, 'data-routes').split(' ')[0] === 'article-' + s && attr(t, 'data-need') === 'palette' && attr(t, 'data-ready') === `CORPS.${l}.${s}`; })),
  `1 corps des 16 articles en 32 fichiers chargés à la demande (articles/fr|en/<slug>.js : leur route, la recherche ; data-corps, data-ready)`);
const aideCorps = corpsTags.filter(x => attr(x.t, 'data-routes').split(' ').includes('aide')).map(x => x.src);
ok(aideCorps.length === 8 && aideCorps.every(s => /(compte-pirate-premiere-heure|reperer-phishing|faux-conseiller-bancaire|sauvegarde-rancongiciel)\.js$/.test(s)), `1 l'Aide charge les 4 corps qu'elle cite (dans sa langue) : ${aideCorps.filter(s => s.includes('/fr/')).map(s => path.basename(s, '.js')).join(', ')}`);
ok(/type="text\/x-lazy"/.test(tag('v3/bibliotheque.js')) && attr(tag('v3/bibliotheque.js'), 'data-routes') === 'articles fiches' && attr(tag('v3/bibliotheque.js'), 'data-css') === 'v3/lire.css'
  && !tag('v3/couvertures.js') && /const couv = id =>/.test(rd('app.js')) /* phase 7 : couvertures animées images/v5 données par CY.couv (app.js), v3/couvertures.js retiré */ && attr(tag('v3/univers.js'), 'data-routes').split(' ').includes('articles'),
  '1 v3/bibliotheque.js (#articles, #fiches) à la demande, couvertures animées données par CY.couv d\'app.js (phase 7 : plus de v3/couvertures.js) ; socle des filtres v3/univers.js');
ok(['article.js', 'memo.js', 'glossaire.js', 'parcours.js'].every(s => attr(tag(s), 'data-css') === 'v3/lire.css') && !/v2\/(lire|article|fiche)\.css|pro\.css"[^>]*memo/.test(idx) && !/data-routes="[^"]*\b(articles|fiches)\b[^"]*"[^>]*v2\/catalogue|v2\/catalogue\.js[^>]*data-routes="[^"]*\b(articles|fiches)\b/.test(idx),
  '1 articles, fiches, glossaire et parcours sur v3/lire.css (plus de v2/lire.css, v2/article.css, v2/fiche.css ni pro.css) ; #articles et #fiches hors de v2/catalogue.js');
const csp = h => (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(h || '') || [])[1];
const old = gitShow(BASE, 'index.html'), old404 = gitShow(BASE, '404.html');
ok(csp(idx) && (!old || csp(old) === csp(idx)) && (!old404 || csp(old404) === csp(v404)), `1 CSP d'index.html et de 404.html identiques à ${BASE}${old ? '' : ' (historique absent)'}`);
ok(!/<script>(?!\s*$)/.test(idx.replace(/<script[^>]+src=[^>]+><\/script>/g, '')) && !/\son[a-z]+="/i.test(idx), '1 aucun script ni gestionnaire en ligne');
const vAll = [...idx.matchAll(/\?v=(\d+)/g), ...v404.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
ok(/^\d{12}$/.test(VER) && vAll.every(v => v === VER), `1 ?v=${VER} partout dans index.html et 404.html (${vAll.length})`);

/* ====================================================================== 2. textes inchangés */
{
  const oD = gitShow(BASE, 'data.js'), oE = gitShow(BASE, 'data-en.js');
  if (!oD || !oE) note(`2 ${BASE} indisponible : corps non comparés à l'historique`);
  else {
    const c0 = load([oD, oE]), O = vm.runInContext('ARTICLES.map(a => [a.slug, a.corps])', c0), OE = vm.runInContext('EN.ARTICLES.map(a => [a.slug, a.corps])', c0);
    const bad = [...O.filter(([s, c]) => (ARTS.find(a => a.slug === s) || {}).corps !== c).map(([s]) => 'fr ' + s), ...OE.filter(([s, c]) => (ARTS_EN.find(a => a.slug === s) || {}).corps !== c).map(([s]) => 'en ' + s)];
    ok(O.length === 16 && OE.length === 16 && !bad.length, `2 les 32 corps sont identiques, caractère pour caractère, à ceux de ${BASE} ${bad.join(', ')}`);
    const meta = (A, B) => A.every(a => { const b = B.find(x => x.slug === a.slug); return b && ['pub', 'titre'].every(k => a[k] === b[k]); });
    const oX = gitShow(BASE, 'extras.js'), X0 = oX && JSON.parse(JSON.stringify(load(['var window = this;', oX + ';this.X = EXTRAS;']).X)), X1 = JSON.parse(JSON.stringify(vm.runInContext('EXTRAS', ctx)));
    const same = X0 && ['fr', 'en'].every(l => Object.keys(X0[l]).sort().join() === Object.keys(X1[l]).sort().join() && Object.keys(X0[l]).every(k => JSON.stringify(X0[l][k]) === JSON.stringify(X1[l][k])));
    ok(same && !fs.existsSync(path.join(ROOT, 'extras.js')) && !/extras\.js/.test(idx), `2 « L'essentiel » et sources (EXTRAS) identiques à extras.js de ${BASE}, désormais dans le fichier de chaque article (extras.js retiré)`);
    ok(meta(ARTS, vm.runInContext('ARTICLES.map(a => ({slug: a.slug, pub: a.pub, titre: a.titre}))', c0)) && meta(ARTS_EN, vm.runInContext('EN.ARTICLES.map(a => ({slug: a.slug, pub: a.pub, titre: a.titre}))', c0)), '2 titres et dates de publication inchangés');
  }
  ok(!/\ncorps: `/.test(rd('data.js')) && !/\ncorps: `/.test(rd('data-en.js').split('const EN_UI')[0]) && zlib.gzipSync(rd('data.js'), { level: 9 }).length < 6000, `2 data.js et data-en.js sans corps (data.js : ${zlib.gzipSync(rd('data.js'), { level: 9 }).length} octets gzip)`);
  const mins = [...ARTS, ...ARTS_EN].filter(a => a.min !== readMin(a.corps)).map(a => a.slug);
  ok(!mins.length, `2 champ « min » = mots du corps ÷ 220, FR et EN ${mins.join(', ')}`);
  const idBad = SLUGS.filter(s => { const D = new JSDOM('<template>' + ARTS.find(a => a.slug === s).corps + '</template>'); const used = new Set(); const want = [...D.window.document.querySelector('template').content.children].filter(x => x.tagName === 'H2').map(h => { let id = slugId(h.textContent); while (used.has(id)) id += '-2'; used.add(id); return id; }); return JSON.stringify(want) !== JSON.stringify(IDS[s]); });
  ok(!idBad.length, `2 ancres anglaises précalculées (CORPS.ids) = ancres des intertitres français ${idBad.join(', ')}`);
}

/* ====================================================================== banc jsdom */
const ORIGIN = 'https://contenus.local/';
async function boot(lang, hash, { reduce = false, store = {}, wide = true } = {}) {
  const vc = new VirtualConsole(), errors = [], net = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => (x && x.stack) || String(x)).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) {
      if (!url.startsWith(ORIGIN)) { net.push(url); return null; }
      const rel = decodeURIComponent(new URL(url).pathname.slice(1)); net.push('local ' + rel);
      const p = fs.promises.readFile(path.join(ROOT, rel)); p.abort = () => {}; return p;
    }
  }
  let printed = 0;
  const dom = new JSDOM(idx, { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: reduce && /reduced-motion/.test(q) || wide && /min-width/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.innerHeight = 800;
      w.ResizeObserver = w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.fetch = u => { net.push('fetch ' + u); return Promise.reject(new Error('offline')); };
      w.print = () => { printed++; };
      if (!w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
      for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 160 && !ready(); i++) await sleep(50);
  await sleep(150);
  const go = async h => { w.location.hash = '#' + h; for (let i = 0; i < 120; i++) { await sleep(30); if (w.CY.here() === h.split('/')[0] && ready()) break; } await sleep(120); };
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  return { w, d, errors, net, go, click, printed: () => printed, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const FI = Object.fromEntries((/`\n([\s\S]*?)\n`\.trim\(\)/.exec(rd('v2/fiches.js')) || ['', ''])[1].split('\n').map(l => l.trim().split(' ')).map(([id, f, th, lv, min]) => [id, { f, th, lv: +lv, min: +min }]));
const routeOk = (B, href) => { const h = href.slice(1).split('/')[0]; return !!(B.w.CY.ROUTES[h] || h.startsWith('article-') && B.w.CY.item(h)); };
const jumps = root => { let prev = 0; const bad = []; for (const h of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) { const n = +h.tagName[1]; if (prev && n > prev + 1) bad.push(`${h.tagName} « ${txt(h).slice(0, 30)} »`); prev = n; } return bad; };
const EXQ = /^(Laquelle|Lequel|Which one)\b|\b(lequel|laquelle|lesquels) de ces\b|\bwhich of these\b/i;
const QZ = { fr: load([`var window = this; this.CY = {};`, rd('quiz-fr.js')]).CY.QZ.fr, en: load([`var window = this; this.CY = {};`, rd('quiz-en.js')]).CY.QZ.en };
const EXTRA = JSON.parse(JSON.stringify(vm.runInContext('EXTRAS', ctx)));

/* ====================================================================== 2 (suite) et 3. articles */
const KEYS0 = new Set(['cyber-lang', 'cyber-theme', 'cyber-quiz', 'cyber-parcours', 'cyber-nav']);
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'article-' + SLUGS[0]), { $, $$, w } = B, A = lang === 'fr' ? ARTS : ARTS_EN, ids = {};
  const bad = { tete: [], fiche: [], var: [], obj: [], toc: [], arbre: [], blocs: [], src: [], texte: [], titres: [], style: [], couv: [], lien: [] };
  for (const a of A) {
    const id = 'article-' + a.slug, f = FI[id], X = (EXTRA[lang] || {})[a.slug] || {};
    if (w.CY.here() !== id) await B.go(id);
    for (let i = 0; i < 40 && $('#main [data-couv]:empty'); i++) await sleep(40);
    const m = $('#main'), ar = m.querySelector('.c-ar'), v = f.lv > 1 ? 'dossier' : 'intro';
    if (!ar) { bad.tete.push(a.slug); continue; }
    if (!(m.querySelectorAll('h1').length === 1 && txt(m.querySelector('h1')) === txt({ textContent: a.titre }) && ar.querySelector('.cc-ariane a[href="#articles"]') && ar.querySelector('.cc-ar__tete .cc-label--univers') && ar.querySelector('.c-ar-chapo'))) bad.tete.push(a.slug);
    const dl = [...ar.querySelectorAll('.cc-fiche > div')].map(x => [txt(x.querySelector('dt')), x.querySelector('dd')]);
    const lect = dl.find(([k]) => /Lecture|Reading/.test(k)), niv = ar.querySelector('.cc-fiche .cc-niveau'), maj = dl.find(([k]) => /Mis à jour|Updated/.test(k));
    if (!(dl.length >= 5 && lect && new RegExp(`^${a.min} min`).test(txt(lect[1])) && niv && +niv.dataset.n === f.lv && ar.querySelector(`.cc-fiche time[datetime="${a.pub}"]`) && (!!maj === !!(a.maj && a.maj !== a.pub)))) bad.fiche.push(a.slug);
    if (ar.dataset.variante !== v || !ar.classList.contains('cc-ar--' + v)) bad.var.push(a.slug);
    const want = QZ[lang][a.slug].map(q => q[0]).filter(q => !EXQ.test(q)), got = [...ar.querySelectorAll('.cc-objectifs li')].map(txt);
    if (JSON.stringify(got) !== JSON.stringify(want.map(q => txt({ textContent: q }))) || !got.length) bad.obj.push(a.slug);
    const h2 = [...m.querySelectorAll('.c-ar-corps h2')], toc = ar.querySelector('details.c-ar-toc'), L = toc ? [...toc.querySelectorAll('a[data-to]')] : [];
    ids[a.slug] = h2.map(h => h.id);
    const numOk = v === 'dossier' ? L.every((l, i) => /^\d/.test(txt(l.querySelector('span:last-child'))) || txt(l.querySelector('.cc-toc__n')) === String(i + 1).padStart(2, '0')) : !toc || !toc.querySelector('.cc-toc__n');
    if (h2.length >= 3 && !(toc && L.length === h2.length && L.every((l, i) => l.dataset.to === h2[i].id && l.getAttribute('href') === `#${id}/${h2[i].id}`) && numOk && toc.querySelector(`.cc-toc__quiz a[href="#${id}/qz-h"]`) && toc.open)) bad.toc.push(a.slug);
    const arb = ar.querySelector('.cc-ar__arbre'), same = Object.keys(FI).filter(k => k.startsWith('article-') && FI[k].th === f.th && A.some(y => 'article-' + y.slug === k));
    if (v === 'dossier' && same.length > 1 ? !(arb && arb.querySelectorAll('a').length === same.length && arb.querySelector(`a[aria-current="page"][href="#${id}"]`)) : !!arb) bad.arbre.push(a.slug);
    const tryA = ar.querySelector('.c-co-try a');
    if (!(ar.querySelector('.cc-lecture[aria-hidden="true"]') && (!X.pts || ar.querySelectorAll('.c-co-ess li').length === X.pts.length) && (!a.outil || (tryA && routeOk(B, tryA.getAttribute('href')))) && ar.querySelector('.qz') && ar.querySelector('.c-ar-rel .c-ar-card') && ar.querySelectorAll('.c-ar-pg a').length === 2
      && h2.filter(h => /^(Attention|Beware|Watch out|Warning)\b/i.test(txt(h))).every(h => h.closest('.c-co-warn')))) bad.blocs.push(a.slug);
    if ((X.src || []).length !== ar.querySelectorAll('.c-ar-src li').length) bad.src.push(a.slug);
    const body = m.querySelector('.c-ar-corps').cloneNode(true); body.querySelectorAll('.c-co-def, .c-co-k').forEach(x => x.remove());
    if (txt(body) !== plainOf(a.corps)) bad.texte.push(a.slug);
    if (jumps(m).length) bad.titres.push(a.slug + ' ' + jumps(m)[0]);
    if (m.querySelector('[style]')) bad.style.push(a.slug);
    const cv = ar.querySelector(`.cc-ar__couv[data-couv="${a.slug}"]`); if (!(cv && cv.getAttribute('aria-hidden') === 'true' && cv.querySelector(`img.cc-couv-img[alt=""][src="images/v5/article-${a.slug}.svg"]`))) bad.couv.push(a.slug);   /* phase 7 : couverture animée images/v5 */
    const links = [...m.querySelectorAll('a[href^="#"]')].map(x => x.getAttribute('href')).filter(h => h.length > 1 && !routeOk(B, h)); if (links.length) bad.lien.push(a.slug + ' ' + links[0]);
  }
  const n = A.length, nd = A.filter(a => FI['article-' + a.slug].lv > 1).length;
  ok(!bad.tete.length, `3 ${lang} ${n} articles : un h1 (le titre), fil d'Ariane, type · thème, chapô ${bad.tete.join(', ')}`);
  ok(!bad.var.length, `3 ${lang} deux mises en page selon le niveau F3 : ${n - nd} articles d'introduction, ${nd} dossiers techniques ${bad.var.join(', ')}`);
  ok(!bad.fiche.length, `3 ${lang} fiche d'identité (type, thème, niveau, lecture = champ min, publication, mise à jour seulement si maj) ${bad.fiche.join(', ')}`);
  ok(!bad.obj.length, `3 ${lang} « Vous saurez répondre à » = questions du quiz qui se comprennent seules ${bad.obj.join(', ')}`);
  ok(!bad.toc.length, `3 ${lang} sommaire : une entrée par intertitre, ouvert sur ordinateur, numéroté en dossier, lien vers le quiz ${bad.toc.join(', ')}`);
  ok(!bad.arbre.length, `3 ${lang} colonne « Dans ce thème » en dossier seulement, quand le thème a plusieurs articles (celui-ci marqué) ${bad.arbre.join(', ')}`);
  ok(!bad.blocs.length, `3 ${lang} progression de lecture, L'essentiel, Attention en encadré, Essayez, quiz, contenus associés, Précédent / Suivant ${bad.blocs.join(', ')}`);
  ok(!bad.src.length, `3 ${lang} sources : autant que dans le fichier de l'article ${bad.src.join(', ')}`);
  ok(!bad.texte.length, `3 ${lang} texte affiché du corps identique au fichier articles/${lang}/<slug>.js ${bad.texte.join(', ')}`);
  ok(!bad.titres.length && !bad.style.length, `3 ${lang} aucun saut de niveau de titre, aucun attribut style ${[...bad.titres, ...bad.style].join(', ')}`);
  ok(!bad.couv.length, `3 ${lang} couverture animée de l'article dans l'en-tête (images/v5/article-<slug>.svg, décorative) ${bad.couv.join(', ')}`);
  ok(!bad.lien.length, `3 ${lang} chaque lien interne mène à une route existante ${bad.lien.join(', ')}`);
  if (lang === 'fr') globalThis.IDS_FR = ids; else ok(Object.keys(ids).every(s => JSON.stringify(ids[s]) === JSON.stringify(globalThis.IDS_FR[s])), '3 ancres des sections identiques en FR et en EN');
  /* recherche : un mot qui n'est que dans le corps d'un article */
  await w.CYLazy.need('palette');
  const word = lang === 'fr' ? 'Kerckhoffs' : 'Kerckhoffs';
  ok(Object.keys(w.CORPS[lang]).length === 16 && w.CY.PAL.find(word).includes('article-histoire-chiffrement'), `2 ${lang} recherche : les corps se chargent avec la palette, « ${word} » trouve l'article (${Object.keys(w.CORPS[lang]).length} corps)`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/articles ${e}`));
  B.w.close();
}

/* ====================================================================== 4. quiz et sommaire */
{
  const B = await boot('fr', 'article-reperer-phishing'), { $, $$, w } = B;
  const toc = $('#main .c-ar-toc'), l2 = toc.querySelectorAll('a[data-to]')[1];
  B.click(l2); await sleep(30);
  ok(l2.getAttribute('aria-current') === 'location' && w.location.hash === '#article-reperer-phishing/' + l2.dataset.to, `4 sommaire : clic → section marquée (${l2.dataset.to}), adresse de la section`);
  const qs = $$('#main .qz .qz-q'), Q = QZ.fr['reperer-phishing'];
  qs.forEach((fs0, i) => { fs0.querySelectorAll('input')[Q[i][1]].checked = true; fs0.dispatchEvent(new w.Event('change', { bubbles: true })); B.click(fs0.querySelector('.qz-go')); });
  await sleep(30);
  const best = JSON.parse(w.localStorage.getItem('cyber-quiz') || 'null');
  ok(qs.length === 3 && /3 sur 3/.test(txt($('#main .qz-score'))) && $$('#main .qz-fb.is-ok').length === 3 && best && best.best['reperer-phishing'] === 3, `4 quiz : trois bonnes réponses → « ${txt($('#main .qz-score'))} », meilleur score gardé (cyber-quiz)`);
  B.click($('#main .qz-again')); await sleep(20);
  ok($$('#main .qz input:checked').length === 0 && $$('#main .qz-go').length === 3, '4 quiz : « Recommencer » remet les trois questions');
  ALL_ERR.push(...B.errors.map(e => `fr/quiz ${e}`));
  B.w.close();
}

/* ====================================================================== 5. bibliothèque #articles, feuillets #fiches */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'articles'), { $, $$, w } = B, A = lang === 'fr' ? ARTS : ARTS_EN;
  for (let i = 0; i < 40 && $('#main [data-couv]:empty'); i++) await sleep(40);
  const order = A.map(a => a.slug).sort((p, q) => (A.find(a => a.slug === q).pub).localeCompare(A.find(a => a.slug === p).pub) || SLUGS.indexOf(p) - SLUGS.indexOf(q));
  const une = $('#main .cc-bib__une h3 a'), sel = $$('#main .cc-bib__sel-l h3 a').map(x => x.getAttribute('href').slice(9)), rows = $$('#main .cc-bib__lignes > li[data-id]');
  const th = s => FI['article-' + s].th;
  ok($$('#main h1').length === 1 && $('#main .cc-bib__bandeau .cc-ariane') && $('#main .cc-lire-nav a[aria-current="page"][href="#articles"]'), `5 ${lang} #articles : « ${txt($('#main h1'))} », fil d'Ariane, sous-navigation de Comprendre`);
  ok(une && une.getAttribute('href') === '#article-' + order[0], `5 ${lang} à la une : le plus récent (${order[0]})`);
  ok(sel.length === 3 && new Set([th(order[0]), ...sel.map(th)]).size === 4, `5 ${lang} sélection : 3 articles, chacun sur un autre thème (${sel.join(', ')})`);
  ok(rows.length === 16 && rows.map(r => r.dataset.id.slice(8)).join() === order.join(), `5 ${lang} sommaire complet : 16 articles, du plus récent au plus ancien`);
  ok(!$$('#main [data-couv]').some(c => !c.querySelector(`img.cc-couv-img[alt=""][src="images/v5/article-${c.dataset.couv}.svg"]`)) && $$('#main [data-couv]').length === 20, `5 ${lang} couvertures animées en place, images/v5/article-<slug>.svg (${$$('#main [data-couv]').length})`);   /* phase 7 */
  ok($$('#main .cc-bib__lignes > li, #main .cc-bib__carte, #main .cc-bib__une-in').every(c => c.querySelectorAll('a[href]').length === 1), `5 ${lang} un seul lien par carte`);
  const vis = () => rows.filter(r => !r.hidden);
  const chip = (k, v) => $(`#main .cc-filtres[data-f="${k}"] .cc-filtre[data-v="${v}"]`);
  B.click(chip('th', 'comptes')); await sleep(10);
  ok(vis().length === order.filter(s => th(s) === 'comptes').length && vis().every(r => th(r.dataset.id.slice(8)) === 'comptes'), `5 ${lang} filtre par thème « Comptes » : ${vis().length} articles`);
  B.click(chip('th', 'all')); B.click(chip('lv', '3')); await sleep(10);
  ok(vis().length === order.filter(s => FI['article-' + s].lv === 3).length && vis().length > 0, `5 ${lang} filtre par niveau Avancé : ${vis().length} article(s)`);
  B.click(chip('lv', 'all')); const q = $('#main .cc-u-q input'); q.value = 'zzzzqx'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
  ok(vis().length === 0 && !$('#main .cc-bib__idx .cc-u-vide').hidden, `5 ${lang} recherche sans résultat : message affiché`);
  q.value = lang === 'fr' ? 'phishing' : 'phishing'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
  ok(vis().length >= 1 && vis().some(r => r.dataset.id === 'article-reperer-phishing') && $('#main .cc-bib__idx .cc-u-vide').hidden, `5 ${lang} recherche « phishing » : ${vis().length} article(s)`);
  await B.go('fiches');
  const F6 = $$('#main .cc-feuillets > li');
  ok($$('#main h1').length === 1 && F6.length === 6 && F6.every(li => li.querySelectorAll('a[href]').length === 1 && /^#fiche-/.test(li.querySelector('a').getAttribute('href')) && routeOk(B, li.querySelector('a').getAttribute('href'))) && $('#main .cc-lire-nav a[aria-current="page"][href="#fiches"]'),
    `5 ${lang} #fiches : 6 feuillets, un lien chacun vers sa fiche`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/bibliotheque ${e}`));
  B.w.close();
}

/* ====================================================================== 6. fiche mémo et impression */
const LIRE = rd('v3/lire.css');
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'fiche-compte-pirate'), { $, $$ } = B;
  const prim = $$('#main .cc-btn--primaire');
  ok($$('#main h1').length === 1 && $('#main .c-mm[data-variante="fiche"] .cc-feuillet') && prim.length === 1 && prim[0].classList.contains('mm-print') && $('#main .cc-feuillet .cc-fiche') && $$('#main .mm-b').length >= 3 && $('#main .mm-ph'),
    `6 ${lang} fiche mémo : feuillet, un h1, une seule action principale (Imprimer), fiche d'identité, ${$$('#main .mm-b').length} blocs`);
  B.click(prim[0]); await sleep(10);
  ok(B.printed() === 1, `6 ${lang} « Imprimer » ouvre la fenêtre d'impression du navigateur (window.print), rien n'est créé ni envoyé`);
  ok($$('#main .mm-items li').filter(li => li.querySelector('.mm-no')).length === 8, `6 ${lang} « Compte piraté » : 8 gestes numérotés`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/fiche ${e}`));
  B.w.close();
}
const PRINT = (/@media print \{([\s\S]*)\}\s*$/.exec(LIRE) || [])[1] || '';
ok(/@page mm-a4 \{ size: A4 portrait;/.test(LIRE) && /\.mm-fiche \{ page: mm-a4;/.test(PRINT) && /:is\(\.mm-act, \.mm-how/.test(PRINT) && /\.mm-blocks \{ grid-template-columns: repeat\(2/.test(PRINT) && /\.mm-ph \{ order: -1; display: flex !important;/.test(PRINT) && /cc-lecture, \.cc-ar__couv/.test(PRINT),
  '6 impression : fiche sur une page A4 (@page mm-a4), actions et menus masqués, deux colonnes, nom et adresse du site en tête ; article sans progression, couverture, partage ni quiz');

/* ====================================================================== 7. glossaire */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'glossaire'), { $, $$, w } = B;
  const E = $$('#main .gl-e'), az = $$('#main .cc-az li'), live = $$('#main .cc-az a'), dead = $$('#main .cc-az .cc-az__vide');
  ok($$('#main h1').length === 1 && E.length === 65 && $('#main .cc-lire-nav a[aria-current="page"][href="#glossaire"]'), `7 ${lang} glossaire : un h1, ${E.length} termes, sous-navigation de Comprendre`);
  ok(az.length >= 26 && 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').every(c => az.some(li => txt(li) === c)) && live.every(a => $('#main #gl-l-' + a.dataset.glL)) && dead.every(s => s.getAttribute('aria-hidden') === 'true' && !$('#main #gl-l-' + txt(s).toLowerCase())),
    `7 ${lang} index A–Z complet : ${live.length} lettres actives, ${dead.length} inactives (non focalisables)`);
  const terms = new Set(E.map(e => e.id.slice(3)));
  const vois = $$('#main .gl-vois a'), voir = $$('#main .gl-voir a'), lire = $$('#main .gl-lire a');
  ok(vois.length > 0 && vois.every(a => terms.has(a.getAttribute('href').replace('#glossaire/gl-', ''))), `7 ${lang} « Voir aussi » : ${vois.length} liens, tous vers des termes du glossaire`);
  ok(voir.length > 0 && voir.every(a => /^#(outil|jeu)-/.test(a.getAttribute('href')) && routeOk(B, a.getAttribute('href'))) && lire.every(a => /^#article-/.test(a.getAttribute('href')) && routeOk(B, a.getAttribute('href'))), `7 ${lang} « En pratique » (${voir.length}) vers des outils et jeux existants, « À lire » (${lire.length}) vers des articles`);
  ok(E.every(e => e.querySelector('dt') && txt(e.querySelector('.cc-terme__def')).length > 20), `7 ${lang} chaque carte : le terme et sa définition`);
  const q = $('#gl-q'); q.value = 'mfa'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
  const shown = E.filter(e => !e.hidden);
  ok(shown.length >= 1 && shown.length < 65 && shown.some(e => e.id === 'gl-mfa') && /\d/.test(txt($('#gl-count'))) && live.some(a => a.classList.contains('off')), `7 ${lang} recherche instantanée « mfa » : ${shown.length} terme(s), lettres vides grisées, compteur annoncé`);
  q.value = 'zzzzqx'; q.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(10);
  ok(E.every(e => e.hidden) && !$('#gl-none').hidden, `7 ${lang} aucun terme : message affiché`);
  q.value = ''; q.dispatchEvent(new w.Event('input', { bubbles: true }));
  const chip = $('#main .c-gl-chip[data-th="comptes"]'); B.click(chip); await sleep(10);
  ok(E.filter(e => !e.hidden).length === +txt(chip.querySelector('.c-gl-c')) && E.filter(e => !e.hidden).every(e => e.dataset.th === 'comptes'), `7 ${lang} filtre par thème « ${txt(chip).replace(/\s*\d+$/, '')} » : ${E.filter(e => !e.hidden).length} termes (compteur juste)`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/glossaire ${e}`));
  B.w.close();
}

/* ====================================================================== 8. parcours */
for (const lang of ['fr', 'en']) {
  const B = await boot(lang, 'debuter'), { $, $$, w } = B;
  const S = $$('#main .pc-step'), seg = () => $$('#main .pc-bar i'), dd = $$('#main .cc-pc__tete .cc-fiche > div');
  ok($$('#main h1').length === 1 && S.length === 8 && dd.length === 4 && $('#main .cc-pc__tete .cc-niveau[data-n="1"]') && $('#main .cc-lire-nav a[aria-current="page"][href="#debuter"]'),
    `8 ${lang} parcours : présentation, fiche d'identité (${dd.map(x => txt(x.querySelector('dt'))).join(', ')}), 8 étapes`);
  ok(JSON.stringify($$('#main .cc-pc__obj li').map(txt)) === JSON.stringify(S.map(s => txt(s.querySelector('.c-pc-t')))), `8 ${lang} objectifs = titres des 8 étapes`);
  ok(seg().length === 8 && !seg().some(i => i.hasAttribute('data-fait')) && seg()[0].getAttribute('aria-current') === 'step' && S[0].classList.contains('is-cur') && $('#pc-go').getAttribute('href') === '#debuter/pc-' + S[0].id.slice(3),
    `8 ${lang} progression en 8 segments ; étape 1 en cours ; « ${txt($('#pc-go'))} »`);
  const cb = $$('#main input[data-pc]'); [0, 1].forEach(i => { cb[i].checked = true; cb[i].dispatchEvent(new w.Event('change', { bubbles: true })); }); await sleep(10);
  const saved = JSON.parse(w.localStorage.getItem('cyber-parcours') || 'null');
  ok(seg().filter(i => i.hasAttribute('data-fait')).length === 2 && seg()[2].getAttribute('aria-current') === 'step' && $('#main .pc-bar').getAttribute('aria-valuenow') === '2' && S[2].classList.contains('is-cur') && $('#pc-go').getAttribute('href') === '#debuter/pc-' + S[2].id.slice(3) && saved && saved.v === 1 && saved.done.length === 2,
    `8 ${lang} deux étapes faites : 2 segments, étape 3 en cours et « ${txt($('#pc-go'))} » ; clé cyber-parcours {v:1, done} inchangée`);
  cb.forEach(c => { c.checked = true; c.dispatchEvent(new w.Event('change', { bubbles: true })); }); await sleep(10);
  ok(!$('#pc-end').hidden && $('#pc-end .cc-label') && $('.c-pc-go').hidden, `8 ${lang} tout fait : bilan affiché (« ${txt($('#pc-end .cc-label'))} »), plus de bouton « Reprendre »`);
  B.click($('#pc-reset')); await sleep(10);
  ok($('#pc-end').hidden && !seg().some(i => i.hasAttribute('data-fait')), `8 ${lang} « Recommencer » efface la progression`);
  ok($$('#main .cc-pc__res a').every(a => routeOk(B, a.getAttribute('href'))) && $$('#main .pc-res a').every(a => routeOk(B, a.getAttribute('href'))), `8 ${lang} ressources des étapes et « Pour la suite » : routes existantes`);
  ALL_ERR.push(...B.errors.map(e => `${lang}/debuter ${e}`));
  B.w.close();
}

/* ====================================================================== 9. CSS de v3/lire.css */
function splitTop(sel) { const out = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; else if (ch === ')') d--; if (!d && ch === ',') { out.push(cur.trim()); cur = ''; continue; } cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
{
  const sheet = cssom.parse(LIRE), sels = [], bad = { portee: [], couleur: [], large: [] }, anims = [];
  const walk = (list, media) => { for (const r of list) {
    if (r.type === 4) walk(r.cssRules, [...media, r.media.mediaText]);
    else if (r.type === 12) walk(r.cssRules, media);
    else if (r.type === 7) anims.push(r);
    else if (r.type === 1) {
      const pr = media.some(m => /print|forced-colors/.test(m));
      for (const s of splitTop(r.selectorText)) { sels.push(s); if (!/^\.v3[\s.:]/.test(s) && !/^@page/.test(s) && !(pr && /^body:has/.test(s))) bad.portee.push(s); }
      for (let i = 0; i < r.style.length; i++) {
        const k = r.style[i], v = r.style.getPropertyValue(k);
        if (!pr && /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|\b(white|black)\b/i.test(v)) bad.couleur.push(`${r.selectorText} ${k}`);
        if (!media.length && /^(width|min-width|inline-size|min-inline-size)$/.test(k) && (+(/(\d+)px/.exec(v) || [])[1] || 0) > 360) bad.large.push(`${r.selectorText} ${k}: ${v}`);
      }
    } } };
  walk(sheet.cssRules, []);
  ok(!bad.portee.length, `9 v3/lire.css sous .v3 (${sels.length} sélecteurs) ${bad.portee.slice(0, 4).join(' | ')}`);
  ok(!bad.couleur.length, `9 aucune couleur hors jetons (impression et couleurs forcées exceptées) ${bad.couleur.slice(0, 4).join(' | ')}`);
  ok(!bad.large.length, `9 aucune largeur fixe au-delà de 360 px hors media query ${bad.large.join(' | ')}`);
  const KF = anims.map(a => [a.name, [...a.cssRules].flatMap(k => [...Array(k.style.length).keys()].map(i => k.style[i]))]);
  /* phase 4, outils animés : les tracés des couvertures (cc-m-w, cc-m-w2, P4-12, qa/p4-outils-check.mjs) animent aussi stroke-dashoffset (contrôle adapté) */
  ok(KF.length && KF.every(([n, p]) => p.every(x => /^(transform|opacity)$/.test(x) || (/^cc-m-w2?$/.test(n) && x === 'stroke-dashoffset'))) && !/infinite/.test(LIRE) && !/transition:[^;]*\b\d+m?s\b/.test(LIRE.replace(/var\(--d-[a-z]+\)/g, '')), `9 mouvement : keyframes en transform / opacity, tracés des couvertures en stroke-dashoffset (${KF.map(k => k[0]).join(', ')}), durées des jetons, aucune animation infinie`);
  ok(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*\.cc-lecture::after \{ animation: none;[\s\S]*transition: none;/.test(LIRE) && /animation-timeline: scroll\(root block\)/.test(LIRE) && /@supports \(animation-timeline: scroll\(\)\)/.test(LIRE),
    '9 progression de lecture en CSS seul (absente si le navigateur ne sait pas) ; tout mouvement coupé sous prefers-reduced-motion');
  const cible = ['.cc-ar__toc > summary', '.qz-o', '.cc-az :is(a, .cc-az__vide)', '.pc-res a', '.pc-check', '.c-gl-x', '.mm-more a', '.c-ar-pg a', '.cc-pc__res a'].filter(s => !new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\{[^}]*(min-block-size|block-size): var\\(--cible\\)').test(LIRE));
  ok(!cible.length, `9 cibles de 44 px (var(--cible)) : sommaire, réponses du quiz, index A–Z, ressources, cases du parcours, fermeture de bulle, liens ${cible.join(', ')}`);
  ok(/@media \(min-width: 1200px\)[\s\S]*has-toc \{ grid-template-columns: minmax\(0, var\(--w-texte\)\) var\(--w-toc\)/.test(LIRE) && /@media \(min-width: 1280px\)[\s\S]*has-arbre\.has-toc \{ grid-template-columns: var\(--w-toc\) minmax\(0, var\(--w-texte\)\) var\(--w-toc\)/.test(LIRE) && /@media \(max-width: 479px\)/.test(LIRE) && /@media \(min-width: 768px\)[\s\S]*cc-ar__tete-in \{ grid-template-columns/.test(LIRE),
    '9 responsive : une colonne sur mobile, couverture d\'en-tête dès 768 px, sommaire en colonne dès 1200 px, trois colonnes en dossier dès 1280 px, vignettes masquées sous 480 px');
}

/* ====================================================================== 10. poids */
function opener(dir) {
  const H = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), gz = f => zlib.gzipSync(fs.readFileSync(path.join(dir, f)), { level: 9 }).length;
  const css = [...H.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
  const T = [...H.matchAll(/<script src="([^"?]+)[^>]*>/g)].map(m => m[0]);
  const start = T.filter(t => !/text\/x-lazy/.test(t)).map(t => /src="([^"?]+)/.exec(t)[1]);
  const base = gz('index.html') + [...css, ...start].reduce((t, f) => t + gz(f), 0);
  const fits = (rs, h) => rs.split(/\s+/).some(x => x.endsWith('*') ? h.startsWith(x.slice(0, -1)) : x === h);
  return (h, l) => { let k = base; const seen = new Set();
    for (const t of T) {
      if (!/text\/x-lazy/.test(t)) continue;
      const rs = (/data-routes="([^"]*)"/.exec(t) || [])[1], af = (/data-after="([^"]*)"/.exec(t) || [])[1], dl = (/data-lang="([^"]*)"/.exec(t) || [])[1];
      if (!((rs && fits(rs, h)) || (af && fits(af, h))) || (dl && dl !== l)) continue;
      k += gz(/src="([^"?]+)/.exec(t)[1]);
      for (const c of ((/data-css="([^"]*)"/.exec(t) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); k += gz(c); }
    }
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'v3-contenus-')); execFileSync('bash', ['-c', `git -C "$1" archive ${BASE} | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); } catch { before = null; }
  if (!before) note(`10 ${BASE} indisponible dans l'historique : poids non comparés`);
  else {
    const after = opener(ROOT), heavier = [], AUD = [...new Set([...rd('docs/redesign/AUDIT-V3.md').matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]))].filter(r => r !== 'kit');
    for (const r of AUD) for (const l of ['fr', 'en']) { const b = before(r, l), a = after(r, l); if (a > b) heavier.push(`${r} ${l} +${a - b}`); }
    ok(AUD.length === 66 && !heavier.length, `10 aucune des ${AUD.length} routes plus lourde à l'ouverture qu'à ${BASE} (FR et EN, gzip 9, modules data-after et feuilles comptés) ${heavier.slice(0, 6).join(', ')}`);
    const P = ['accueil', 'comprendre', 'articles', 'article-reperer-phishing', 'article-cycle-vulnerabilites', 'fiches', 'fiche-compte-pirate', 'glossaire', 'debuter', 'aide'];
    for (const r of P) note(`10 ${r} : ${['fr', 'en'].map(l => `${l.toUpperCase()} ${before(r, l)} → ${after(r, l)} (${after(r, l) - before(r, l)})`).join(' ; ')}`);
    ok(['fr', 'en'].every(l => before('article-reperer-phishing', l) - after('article-reperer-phishing', l) > 20000), `10 page d'article nettement plus légère : FR ${before('article-reperer-phishing', 'fr')} → ${after('article-reperer-phishing', 'fr')}, EN ${before('article-reperer-phishing', 'en')} → ${after('article-reperer-phishing', 'en')}`);
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. pages statiques */
{
  const bad = [];
  for (const l of ['fr', 'en']) for (const p of ['articles', 'article-reperer-phishing', 'article-cycle-vulnerabilites', 'fiches', 'fiche-compte-pirate', 'glossaire', 'debuter']) {
    const f = path.join(ROOT, l, p, 'index.html'); if (!fs.existsSync(f)) { bad.push(`${l}/${p} absente`); continue; }
    const H = fs.readFileSync(f, 'utf8'), D = new JSDOM(H).window.document, M = D.querySelector('main');
    const scripts = [...D.querySelectorAll('script')].filter(s => s.getAttribute('type') !== 'application/ld+json' && !/theme\.js/.test(s.getAttribute('src') || ''));
    if (!/v3\/lire\.css/.test(H) || /v2\/(lire|article|fiche)\.css|pro\.css/.test(H)) bad.push(`${l}/${p} feuilles`);
    if (scripts.length || M.querySelector('button, input, select, textarea, form, .qz, .cc-lecture')) bad.push(`${l}/${p} script ou contrôle`);
    if (D.querySelectorAll('main h1').length !== 1) bad.push(`${l}/${p} h1`);
    if (/^article-/.test(p) && !(M.querySelector('.c-ar-corps h2[id]') && M.querySelector('details.c-ar-toc a[href^="#s-"]') && M.querySelector('.cc-fiche'))) bad.push(`${l}/${p} article`);
    if (p === 'articles' && M.querySelectorAll('.cc-bib__lignes > li').length !== 16) bad.push(`${l}/${p} sommaire`);
    if (p === 'glossaire' && M.querySelectorAll('.gl-e').length !== 65) bad.push(`${l}/${p} termes`);
    if (p === 'debuter' && M.querySelectorAll('.pc-step').length !== 8) bad.push(`${l}/${p} étapes`);
  }
  ok(!bad.length, `11 pages statiques FR et EN (bibliothèque, article d'introduction, dossier, feuillets, fiche, glossaire, parcours) : lisibles sans JS, v3/lire.css, un h1, ni script ni contrôle ${bad.join(', ')}`);
}

/* ====================================================================== 12. erreurs, réseau, mots interdits, stockage */
{
  const B = await boot('fr', 'accueil'), routes = ['articles', 'fiches', 'fiche-assistant-ia', 'glossaire', 'debuter', 'article-prompt-injection-ia', 'aide', 'comprendre'];
  for (const r of routes) await B.go(r);
  const keys = Object.keys(B.w.localStorage).filter(k => !KEYS0.has(k));
  ok(!keys.length, `12 aucune clé de stockage nouvelle ${keys.join(', ')}`);
  ok(!B.net.some(u => !u.startsWith('local ')), `12 aucune requête hors du site ${B.net.filter(u => !u.startsWith('local ')).slice(0, 3).join(', ')}`);
  ALL_ERR.push(...B.errors.map(e => `fr/parcours-routes ${e}`));
  B.w.close();
  const FILES = ['v3/lire.css', 'v3/bibliotheque.js', 'article.js', 'memo.js', 'glossaire.js', 'parcours.js'];
  const hit = FILES.filter(f => /\bAYS\b|(\d+[,.]\d{2}\s*(\$|€))|\btarifs?\b|\bprix\b|\bprices?\b|\bdevis\b|\bemployeur\b|\bemployer\b|\bmes services\b|\bmy services\b/i.test(rd(f)));
  ok(!hit.length, `12 ni « AYS », ni prix, ni service, ni employeur dans les fichiers du lot ${hit.join(', ')}`);
  /* hors ligne : le service worker garde un corps d'article dès sa première lecture ; s'il manque, l'article le dit au lieu d'afficher une page vide */
  const arj = rd('article.js');
  ok(/a\.corps \? html : `<p class="cc-ar__hors-ligne" role="status">/.test(arj) && (arj.match(/\boff:'[^']{40,}'/g) || []).length === 2 && /\.cc-ar__hors-ligne\s*\{/.test(rd('v3/lire.css')), '12 corps absent (hors ligne, jamais lu) : message clair FR et EN au lieu d’un article vide');
}
ok(!ALL_ERR.length, `12 aucune erreur JS ${ALL_ERR.slice(0, 4).join(' | ')}`);

console.log(fail ? `\n✗ ${fail} contrôle(s) en échec` : '\n✓ TOUT OK');
process.exit(fail ? 1 : 0);
