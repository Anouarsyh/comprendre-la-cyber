#!/usr/bin/env node
/* Pages statiques pour le référencement : une page par article, outil et jeu (FR et EN),
   un sommaire par langue, sitemap.xml et deux flux Atom.
   Le site reste une application à une seule page : ces fichiers en sont une copie lisible
   sans JavaScript, avec leur propre titre, description et aperçu pour les partages.

   Usage (depuis la racine du dépôt) :
     npm i --no-save jsdom        (une fois, hors du dépôt si vous préférez : JSDOM_FROM=/chemin/package.json)
     node tools/static/build.mjs
   À relancer après chaque changement de contenu. La sortie ne dépend que du contenu :
   relancer sans rien changer ne modifie aucun fichier. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(process.env.JSDOM_FROM || path.join(ROOT, 'package.json'));
const { JSDOM, VirtualConsole } = require('jsdom');

const BASE = 'https://anouarsyh.github.io/comprendre-la-cyber/';
const LANGS = ['fr', 'en'];
const OUT_DIRS = LANGS.map(l => path.join(ROOT, l));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const VER = (/\?v=(\d+)/.exec(html) || [])[1] || '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => { s = s.replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…'; };
/* lot 3 de la V3 : icônes de la barre du bas, reprises de l'application (Accueil, Comprendre, Pratiquer, recherche, Aide) */
const TABS = {};             // lang -> [icône] de la barre du bas
const AYSM = {};             // lang -> monogramme de signature (phase 2), repris de l'application

const T = {
  fr: { site: 'Comprendre la cyber', skip: 'Aller au contenu', nav: 'Rubriques', fLearn: 'Apprendre', fContent: 'Contenus', fSite: 'Le site', home: 'Accueil', articles: 'Articles', outils: 'Outils', jeux: 'Jeux', about: 'À propos', contact: 'Contact', gl: 'Glossaire', pc: 'Débuter', mm: 'Fiches mémo',
        langLbl: 'Langue', other: 'English version', all: 'Tous les contenus', allLead: 'Les articles, les outils et les jeux du site, avec un lien vers chacun. Les outils et les jeux fonctionnent dans votre navigateur.',
        openTool: 'Ouvrir l’outil', openGame: 'Jouer', toolNote: 'Cet outil est interactif\u00A0: il fonctionne dans votre navigateur, sans rien envoyer.', gameNote: 'Ce jeu est interactif\u00A0: il se joue dans votre navigateur.',
        read: 'Lire', open: 'Ouvrir', art: 'Article', tool: 'Outil', game: 'Jeu', legal: 'Mentions légales', privacy: 'Confidentialité', feed: 'Flux Atom des articles', fFeed: 'Flux des articles',
        note: 'Contenus personnels, à visée pédagogique. Les exemples cités sont fictifs.', base: 'Fait à la main, sans traceur ni cookie', full: 'Version interactive du site',
        nv: ['Débuter', 'Lire', 'Outils', 'Jeux', 'Aide'], tab: 'Navigation principale',
        u: ['Comprendre', 'Pratiquer'], uL: [['Articles et dossiers', 'Parcours', 'Fiches', 'Glossaire'], ['Outils', 'Divertissement', 'Jeux de réflexion', 'Labos']], bb: ['Accueil', 'Comprendre', 'Pratiquer', 'Jeux', 'Aide'], res: 'Ressources', aide: 'Aide : ça m’arrive maintenant', fAll: 'Tout le contenu', contactMe: 'Me contacter', top: 'Haut de page ↑' },
  en: { site: 'Understanding Cyber', skip: 'Skip to content', nav: 'Sections', fLearn: 'Learn', fContent: 'Content', fSite: 'The site', home: 'Home', articles: 'Articles', outils: 'Tools', jeux: 'Games', about: 'About', contact: 'Contact', gl: 'Glossary', pc: 'Start here', mm: 'Cheat sheets',
        langLbl: 'Language', other: 'Version française', all: 'All content', allLead: 'The site’s articles, tools and games, with a link to each one. The tools and games run in your browser.',
        openTool: 'Open the tool', openGame: 'Play', toolNote: 'This tool is interactive: it runs in your browser and sends nothing.', gameNote: 'This game is interactive: you play it in your browser.',
        read: 'Read', open: 'Open', art: 'Article', tool: 'Tool', game: 'Game', legal: 'Legal notice', privacy: 'Privacy', feed: 'Atom feed of the articles', fFeed: 'Article feed',
        note: 'Personal content, for learning purposes. All examples are fictional.', base: 'Handmade, no trackers, no cookies', full: 'Interactive version of the site',
        nv: ['Start here', 'Read', 'Tools', 'Games', 'Help'], tab: 'Main navigation',
        u: ['Understand', 'Practise'], uL: [['Articles and guides', 'Learning path', 'Cheat sheets', 'Glossary'], ['Tools', 'Just for fun', 'Thinking games', 'Labs']], bb: ['Home', 'Understand', 'Practise', 'Games', 'Help'], res: 'Resources', aide: 'Help: it’s happening to me now', fAll: 'All content', contactMe: 'Contact me', top: 'Back to top ↑' }
};

/* ---------- rendu de l'application dans jsdom, une fois par langue ---------- */
async function boot(lang) {
  const vc = new VirtualConsole();
  const errors = []; vc.on('jsdomError', e => { if (!/navigation|getContext/i.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g, ''), { runScripts: 'dangerously', url: BASE + '#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  /* Faux contexte 2D : les jeux sur canvas s'affichent sans rien dessiner. */
  const fakeCtx = canvas => new Proxy({ canvas }, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k === 'symbol' || k === 'then') return undefined;
      if (k === 'measureText') return s => ({ width: String(s).length * 7 });
      if (k === 'getImageData' || k === 'createImageData') return (x, y, a = 1, b = 1) => ({ width: a, height: b, data: new Uint8ClampedArray(Math.max(4, a * b * 4)) });
      if (/^create(Linear|Radial|Conic)Gradient$|^createPattern$/.test(k)) return () => ({ addColorStop() {} });
      if (k === 'getLineDash') return () => [];
      return () => {};
    },
    set(t, k, v) { t[k] = v; return true; }
  });
  w.HTMLCanvasElement.prototype.getContext = function (type) { return /^2d$/i.test(type) ? (this.__ctx ||= fakeCtx(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline'));
  w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} }; w.Element.prototype.scrollIntoView = function () {};
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  /* comme dans le navigateur, data-en.js (chargé à la demande) s'exécute après ui-text.js : sinon les ajouts anglais qui supposent UI_TEXT
     (Désamorcez la fraude) manquaient aux pages statiques anglaises (corrigé au lot 4 de la V3) */
  const srcs = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), en = srcs.indexOf('data-en.js');
  if (en >= 0 && srcs.indexOf('ui-text.js') > en) { srcs.splice(en, 1); srcs.splice(srcs.indexOf('ui-text.js') + 1, 0, 'data-en.js'); }
  for (const m of srcs.map(s => [, s])) {
    const sc = w.document.createElement('script');
    sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8');
    w.document.body.appendChild(sc);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  await sleep(200);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(60); };
  return { w, go, errors };
}

/* ---------- nettoyage d'un fragment rendu ---------- */
function clean(node, ctx) {
  const d = node.ownerDocument;
  node.querySelectorAll('.gl-term[data-gl]').forEach(b => { const a = d.createElement('a'); a.className = 'gl-term'; a.setAttribute('data-glst', b.getAttribute('data-gl')); a.textContent = b.textContent; b.replaceWith(a); });
  node.querySelectorAll('script, form, input, select, textarea, button, canvas, [role=status], [aria-live], .art-share, .qz, .vf, .po-up, .sh-url, .sg-priv').forEach(e => e.remove());
  node.querySelectorAll('[class]').forEach(e => {
    e.classList.remove('fade-up', 'rv', 'in', 'd1', 'd2', 'd3', 'd4');
    if (!e.getAttribute('class')) e.removeAttribute('class');
  });
  node.querySelectorAll('[style*="--i"]').forEach(e => e.removeAttribute('style'));
  node.querySelectorAll('[data-arme], [data-vu], [data-fixe]').forEach(e => ['data-arme', 'data-vu', 'data-fixe'].forEach(k => e.removeAttribute(k))); /* phase 4 : illustrations au dessin final, sans attente */
  node.querySelectorAll('a[data-to]').forEach(a => a.setAttribute('href', '#' + a.getAttribute('data-to')));
  node.querySelectorAll('a[href]').forEach(a => { a.setAttribute('href', link(a.getAttribute('href'), node, ctx)); });
  node.querySelectorAll('a[data-glst]').forEach(a => { const id = a.getAttribute('data-glst'); a.removeAttribute('data-glst'); a.setAttribute('href', node.querySelector('[id="gl-' + id + '"]') ? '#gl-' + id : (ctx.pages.has('glossaire') ? (ctx.depth === 2 ? '../' : '') + 'glossaire/' : up(ctx.depth) + '?lang=' + ctx.lang + '#glossaire') + '#gl-' + id); });
  node.querySelectorAll('img[src], source[src]').forEach(e => e.setAttribute('src', rel(e.getAttribute('src'), ctx.depth)));
  node.querySelectorAll('[aria-controls], [aria-expanded], [aria-current]').forEach(e => { e.removeAttribute('aria-controls'); e.removeAttribute('aria-expanded'); });
  /* lot F5 : sans défilement, aucune section d'article n'est « en cours » ; marque de rendu du gabarit inutile hors de l'application */
  node.querySelectorAll('[aria-current="location"]').forEach(e => e.removeAttribute('aria-current'));
  [node, ...node.querySelectorAll('[data-rich]')].forEach(e => e.removeAttribute && e.removeAttribute('data-rich'));
  return node;
}
const up = depth => '../'.repeat(depth);
function rel(u, depth) { return /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(u) ? u : up(depth) + u; }
function link(h, scope, ctx) {
  if (!h.startsWith('#')) return rel(h, ctx.depth);
  const id = h.slice(1);
  if (!id) return h;
  /* phase 3 : anciennes adresses des jeux (alias d'app.js) vers les pages des deux catégories */
  const al = { 'jeux-pedagogiques': 'jeux-reflexion', 'jeux-detente': 'jeux-divertissement', 'pratiquer/p-jeux': 'jeux-reflexion', 'pratiquer/p-detente': 'jeux-divertissement', 'pratiquer/simulations': 'jeux-reflexion' }[id];
  if (al && ctx.pages.has(al)) return (ctx.depth === 2 ? '../' : '') + al + '/';
  if (ctx.pages.has(id)) return (ctx.depth === 2 ? '../' : '') + id + '/';
  const [p0, an] = id.split('/');   /* lien vers une section (#article-…/s-…) : la page statique, ancre comprise */
  if (/^jeux-(divertissement|reflexion)$/.test(p0) && ctx.pages.has(p0)) return (ctx.depth === 2 ? '../' : '') + p0 + '/';   /* filtre (phase 3) : la page entière sans script */
  if (an && ctx.pages.has(p0)) return (ctx.depth === 2 ? '../' : '') + p0 + '/#' + an;
  if (scope.querySelector('[id="' + id.replace(/"/g, '') + '"]')) return h;
  return up(ctx.depth) + '?lang=' + ctx.lang + '#' + id;
}

/* ---------- gabarit commun ---------- */
/* lot 5 de la V3 : contenus de Comprendre (bibliothèque, feuillets, articles, fiches, glossaire, parcours) sur v3/lire.css */
const LIRE = /^(articles|fiches|glossaire|debuter)$|^(article|fiche)-/;
function page({ lang, depth, id, title, desc, body, ld, alt, canonical }) {
  const t = T[lang], u = up(depth), spa = r => `${u}?lang=${lang}#${r}`, d2 = depth === 2 ? '../' : '';
  const hub = r => HUBS.includes(r) ? `${d2}${r}/` : spa(r);
  const altLang = lang === 'fr' ? 'en' : 'fr';
  /* lot 3 de la V3 : même coque que l'application (barre du haut, univers, langue, pied de page, barre du bas), lisible sans JavaScript ;
     univers de la page fixé ici (data-statique : theme.js ne le recalcule pas) */
  const st = r => idSet.has(r) ? `${d2}${r}/` : spa(r);
  const univ = /^(comprendre|articles|fiches|glossaire|debuter)$|^(article|fiche)-/.test(id || '') ? 'comprendre' : /^(pratiquer|outils|jeux.*)$|^(outil|jeu)-/.test(id || '') ? 'pratiquer' : 'transverse';
  const UL = [[hub('articles'), st('debuter'), st('fiches'), st('glossaire')], [hub('outils'), hub('jeux-divertissement'), hub('jeux-reflexion'), HUBS.includes('outils') ? `${d2}outils/#o-labos` : spa('outils/o-labos')]];
  const cur = (k, h) => h === id ? ' aria-current="page"' : k === univ ? ' aria-current="true"' : '';
  const col = (k, h, L) => `<nav aria-labelledby="fc-${k}"><h2 id="fc-${k}">${h}</h2><ul class="cc-pied__l">${L.map(([href, n]) => `<li><a href="${href}"${/^https:/.test(href) ? ' rel="noopener noreferrer"' : ''}>${n}</a></li>`).join('')}</ul></nav>`;
  const bb = [[spa('accueil'), ''], [st('comprendre'), 'comprendre'], [st('pratiquer'), 'pratiquer'], [hub('jeux'), 'jeux'], [st('aide'), 'aide']];
  const langHref = depth === 2 ? '../../' + altLang + '/' + (id ? id + '/' : '') : '../' + altLang + '/';
  const langs = ['fr', 'en'].map(l => l === lang ? `<span aria-current="true" lang="${l}">${l.toUpperCase()}</span>` : `<a href="${langHref}" hreflang="${l}" lang="${l}">${l.toUpperCase()}<span class="sr">, ${t.other}</span></a>`).join('<span class="cc-langue__sep" aria-hidden="true">|</span>');
  return `<!DOCTYPE html>
<html lang="${lang}" data-theme="light" data-univers="${univ}" data-statique>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="${lang}" href="${canonical}">
<link rel="alternate" hreflang="${altLang}" href="${alt}">
<link rel="alternate" hreflang="x-default" href="${lang === 'fr' ? canonical : alt}">
<link rel="alternate" type="application/atom+xml" title="${esc(t.feed)}" href="${BASE}${lang === 'fr' ? 'feed.xml' : 'feed-en.xml'}">
<meta property="og:type" content="${ld && ld['@type'] === 'Article' ? 'article' : 'website'}">
<meta property="og:site_name" content="${esc(t.site)}">
<meta property="og:title" content="${esc(title.replace(/ · [^·]+$/, ''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${BASE}images/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F7F6F2">
<link rel="icon" href="${u}images/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="${u}images/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${u}images/apple-touch-icon.png">
${['v3/tokens.css', 'v3/base.css', 'v3/components.css', 'v3/coque.css', 'v3/accueil.css', 'tokens.css', 'ui.css', 'style.css', 'v2/tokens.css', 'v2/coque.css', ...(/^(comprendre|pratiquer|articles|fiches|outils|)$/.test(id || '') ? ['v3/visuels.css'] : []), ...(id ? [] : ['v3/cyber-atlas.css', 'v3/detente.css']), ...(/^(comprendre|pratiquer|articles|fiches|outils)$/.test(id || '') ? ['v3/univers.css'] : []), ...(id === 'outils' ? ['v3/outils.css'] : []), ...(LIRE.test(id || '') ? ['v3/lire.css'] : [])].map(f => `<link rel="stylesheet" href="${u}${f}?v=${VER}">\n`).join('')}${id === 'aide' ? `<link rel="stylesheet" href="${u}v2/entrees.css?v=${VER}">\n` : ''}${/^jeux/.test(id || '') ? `<link rel="stylesheet" href="${u}v3/visuels.css?v=${VER}">\n<link rel="stylesheet" href="${u}v3/jeux.css?v=${VER}">\n` : ''}${id === 'aide' ? `<link rel="stylesheet" href="${u}v2/aide.css?v=${VER}">\n` : ''}${id && id.startsWith('outil-') ? `<link rel="stylesheet" href="${u}v3/outil.css?v=${VER}">\n` : ''}${id && id.startsWith('jeu-') ? `<link rel="stylesheet" href="${u}v2/jeu.css?v=${VER}">\n` : ''}<link rel="stylesheet" href="${u}static.css?v=${VER}">
<script src="${u}theme.js?v=${VER}"></script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body class="static">
<div class="v3 cc-coque">
<header class="cc-topbar" id="top">
  <a class="cc-skip" href="#main">${t.skip}</a>
  <div class="cc-container cc-container--large"><div class="cc-topbar__in">
    <a class="cc-marque" href="${spa('accueil')}">${t.site}</a>
    <nav class="cc-nav" aria-label="${t.tab}"><a class="cc-nav__univers" href="${st('comprendre')}"${cur('comprendre', 'comprendre')}>${t.u[0]}</a><a class="cc-nav__univers" href="${st('pratiquer')}"${cur('pratiquer', 'pratiquer')}>${t.u[1]}</a><a class="cc-nav__univers" href="${st('aide')}"${id === 'aide' ? ' aria-current="page"' : ''}>${t.nv[4]}</a></nav>
    <div class="cc-topbar__outils"><div class="cc-langue" role="group" aria-label="${t.langLbl}">${langs}</div></div>
  </div></div>
</header>
</div>
<main id="main" tabindex="-1">
${body}
</main>
<div class="v3 cc-coque">
<footer class="cc-pied">
  <div class="cc-container cc-container--large cc-pied__grille">
    <div class="cc-pied__marque"><p class="cc-marque">${t.site} ${AYSM[lang] || ''}</p><p>${t.note}</p></div>
    ${col('c', t.u[0], UL[0].map((h, i) => [h, t.uL[0][i]]))}${col('p', t.u[1], UL[1].map((h, i) => [h, t.uL[1][i]]))}${col('r', t.res, [[st('aide'), t.aide], [BASE + (lang === 'fr' ? 'feed.xml' : 'feed-en.xml'), t.fFeed], [d2 || './', t.fAll]])}${col('s', t.fSite, [[spa('a-propos'), t.about], [spa('contact'), t.contactMe], ...(LI ? [[esc(LI), 'LinkedIn']] : [])])}
  </div>
  <div class="cc-container cc-container--large cc-pied__base"><span>${t.base}</span><nav class="cc-pied__legal" aria-label="${t.legal}"><a href="${spa('mentions-legales')}">${t.legal}</a><a href="${spa('confidentialite')}">${t.privacy}</a></nav><a href="#top">${t.top}</a></div>
</footer>
<div class="cc-barre-bas__espace" aria-hidden="true"></div>
<nav class="cc-barre-bas" aria-label="${t.tab}">${bb.map(([h, k], i) => `<a class="cc-barre-bas__l" href="${h}"${k && (k === (/^jeu/.test(id || '') ? 'jeux' : univ) || (k === 'aide' && id === 'aide')) ? ' aria-current="true"' : ''}>${(TABS[lang] || [])[i] || ''}<span>${t.bb[i]}</span></a>`).join('')}</nav>
</div>
</body>
</html>
`;
}

/* ---------- construction ---------- */
let LI = '';
const pages = new Map();   // id -> {fr:{...}, en:{...}}
const app = await boot('fr');
LI = app.w.eval('typeof SITE !== "undefined" && /^https:\\/\\/(www\\.)?linkedin\\.com\\//.test(SITE.linkedin || "") ? SITE.linkedin : ""');
const R = app.w.CY.ROUTES;
const slugs = app.w.eval('ARTICLES.map(a => [a.slug, a.pub || ""])');
/* pages-carrefours (lot R6) : bibliothèque, outils, jeux, en version statique (sans les filtres) */
const HUBS = ['articles', 'outils', 'jeux', 'jeux-divertissement', 'jeux-reflexion'].filter(r => R[r]);   /* phase 3 : les deux catégories de jeux */
const ids = [
  ...HUBS,
  ...slugs.map(([s]) => 'article-' + s),
  ...Object.keys(R).filter(r => r.startsWith('outil-')),
  ...Object.keys(R).filter(r => r.startsWith('jeu-')),
  ...(R.glossaire ? ['glossaire'] : []),
  ...(R.debuter ? ['debuter'] : []),
  ...(R.aide ? ['aide'] : []),
  /* lot 4 de la V3 : pages d'entrée des univers, sans recherche ni filtres */
  ...['comprendre', 'pratiquer'].filter(r => R[r]),
  ...(R.fiches ? ['fiches', ...Object.keys(R).filter(r => r.startsWith('fiche-'))] : [])
];
const pub = Object.fromEntries(slugs.map(([s, p]) => ['article-' + s, p]));
const kind = id => id.startsWith('article-') ? 'art' : id.startsWith('outil-') ? 'tool' : id.startsWith('jeu-') ? 'game' : 'page';
const idSet = new Set(ids);
const allErrors = [];
const HOME = {};             // lang -> promesse, action principale et trois portes de l'accueil, pour le sommaire statique

for (const lang of LANGS) {
  const { w, go, errors } = lang === 'fr' ? app : await boot(lang);
  const t = T[lang];
  await go('accueil');
  TABS[lang] = [...w.document.querySelectorAll('#tabbar .cc-barre-bas__l')].map(a => (a.querySelector('svg') || {}).outerHTML || '');
  AYSM[lang] = (w.document.querySelector('#foot-name .cc-ays') || {}).outerHTML || '';
  /* lot 4 de la V3 : l'accueil V3 (promesse, illustration, deux univers, quatre temps, sélection, aperçus) repris dans le sommaire ;
     son titre devient un paragraphe (le sommaire a son propre h1) ; « Par où commencer ? » demande JavaScript et n'est pas repris */
  { const m = w.document.querySelector('#main'), home = m.querySelector('.cc-acc');
    if (!home || !home.querySelector('.cc-acc-hero') || !home.querySelector('.cc-acc-portes') || !home.querySelector('[data-ill="apercus"] .cc-card-jeu')) allErrors.push(`${lang}/accueil : promesse, univers ou aperçus absents`);
    else {
      const box = home.cloneNode(true), h1 = box.querySelector('h1'), p = w.document.createElement('p');
      p.className = h1.className; p.innerHTML = h1.innerHTML; h1.replaceWith(p);
      const q = box.querySelector('.cc-acc-q'); if (q) q.closest('section').remove();
      box.querySelector('.cc-acc-hero').removeAttribute('aria-labelledby');
      HOME[lang] = clean(box, { depth: 1, lang, pages: idSet }).outerHTML;
    } }
  for (const id of ids) {
    await go(id);
    const doc = w.document, main = doc.querySelector('#main');
    if (main.querySelector('.oops')) { allErrors.push(`${lang}/${id}: page d'erreur au rendu`); continue; }
    const title = doc.title;
    const h1 = (main.querySelector('h1') || {}).textContent || title;
    const descEl = main.querySelector('.chapo') || main.querySelector('.c-ar-chapo') || main.querySelector('.page-h .lead') || main.querySelector('.lead') || main.querySelector('.c-cat-l') || main.querySelector('.cc-u-bandeau .cc-chapo') || main.querySelector('.cc-jx-tete .cc-chapo');
    const desc = clip(descEl ? descEl.textContent : h1, 300);
    const k = kind(id);
    const ctx = { depth: 2, lang, pages: idSet };
    const scope = main.cloneNode(true);
    let body = '';
    if (k === 'art') {
      /* lot F5 : la page d'article v2 entière (en-tête, sommaire, texte, encadrés, sources, contenus liés, Précédent / Suivant),
         sans quiz, partage, avis ni boutons (clean) */
      const art = scope.querySelector('.c-ar');
      if (!art) { allErrors.push(`${lang}/${id}: gabarit d'article absent`); continue; }
      art.querySelectorAll('.cc-lecture, .cc-toc__quiz').forEach(n => n.remove());   /* lot 5 de la V3 : ni progression ni lien vers le quiz sans JavaScript */
      body = clean(art, ctx).outerHTML;
    } else if (k === 'tool' || k === 'game') {
      /* lot F7 : jeux sur le gabarit unique (v2/jeu.js) : en-tête avec la règle du jeu, lisible sans JavaScript ; ni « Jouer » ni zone de jeu */
      const g7 = scope.querySelector('.c-g7'); if (g7) g7.querySelectorAll('.c-g7-go, .c-g7-ttl').forEach(n => n.remove());   /* phase 4 : ni écran-titre animé */
      const head = scope.querySelector('.page-h'); const relSec = scope.querySelector('section.related'); const go = scope.querySelector('section.svc-go');
      clean(head, ctx); if (relSec) clean(relSec, ctx); if (go) clean(go, ctx);
      const cta = `<section class="wrap st-cta" aria-label="${esc(h1)}"><div class="st-cta-in"><p>${k === 'tool' ? t.toolNote : t.gameNote}</p><a class="btn" href="../../?lang=${lang}#${id}">${k === 'tool' ? t.openTool : t.openGame} →</a></div></section>`;
      /* outils sur le gabarit commun (lot R8) : les blocs lisibles sans JavaScript (contexte, interprétation, action),
         sans ce qui dépend d'une saisie (data-dyn), sans rail ni numéro d'étape ; saisie, analyse et résultat : le lien ci-dessus */
      const tp = scope.querySelector('.tp'), t6 = scope.querySelector('.c-t6');
      let blocks = '';
      /* outils sur le gabarit commun (lot F6, v3/outil.js depuis le lot 6 de la V3) : en-tête (contexte et intro), mode d'emploi déplié, interprétation et
         « Que faire maintenant », lisibles sans JavaScript ; ce qui dépend d'une saisie (data-dyn, tables calculées, verdict) est
         retiré ; saisie et résultat : le lien « Ouvrir l'outil » ci-dessus */
      if (t6) {
        t6.querySelectorAll('[data-dyn], [role=tablist], #t6-v, .c-vx-q2, .c-vx-tw, .c-t6-exb').forEach(n => n.remove());
        head.querySelectorAll('details.cc-outil__intro-d').forEach(n => n.setAttribute('open', ''));   /* lot 6 de la V3 : intro dépliée sans JavaScript */
        const wrap = doc.createElement('div'); wrap.className = 'tp-st c-t6-st';
        const aide = t6.querySelector('#t6-aide');
        if (aide && aide.querySelector('.c-t6-aide-b').textContent.trim()) {
          const sec = doc.createElement('section'); sec.className = 'c-t6-s'; sec.id = 't6-aide';
          sec.innerHTML = `<h2 class="c-t6-h2">${esc(aide.querySelector('summary').textContent.trim())}</h2>${aide.querySelector('.c-t6-aide-b').innerHTML}`;
          wrap.append(clean(sec, ctx));
        }
        ['t6-int', 't6-do'].map(x => t6.querySelector('#' + x)).filter(Boolean).forEach(sec => { clean(sec, ctx); sec.querySelectorAll('[tabindex]').forEach(e => e.removeAttribute('tabindex')); if ([...sec.children].some(c => !c.matches('h2') && c.textContent.trim())) wrap.append(sec); });
        blocks = '\n' + wrap.outerHTML;
      } else if (tp) {
        tp.querySelectorAll('[data-dyn], .tp-rail, .tp-n, [role=tablist]').forEach(n => n.remove());
        tp.querySelectorAll('[role=tabpanel]').forEach(n => ['role', 'aria-labelledby', 'tabindex'].forEach(a => n.removeAttribute(a)));
        const wrap = doc.createElement('div'); wrap.className = 'wrap tp-st';
        ['tp-0', 'tp-4', 'tp-5'].map(x => tp.querySelector('#' + x)).filter(Boolean).forEach(sec => { clean(sec, ctx); sec.removeAttribute('data-dyn'); if ([...sec.children].some(c => c.localName !== 'h2' && c.textContent.trim())) wrap.append(sec); });
        wrap.querySelectorAll('[data-dyn]').forEach(n => n.removeAttribute('data-dyn'));
        blocks = '\n' + wrap.outerHTML;
      }
      body = head.outerHTML + '\n' + cta + blocks + (go ? '\n' + go.outerHTML : '') + (relSec ? '\n' + relSec.outerHTML : '');
      if (t6) body = `<div class="v2 cc-outil c-t6" data-univers="pratiquer">\n${body}\n</div>`;   /* lot 6 de la V3 : gabarit v3/outil.js, feuille v3/outil.css */
      if (g7) body = `<div class="v2 c-g7" data-univers="pratiquer">\n${body}\n</div>`;
    } else {
      /* lot 5 de la V3 : glossaire statique, l'index A–Z reste (liens vers les lettres), sans recherche ni filtres */
      scope.querySelectorAll('.gl-tools').forEach(g => { [...g.children].filter(c => !c.matches('.gl-idx')).forEach(c => c.remove()); g.classList.remove('gl-tools', 'c-gl-f'); });
      scope.querySelectorAll('.cc-u-outils, .cc-o-sit, .pp-priv, .gl-none, .pc-side, .pc-check, .pc-end, .pc-meta > :is(.badge, b), .c-pc-ok, .c-ai-f, .hub-f, .c-cat-f, .cc-jx .cc-filtres').forEach(n => n.remove());
      scope.querySelectorAll('.is-cur').forEach(n => n.classList.remove('is-cur'));   /* parcours (lot R7) : pas d'étape « en cours » sans progression */
      clean(scope, ctx);
      body = scope.innerHTML;
    }
    const canonical = `${BASE}${lang}/${id}/`;
    const alt = `${BASE}${lang === 'fr' ? 'en' : 'fr'}/${id}/`;
    let ld = null;
    if (k === 'art') ld = { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: desc, inLanguage: lang, datePublished: pub[id] || undefined, mainEntityOfPage: canonical, image: BASE + 'images/og.png', isPartOf: { '@type': 'WebSite', name: t.site, url: BASE } };
    else if (k === 'tool' || k === 'game') ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: h1, description: desc, inLanguage: lang, url: canonical, applicationCategory: k === 'tool' ? 'SecurityApplication' : 'GameApplication', operatingSystem: 'Web browser', isAccessibleForFree: true, isPartOf: { '@type': 'WebSite', name: t.site, url: BASE } };
    if (!pages.has(id)) pages.set(id, {});
    /* lot F3 : thème · niveau · durée, repris de la fiche du contenu (v2/fiches.js), pour le sommaire statique */
    const fi = w.CY.FICHE && w.CY.FICHE(id), meta = fi ? [w.CY.t('TH')[fi.th], w.CY.LV(fi.lv), w.CY.durTxt(id)].filter(Boolean).join(' · ') : '';
    pages.get(id)[lang] = { title, h1, desc, k, canonical, meta };
    const out = page({ lang, depth: 2, id, title, desc, body, ld, alt, canonical });
    if (/\b(undefined|NaN)\b|\[object Object\]/.test(out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ''))) allErrors.push(`${lang}/${id}: texte suspect (undefined/NaN)`);
    write(path.join(ROOT, lang, id, 'index.html'), out);
  }
  allErrors.push(...errors.map(e => `${lang}: ${e}`));
}

/* sommaire par langue */
for (const lang of LANGS) {
  const t = T[lang];
  const card = (id, lbl, go) => { const p = pages.get(id)[lang]; return `<a class="card rel-card" href="${id}/"><span class="rel-t">${lbl}${pub[id] ? ' · <time datetime="' + pub[id] + '">' + new Date(pub[id] + 'T12:00:00Z').toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) + '</time>' : ''}</span>${p.meta ? `<span class="rel-t">${esc(p.meta)}</span>` : ''}<h3>${esc(p.h1)}</h3><p>${esc(clip(p.desc, 180))}</p><span class="go">${go}</span></a>`; };
  const group = (key, k, lbl, go) => {
    const list = ids.filter(i => kind(i) === k).sort((a, b) => (pub[b] || '').localeCompare(pub[a] || ''));
    return `<section class="wrap st-group" aria-labelledby="g-${key}"><h2 id="g-${key}">${t[key]}</h2><div class="cards">${list.map(i => card(i, lbl, go)).join('')}</div></section>`;
  };
  const body = `<div class="wrap page-h"><div><span class="kicker">${t.site}</span><h1>${t.all}</h1><p class="lead">${t.allLead}</p></div></div>
${HOME[lang] || ''}
${group('articles', 'art', t.art, t.read)}
${group('outils', 'tool', t.tool, t.openTool)}
${group('jeux', 'game', t.game, t.openGame)}`;
  const canonical = `${BASE}${lang}/`, alt = `${BASE}${lang === 'fr' ? 'en' : 'fr'}/`;
  write(path.join(ROOT, lang, 'index.html'), page({ lang, depth: 1, id: '', title: `${t.all} · ${t.site}`, desc: t.allLead, body, ld: null, alt, canonical }));
}

/* sitemap */
{
  const alts = (p) => LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${BASE}${l}/${p}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE}fr/${p}"/>`;
  const urls = [`  <url>\n    <loc>${BASE}</loc>\n  </url>`];
  for (const l of LANGS) urls.push(`  <url>\n    <loc>${BASE}${l}/</loc>\n${alts('')}\n  </url>`);
  for (const id of ids) for (const l of LANGS) urls.push(`  <url>\n    <loc>${BASE}${l}/${id}/</loc>\n${pub[id] ? `    <lastmod>${pub[id]}</lastmod>\n` : ''}${alts(id + '/')}\n  </url>`);
  write(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
}

/* flux Atom (articles) */
for (const lang of LANGS) {
  const t = T[lang], file = lang === 'fr' ? 'feed.xml' : 'feed-en.xml';
  const arts = ids.filter(i => kind(i) === 'art').sort((a, b) => (pub[b] || '').localeCompare(pub[a] || '') || a.localeCompare(b));
  const updated = (arts.map(i => pub[i]).filter(Boolean).sort().pop() || '2026-01-01') + 'T00:00:00Z';
  const entries = arts.map(i => { const p = pages.get(i)[lang]; const d = (pub[i] || updated.slice(0, 10)) + 'T00:00:00Z';
    return `  <entry>\n    <title>${esc(p.h1)}</title>\n    <link rel="alternate" type="text/html" href="${p.canonical}"/>\n    <id>${p.canonical}</id>\n    <published>${d}</published>\n    <updated>${d}</updated>\n    <summary>${esc(p.desc)}</summary>\n  </entry>`; });
  write(path.join(ROOT, file), `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">\n  <title>${esc(t.site)}</title>\n  <subtitle>${esc(t.allLead)}</subtitle>\n  <link rel="self" type="application/atom+xml" href="${BASE}${file}"/>\n  <link rel="alternate" type="text/html" href="${BASE}${lang}/"/>\n  <id>${BASE}${file}</id>\n  <updated>${updated}</updated>\n  <author><name>${esc(t.site)}</name></author>\n${entries.join('\n')}\n</feed>\n`);
}

function write(f, s) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === s) return;
  fs.writeFileSync(f, s);
}

/* pages devenues orphelines (contenu supprimé) */
for (const l of LANGS) for (const d of fs.readdirSync(path.join(ROOT, l), { withFileTypes: true })) {
  if (d.isDirectory() && !idSet.has(d.name)) fs.rmSync(path.join(ROOT, l, d.name), { recursive: true });
}

console.log(`${ids.length} contenus × ${LANGS.length} langues, sommaires, sitemap.xml, feed.xml, feed-en.xml.`);
if (allErrors.length) { console.error('Problèmes :\n- ' + allErrors.join('\n- ')); process.exit(1); }
process.exit(0);
