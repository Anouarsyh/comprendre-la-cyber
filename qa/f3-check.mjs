/* Contrôle du lot F3 de la refonte (étiquetage et catalogues : fiches descriptives, catalogues Lire, Outils et Jeux, aperçus des
   Lot 3 de la V3 (V3-10) : barre latérale et « Sujet » supprimés (le filtre par thème reste dans les catalogues, même clé
   cyber-nav) ; contrastes calculés sur les jetons V3 par qa/v3-env.mjs (Comprendre et Pratiquer au lieu du violet et de la sarcelle).
   outils, liens croisés par thème).
   Usage : node qa/f3-check.mjs <dossier du site>
   Rendu comme dans un vrai navigateur (jsdom, fichiers lus sur disque, balises « text/x-lazy » chargées à la demande), hors ligne.
   1. index.html : v2/fiches.js avant v2/nav.js, parts FR / EN des fiches (data-lang), v2/catalogue.js et sa feuille, outil-risques.js
      et data-pratique.js à la demande ; glossaire.js plus chargé sur #articles ; ?v=202612240700 partout (index.html, 404.html)
   2. fiches : chaque contenu (articles, fiches mémo, outils, jeux pédagogiques et de détente) en a une, aucune fiche orpheline ;
      format conforme à sa rubrique, thème parmi les 6, niveau 1 à 3, durée (articles et fiches : calculée sur le texte affiché,
      mots ÷ 220, même calcul en FR et EN, et identique à la page de l'article ; outils et jeux : estimation « environ ») ;
      mots-clés FR et EN ; résultat obtenu FR et EN pour les 10 outils ; titres des fiches mémo identiques à memo.js
   3. chaque thème a au moins 3 contenus (hors thème d'appoint « ap », réservé aux jeux de détente)
   4. catalogues FR et EN (#articles, #fiches, #outils, #jeux) : toutes les entrées, carte unique (puce de format, titre seul lien,
      une phrase, thème · niveau · durée), « Solo » sur les jeux, aperçu sur les outils ; jeux pédagogiques d'abord, « Pause détente »
      repliée ensuite ; onglets de Lire (Articles, Fiches mémo, Glossaire) avec aria-current, aussi sur #glossaire
   5. filtres : Tous + 6 thèmes en boutons aria-pressed (un seul enfoncé) dans un groupe nommé, compteurs justes, annonce role=status ;
      un clic filtre la liste sans redessiner la page (focus gardé), synchronisé avec le « Sujet » de la barre latérale dans les deux
      sens et d'un catalogue à l'autre (cyber-nav) ; recherche locale ; états vides (thème sans contenu : contenus du même thème dans
      d'autres formats et « Voir tout » ; recherche sans résultat : « Effacer la recherche », focus rendu au champ)
   6. liens croisés de chaque article, outil et jeu (FR et EN) : 3 au plus, jamais hors thème, jamais un contenu « ap », formats
      différents autant que le thème le permet ; table REL tenue à la main supprimée
   7. aperçus : 10 images (une par outil), SVG valides de moins de 8 Ko, chargées en différé, texte alternatif FR et EN décrivant le
      résultat ; aucune sur l'accueil
   8. pages statiques fr/ et en/ (catalogues) : lisibles sans JavaScript (ni bouton, ni champ, ni script de page), thème · niveau ·
      durée sur chaque carte, feuille des catalogues liée ; sommaire avec ces repères
   9. accessibilité : cibles de 44 px (puces, onglets, boutons, lignes), contrastes AA des catalogues (clair, sombre ; violet, sarcelle)
   10. poids (gzip niveau 9 des fichiers chargés au premier affichage, méthode de qa/f2-check.mjs) : aucune page plus lourde que sur
       348bb8f (lot F2) : accueil, #articles, #fiches, #glossaire, #outils, #jeux, un article, des outils et des jeux, FR et EN
   11. aucune erreur JS ni requête hors du site sur 31 routes (ordinateur et mobile)
   12. CSP inchangée, aucune clé de stockage nouvelle, ni « AYS », ni prix, ni service dans les fichiers du lot
   NE MESURE PAS : le rendu réel (mise en page, images, polices), un lecteur d'écran, un vrai téléphone. */
import { ROOT } from './site.mjs';
import { v2Env } from './v3-env.mjs';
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
const THEMES = ['comptes', 'arnaques', 'failles', 'reseaux', 'risques', 'ia'];
const VER = (/\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] /* lot 3 de la V3 (V3-10) : version lue dans index.html */; /* lot F3b, puis F4, F5, F6 et F7 : nouvelle version */

/* ====================================================================== banc : jsdom + chargeur de fichiers (comme qa/f2-check.mjs) */
const ORIGIN = 'https://site.test/';
async function boot(lang, hash, { wide = true, store = {} } = {}) {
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
const nav = w => { try { return JSON.parse(w.localStorage.getItem('cyber-nav')); } catch { return null; } };
const click = (w, el) => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));

/* ====================================================================== 1. index.html */
const idx = rd('index.html');
const tagOf = f => (new RegExp(`<script src="${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=\\d+"[^>]*></script>`).exec(idx) || [''])[0];
{
  const at = f => idx.indexOf(`<script src="${f}?`);
  const fi = tagOf('v2/fiches.js'), cat = tagOf('v2/catalogue.js');
  /* lot 3 de la V3 : v2/nav.js (barre latérale) supprimé ; v2/fiches.js reste à la demande sur les rubriques et avec la palette */
  ok(/type="text\/x-lazy"/.test(fi) && /data-need="palette"/.test(fi) && /data-ready="CY\.FICHE"/.test(fi) && !tagOf('v2/nav.js') && /\barticles\b/.test((/data-routes="([^"]*)"/.exec(fi) || [])[1] || ''),
    '1 v2/fiches.js à la demande (rubriques et palette) ; plus de v2/nav.js');
  ok(['fr', 'en'].every(l => { const t = tagOf(`v2/fiches-${l}.js`); return /type="text\/x-lazy"/.test(t) && new RegExp(`data-lang="${l}"`).test(t) && /data-need="palette"/.test(t) && /data-routes="outils jeux jeux-pedagogiques jeux-detente"/.test(t); }) /* lot 5 de la V3 : #articles et #fiches passent à v3/bibliotheque.js */,
    '1 parts FR et EN des fiches (mots-clés, résultats, textes des catalogues) : seulement dans la langue affichée, avec les catalogues et la palette');
  ok(/type="text\/x-lazy"/.test(cat) && /data-routes="outils jeux jeux-pedagogiques jeux-detente"/.test(cat) /* lot 5 de la V3 */ && /data-css="(?:v2\/tokens\.css v2\/coque\.css )?v2\/catalogue\.css"/.test(cat) /* lot 4 de la V3 : couches v2 chargées avec le module */, '1 v2/catalogue.js et v2/catalogue.css à la demande, sur les 6 routes des catalogues');
  /* lot F6 : l'outil Vulnérabilités refait n'utilise plus CYCLE ni BACKLOG : data-pratique.js ne sert plus qu'aux deux jeux ;
     lot F7 : les emails de Phishing sont dans game-phish-fr.js, data-pratique.js ne sert plus qu'à la chaîne d'attaque */
  ok(/data-routes="outil-risques"/.test(tagOf('outil-risques.js')) && /data-routes="(outil-vulns )?(jeu-phishing )?jeu-attaque" data-lang="fr"/.test(tagOf('data-pratique.js')), '1 registre des risques (outil-risques.js) et données des pages de pratique (data-pratique.js) sortis du chargement de chaque visite');
  ok(/data-routes="glossaire article-\*"/.test(tagOf('glossaire.js')), '1 glossaire.js n\'est plus chargé sur #articles (l\'onglet « Glossaire » remplace le bandeau)');
  const vs = h => [...h.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
  ok(vs(idx).length > 60 && vs(idx).every(v => v === VER) && vs(rd('404.html')).length > 0 && vs(rd('404.html')).every(v => v === VER), `1 ?v=${VER} partout dans index.html (${vs(idx).length}) et 404.html (${vs(rd('404.html')).length})`);
  ok(!/<script>(?!<\/script>)/.test(idx) && !/<script(?![^>]*\bsrc=)[^>]*>[^<]/.test(idx.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')), '1 aucun script en ligne');
}

/* ====================================================================== 2 et 3. fiches */
const DATA = {};
for (const lang of ['fr', 'en']) {
  /* lot 5 de la V3 : parts FR / EN des fiches (mots-clés) chargées avec #outils (plus avec #articles) ; corps des articles chargés par la palette */
  const B = await boot(lang, 'outils');
  const { w } = B, CY = w.CY;
  await B.go('fiches');      /* memo.js : durée des fiches mémo */
  await w.CYLazy.need('palette');
  const D = w.eval(`({ art: CY.D().ARTICLES.map(a => 'article-' + a.slug), memo: CY.MEMO.ids(), tools: CY.t('tools').map(x => x[0]), edu: CY.t('games').map(x => x[0]), fun: CY.t('fun').map(x => x[0]) })`);
  const all = [...D.art, ...D.memo, ...D.tools, ...D.edu, ...D.fun], want = id => D.art.includes(id) ? 'a' : D.memo.includes(id) ? 'f' : D.tools.includes(id) ? 'o' : D.edu.includes(id) ? 'p' : 'd';
  const F = Object.fromEntries(CY.FICHES.map(id => [id, CY.FICHE(id)]));
  DATA[lang] = { D, all, F };
  ok(all.length >= 48 && all.every(id => F[id]) && CY.FICHES.every(id => all.includes(id)), `2 ${lang} une fiche par contenu : ${all.length} contenus (${D.art.length} articles, ${D.memo.length} fiches mémo, ${D.tools.length} outils, ${D.edu.length} + ${D.fun.length} jeux), aucune fiche orpheline`);
  const bad = all.filter(id => { const f = F[id]; return !f || f.f !== want(id) || !THEMES.includes(f.th) || ![1, 2, 3].includes(f.lv) || !f.k || ![rd('v2/fiches-fr.js'), rd('v2/fiches-en.js')].every(src => new RegExp(`\n    '${id}':'[^']{3,}'`).test(src.slice(src.indexOf('fKw:'), src.indexOf('fRes:')))); });
  ok(!bad.length, `2 ${lang} format conforme à la rubrique, thème parmi les 6, niveau 1 à 3, mots-clés FR et EN (v2/fiches-fr.js, v2/fiches-en.js) ${bad.join(' ')}`);
  ok(D.tools.every(id => F[id].r && CY.UI[lang].fRes[id] && [rd('v2/fiches-fr.js'), rd('v2/fiches-en.js')].every(src => src.slice(src.indexOf('fRes:')).includes(`'${id}':'`))) && D.tools.length === 12, `2 ${lang} résultat obtenu pour les 12 outils (lot F6 : + hygiène, récupération) (${F['outil-vulns'].r} ; ${F['outil-entetes'].r})`);
  /* durées : articles et fiches mémo sur le texte affiché, mots ÷ 220 ; outils et jeux : estimation affichée « environ » */
  const words = s => String(s).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length, rm = n => Math.max(1, Math.round(n / 220));
  const durBad = [];
  for (const id of all) {
    const m = CY.minOf(id), f = F[id];
    if (!m || !(m.n > 0)) { durBad.push(id + ' sans durée'); continue; }
    if (f.f === 'a') { const a = CY.D().ARTICLES.find(x => 'article-' + x.slug === id); if (m.about || m.n !== rm(words(a.corps))) durBad.push(id); }
    else if (f.f === 'f') { const s = CY.MEMO.sheet(id), n = rm(words([s.t, s.sub, s.intro, ...s.blocks.map(b => b[0] + ' ' + b[1].join(' ')), s.key].join(' '))); if (m.about || m.n !== n) durBad.push(id); }
    else if (!m.about || f.min !== m.n || !(lang === 'fr' ? /^environ \d+ min$/ : /^about \d+ min$/).test(CY.durTxt(id))) durBad.push(id);
  }
  ok(!durBad.length, `2 ${lang} durées : articles et fiches mémo sur le texte affiché (mots ÷ 220), outils et jeux en estimation « ${CY.durTxt('outil-vulns')} » ${durBad.join(' ')}`);
  /* même chiffre sur la page de l'article (article.js) que sur sa carte */
  await B.go('article-reperer-phishing'); await sleep(80);
  const rt = txt(B.$('#main .art-rt')), n0 = CY.minOf('article-reperer-phishing').n;
  ok(new RegExp(`^${n0} `).test(rt), `2 ${lang} durée de l'article identique sur sa page (« ${rt} ») et sur sa carte (${CY.durTxt('article-reperer-phishing')})`);
  ok(D.memo.every(id => F[id].t === CY.MEMO.sheet(id).t && F[id].d === CY.MEMO.sheet(id).sub), `2 ${lang} titres et sous-titres des fiches mémo de v2/fiches.js identiques à memo.js`);
  ok(Object.values(F).filter(f => f.ap).every(f => f.f === 'd'), `2 ${lang} thème d'appoint (« ap ») réservé aux jeux de détente : ${Object.values(F).filter(f => f.ap).map(f => f.id).join(', ')}`);
  B.w.close();
}
{
  const F = DATA.fr.F, count = k => Object.values(F).filter(f => f.th === k && !f.ap).length;
  ok(THEMES.every(k => count(k) >= 3), `3 chaque thème a au moins 3 contenus : ${THEMES.map(k => `${k} ${count(k)}`).join(', ')}`);
  ok(JSON.stringify(Object.values(DATA.fr.F).map(f => [f.id, f.f, f.th, f.lv, f.min])) === JSON.stringify(Object.values(DATA.en.F).map(f => [f.id, f.f, f.th, f.lv, f.min])), '3 fiches identiques en FR et en EN (format, thème, niveau, durée estimée)');
}

/* ====================================================================== 4 et 5. catalogues et filtres */
/* lot 5 de la V3 : #articles et #fiches deviennent la bibliothèque et les feuillets (v3/bibliotheque.js), contrôlés par qa/v3-contenus-check.mjs (section 5) */
const CATS = { outils: ['o'], jeux: ['p', 'd'] }, FMTS = { articles: ['a'], fiches: ['f'], ...CATS };
for (const lang of ['fr', 'en']) {
  const { D, F } = DATA[lang];
  const B = await boot(lang, 'outils');
  const { w, d, $, $$ } = B, CY = w.CY, TH = CY.t('TH');
  for (const p of Object.keys(CATS)) {
    await B.go(p);
    const ids = Object.values(F).filter(f => CATS[p].includes(f.f)).map(f => f.id);
    const items = $$('#main .c-cat-card, #main .c-cat-row'), hrefs = items.map(li => li.querySelector('.c-cat-t a').getAttribute('href').slice(1));
    ok(items.length === ids.length && ids.every(id => hrefs.includes(id)), `4 ${lang} #${p} : ${items.length} entrées, toutes celles des données`);
    const cardBad = items.filter(li => {
      const id = li.querySelector('.c-cat-t a').getAttribute('href').slice(1), f = F[id], m = li.querySelector('.c-cat-m');
      const row = li.matches('.c-cat-row'), fmt = txt(li.querySelector('.c-cat-fmt'));
      return li.querySelectorAll('a').length !== 1 || !txt(li.querySelector('.c-cat-d')) || !m || !txt(m).includes(TH[f.th]) || !txt(m).includes(CY.LV(f.lv)) || !txt(m).includes(CY.durTxt(id).replace(/\s+/g, ' '))
        || (!row && fmt !== CY.FMT(id)) || (/[pd]/.test(f.f) && !li.querySelector('.c-cat-solo')) || (f.f === 'o') !== !!li.querySelector('.c-cat-pv img');
    }).map(li => li.querySelector('a').getAttribute('href'));
    ok(!cardBad.length, `4 ${lang} #${p} : carte unique (puce « ${txt($('#main .c-cat-fmt'))} », titre seul lien, une phrase, thème · niveau · durée${p === 'jeux' ? ', « Solo »' : p === 'outils' ? ', aperçu' : ''}) ${cardBad.join(' ')}`);
    const lv = $$('#main h1, #main h2, #main h3').map(h => +h.tagName[1]);
    ok($$('#main h1').length === 1 && lv.every((v, i) => i === 0 || v <= lv[i - 1] + 1) && txt($('#main .crumbs')), `4 ${lang} #${p} : un seul h1, titres sans saut, fil d'Ariane`);
    if (p === 'articles' || p === 'fiches') ok($$('#main .c-tabl a').map(a => a.getAttribute('href')).join() === '#articles,#fiches,#glossaire' && $(`#main .c-tabl a[href="#${p}"]`).getAttribute('aria-current') === 'page' && $$('#main .c-tabl [aria-current]').length === 1, `4 ${lang} #${p} : onglets de Lire, page ouverte en aria-current`);
    if (p === 'outils') ok(items.every(li => { const im = li.querySelector('img'); return im.getAttribute('loading') === 'lazy' && /^images\/resultat\/outil-[a-z0-9-]+\.svg$/.test(im.getAttribute('src')) && im.getAttribute('alt').length > 60 && txt(li.querySelector('.c-cat-res')); }), `4 ${lang} #outils : aperçu en différé, texte alternatif (« ${$('#main .c-cat-pv img').getAttribute('alt').slice(0, 70)}… »), résultat obtenu`);
    if (p === 'jeux') {
      const edu = $('#main #g-edu'), fun = $('#main #g-fun');
      ok(edu && fun && fun.localName === 'details' && !fun.open && edu.compareDocumentPosition(fun) & 4 && edu.querySelectorAll('.c-cat-card').length === D.edu.length && fun.querySelectorAll('.c-cat-row').length === D.fun.length, `4 ${lang} #jeux : ${D.edu.length} jeux pédagogiques d'abord, puis « ${txt(fun.querySelector('summary'))} » repliée (${D.fun.length} lignes)`);
    }
    /* 5. filtres */
    const grp = $('#main .c-cat-chips[role="group"][aria-label]'), chips = grp ? [...grp.querySelectorAll('button[aria-pressed]')] : [];
    const n = k => ids.filter(id => k === 'all' || F[id].th === k).length;
    /* lot F3b : seuls les thèmes présents dans ce catalogue ont un bouton (qa/f3b-check.mjs) */
    const present = THEMES.filter(x => n(x) > 0);
    ok(chips.length === 1 + present.length && chips.filter(b => b.getAttribute('aria-pressed') === 'true').length === 1 && chips.map(b => b.dataset.th).join() === ['all', ...present].join() && chips.every(b => +txt(b.querySelector('.c-cat-c')) === n(b.dataset.th)), `5 ${lang} #${p} : Tous + ${present.length} thèmes présents, un seul enfoncé, compteurs justes (${chips.map(b => txt(b.querySelector('.c-cat-c'))).join(' ')})`);
    const st = $('#main .c-cat-n[role="status"]'), k = THEMES.find(x => n(x) > 0 && n(x) < ids.length);
    const ch = chips.find(b => b.dataset.th === k), mainEl = $('#main .c-cat');
    ch.focus(); click(w, ch); await sleep(30);
    const shown = $$('#main .c-cat-card, #main .c-cat-row').map(li => li.querySelector('a').getAttribute('href').slice(1));
    ok(shown.length === n(k) && shown.every(id => F[id].th === k) && ch.getAttribute('aria-pressed') === 'true' && $('#main .c-cat') === mainEl && d.activeElement === ch && txt(st).includes(String(n(k))) && txt(st).includes(TH[k]),
      `5 ${lang} #${p} : thème « ${TH[k]} » → ${shown.length} entrées du thème, liste seule redessinée (focus gardé), annonce « ${txt(st)} »`);
    ok(nav(w).sj === k, `5 ${lang} #${p} : thème mémorisé (cyber-nav ; le « Sujet » de la barre latérale est supprimé au lot 3 de la V3)`);
    click(w, chips[0]); await sleep(30);
  }
  /* d'un catalogue à l'autre, et dans l'autre sens (Sujet → catalogue) */
  await B.go('outils'); click(w, $('#main .c-cat-chip[data-th="arnaques"]')); await sleep(30);
  await B.go('jeux');
  ok($('#main .c-cat-chip[data-th="arnaques"]').getAttribute('aria-pressed') === 'true' && $$('#main .c-cat-card, #main .c-cat-row').every(li => F[li.querySelector('a').getAttribute('href').slice(1)].th === 'arnaques'), `5 ${lang} le thème choisi suit d'un catalogue à l'autre (#outils → #jeux)`);
  /* lot 3 de la V3 : réglage changé ailleurs (autre onglet, autre catalogue) : même clé, même événement « cy-sujet » */
  const setSj = k => { w.localStorage.setItem('cyber-nav', JSON.stringify({ v: 1, sj: k })); d.dispatchEvent(new w.CustomEvent('cy-sujet')); };
  setSj('failles'); await sleep(30);
  ok($('#main .c-cat-chip[data-th="failles"]').getAttribute('aria-pressed') === 'true' && $$('#main .c-cat-card, #main .c-cat-row').length === Object.values(F).filter(f => /[pd]/.test(f.f) && f.th === 'failles').length, `5 ${lang} réglage changé (cyber-nav, « cy-sujet ») → le catalogue ouvert suit`);
  /* état vide : un thème sans outil */
  await B.go('outils');
  const empty = THEMES.find(x => !D.tools.some(id => F[id].th === x));
  if (empty) {
    /* lot F3b : plus de bouton pour un thème absent ; on le choisit dans le « Sujet » ; l'état vide mène aux autres catalogues */
    setSj(empty); await sleep(30);
    const E = $('#main .c-cat-empty'), links = E ? [...E.querySelectorAll('a')].map(a => a.getAttribute('href').slice(1)) : [];
    ok(E && links.length > 0 && links.every(c => ['articles', 'fiches', 'jeux'].includes(c) && Object.values(F).some(f => f.th === empty && !f.ap && FMTS[c].includes(f.f))) && E.querySelector('button[data-x="th"]') && /^(Aucun outil|No tools)/.test(txt($('#main .c-cat-n'))), `5 ${lang} #outils, thème « ${TH[empty]} » sans outil : état vide, ${links.length} autres catalogues qui en ont (${links.join(', ')}), « ${txt(E && E.querySelector('button'))} »`);
    click(w, E.querySelector('button')); await sleep(30);
    ok($('#main .c-cat-chip[data-th="all"]').getAttribute('aria-pressed') === 'true' && d.activeElement === $('#main .c-cat-chip[data-th="all"]') && $$('#main .c-cat-card').length === D.tools.length, `5 ${lang} « Voir tout » : tous les outils, focus sur « ${txt($('#main .c-cat-chip[data-th="all"]'))} »`);
  } else note(`5 ${lang} chaque thème a un outil : pas d'état vide de thème à contrôler sur #outils`);
  /* recherche locale */
  const inp = $('#main .c-cat-q input'), q = async v => { inp.value = v; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(30); };
  ok(inp && inp.type === 'search' && txt(inp.closest('label')), `5 ${lang} champ de recherche étiqueté (« ${txt(inp.closest('label'))} »)`);
  await q('cvss');
  ok($$('#main .c-cat-card').map(li => li.querySelector('a').getAttribute('href')).join() === '#outil-vulns', `5 ${lang} recherche « cvss » → l'outil Vulnérabilités seul (mots-clés de la fiche)`);
  await q('zzqx');
  const E2 = $('#main .c-cat-empty');
  ok(E2 && E2.querySelector('button[data-x="q"]') && !$$('#main .c-cat-card').length, `5 ${lang} recherche sans résultat : état vide et « ${txt(E2 && E2.querySelector('button'))} »`);
  click(w, E2.querySelector('button')); await sleep(30);
  ok(inp.value === '' && d.activeElement === inp && $$('#main .c-cat-card').length === D.tools.length, `5 ${lang} « Effacer la recherche » : liste complète, focus rendu au champ`);
  /* changement de langue sur un catalogue : la part de l'autre langue arrive avant le nouvel affichage */
  if (lang === 'fr') {
    click(w, $('#lang button[data-l="en"]')); for (let i = 0; i < 40 && !(w.CY.LANG === 'en' && $('#main .c-cat') && !$('#main[aria-busy]')); i++) await sleep(50); await sleep(80);
    const im = $('#main .c-cat-pv img');
    ok(w.CY.LANG === 'en' && B.has('v2/fiches-en.js') && im && /^Example result/.test(im.getAttribute('alt')) && txt($('#main .c-cat-n')).startsWith(String($$('#main .c-cat-card').length)), `5 fr → en sur #outils : v2/fiches-en.js chargé, catalogue en anglais (« ${txt($('#main .c-cat-n'))} »)`);
    click(w, $('#lang button[data-l="fr"]')); for (let i = 0; i < 40 && w.CY.LANG !== 'fr'; i++) await sleep(50); await sleep(120);
  }
  /* onglets sur #glossaire */
  await B.go('glossaire');
  ok($('#main .c-tabl a[href="#glossaire"][aria-current="page"]') && $$('#main .c-tabl a').map(a => a.getAttribute('href')).join() === '#articles,#debuter,#fiches,#glossaire', `4 ${lang} #glossaire : sous-navigation de Comprendre (lot 5 de la V3 : + Parcours), Glossaire en aria-current`);
  ok(B.errors.length === 0 && !B.net.some(u => !u.startsWith('local ')), `5 ${lang} catalogues : aucune erreur JS, aucune requête hors du site ${B.errors.slice(0, 2).join(' | ')}`);
  B.w.close();
}

/* ====================================================================== 6. liens croisés */
{
  ok(!/\bconst REL\s*=/.test(rd('app.js')) && !/\bREL\[/.test(rd('app.js')), '6 table REL tenue à la main supprimée d\'app.js (liens calculés par CY.REL, v2/fiches.js)');
  for (const lang of ['fr', 'en']) {
    const { D, F } = DATA[lang];
    const B = await boot(lang, 'article-reperer-phishing');
    const pages = [...D.art, ...D.tools, ...D.edu, ...D.fun], bad = [], weak = [];
    let total = 0;
    for (const id of pages) {
      await B.go(id);
      /* lot F5 : les articles portent leurs contenus liés en cartes v2 (.c-ar-card, article.js) */
      const L = B.$$('#main section.related :is(a.rel-card, .c-ar-card .c-ar-ct a)').map(a => a.getAttribute('href').slice(1)); total += L.length;
      if (L.length > 3 || L.some(j => !F[j] || F[j].th !== F[id].th || F[j].ap || j === id)) bad.push(`${id} → ${L.join(',')}`);
      /* formats différents autant que possible : autant de formats distincts que le thème en offre (au plus 3) */
      const cand = Object.values(F).filter(f => f.id !== id && f.th === F[id].th && !f.ap), fm = new Set(cand.map(f => f.f));
      if (!F[id].ap && new Set(L.map(j => F[j].f)).size < Math.min(3, fm.size, L.length ? 3 : 0)) weak.push(id);
      if (F[id].ap && L.length) bad.push(`${id} (« ap ») → ${L.join(',')}`);
    }
    ok(!bad.length && total > 0, `6 ${lang} ${pages.length} pages, ${total} liens croisés : 3 au plus, tous du même thème, aucun contenu « ap » ${bad.slice(0, 3).join(' | ')}`);
    ok(!weak.length, `6 ${lang} formats différents autant que le thème le permet ${weak.join(' ')}`);
    await B.go('article-reperer-phishing');
    const RC = '#main .related :is(a.rel-card, .c-ar-card .c-ar-ct a)';
    ok(B.$$(RC).map(a => a.getAttribute('href')).join() === '#fiche-faux-message,#outil-radiographie,#jeu-phishing', `6 ${lang} exemple : « Repérer un phishing » → fiche, outil, jeu (${B.$$(RC).map(a => a.getAttribute('href')).join(' ')})`);
    ok(B.errors.length === 0, `6 ${lang} aucune erreur JS ${B.errors.slice(0, 2).join(' | ')}`);
    B.w.close();
  }
}

/* ====================================================================== 7. aperçus des outils */
{
  const tools = DATA.fr.D.tools, dir = path.join(ROOT, 'images/resultat');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const parse = f => { const doc = new JSDOM('').window; const x = new doc.DOMParser().parseFromString(fs.readFileSync(path.join(dir, f), 'utf8'), 'image/svg+xml'); return !x.querySelector('parsererror') && x.documentElement.localName === 'svg'; };
  const sizes = tools.map(id => fs.existsSync(path.join(dir, id + '.svg')) ? fs.statSync(path.join(dir, id + '.svg')).size : 1e9);
  ok(tools.length === 12 && files.length === 12 && tools.every(id => files.includes(id + '.svg')) && sizes.every(n => n < 8192) && files.every(parse), `7 12 aperçus SVG valides (lot F6 : + hygiène, récupération), un par outil, de moins de 8 Ko (${Math.min(...sizes)} à ${Math.max(...sizes)} o)`);
  ok(files.every(f => !/<script|on\w+=|href=|xlink|https?:/i.test(fs.readFileSync(path.join(dir, f), 'utf8').replace('xmlns="http://www.w3.org/2000/svg"', ''))), '7 aperçus sans script, sans lien ni ressource externe');
  const A = await boot('fr', 'accueil');
  ok(!A.$('#main img[src*="images/resultat/"]') && !A.has('v2/catalogue.js') && !A.has('v2/fiches-fr.js') && !A.net.some(u => /images\/resultat\//.test(u)), '7 accueil : ni aperçu ni code des catalogues chargé');
  A.w.close();
  for (const lang of ['fr', 'en']) {
    const B = await boot(lang, 'outils'), alt = B.w.CY.UI[lang].cAlt || {};
    ok(tools.every(id => (lang === 'fr' ? /^Exemple de résultat, données fictives : .{40,}$/ : /^Example result, fictional data: .{40,}$/).test(alt[id] || '') && B.$(`#main img[src="images/resultat/${id}.svg"]`).getAttribute('alt') === alt[id]),
      `7 ${lang} texte alternatif de chaque aperçu, qui décrit le résultat d'exemple (« ${(alt['outil-email'] || '').slice(0, 80)} »)`);
    B.w.close();
  }
}

/* ====================================================================== 8. pages statiques */
for (const lang of ['fr', 'en']) {
  const TH = Object.values(lang === 'fr' ? { a: 'Comptes et mots de passe', b: 'Arnaques et e-mails', c: 'Failles et sites web', d: 'Réseaux et appareils', e: 'Risques et gouvernance', f: 'IA' } : { a: 'Accounts and passwords', b: 'Scams and emails', c: 'Flaws and websites', d: 'Networks and devices', e: 'Risk and governance', f: 'AI' });
  for (const p of ['outils', 'jeux']) {   /* lot 5 de la V3 : articles/ et fiches/ statiques contrôlées par qa/v3-contenus-check.mjs (section 11) */
    const f = path.join(ROOT, lang, p, 'index.html'); if (!ok(fs.existsSync(f), `8 ${lang}/${p}/ existe`)) continue;
    const doc = new JSDOM(fs.readFileSync(f, 'utf8')).window.document, main = doc.querySelector('#main');
    const cards = [...main.querySelectorAll('.c-cat-card, .c-cat-row')];
    ok(main.querySelectorAll('h1').length === 1 && !main.querySelector('button, input, select, textarea, script, [role=status]') && !doc.querySelector('script:not([src*="theme.js"]):not([type="application/ld+json"])'), `8 ${lang}/${p}/ sans JavaScript : un h1, ni bouton, ni champ, ni script de page`);
    ok(cards.length >= 6 && cards.every(c => { const m = txt(c.querySelector('.c-cat-m')); return TH.some(t => m.includes(t)) && /min/.test(m) && c.querySelector('.c-cat-t a[href$="/"]'); }), `8 ${lang}/${p}/ : ${cards.length} cartes avec thème · niveau · durée, liens vers les pages statiques`);
    ok(doc.querySelector(`link[rel="stylesheet"][href="../../v2/catalogue.css?v=${VER}"]`), `8 ${lang}/${p}/ : v2/catalogue.css liée`);
    if (p === 'outils') ok(cards.every(c => { const im = c.querySelector('img'); return im && im.getAttribute('alt').length > 60 && im.getAttribute('src').startsWith('../../images/resultat/'); }), `8 ${lang}/outils/ : aperçus avec texte alternatif`);
    if (p === 'jeux') ok(main.querySelector('details#g-fun') && main.querySelector('#g-edu'), `8 ${lang}/jeux/ : jeux pédagogiques, puis « Pause détente » repliable sans script`);
  }
  const som = new JSDOM(fs.readFileSync(path.join(ROOT, lang, 'index.html'), 'utf8')).window.document;
  ok([...som.querySelectorAll('.rel-card')].filter(c => TH.some(t => txt(c).includes(t))).length >= 40, `8 ${lang}/ (sommaire) : thème · niveau · durée sur les cartes`);
}

/* ====================================================================== 9. accessibilité : cibles et contrastes */
{
  const CC = rd('v2/catalogue.css'), CQ = rd('v2/coque.css');
  const T = [['puces et boutons', CC, /\.v2 :is\(\.c-cat-chip, \.c-cat-btn\) \{[^}]*min-height: var\(--cible\)/], ['onglets de Lire', CQ, /\.v2 \.c-tabl a \{[^}]*min-height: var\(--cible\)/], ['lignes des jeux de détente', CC, /\.v2 \.c-cat-row \{[^}]*min-height: var\(--cible\)/],
    ['liens de l\'état vide', CC, /\.v2 \.c-cat-empty li a \{[^}]*min-height: var\(--cible\)/], ['repli « Pause détente »', CC, /\.v2 \.c-cat-fun > summary \{[^}]*min-height: var\(--cible\)/], ['champ de recherche', CC, /\.v2 \.c-cat-q input \{[^}]*min-height: var\(--h-ctl-lg\)/]];
  const miss = T.filter(([, s, re]) => !re.test(s)).map(x => x[0]);
  ok(!miss.length, `9 cibles d'au moins 44 px : puces, boutons, onglets, lignes, liens de l'état vide, repli, champ (48 px) ${miss.join(', ')}`);
  /* lot 3 de la V3 (V3-10) : v2/tokens.css et tokens.css sont des alias vers v3/tokens.css ; la table vient de qa/v3-env.mjs
     (univers Comprendre à la place du violet, Pratiquer à la place de la sarcelle) */
  const env = (th, sp) => v2Env(th, sp);
  const res = (E, v, n = 0) => v.replace(/var\(\s*(--[\w-]+)\s*\)/g, (m, k) => n > 20 ? m : res(E, E[k] || 'MANQUANT', n + 1));
  const col = s => { s = s.trim(); let m = /^#([0-9a-f]{6})$/i.exec(s); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1); m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+))?\s*\)$/i.exec(s); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const f = x => { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const oldBg = th => col(res(env(th, 'principal'), 'var(--background)'));   /* fond v1 : alias de --bg (lot 3 de la V3) */
  const all = [];
  for (const th of ['light', 'dark']) for (const sp of ['principal', 'pratique']) {
    const E = env(th, sp), C = n => col(res(E, `var(${n})`)), S = C('--surface');
    const pairs = [];
    for (const g of [['carte', S], ['page v2', C('--bg')], ['page (ancien fond)', oldBg(th)]]) { for (const f of ['--text', '--text-2', '--text-3']) pairs.push([f, g[0], g[1], 4.5]); pairs.push(['--accent', g[0] + ' (surtitre, onglet)', g[1], 4.5]); pairs.push(['--focus', g[0] + ' (focus)', g[1], 3]); pairs.push(['--line-field', g[0] + ' (bord des puces et du champ)', g[1], 3]); }
    pairs.push(['--accent', 'puce de format (fond doux)', over(C('--accent-soft'), S), 4.5]);
    pairs.push(['--bg', 'puce enfoncée', C('--text'), 4.5]);
    pairs.push(['--text-2', 'puce au survol', C('--bg-3'), 4.5]);
    pairs.push(['--text', 'bouton au survol', C('--bg-3'), 4.5]);
    for (const [f, where, g, min] of pairs) { const fc = C(f), r = ratio(fc[3] < 1 ? over(fc, g) : fc, g); all.push([r, min, `${th} ${sp} ${f} sur ${where}`]); }
  }
  const low = all.filter(([r, min]) => r < min);
  ok(!low.length, `9 contrastes AA des catalogues (${all.length} paires, clair et sombre, violet et sarcelle, sur la carte et la page) : pire ${Math.min(...all.map(x => x[0] / x[1])).toFixed(2)} × le minimum ${low.slice(0, 3).map(x => x[2] + ' ' + x[0].toFixed(2)).join(' | ')}`);
  ok(/:is\(\[data-theme="dark"\], \[data-theme="terminal"\]\) \.v2 \.c-cat-pv img \{ filter: invert/.test(CC), '9 aperçus inversés en thème sombre et Terminal (même lisibilité que l\'image claire)');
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
  return (h, l) => { let n = base - (h === 'accueil' ? 0 : AFT); const seen = new Set();
    for (const m of H.matchAll(/<script src="([^"?]+)[^>]*>/g)) { if (!/text\/x-lazy/.test(m[0])) continue; const rs = (/data-routes="([^"]*)"/.exec(m[0]) || [])[1], dl = (/data-lang="([^"]*)"/.exec(m[0]) || [])[1]; if (!rs || !fits(rs, h) || (dl && dl !== l)) continue;
      n += gz(m[1]); for (const c of ((/data-css="([^"]*)"/.exec(m[0]) || [])[1] || '').split(/\s+/).filter(Boolean)) if (!seen.has(c)) { seen.add(c); n += gz(c); } }
    return n + (l === 'en' ? gz('data-en.js') : 0); };
}
/* valeurs de 348bb8f mesurées par la même méthode, si l'historique git manque */
const FALLBACK = { accueil: [130330, 161661], articles: [134514, 165845], fiches: [138037, 169368], glossaire: [141013, 171763], outils: [127565, 158896], jeux: [127565, 158896], 'article-reperer-phishing': [184191, 214202], 'outil-vulns': [163127, 194458], 'outil-mdp': [144143, 175474], 'jeu-phishing': [144108, 175439], 'jeu-serpent': [137175, 168506] };
{
  let tmp = null, before = null;
  try { tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'f3-base-')); execFileSync('bash', ['-c', `git -C "$1" archive 348bb8f | tar -x -C "$2"`, '_', ROOT, tmp], { stdio: ['ignore', 'ignore', 'ignore'] }); before = opener(tmp); }
  catch { before = null; }
  if (!before) note('10 348bb8f indisponible dans l\'historique : valeurs notées');
  const after = opener(ROOT), heavier = [], line = [];
  const PAGES = ['accueil', 'articles', 'fiches', 'glossaire', 'outils', 'jeux', 'jeux-detente', 'article-reperer-phishing', 'article-passkeys-mfa', 'fiche-faux-message', 'outil-vulns', 'outil-mdp', 'outil-risques', 'outil-labo', 'jeu-phishing', 'jeu-attaque', 'jeu-serpent', 'debuter', 'aide'];
  for (const r of PAGES) for (const [i, l] of ['fr', 'en'].entries()) {
    const b = before ? before(r, l) : (FALLBACK[r] || [])[i]; if (b === undefined) continue;
    const a = after(r, l); if (a > b) heavier.push(`${r} ${l} +${a - b}`);
    if (l === 'fr' && ['accueil', 'articles', 'outils', 'jeux', 'article-reperer-phishing', 'outil-vulns'].includes(r)) line.push(`${r} ${b} → ${a}`);
  }
  ok(!heavier.length, `10 aucune page plus lourde qu'en 348bb8f à l'ouverture (gzip, FR et EN, ${PAGES.length} pages) : ${line.join(' ; ')} ${heavier.join(', ')}`);
  const gz = f => zlib.gzipSync(fs.readFileSync(path.join(ROOT, f)), { level: 9 }).length, img = fs.readdirSync(path.join(ROOT, 'images/resultat')).reduce((t, f) => t + gz('images/resultat/' + f), 0);
  note(`10 catalogues : v2/fiches.js ${gz('v2/fiches.js')} o, v2/fiches-fr.js ${gz('v2/fiches-fr.js')} o, v2/catalogue.js ${gz('v2/catalogue.js')} o, v2/catalogue.css ${gz('v2/catalogue.css')} o ; aperçus des 10 outils : ${img} o au total (images en différé, hors mesure, seulement sur #outils)`);
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
}

/* ====================================================================== 11. 31 routes sans erreur */
const ROUTES31 = ['accueil', 'debuter', 'articles', 'article-reperer-phishing', 'article-cycle-vulnerabilites', 'article-compte-pirate-premiere-heure', 'article-prompt-injection-ia', 'fiches', 'fiche-faux-message', 'fiche-sauvegardes',
  'glossaire', 'outils', 'outil-vulns', 'outil-mdp', 'outil-entetes', 'outil-email', 'outil-risques', 'outil-plan', 'outil-labo', 'jeux', 'jeux-pedagogiques', 'jeux-detente', 'jeu-phishing', 'jeu-attaque', 'jeu-triage', 'jeu-ia', 'jeu-serpent', 'jeu-cesar',
  'aide', 'a-propos', 'page-qui-n-existe-pas'];
for (const wide of [true, false]) {
  const B = await boot('fr', 'accueil', { wide });
  const bad = [];
  for (const r of ROUTES31) { await B.go(r); if (!B.$('#main h1') || B.$('#main .oops')) bad.push(r); }
  await B.go('outil-risques');
  const rk = B.$('#main #rf') && B.$('#main #heat .cell') && B.w.CY.riskMigrate;
  ok(ROUTES31.length === 31 && !bad.length && !B.errors.length && rk, `11 ${wide ? 'ordinateur' : 'mobile'} : 31 routes sans erreur JS ni page cassée ; registre des risques rendu depuis outil-risques.js ${[...bad, ...B.errors].slice(0, 4).join(' | ')}`);
  ok(!B.net.some(u => !u.startsWith('local ')), `11 ${wide ? 'ordinateur' : 'mobile'} : aucune requête hors du site`);
  B.w.close();
}

/* ====================================================================== 12. CSP, stockage, mots interdits */
{
  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self'; manifest-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
  ok(idx.includes(`content="${CSP}"`), '12 CSP de index.html inchangée');
  const NEWF = ['v2/fiches.js', 'v2/fiches-fr.js', 'v2/fiches-en.js', 'v2/catalogue.js', 'v2/catalogue.css', ...fs.readdirSync(path.join(ROOT, 'images/resultat')).map(f => 'images/resultat/' + f)];
  const keys = new Set(NEWF.filter(f => f.endsWith('.js')).flatMap(f => [...rd(f).matchAll(/['"`](cyber-[a-z0-9-]+)['"`]/g)].map(m => m[1])));
  ok([...keys].every(k => k === 'cyber-nav'), `12 aucune clé de stockage nouvelle (catalogues : cyber-nav seulement, déjà décrite) ${[...keys].join(' ')}`);
  const bad = NEWF.filter(f => /\bAYS\b|tarif|\bprix\b|€|\$\s?\d|\bservices?\b|\bpricing\b|\btracker|analytics/i.test(rd(f)));
  ok(!bad.length, `12 fichiers du lot sans « AYS », prix, service ni traceur ${bad.join(' ')}`);
}

console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK');
process.exit(fail ? 1 : 0);
