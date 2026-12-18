/* =========================================================
   Chargement à la demande (lot « chargement allégé »).
   Les gros scripts propres à un outil ou à un jeu, et la version anglaise
   des contenus (data-en.js), ne sont plus chargés à chaque visite.
   index.html les garde dans des balises inertes, que le navigateur ne télécharge pas :
     <script src="tool-email.js?v=…" type="text/x-lazy" data-routes="outil-email" data-css="tool-email.css"></script>
     <script src="data-en.js?v=…" type="text/x-lazy" data-lang="en"></script>
   Ce fichier lit ces balises et ajoute le vrai <script> (même origine, même ?v=)
   quand la page en a besoin. app.js s'en sert ainsi :
     - au démarrage, chaque route listée qui n'est pas encore enregistrée reçoit une vue d'attente ;
     - à l'ouverture de la route, le script (et sa feuille de style) est chargé, puis la page s'affiche ;
     - data-en.js est chargé avant d'afficher le site en anglais.
   Les outils de build et de test qui insèrent eux-mêmes tous les scripts de index.html
   continuent de fonctionner : les routes y sont déjà enregistrées, rien n'est rechargé.
   ========================================================= */
(() => {
const SEL = 'script[type="text/x-lazy"]';
const tags = () => [...document.querySelectorAll(SEL)];
const jobs = {};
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
    s.onload = () => ok();
    s.onerror = () => { delete jobs[src]; s.remove(); ko(new Error('chargement impossible : ' + src)); };
    document.body.appendChild(s);
  });
  return jobs[src] = Promise.all([js, ...styles]).then(() => {});
}
/* [route, balise] pour chaque route déclarée dans data-routes */
const routes = () => tags().flatMap(t => (t.getAttribute('data-routes') || '').split(/\s+/).filter(Boolean).map(r => [r, t]));
const langTag = l => tags().find(t => t.getAttribute('data-lang') === l);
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
  if (el.closest('#lang button[data-l="en"]')){ en().catch(() => {}); return; }
  const a = el.closest('a[href^="#"]'); if (!a || !window.CY) return;
  const r = CY.ROUTES[a.getAttribute('href').slice(1)];
  if (r && r[0] && r[0].lazy) load(r[0].lazy).catch(() => {});
}
['pointerover', 'focusin'].forEach(ev => document.addEventListener(ev, intent, {passive:true}));

window.CYLazy = {load, routes, en};
})();
