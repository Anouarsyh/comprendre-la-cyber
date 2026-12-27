/* Contrôle de la phase 5, partie « jeux » : vignettes animées des 21 jeux (images/v5/jeu-*.svg) ; phase 6 : 22 avec Ma maison numérique (qa/p6-maison-check.mjs).
   1. fichiers : une vignette par jeu des deux catégories (v3/jeux.js), aucune en trop ;
   2. chaque fichier : SVG bien formé, scène 320 × 180, poids entre 4 et 14 Ko (non compressé) ;
   3. mouvement : animations et images clés seulement sous @media (prefers-reduced-motion: no-preference), boucle de 4 à 8 s,
      cadence en marches (12 images par seconde au plus ; une marche unique est un simple changement d'état), propriétés transform, opacité, tracé et couleur seulement ;
      le dessin fixe (mouvement réduit) est l'état final de l'animation : chaque classe animée retrouve, avant la remise à zéro,
      les valeurs écrites dans le fichier ; aucun attribut transform sur un élément animé en transform ;
   4. aucune source externe, aucun script, aucun objet étranger, aucune image incrustée, aucun gestionnaire d'événement ;
   5. aucun mot dans l'image : seulement des lettres ou des nombres isolés, sujets des jeux (César, mots mêlés, mot mystère,
      bits, casse-code, pixels), les mêmes en français et en anglais ;
   6. une seule palette, celle du site V3 (encre, ivoire, bleu, vert, ambre, rouge et leurs nuances) ;
   7. catalogue : plus de schémas en traits (VG en ligne, groupes .vg-*), images à la demande, mise en page de l'image,
      cache du service worker ;
   8. rendu (jsdom, FR et EN) : #jeux-divertissement (13) et #jeux-reflexion (9 depuis la phase 6), une image décorative par carte, aucun SVG en
      ligne ; #pratiquer : les deux entrées de jeux ; aucune erreur JS, aucune requête hors du site. */
import { ROOT } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs'; import path from 'path';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; return c; };
const note = m => console.log('· ' + m);

/* ---------------------------------------------------------------------- 1. fichiers */
const JS = rd('v3/jeux.js');
const famSrc = (JS.match(/const FAM = \{[\s\S]*?\n\};/) || [''])[0];
const IDS = [...new Set([...famSrc.matchAll(/'(jeu-[a-z-]+)'/g)].map(m => m[1]))];
const DIR = path.join(ROOT, 'images/v5');
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => /^jeu-.*\.svg$/.test(f)) : [];
ok(IDS.length === 22 && IDS.every(id => files.includes(id + '.svg')) && files.length === 22, `1 une vignette par jeu : ${files.length} fichiers images/v5/jeu-*.svg pour ${IDS.length} jeux ${IDS.filter(id => !files.includes(id + '.svg')).join(', ')}`);

/* ---------------------------------------------------------------------- 2 à 6. chaque fichier */
const PAL = new Set(['#252e42', '#141924', '#171d29', '#1c2333', '#232b3d', '#2c3650', '#3a4663', '#4a5878', '#f7f6f2', '#e6e2d8', '#c8c3b6', '#9a968c',
  '#536bc5', '#7088da', '#93a6ec', '#b9c8e8', '#34406a', '#3e4d86', '#283149', '#7bcf9c', '#2d6548', '#4fa376', '#e8b85a', '#9a6a12', '#a07a2a', '#6e4a0c',
  '#f2938a', '#b3261e', '#d9584e', '#a9433b', '#7e241d', '#7a1f18', '#5e1712', '#05070c', '#0a0d14', '#0e1219', '#fff', '#ffffff', '#000', '#000000']);
const MOT = /^(?:[A-Z]|\d{1,3})$/;
const bad = { size: [], xml: [], motion: [], fixe: [], tf: [], ext: [], txt: [], pal: [] };
let total = 0;
const num = v => parseFloat(v);
const tfOf = s => { const o = { x: 0, y: 0, r: 0, sx: 1, sy: 1 }; if (!s) return o;
  let m; if ((m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(s))) { o.x = num(m[1]); o.y = num(m[2]); }
  if ((m = /rotate\(([-\d.]+)deg\)/.exec(s))) o.r = num(m[1]);
  if ((m = /scale\(([-\d.]+)(?:,\s*([-\d.]+))?\)/.exec(s))) { o.sx = num(m[1]); o.sy = m[2] !== undefined ? num(m[2]) : num(m[1]); }
  return o; };
for (const f of files) {
  const src = fs.readFileSync(path.join(DIR, f), 'utf8'), id = f.slice(0, -4); total += src.length;
  if (src.length < 4096 || src.length > 14336) bad.size.push(`${id} ${src.length} o`);
  const doc = new JSDOM(src, { contentType: 'image/svg+xml' }).window.document, svg = doc.documentElement;
  if (doc.querySelector('parsererror') || svg.nodeName !== 'svg' || svg.getAttribute('viewBox') !== '0 0 320 180' || svg.getAttribute('width') !== '320' || svg.getAttribute('height') !== '180') bad.xml.push(id);
  /* 3. mouvement */
  const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
  const mq = /^@media \(prefers-reduced-motion:\s*no-preference\)\s*\{([\s\S]*)\}\s*$/.exec(css.trim());
  const inner = mq ? mq[1] : '';
  const rules = [...inner.matchAll(/\.([\w-]+)\{animation:([\w-]+) ([\d.]+)s infinite[^}]*\}/g)].map(m => ({ cls: m[1], name: m[2], dur: num(m[3]) }));
  const KF = {}; for (const m of inner.matchAll(/@keyframes ([\w-]+)\{((?:[\d.]+%\{[^}]*\})+)\}/g)) KF[m[1]] = [...m[2].matchAll(/([\d.]+)%\{([^}]*)\}/g)].map(k => [num(k[1]), Object.fromEntries(k[2].split(';').filter(Boolean).map(d => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }))]);
  const outside = css.replace(mq ? mq[0] : '', '');
  const props = new Set(Object.values(KF).flat().flatMap(([, d]) => Object.keys(d)));
  const durs = rules.map(r => r.dur);
  const fast = Object.entries(KF).some(([name, K]) => { const d = (rules.find(r => r.name === name) || {}).dur || 1; return K.some(([p, decl], i) => { const nx = K[i + 1]; if (!nx) return false; const st = /steps\((\d+)\)/.exec(decl['animation-timing-function'] || ''); if (!st) return true; return +st[1] > 1 && +st[1] / Math.max(1e-6, (nx[0] - p) / 100 * d) > 12.6; }); });
  if (!mq || !rules.length || /animation|@keyframes/.test(outside) || rules.some(r => !KF[r.name]) || durs.some(d => d < 4 || d > 8) || new Set(durs).size !== 1 || fast
    || [...props].some(p => !/^(opacity|transform|stroke-dashoffset|fill|stroke|animation-timing-function)$/.test(p))) bad.motion.push(id);
  /* état fixe = état final : dernière image clé avant la remise à zéro (≤ 92 %) comparée aux attributs du fichier */
  for (const r of rules) {
    const K = KF[r.name] || []; const fin = [...K].reverse().find(([p]) => p <= 92); if (!fin) { bad.fixe.push(`${id}.${r.cls} sans état final`); continue; }
    const d = fin[1];
    for (const e of doc.querySelectorAll('.' + r.cls)) {
      const o0 = e.hasAttribute('opacity') ? num(e.getAttribute('opacity')) : 1;
      if ('opacity' in d && Math.abs(num(d.opacity) - o0) > .05) bad.fixe.push(`${id}.${r.cls} opacité ${d.opacity} ≠ ${o0}`);
      const hidden = 'opacity' in d && num(d.opacity) === 0;
      if ('transform' in d && !hidden) { const t = tfOf(d.transform); if (Math.abs(t.x) > .5 || Math.abs(t.y) > .5 || Math.abs(t.r) > .5 || Math.abs(t.sx - 1) > .02 || Math.abs(t.sy - 1) > .02) bad.fixe.push(`${id}.${r.cls} ${d.transform}`); }
      if ('transform' in d && e.hasAttribute('transform')) bad.tf.push(`${id}.${r.cls}`);
      if ('stroke-dashoffset' in d && !hidden && Math.abs(num(d['stroke-dashoffset']) - num(e.getAttribute('stroke-dashoffset') || 0)) > .5) bad.fixe.push(`${id}.${r.cls} tracé ${d['stroke-dashoffset']}`);
      if ('fill' in d && (e.getAttribute('fill') || '').toLowerCase() !== d.fill.toLowerCase()) bad.fixe.push(`${id}.${r.cls} couleur ${d.fill}`);
    }
  }
  /* 4. sources */
  const hrefs = [...doc.querySelectorAll('*')].flatMap(e => [...e.attributes].filter(a => /(^|:)href$/.test(a.name)).map(a => a.value));
  if (/https?:|\/\/[a-z]|@import|javascript:/i.test(src.replace(' xmlns="http://www.w3.org/2000/svg"', '')) || doc.querySelector('script, foreignObject, image, iframe, a') || hrefs.some(h => !h.startsWith('#'))
    || [...src.matchAll(/url\(([^)]*)\)/g)].some(m => !m[1].startsWith('#')) || [...doc.querySelectorAll('*')].some(e => [...e.attributes].some(a => /^on/i.test(a.name)))) bad.ext.push(id);
  /* 5. textes */
  for (const t of doc.querySelectorAll('text')) if (!MOT.test(t.textContent.trim())) bad.txt.push(`${id} « ${t.textContent.trim()} »`);
  /* 6. palette */
  for (const m of src.matchAll(/#[0-9a-fA-F]{3,6}\b/g)) if (!PAL.has(m[0].toLowerCase())) bad.pal.push(`${id} ${m[0]}`);
}
ok(!bad.xml.length, `2 SVG bien formés, scène 320 × 180 ${bad.xml.join(', ')}`);
ok(!bad.size.length, `2 poids de chaque vignette entre 4 et 14 Ko (non compressé) ; total ${total} o pour ${files.length} fichiers ${bad.size.join(', ')}`);
ok(!bad.motion.length, `3 animations sous prefers-reduced-motion: no-preference seulement, boucle de 4 à 8 s, en marches (≤ 12 images/s), transform, opacité, tracé, couleur ${bad.motion.join(', ')}`);
ok(!bad.fixe.length, `3 dessin fixe = état final de l'animation (mouvement réduit) ${bad.fixe.slice(0, 8).join(' | ')}`);
ok(!bad.tf.length, `3 aucun attribut transform sur un élément animé en transform ${bad.tf.join(', ')}`);
ok(!bad.ext.length, `4 aucune source externe, aucun script, objet étranger, image incrustée ni gestionnaire d'événement ${bad.ext.join(', ')}`);
ok(!bad.txt.length, `5 aucun mot dans l'image : lettres ou nombres isolés, identiques en FR et EN ${bad.txt.slice(0, 8).join(', ')}`);
ok(!bad.pal.length, `6 palette du site V3 seulement ${[...new Set(bad.pal)].slice(0, 10).join(', ')}`);

/* ---------------------------------------------------------------------- 7. catalogue et feuilles */
const CSSJ = rd('v3/jeux.css'), VIS = rd('v3/visuels.js'), DET = rd('v3/detente.js'), COMP = rd('v3/components.css'), SW = rd('sw.js');
const IMG = /<img src="images\/v5\/\$\{id\}\.svg" alt="" width="320" height="180" loading="lazy" decoding="async">/;
ok(IMG.test(JS) && !/class="il-|vg-(pop|gl|tr|fl|dr)|cc-ill|CY\.JSC\.mini|pointerover/.test(JS), '7 v3/jeux.js : vignettes en images à la demande (lazy, async, décoratives), plus de schémas en traits ni de scène montée au survol');
ok(!/\.vg-|@keyframes vg-/.test(CSSJ), '7 v3/jeux.css : plus de règles des anciennes vignettes (.vg-*)');
ok(IMG.test(VIS) && /'jeu-phishing': jimg\('jeu-phishing'\)/.test(VIS) && !/TILE|il-p" x="32"/.test(VIS) && /V\.jimg\(x\.id\)/.test(DET) && !/FUN_DECOR|<svg|il-t/.test(DET),
  '7 accueil et #pratiquer : décors de jeux (v3/visuels.js, v3/detente.js) = les mêmes vignettes animées');
ok(/\.v3 \.cc-card-jeu__decor > img \{ display: block; inline-size: 100%; block-size: 100%; object-fit: cover; \}/.test(COMP), '7 v3/components.css : l\'image remplit le cadre 16:9 du décor (pages statiques comprises)');
ok(/FILE_RE = \/\\\.\(\?:[^/]*svg/.test(SW) && /'image'/.test(SW), '7 sw.js : les SVG (destination image) sont gardés comme les autres images du site, par version');

/* ---------------------------------------------------------------------- 8. rendu */
const html = rd('index.html'), NET = [];
async function boot(lang) {
  const vc = new VirtualConsole(), errors = [];
  vc.on('jsdomError', e => { if (!/navigation|getContext|Could not parse CSS/i.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html.replace(/<script src="[^"]+"[^>]*><\/script>/g, ''), { runScripts: 'dangerously', url: 'https://x.test/#accueil', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
  for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.fetch = (...a) => { NET.push(String(a[0])); return Promise.reject(new Error('offline')); };
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.Worker = class { postMessage() {} terminate() {} };
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  const mo = new w.MutationObserver(ms => ms.forEach(mu => mu.addedNodes.forEach(n => {
    if (n.nodeName === 'SCRIPT' && n.src && n.type !== 'text/x-lazy') {
      const u = new URL(n.src); if (u.origin !== 'https://x.test') { NET.push(n.src); return; }
      const sc = w.document.createElement('script'); sc.textContent = rd(u.pathname.slice(1)); w.document.body.appendChild(sc); setTimeout(() => n.dispatchEvent(new w.Event('load')), 0);
    }
    if (n.nodeName === 'LINK' && n.href) { const u = new URL(n.href); if (u.origin !== 'https://x.test') NET.push(n.href); setTimeout(() => n.dispatchEvent(new w.Event('load')), 0); }
  }))); [w.document.head, w.document.body].forEach(n => mo.observe(n, { childList: true }));
  for (const m of html.matchAll(/<script src="([^"?]+)[^"]*"([^>]*)><\/script>/g)) {
    if (/text\/x-lazy/.test(m[2])) { const t = w.document.createElement('script'); t.type = 'text/x-lazy'; for (const a of m[0].matchAll(/(data-[a-z]+|src)="([^"]*)"/g)) t.setAttribute(a[1], a[2]); w.document.body.appendChild(t); continue; }
    const sc = w.document.createElement('script'); sc.textContent = rd(m[1]); w.document.body.appendChild(sc);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(250);
  const go = async (r, sel) => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); for (let i = 0; i < 80 && !w.document.querySelector(sel); i++) await sleep(50); await sleep(50); };
  return { w, go, errors };
}
const ERR = [];
for (const lang of ['fr', 'en']) {
  const B = await boot(lang), $$ = s => [...B.w.document.querySelectorAll(s)];
  for (const [r, n] of [['jeux-divertissement', 13], ['jeux-reflexion', 9]]) {
    await B.go(r, '#main .cc-vg-carte');
    const cards = $$('#main .cc-vg-carte'), badC = [];
    for (const c of cards) {
      const id = c.querySelector('h3 a').getAttribute('href').slice(1), im = c.querySelectorAll('.cc-vg img'), i = im[0];
      if (im.length !== 1 || c.querySelector('.cc-vg svg') || i.getAttribute('src') !== `images/v5/${id}.svg` || i.getAttribute('alt') !== '' || i.getAttribute('loading') !== 'lazy' || i.getAttribute('decoding') !== 'async'
        || i.getAttribute('width') !== '320' || i.getAttribute('height') !== '180' || !fs.existsSync(path.join(ROOT, `images/v5/${id}.svg`)) || !c.querySelector('h3 a') || !c.querySelector('.cc-vg-carte__d') || !c.querySelector('.cc-mode')) badC.push(id);
    }
    ok(cards.length === n && !badC.length, `8 ${lang} #${r} : ${cards.length} cartes, une vignette animée décorative chacune (titre, phrase, mode et lien inchangés) ${badC.join(', ')}`);
  }
  await B.go('pratiquer', '#main .cc-p-entree');
  const ent = $$('#main .cc-p-entree .cc-card-jeu__decor > img');
  ok(ent.map(i => i.getAttribute('src')).join() === 'images/v5/jeu-mot.svg,images/v5/jeu-phishing.svg' && ent.every(i => i.getAttribute('alt') === '' && i.getAttribute('loading') === 'lazy'), `8 ${lang} #pratiquer : les deux entrées de jeux illustrées par les vignettes animées`);
  ERR.push(...B.errors); B.w.close();
}
ok(!ERR.length, `8 aucune erreur JS ${ERR.slice(0, 3).join(' | ')}`);
ok(!NET.length, `8 aucune requête hors du site ${NET.slice(0, 3).join(' ')}`);
note(`${files.length} vignettes, ${total} o en tout (moyenne ${Math.round(total / Math.max(1, files.length))} o), chargées à la demande`);
console.log(fail ? `\n✗ ${fail} échec(s)` : '\nTOUT OK');
process.exit(fail ? 1 : 0);
