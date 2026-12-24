/* Contrôle du parcours « Débuter en cyber » : page, cases, progression, encadré article, accès depuis l'accueil, statique.
      Lot 3 de la V3 (V3-10) : la coque change (deux univers, panneau d'univers, tiroir, barre du bas Accueil / Comprendre / Pratiquer / Recherche / Aide) ; le lien et l'état actif de Débuter sont vérifiés dans le panneau Comprendre, le tiroir et la barre du bas.
   Lot F4 : le bandeau « Débuter » de l'accueil est remplacé par l'action principale de l'accueil (« Commencer le parcours »). */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'fs'; import path from 'path';
const ROOT = SITE_ROOT;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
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
  w.Element.prototype.scrollIntoView = function () { w.__scrolled = this.id; };
  if (!w.CSS) w.CSS = {}; if (!w.CSS.escape) w.CSS.escape = s => s;
  w.localStorage.setItem('cyber-lang', JSON.stringify(lang));
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(ROOT, m[1]), 'utf8'); w.document.body.appendChild(sc); }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await sleep(200);
  const go = async r => { w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(80); };
  return { w, go, errors };
}
for (const lang of ['fr', 'en']) {
  const { w, go, errors } = await boot(lang); const d = w.document;
  /* lot R3 : sur mobile, « Débuter » est le premier onglet de la barre basse (#tabbar) ; l'ancien menu mobile (#sheet) ne garde que les pages de « Plus » */
  ok(!!d.querySelector('#mainnav a[href="#debuter"]') && !!d.querySelector('#tiroir a[href="#debuter"]') && !!d.querySelector('#foot-cols a[href="#debuter"]'), `${lang} lien Parcours (Débuter) : panneau Comprendre, tiroir, pied de page`);
  await go('accueil');
  /* lot 4 de la V3 : l'action principale de l'accueil est le bouton principal V3 (un seul par page) */
  ok(!!d.querySelector('#main .cc-acc-hero .cc-btn--primaire[href="#debuter"]'), `${lang} accueil : action principale vers le parcours (lot F4, bouton V3 au lot 4)`);
  await go('debuter');
  const steps = [...d.querySelectorAll('#main .pc-step')];
  ok(steps.length === 8, `${lang} page parcours : ${steps.length} étapes`);
  ok(d.querySelector('#mainnav a[href="#debuter"]').getAttribute('aria-current') === 'page' && d.querySelector('#nu-comprendre').getAttribute('aria-current') === 'true' && d.querySelector('#tabbar [data-bb="comprendre"]').getAttribute('aria-current') === 'true', `${lang} Parcours marqué dans le panneau, univers Comprendre marqué (barre du haut et barre du bas)`);
  const links = [...d.querySelectorAll('#main .pc-res a')].map(a => a.getAttribute('href').slice(1));
  const bad = links.filter(h => !(w.CY.ROUTES[h] || (h.startsWith('article-') && w.eval('ARTICLES').some(a => 'article-' + a.slug === h))));
  ok(links.length >= 10 && bad.length === 0, `${lang} ${links.length} liens de ressources, tous valides ${bad.join(',')}`);
  ok(steps.every(s => s.querySelector('.pc-res a')), `${lang} chaque étape a au moins une ressource`);
  const ids = [...d.querySelectorAll('#main [id]')].map(e => e.id); ok(new Set(ids).size === ids.length, `${lang} identifiants uniques`);
  const bar = d.querySelector('.pc-bar');
  ok(bar.getAttribute('aria-valuenow') === '0', `${lang} progression à 0 au départ`);
  const c = d.querySelectorAll('#main input[data-pc]');
  c[0].checked = true; c[0].dispatchEvent(new w.Event('change')); c[2].checked = true; c[2].dispatchEvent(new w.Event('change'));
  ok(bar.getAttribute('aria-valuenow') === '2' && steps[0].classList.contains('is-done') && /2/.test(d.querySelector('#pc-count').textContent), `${lang} deux cases cochées : progression 2/8`);
  const saved = JSON.parse(w.localStorage.getItem('cyber-parcours')); ok(saved && saved.done.length === 2, `${lang} progression gardée dans ce navigateur`);
  await go('articles'); await go('debuter');
  ok(d.querySelector('.pc-bar').getAttribute('aria-valuenow') === '2' && d.querySelectorAll('#main input[data-pc]:checked').length === 2, `${lang} progression retrouvée en revenant`);
  d.querySelectorAll('#main input[data-pc]').forEach(x => { if (!x.checked){ x.checked = true; x.dispatchEvent(new w.Event('change')); } });
  ok(!d.querySelector('#pc-end').hidden, `${lang} message de fin quand tout est coché`);
  d.querySelector('#pc-reset').click();
  ok(d.querySelector('.pc-bar').getAttribute('aria-valuenow') === '0' && d.querySelector('#pc-end').hidden && !d.querySelectorAll('#main input[data-pc]:checked').length, `${lang} « Recommencer » efface tout`);
  await go('article-passkeys-mfa');
  const box = d.querySelector('#main .pc-art');
  ok(!!box && /3/.test(box.textContent) && !!box.querySelector('a[href="#article-sauvegarde-rancongiciel"]'), `${lang} article passkeys : encadré étape 3, lien vers l’étape suivante`);
  ok(!box.closest('.sources') && box.nextElementSibling && box.nextElementSibling.classList.contains('art-share'), `${lang} encadré placé avant le partage`);
  box.querySelector('.pc-mark').click();
  ok(JSON.parse(w.localStorage.getItem('cyber-parcours')).done.includes('mfa') && box.querySelector('.pc-mark').getAttribute('aria-pressed') === 'true', `${lang} « Marquer comme faite » depuis l’article`);
  await go('article-histoire-chiffrement');
  ok(!d.querySelector('#main .pc-art'), `${lang} pas d’encadré hors parcours`);
  await go('debuter');
  ok(d.querySelector('#pc-mfa').classList.contains('is-done'), `${lang} étape cochée depuis l’article visible sur la page`);
  const P = w.CY.PAGES().find(p => p[0] === 'debuter'); ok(!!P, `${lang} recherche : parcours indexé`);
  ok(errors.length === 0, `${lang} aucune erreur JS ${errors.slice(0,3).join(' | ')}`);
}
for (const lang of ['fr', 'en']) {
  const f = path.join(ROOT, lang, 'debuter', 'index.html');
  const st = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  ok(st && !/<input|<button/.test(st.split('<main')[1] || ''), `${lang} page statique parcours sans case ni bouton`);
  ok(/class="pc-step"/.test(st) && (st.match(/class="pc-step"/g) || []).length === 8, `${lang} page statique : 8 étapes`);
  const sa = fs.readFileSync(path.join(ROOT, lang, 'article-passkeys-mfa', 'index.html'), 'utf8');
  ok(/class="pc-art"/.test(sa) && /href="..\/debuter\/"/.test(sa), `${lang} article statique : encadré avec lien vers le parcours statique`);
}
ok(/\/fr\/debuter\//.test(fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8')), 'plan du site : parcours présent');
console.log(fail ? `\n${fail} ÉCHEC(S)` : '\nTOUT OK'); process.exit(fail ? 1 : 0);
