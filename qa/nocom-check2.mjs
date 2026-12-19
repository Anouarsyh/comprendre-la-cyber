/* Contrôle « aucune offre, aucun prix » sur toutes les vues, FR et EN. Sur #jeu-ia, le texte des scénarios fictifs
   (game-ia.js) est ignoré, le reste de la page est vérifié ; Math.random est remplacé par un tirage à graine : même partie à chaque lancement. Usage : node qa/nocom-check2.mjs [site] */
import { ROOT as SITE_ROOT, siteUrl, seeded } from './site.mjs';
import fs from 'node:fs'; import path from 'node:path';
import {JSDOM, VirtualConsole} from 'jsdom';
const dir=SITE_ROOT; const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const vc=new VirtualConsole(); const errs=[]; vc.on('jsdomError',e=>errs.push(e.message));
const dom=new JSDOM(html.replace(/<script src="[^"]+"><\/script>/g,''),{runScripts:'dangerously',url:siteUrl(dir)+'#accueil',virtualConsole:vc,pretendToBeVisual:true});
const w=dom.window; w.Math.random=seeded();   /* tirages au hasard (game-ia.js…) rendus déterministes */
w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){}});
for(const k of ['IntersectionObserver','ResizeObserver']) w[k]=class{observe(){}unobserve(){}disconnect(){}};
w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='canvas'?{width:300,height:300}:k==='measureText'?()=>({width:10}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='getImageData'?()=>({data:[]}):()=>{},set:()=>true}); w.fetch=()=>Promise.reject(new Error('offline')); w.scrollTo=()=>{}; w.Worker=class{postMessage(){}terminate(){}}; w.Element.prototype.scrollIntoView=function(){};
for(const m of html.matchAll(/<script src="([^"?]+)/g)){ const sc=w.document.createElement('script'); sc.textContent=fs.readFileSync(path.join(dir,m[1]),'utf8'); w.document.body.appendChild(sc); }
w.document.dispatchEvent(new w.Event('DOMContentLoaded')); w.dispatchEvent(new w.Event('load'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); await sleep(300);
let fail=0; const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m); if(!c) fail++;};
const go=async r=>{w.location.hash='#'+r; w.dispatchEvent(new w.HashChangeEvent('hashchange')); await sleep(250);};
const $=s=>w.document.querySelector(s);
let scrolled=[]; w.Element.prototype.scrollIntoView=function(){ scrolled.push(this.id); };
const BAD = /(\$\s?\d|\d\s?\$|\bHT\b|excl\. tax|devis|\bquote\b|premier point|first cyber check|\bréserver|book a|\bsession(s)? (d’une|en visio)|video session|formation et accompagnement|training and support|relisons-le|let’s review|offre|launch offer|tarif|\brate:|accompagnement|services pour les professionnels|services for professionals|voir les services|see the services)/i;
const routes = Object.keys(w.CY.ROUTES);
/* Conteneurs exacts des données de scénario dans game-ia.js (render, srcBlock, actBlock, feedback, summary) :
   titre .ia-t, demande .ia-req, en-têtes de la source (span après .ia-src-k), lignes .ia-src-b, action .ia-verb et .ia-params,
   explication et leçon du retour (.ia-fb > p sans classe, .ia-les), récapitulatifs (.ia-sum, .ia-recap). */
const FICT = ['#ia .ia-card .ia-t', '#ia .ia-card .ia-req', '#ia .ia-card .ia-src-h > span:not(.ia-src-k)', '#ia .ia-card .ia-src-b', '#ia .ia-card .ia-verb', '#ia .ia-card .ia-params', '#ia .ia-fb > p:not([class])', '#ia .ia-fb .ia-les', '#ia .ia-sum', '#ia .ia-recap'];
let fictSeen = 0;
function fictless(main, r){
  const c = main.cloneNode(true); let n = 0;
  for (const s of FICT) for (const el of c.querySelectorAll(s)) { el.remove(); n++; }
  fictSeen += n;
  ok(n >= 6 && c.querySelector('h1') && c.querySelector('#ia .ia-card .ia-step h3') && c.querySelector('#ia .ia-dec button') && c.querySelector('.note'), `${r} : ${n} blocs de scénario fictif ignorés, reste de la page vérifié (titre, étapes, décisions, note)`);
  return c;
}
ok(!routes.includes('services') && !routes.includes('premier-point'), 'routes services et premier-point absentes');
for (const lang of ['fr', 'en']) {
  $(`[data-l="${lang}"]`)?.click(); await sleep(100);
  const chrome = ['#mainnav', '#tabbar', '#sheet', '#foot-cols', 'footer'].map(s => $(s)?.textContent || '').join(' ');
  ok(!/services/i.test(chrome) || !/\bServices\b/.test(chrome), `${lang} menus et pied de page : pas de « Services »`);
  ok(!w.document.querySelector('a[href="#services"],a[href="#premier-point"]'), `${lang} aucun lien #services ou #premier-point (chrome)`);
  ok(!!w.document.querySelector('#foot-cols a[href*="linkedin.com"]'), `${lang} LinkedIn gardé dans le pied de page`);
  const hits = [];
  for (const r of [...routes, 'article-questionnaire-securite-client-assureur', 'article-passkeys-mfa']) {
    if (r === 'article-questionnaire-securite-client-assureur' || r === 'article-passkeys-mfa' || true) {}
    await go(r);
    const main = $('#main');
    // #jeu-ia : seul le texte des scénarios fictifs tirés au hasard (game-ia.js) est ignoré.
    // Tout le reste de la page (titre, consignes, outils, boutons de décision, note, pied) reste vérifié.
    const scope = r === 'jeu-ia' ? fictless(main, r) : main;
    const txt = scope.textContent;
    if (main.querySelector('a[href="#services"],a[href="#premier-point"],.pp-tool,.pro-go,.pro-up,.pro-quote')) hits.push(r + ' (bloc ou lien commercial)');
    // contenu pédagogique : on ne regarde que les encadrés hors corps d'article
    const outside = [...scope.children].filter(c => !c.matches('article, .art-body, .prose')).map(c => c.textContent).join(' ');
    const m = (r.startsWith('article-') ? '' : txt).match(BAD) || outside.match(/(\$\s?\d|\bHT\b|excl\. tax|devis|quote request|\bréserver|launch offer|services pour|services for)/i);
    if (m) hits.push(r + ' → « ' + m[0] + ' »');
  }
  ok(!hits.length, `${lang} ${routes.length + 2} vues sans offre ni prix` + (hits.length ? ' : ' + hits.join(' | ') : ''));
  await go('accueil'); ok(!$('.hero-pro') && !$('.pro-band'), `${lang} accueil sans bandeau Services`);
  await go('contact'); ok(!$('#q-form') && !!$('[data-mail]'), `${lang} contact : email au clic, sans formulaire de devis`);
}
const pages = w.CY.PAGES ? w.CY.PAGES().map(p => p[0]) : []; ok(!pages.includes('services') && !pages.includes('premier-point'), 'recherche : pages commerciales retirées');
ok(!errs.length, 'aucune erreur JS' + (errs.length ? ' : ' + errs.slice(0, 3).join(' | ') : ''));
console.log(fail ? `✗ ${fail} échec(s)` : 'TOUT OK'); process.exit(fail ? 1 : 0);
