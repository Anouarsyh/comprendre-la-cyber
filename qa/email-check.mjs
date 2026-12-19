/* Contrôle de l'adresse de contact, FR et EN.
   Usage : node qa/email-check.mjs [dossier du site]
   - l'adresse de contact n'apparaît jamais en clair dans la page avant le clic (contact, pages légales, à propos, accueil, article) ;
   - sur la page Contact, le bouton l'affiche au clic, sous forme de lien mailto: vers l'adresse configurée ;
   - les liens LinkedIn s'ouvrent avec rel="noopener" ;
   - aucune erreur JavaScript.
   L'adresse n'est pas écrite dans ce test : elle est lue dans la configuration du site (SITE.email, data.js). */
import { ROOT as SITE_ROOT, siteUrl } from './site.mjs';
import fs from 'node:fs'; import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
const dir = SITE_ROOT; const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const routes = ['contact', 'mentions-legales', 'confidentialite', 'a-propos', 'accueil', 'article-passkeys-mfa'];
const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => errs.push(e.message));
const dom = new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g, ''), { runScripts: 'dangerously', url: siteUrl(dir) + '#accueil', virtualConsole: vc, pretendToBeVisual: true });
const w = dom.window; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} });
for (const k of ['IntersectionObserver', 'ResizeObserver']) w[k] = class { observe() {} unobserve() {} disconnect() {} };
w.HTMLCanvasElement.prototype.getContext = () => null; w.fetch = () => Promise.reject(new Error('offline')); w.scrollTo = () => {}; w.Worker = class { postMessage() {} terminate() {} };
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const sc = w.document.createElement('script'); sc.textContent = fs.readFileSync(path.join(dir, m[1]), 'utf8'); w.document.body.appendChild(sc); }
w.document.dispatchEvent(new w.Event('DOMContentLoaded')); w.dispatchEvent(new w.Event('load'));
const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(300);
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const email = String(w.eval("typeof SITE !== 'undefined' && SITE.email || ''"));   // const SITE de data.js (portée globale du script, pas une propriété de window)
ok(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email), 'adresse de contact configurée (SITE.email)');
const user = email.split('@')[0];
for (const lang of ['fr', 'en']) {
  const b = w.document.querySelector(`[data-l="${lang}"]`); b && b.click(); await sleep(100);
  for (const r of routes) {
    w.location.hash = '#' + r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(200);
    const foot = w.document.querySelector('footer,.foot,[role=contentinfo]');
    const h = w.document.querySelector('main').innerHTML + (foot ? foot.innerHTML : '');
    ok(!!user && !h.includes(user), `${lang} ${r} : adresse absente en clair avant le clic`);
    const li = [...w.document.querySelectorAll('a[href*="linkedin.com"]')];
    ok(li.every(a => /\bnoopener\b/.test(a.rel)), `${lang} ${r} : liens LinkedIn en rel="noopener" (${li.length})`);
    if (r === 'contact') {
      const btn = [...w.document.querySelectorAll('button')].find(x => /email|adresse|address/i.test(x.textContent));
      ok(!!btn, `${lang} contact : bouton « ${btn ? btn.textContent.trim() : '?'} »`);
      if (btn) { btn.click(); await sleep(100); const a = w.document.querySelector('a[href^="mailto:"]');
        ok(!!a && a.getAttribute('href') === 'mailto:' + email, `${lang} contact : après le clic, lien mailto: vers l'adresse configurée`); }
    }
  }
}
ok(!errs.length, 'aucune erreur JS' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK'); process.exit(fail ? 1 : 0);
