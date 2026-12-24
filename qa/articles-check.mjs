/* Contrôle du lot « nouveaux articles grand public » (18 décembre 2026) : 3 articles FR et EN, liste, recherche, glossaire, statique, sitemap, flux. */
/*    Lot 3 de la V3 (V3-10) : la coque change (deux univers, panneau d'univers, tiroir, barre du bas Accueil / Comprendre / Pratiquer / Recherche / Aide) ; liens et état actif vérifiés dans le panneau Comprendre, le tiroir et la barre du bas. */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs'; import path from 'path';
const ROOT = SITE_ROOT;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
/* lot F3 : les contenus liés sont calculés par thème (v2/fiches.js, CY.REL) ; rel = le premier lien calculé, et tous les liens restent dans le thème */
const NEW = {
  'faux-conseiller-bancaire': {cover: 'images/faux-conseiller-bancaire.svg', rel: 'fiche-faux-message', fr: 'Faux conseiller bancaire', en: 'Fake bank adviser', qfr: 'spoofing conseiller', qen: 'spoofing bank adviser'},
  'mettre-a-jour-ses-appareils': {cover: 'images/mettre-a-jour-ses-appareils.svg', rel: 'jeu-attaque', fr: 'Mises à jour', en: 'Updates:', qfr: 'fin du support', qen: 'end of support'},
  'wifi-public-vpn': {cover: 'images/wifi-public-vpn.svg', rel: 'article-histoire-chiffrement', fr: 'Wi-Fi public, VPN', en: 'Public Wi-Fi, VPNs', qfr: 'partage de connexion', qen: 'hotspot VPN'}
};
async function boot(lang) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' ') : String(x)).join(' ')));
  const dom = new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  const fake = c => new Proxy({ canvas: c }, { get(t, k) { if (k in t) return t[k]; if (typeof k === 'symbol' || k === 'then') return undefined; if (k === 'measureText') return x => ({ width: String(x).length * 7 }); if (/ImageData$/.test(k)) return (x, y, p = 1, q = 1) => ({ width: p, height: q, data: new Uint8ClampedArray(Math.max(4, p * q * 4)) }); if (/Gradient$|Pattern$/.test(k)) return () => ({ addColorStop() {} }); if (k === 'getLineDash') return () => []; return () => {}; }, set(t, k, v) { t[k] = v; return true; } });
  w.HTMLCanvasElement.prototype.getContext = function (t) { return /^2d$/i.test(t) ? (this.__c ||= fake(this)) : null; };
  w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
  w.Element.prototype.scrollIntoView = function () {};
  if (w.HTMLDialogElement && !w.HTMLDialogElement.prototype.showModal) { w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; }; }
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(200);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, go, errors };
}
const BAD = /\b(undefined|NaN)\b|\[object Object\]/;
for (const lang of ['fr', 'en']) {
  const { w, go, errors } = await boot(lang); const d = w.document;
  const A = (lang === 'fr' ? w.eval('ARTICLES') : w.eval('EN.ARTICLES'));
  for (const [slug, X] of Object.entries(NEW)) {
    const a = A.find(x => x.slug === slug);
    ok(!!a && a.pub === '2026-12-18' && a.titre.startsWith(X[lang]) && a.outil && a.corps.length > 3000, `${lang} ${slug} : présent dans les données, date, titre, outil`);
    await go('article-' + slug);
    const m = d.querySelector('#main');
    ok(m.querySelector('h1') && m.querySelector('h1').textContent.replace(/\u00a0/g, ' ') === a.titre, `${lang} ${slug} : titre affiché`);
    /* lot F5 : gabarit v2 (article.js) ; intertitres du corps dans .c-ar-corps (une section « Attention » est un encadré qui garde son h2) */
    const h2 = m.querySelectorAll('article.art .c-ar-corps h2'); ok(h2.length >= 5, `${lang} ${slug} : ${h2.length} intertitres h2`);
    const src = m.querySelectorAll('section.c-ar-src.sources[aria-labelledby] li');   /* lot R4 : .box → encadrés de labo.css ; lot F5 : v2/article.css */ ok(src.length >= 3 && src.length <= 5, `${lang} ${slug} : ${src.length} sources`);
    ok(m.querySelectorAll('section.c-co-ess.essentials[aria-labelledby] li').length === 3, `${lang} ${slug} : « l’essentiel en 3 points »`);
    /* lot F5 : plus d'illustration en tête d'article (le texte commence dans le premier écran) ; le fichier reste (cartes, aperçus) */
    /* lot 4 de la V3 (P-2) : les 41 illustrations isométriques, plus affichées depuis F5, sont supprimées du dépôt */
    ok(!m.querySelector('.art-cover') && !fs.existsSync(path.join(ROOT, X.cover)), `${lang} ${slug} : ni illustration en tête d'article ni fichier ${X.cover} (supprimé au lot 4 de la V3)`);
    ok(!!m.querySelector(`section.c-co-try a.c-cta[href="${a.outil[0]}"]`) && !!w.CY.ROUTES[a.outil[0].slice(1)], `${lang} ${slug} : bouton outil ${a.outil[0]} valide`);
    ok(!!m.querySelector(`.related a[href="#${X.rel}"]`) && [...m.querySelectorAll('.related .c-ar-ct a')].every(a => w.CY.themeOf(a.getAttribute('href').slice(1)) === w.CY.themeOf('article-' + slug)), `${lang} ${slug} : contenus liés (${X.rel}), tous du même thème`);
    ok(m.querySelectorAll('.gl-term').length >= 1, `${lang} ${slug} : ${m.querySelectorAll('.gl-term').length} terme(s) du glossaire repéré(s)`);
    /* lot F5 : l'en-tête v2 n'a plus d'icône ; format, thème, niveau et durée en puces (qa/f5-check.mjs, section 1) */
    /* lot 5 de la V3 : la ligne de puces devient une fiche d'identité (dl.cc-fiche : type, thème, niveau, lecture, publication) */
    ok(m.querySelectorAll('.c-ar-meta > div').length >= 5 && m.querySelector('.c-ar-meta .cc-niveau'), `${lang} ${slug} : fiche d’identité de l’en-tête (type, thème, niveau, lecture, publication)`);
    ok(!BAD.test(m.textContent), `${lang} ${slug} : pas de undefined/NaN`);
    ok(!/<\/?[a-z][^>]*>/i.test(m.querySelector('h1').textContent + a.chapo), `${lang} ${slug} : pas de balise dans titre ou chapô`);
  }
  await go('articles');
  const hrefs = [...d.querySelectorAll('#main a[href^="#article-"]')].map(x => x.getAttribute('href'));
  ok(Object.keys(NEW).every(s => hrefs.includes('#article-' + s)), `${lang} liste #articles : les 3 articles présents`);
  /* lot F3 : le plus récent est la première carte ; lot 5 de la V3 : bibliothèque, le plus récent est « À la une » (un seul lien) */
  const feat = d.querySelector('#main .cc-bib__une-in');
  ok(feat && feat.querySelectorAll('a').length === 1 && feat.querySelector('h3 a').getAttribute('href') === '#article-faux-conseiller-bancaire', `${lang} bibliothèque #articles : à la une = faux conseiller (le plus récent)`);
  /* lot R3 : le menu et le pied de page ne listent plus chaque article ; ils mènent à la rubrique Articles, qui les liste (contrôle ci-dessus) */
  ok(['#mainnav', '#tiroir', '#foot-cols'].every(z => d.querySelector(`${z} a[href="#articles"]`)), `${lang} panneau Comprendre, tiroir et pied de page : lien vers les articles`);
  ok(d.querySelector('#mainnav a[href="#articles"]').getAttribute('aria-current') === 'page' && d.querySelector('#nu-comprendre').getAttribute('aria-current') === 'true' && d.querySelector('#tabbar [data-bb="comprendre"]').getAttribute('aria-current') === 'true', `${lang} articles marqués dans le panneau, univers Comprendre marqué (barre du haut et barre du bas)`);
  d.querySelector('#srch-btn').click(); await sleep(30);
  for (const [slug, X] of Object.entries(NEW)) {
    const q = d.querySelector('#srch-q'); q.value = X['q' + lang]; q.dispatchEvent(new w.Event('input')); await sleep(20);
    const ids = [...d.querySelectorAll('#srch-list [role=option]')].map(o => o.querySelector('b').textContent);
    ok(ids.slice(0, 3).some(t => t === A.find(x => x.slug === slug).titre), `${lang} recherche « ${X['q' + lang]} » : article dans les 3 premiers résultats`);
  }
  await go('glossaire');
  ok(!!d.querySelector('#gl-vpn a[href="#article-wifi-public-vpn"]') && !!d.querySelector('#gl-usurpation a[href="#article-faux-conseiller-bancaire"]') && !!d.querySelector('#gl-correctif a[href="#article-mettre-a-jour-ses-appareils"]'), `${lang} glossaire : VPN, usurpation et correctif renvoient aux nouveaux articles`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0, 3).join(' | ')}`);
}
/* statique, sitemap, flux */
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const slug of Object.keys(NEW)) for (const lang of ['fr', 'en']) {
  const f = path.join(ROOT, lang, 'article-' + slug, 'index.html');
  const s = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  ok(/<h1[^>]*>/.test(s) && (s.match(/<h2 id="s-/g) || []).length >= 5 && s.includes('class="c-ar-src sources"') && s.includes('v3/lire.css?v=') /* lot 5 de la V3 : v3/lire.css remplace v2/article.css */ && !/<script(?![^>]*(theme\.js|ld\+json))/.test(s) && !/<button/.test(s) && !BAD.test(s.replace(/<[^>]+>/g, ' ')), `statique ${lang}/article-${slug} : titre, intertitres, sources, v3/lire.css (lot 5 de la V3), sans script ni bouton`);
  ok(sm.includes(`/${lang}/article-${slug}/`), `sitemap : ${lang}/article-${slug}`);
  const feed = fs.readFileSync(path.join(ROOT, lang === 'fr' ? 'feed.xml' : 'feed-en.xml'), 'utf8');
  ok(feed.includes(`/${lang}/article-${slug}/`) && /2026-12-18/.test(feed), `flux ${lang === 'fr' ? 'feed.xml' : 'feed-en.xml'} : ${slug}`);
}
console.log(fail ? `✗ ÉCHEC : ${fail} contrôle(s)` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
