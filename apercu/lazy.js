/* =========================================================
   Chargement à la demande. index.html déclare les modules dans des balises inertes
   <script src="…?v=…" type="text/x-lazy" data-…>, que le navigateur ne télécharge pas ; ce fichier ajoute
   le vrai <script> (même origine, même ?v=) quand la page en a besoin. Attributs (détail : ARCHITECTURE.md) :
   data-routes (routes, ou préfixe « article-* »), data-css, data-ready (ce que le module crée : présent = chargé),
   data-need (« search » : à l'ouverture de la recherche), data-after (après l'affichage d'une route, sans l'attendre), data-lib, et data-lang : données d'une seule langue
   (data-en.js ; questions du quiz et termes du glossaire), chargées seulement quand le site est dans cette langue.
   Les outils de build et de test qui insèrent tous les scripts de index.html fonctionnent toujours : rien n'est rechargé.
   ========================================================= */
(() => {
const SEL = 'script[type="text/x-lazy"]';
const tags = () => [...document.querySelectorAll(SEL)];
const jobs = {}, loaded = new Set();
const head = document.head || document.documentElement;

function css(name, v){
  if (document.querySelector(`link[data-lazy-css="${name}"]`)) return Promise.resolve();
  return new Promise(done => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = name + v; l.setAttribute('data-lazy-css', name);
    l.onload = l.onerror = () => done();
    setTimeout(done, 4000);   // une feuille de style lente ne bloque pas la page
    head.appendChild(l);
  });
}
/* Charge le script d'une balise inerte (une seule fois) et ses feuilles de style. */
function load(tag){
  const src = tag.getAttribute('src');
  if (jobs[src]) return jobs[src];
  const v = (/\?[^#]*/.exec(src) || [''])[0];
  const styles = (tag.getAttribute('data-css') || '').split(/\s+/).filter(Boolean).map(n => css(n, v));
  const js = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = () => { loaded.add(src); ok(); };
    s.onerror = () => { delete jobs[src]; s.remove(); ko(new Error('chargement impossible : ' + src)); };
    document.body.appendChild(s);
  });
  return jobs[src] = Promise.all([js, ...styles]).then(() => {});
}
const list = (t, a) => (t.getAttribute(a) || '').split(/\s+/).filter(Boolean);
/* [route, balise] pour chaque route exacte déclarée dans data-routes (les préfixes « …* » n'ont pas de vue d'attente) */
const routes = () => tags().flatMap(t => list(t, 'data-routes').filter(r => !r.endsWith('*')).map(r => [r, t]));
const fits = (t, h) => list(t, 'data-routes').some(r => r.endsWith('*') ? h.startsWith(r.slice(0, -1)) : r === h);
/* Le module de la balise a-t-il déjà été exécuté (chargé ici, ou inséré directement par un outil de build ou de test) ? */
function ready(t){
  if (loaded.has(t.getAttribute('src'))) return true;
  const mark = t.getAttribute('data-ready');
  if (mark) return mark.split('.').reduce((o, k) => o == null ? o : o[k], window) != null;
  const R = window.CY && CY.ROUTES, ids = list(t, 'data-routes').filter(r => !r.endsWith('*'));
  return !!R && ids.length > 0 && ids.every(id => R[id] && R[id][0] && !R[id][0].lazy);
}
/* Balises à charger avant d'afficher la route h (jamais celles dont le chargement a échoué). */
/* une balise data-lang ne sert que dans sa langue (l'autre fichier est chargé au changement de langue) */
const inLang = t => { const l = t.getAttribute('data-lang'); return !l || l === (window.CY && CY.LANG); };
const pending = h => tags().filter(t => !t.failed && fits(t, h) && inLang(t) && !ready(t));
/* Charge tout ce qu'un besoin hors route demande ; résolu avec le nombre de modules ajoutés (0 : tout était là). */
function need(name){
  const w = tags().filter(t => !t.failed && list(t, 'data-need').includes(name) && inLang(t) && !ready(t));
  return Promise.all(w.map(t => load(t).catch(e => { t.failed = true; console.warn(e.message); }))).then(() => w.length);
}
const langTag = l => tags().find(t => t.getAttribute('data-lang') === l && !t.hasAttribute('data-routes'));
/* Contenus anglais : résolu quand la constante EN existe. */
function en(){
  if (typeof EN !== 'undefined') return Promise.resolve();
  const t = langTag('en');
  if (!t) return Promise.reject(new Error('data-en.js absent'));
  return load(t).then(() => { if (typeof EN === 'undefined') throw new Error('EN absent après chargement'); });
}
/* Anticipation : au survol à la souris ou au focus clavier d'un lien vers une route pas encore chargée,
   le téléchargement commence (sans rien afficher), pour que la page s'ouvre sans attente. */
function intent(e){
  if (e.type === 'pointerover' && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;   // au doigt : pas d'anticipation pendant un défilement
  const el = e.target && e.target.closest ? e.target : null; if (!el) return;
  const lb = el.closest('.lang button[data-l]');
  if (lb){   /* l'autre langue : ses contenus, et les données de cette langue dont la page ouverte a besoin */
    const l = lb.dataset.l; if (l === 'en') en().catch(() => {});
    if (window.CY) tags().filter(t => t.getAttribute('data-lang') === l && fits(t, CY.here()) && !ready(t)).forEach(t => load(t).catch(() => {}));
    return;
  }
  const a = el.closest('a[href^="#"]'); if (!a || !window.CY) return;
  /* au doigt, l'appui (pointerdown) précède le clic : le téléchargement part un peu plus tôt */
  const h = (a.getAttribute('href').slice(1) || 'accueil').split('/')[0];
  pending(h).forEach(t => load(t).catch(() => {}));
}
['pointerover', 'pointerdown', 'focusin'].forEach(ev => document.addEventListener(ev, intent, {passive:true}));

/* Lot F2 : modules d'agrément d'une page (data-after : animation de l'accueil), chargés APRÈS son affichage, sans le retarder ;
   résolu avec le nombre de modules ajoutés. */
function after(h){
  const w = tags().filter(t => !t.failed && list(t, 'data-after').some(r => r === h) && !ready(t));
  return Promise.all(w.map(t => load(t).catch(e => { t.failed = true; console.warn(e.message); }))).then(() => w.length);
}
window.CYLazy = {load, routes, en, pending, ready, need, after};
})();
