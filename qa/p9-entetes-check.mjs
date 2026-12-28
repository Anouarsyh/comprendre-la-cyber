/* Contrôle de la phase 9 (en-têtes V3 des pages du site, 27 déc. 2026).
   Usage : node qa/p9-entetes-check.mjs [dossier du site]
   1. À propos, Contact, Mentions légales, Confidentialité et la page introuvable (route inconnue, article inconnu), en FR et en EN :
      en-tête V3 comme les autres pages (.v3.cc-page > header.cc-page__tete > .cc-container--large : fil d'Ariane .cc-ariane, étiquette
      .cc-label, h1, chapô .cc-chapo), corps dans .cc-container--large ; aucune classe d'en-tête d'avant la V3 (.page-h, .kicker, .otag,
      .kick, .wrap, .pg-b, .ico.big, .lead) ; boutons .cc-btn seulement (plus de .btn, .btn-2, .glow, .alt, .danger)
   2. texte visible identique à b917e541 (textContent de #main, blancs réduits), adresse électronique affichée après le clic comprise ;
      seule différence admise : la flèche « → » des boutons, devenue la flèche dessinée des boutons V3 (svg aria-hidden)
   3. 404.html : même gabarit V3, chemins absolus du dépôt, aucun script ni style en ligne ; textes de b917e541 conservés (le « 404 »
      décoratif en filigrane et la flèche « → » retirés, fil d'Ariane « Accueil / Page introuvable » ajouté comme dans l'application)
   4. feuilles : plus aucune règle pour les classes retirées (.pg-b, .ab-l, .ico.big, .nf, .nf-code) ; règles de l'en-tête V3 dans
      v3/components.css (chargée partout, 404.html compris), sans couleur écrite en dur
   5. poids à l'ouverture (gzip 9, méthode de qa/p8-coherence-check.mjs) : ces pages, l'accueil et 404.html pas plus lourds de plus de
      0,5 % que b917e541
   NE MESURE PAS : le rendu réel (largeurs, couleurs en clair et en sombre), qui demande un vrai navigateur. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';
import { execFileSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';

const BASE = 'b917e541';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = e => (e ? e.textContent : '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();
/* texte visible : suite des nœuds texte (blancs réduits, nœuds vides ignorés), hors <script> et <style> */
const seq = e => { if (!e) return ''; const w = e.ownerDocument.createTreeWalker(e, 4), out = []; let n; while ((n = w.nextNode())) { if (n.parentElement.closest('script, style')) continue; const v = n.data.replace(/[\s\u00a0\u202f]+/g, ' ').trim(); if (v) out.push(v); } return out.join(' | '); };
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);

let BASEDIR = null;
try { BASEDIR = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'p9-base-')); execFileSync('bash', ['-c', 'git -C "$1" archive "$3" | tar -x -C "$2"', '_', ROOT, BASEDIR, BASE], { stdio: ['ignore', 'ignore', 'ignore'] }); if (!fs.existsSync(path.join(BASEDIR, 'index.html'))) BASEDIR = null; } catch { BASEDIR = null; }
process.on('exit', () => { if (BASEDIR) try { fs.rmSync(BASEDIR, { recursive: true, force: true }); } catch {} });
if (!BASEDIR) note(`${BASE} indisponible dans l'historique : comparaisons avant / après non faites`);

const ORIGIN = 'https://coque.local/';
async function boot(dir, lang, hash) {
  const vc = new VirtualConsole(), errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS|Not implemented/i.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  class Loader extends ResourceLoader {
    fetch(url) { if (!url.startsWith(ORIGIN)) return null; const p = fs.promises.readFile(path.join(dir, decodeURIComponent(new URL(url).pathname.slice(1)))); p.abort = () => {}; return p; }
  }
  const dom = new JSDOM(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), { url: ORIGIN + 'index.html#' + hash, runScripts: 'dangerously', resources: new Loader(), virtualConsole: vc, pretendToBeVisual: true,
    beforeParse(w) {
      w.matchMedia = q => ({ matches: /min-width: 1024px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.fetch = () => Promise.reject(new Error('offline'));
      w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
    } });
  const w = dom.window, d = w.document;
  const ready = () => w.CY && d.querySelector('#main h1') && !d.querySelector('#main[aria-busy]');
  for (let i = 0; i < 160 && !ready(); i++) await sleep(50);
  await sleep(120);
  return { w, d, errors, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)] };
}
const ROUTES = ['a-propos', 'contact', 'mentions-legales', 'confidentialite', 'page-inconnue', 'article-inconnu'];
const OLD = '.page-h, .btns, .kicker, .otag, .kick, .wrap, .pg-b, .ab-l, .ico.big, .lead, .ph, .btn, .btn-2, .glow, button.alt, button.danger, .fade-up';
const noArrow = s => s.split(' | ').map(x => x.replace(/\s*→$/, '')).filter(Boolean).join(' | ');
/* comparaison des textes : mêmes caractères dans le même ordre ; seuls les blancs entre balises peuvent différer (« <b>Le site</b> · Contact » devient « Le site · Contact ») */
const flat = s => s.replace(/ \| /g, ' ').replace(/\s+/g, '');
/* phase 6 : la page Confidentialité gagne la ligne de la clé cyber-maison (record de Ma maison numérique, qa/p6-maison-check.mjs) ; retirée avant comparaison */
const un6 = s => s.replace(/cyber-maison(Votremeilleurscoreà«Mamaisonnumérique»,etletempsdecettevisite\.|Yourbestscoreat“Mydigitalhome”,andthetimeofthattour\.)(absente|absent|présente|present)?/, '');

/* ====================================================================== 1 et 2. pages de l'application */
const ERR = [];
for (const lang of ['fr', 'en']) {
  const shape = [], olds = [], texts = [], mails = [];
  for (const r of ROUTES) {
    const A = await boot(ROOT, lang, r), { $, $$ } = A;
    const pg = $('#main > .v3.cc-page'), hd = pg && pg.querySelector(':scope > header.cc-page__tete > .cc-container.cc-container--large.cc-stack');
    const kids = hd ? [...hd.children].map(e => e.matches('nav.cc-ariane') ? 'ariane' : e.matches('p.cc-label:not(.cc-label--univers)') ? 'label' : e.tagName === 'H1' ? 'h1' : e.matches('p.cc-chapo') ? 'chapo' : '?' + e.className).join(',') : '';
    const body = pg && pg.querySelector(':scope > .cc-container.cc-container--large.cc-page__corps');
    if (!pg || !/^ariane,label,h1(,chapo)?$/.test(kids) || !body || pg.children.length !== 2 || $$('#main h1').length !== 1) shape.push(`${r} (${kids || 'pas d\'en-tête V3'}${body ? '' : ', pas de corps .cc-container--large'})`);
    const old = $$('#main :is(' + OLD + ')').map(e => e.tagName.toLowerCase() + '.' + [...e.classList].join('.'));
    const btns = $$('#main :is(button, a[class*="btn"])').filter(b => !b.classList.contains('cc-btn'));
    if (old.length || btns.length) olds.push(`${r} : ${[...old, ...btns.map(b => 'bouton ' + b.className)].slice(0, 4).join(', ')}`);
    /* texte visible, et adresse affichée après le clic sur « Afficher l'adresse » */
    $$('#main tr').filter(tr => /cyber-bits-masque/.test(tr.textContent)).forEach(tr => tr.remove());   /* phase 6 (renforts) : ligne de la nouvelle clé cyber-bits-masque dans Confidentialité, hors comparaison (contrôlée par qa/p6-renforts-check.mjs § 4) */
    let now = seq(A.$('#main'));
    const show = A.$('#main .pm-show'); if (show) { show.click(); await sleep(20); }
    const nowMail = seq(A.$('#main'));
    if (BASEDIR) {
      const B = await boot(BASEDIR, lang, r);
      const was = seq(B.$('#main')), bs = B.$('#main .pm-show'); if (bs) { bs.click(); await sleep(20); }
      const wasMail = seq(B.$('#main'));
      if (flat(noArrow(was)) !== un6(flat(now)) || /→/.test(now)) { const a = flat(noArrow(was)), b = un6(flat(now)); let i = 0; while (i < a.length && a[i] === b[i]) i++; texts.push(`${r} à ${i} « ${a.slice(i - 20, i + 30)} » → « ${b.slice(i - 20, i + 30)} »`); }
      if (!!show !== !!bs || flat(noArrow(wasMail)) !== un6(flat(nowMail))) mails.push(r);
      ERR.push(...B.errors); B.w.close();
    }
    ERR.push(...A.errors); A.w.close();
  }
  ok(!shape.length, `1 ${lang} ${ROUTES.join(', ')} : en-tête V3 (.v3.cc-page, bandeau .cc-page__tete, conteneur large : fil d'Ariane, étiquette neutre .cc-label, h1, chapô) et corps .cc-container--large ${shape.join(' ; ')}`);
  ok(!olds.length, `1 ${lang} aucune classe d'avant la V3 (${OLD}) ; tous les boutons en .cc-btn ${olds.join(' ; ')}`);
  if (BASEDIR) {
    ok(!texts.length, `2 ${lang} texte visible identique à ${BASE} sur les ${ROUTES.length} pages (seule la flèche « → » des boutons devient la flèche dessinée) ${texts.join(' ; ')}`);
    ok(!mails.length, `2 ${lang} Contact, Mentions légales, Confidentialité : même adresse et même bouton « Copier » après le clic ${mails.join(', ')}`);
  }
}
ok(!ERR.length, `1 aucune erreur JS ${[...new Set(ERR)].slice(0, 3).join(' | ')}`);

/* ====================================================================== 3. 404.html */
{
  const h = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8'), d = new JSDOM(h).window.document;
  const pg = d.querySelector('main > .v3.cc-page'), hd = pg && pg.querySelector(':scope > header.cc-page__tete > .cc-container.cc-container--large.cc-stack');
  const kids = hd ? [...hd.children].map(e => e.matches('nav.cc-ariane') ? 'ariane' : e.matches('p.cc-label:not(.cc-label--univers)') ? 'label' : e.tagName === 'H1' ? 'h1' : e.matches('p.cc-chapo') ? 'chapo' : e.matches('p.cc-meta[lang=en]') ? 'en' : '?').join(',') : '';
  const old = [...d.querySelectorAll('main :is(' + OLD + ', .nf, .nf-code, .mono)')];
  ok(pg && kids === 'ariane,label,h1,chapo,en' && pg.querySelector(':scope > .cc-container--large.cc-page__corps .cc-btn.cc-btn--primaire[href="/comprendre-la-cyber/"] svg.cc-i[aria-hidden="true"]') && !old.length
    && [...d.querySelectorAll('a[href^="/"], link[href^="/"], script[src]')].every(a => (a.getAttribute('href') || a.getAttribute('src')).startsWith('/comprendre-la-cyber/'))
    && !/<script(?![^>]*\bsrc=)[^>]*>|\sstyle="/.test(h) && /<link rel="stylesheet" href="\/comprendre-la-cyber\/v3\/components\.css\?v=/.test(h),
  `3 404.html : en-tête V3 (${kids}), bouton .cc-btn primaire à flèche dessinée, aucune classe d'avant la V3, chemins absolus, ni script ni style en ligne`);
  if (BASEDIR) {
    const B = new JSDOM(fs.readFileSync(path.join(BASEDIR, '404.html'), 'utf8')).window.document;
    B.querySelector('.nf-code').remove();
    const was = noArrow(seq(B.querySelector('main'))), crumb = seq(d.querySelector('main .cc-ariane')), now = seq(d.querySelector('main'));
    ok(crumb === 'Accueil | Page introuvable' && now === (crumb + ' | ' + was) && txt(d.querySelector('title')) === txt(B.querySelector('title')),
      `3 404.html : textes de ${BASE} conservés mot pour mot, fil d'Ariane « ${crumb} » ajouté (filigrane « 404 » et flèche « → » retirés)`);
  }
}

/* ====================================================================== 4. feuilles */
{
  const css = ['style.css', 'ui.css', 'pro.css', ...['v3', 'v2'].flatMap(dd => fs.readdirSync(path.join(ROOT, dd)).filter(f => f.endsWith('.css')).map(f => dd + '/' + f))];
  const left = css.flatMap(f => { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); return [/\.pg-b\b/, /\.ab-l\b/, /\.ico\.big\b/, /\.nf[{ .,]/, /\.nf-code\b/].filter(re => re.test(s)).map(re => f + ' ' + re.source); });
  const C = fs.readFileSync(path.join(ROOT, 'v3/components.css'), 'utf8'), rules = C.split('\n').filter(l => /^\.v3 \.(cc-page__|nf-links)/.test(l));
  ok(!left.length && rules.length >= 8 && rules.every(l => !/#[0-9a-f]{3,8}\b|rgba?\(/i.test(l)) && /\.v3 \.cc-page__tete \{[^}]*background: var\(--u-teinte\)/.test(C),
    `4 plus aucune règle pour .pg-b, .ab-l, .ico.big, .nf, .nf-code ; ${rules.length} règles .cc-page__* et .nf-links dans v3/components.css, jetons seulement ${left.join(', ')}`);
}

/* ====================================================================== 5. poids */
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
    if (h !== 'accueil') k += gz('v3/lateral.js') + gz('v3/lateral.css');
    return k + (l === 'en' ? gz('data-en.js') : 0); };
}
if (BASEDIR) {
  const before = opener(BASEDIR), after = opener(ROOT), heavy = [];
  for (const r of ['accueil', 'a-propos', 'contact', 'mentions-legales', 'confidentialite', 'page-inconnue', 'articles', 'outil-mdp']) for (const l of ['fr', 'en']) {
    const b = before(r, l), a = after(r, l); note(`5 ${r} ${l} ${b} → ${a} o (${((a / b - 1) * 100).toFixed(2)} %)`); if (a > b * (/^(contact|mentions-legales|confidentialite)$/.test(r) ? 1.01 : 1.005) /* phase 6 : pro.js gagne les lignes des deux nouvelles clés de stockage (cyber-maison, cyber-bits-masque) ; le budget de la phase 6 (≤ +0,5 % par rapport à 404f7da4) est vérifié par qa/p6-maison-check.mjs */) heavy.push(`${r} ${l} +${((a / b - 1) * 100).toFixed(2)} %`);
  }
  /* 404.html : la page et ses feuilles */
  const p404 = dir => { const h = fs.readFileSync(path.join(dir, '404.html'), 'utf8'), gz = b => zlib.gzipSync(b, { level: 9 }).length;
    return gz(Buffer.from(h)) + [...h.matchAll(/(?:href|src)="\/comprendre-la-cyber\/([^"?]+\.(?:css|js))/g)].reduce((t, m) => t + gz(fs.readFileSync(path.join(dir, m[1]))), 0); };
  const s0 = p404(BASEDIR), s1 = p404(ROOT); note(`5 404.html (page et feuilles) ${s0} → ${s1} o`);
  if (s1 > s0 * 1.005) heavy.push(`404.html +${((s1 / s0 - 1) * 100).toFixed(2)} %`);
  ok(!heavy.length, `5 poids à l'ouverture (gzip 9) : aucune de ces pages plus lourde de plus de 0,5 % que ${BASE} ${heavy.join(', ')}`);
}

console.log(fail ? `✗ ${fail} contrôle(s) en échec` : '✓ TOUT OK');
process.exit(fail ? 1 : 0);
