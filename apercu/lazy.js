/* lazy.js · chargement à la demande des balises <script type="text/x-lazy"> d'index.html (data-routes, data-css, data-ready, data-need, data-after, data-lib, data-lang) : ARCHITECTURE.md. Commentaires détaillés retirés au lot 3 de la V3 (budget de poids, V3-15). */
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
    setTimeout(done, 4000);
    head.appendChild(l);
  });
}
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
const routes = () => tags().filter(t => !t.hasAttribute('data-corps')).flatMap(t => list(t, 'data-routes').filter(r => !r.endsWith('*')).map(r => [r, t]));
const fits = (t, h) => list(t, 'data-routes').some(r => r.endsWith('*') ? h.startsWith(r.slice(0, -1)) : r === h);
function ready(t){
  if (loaded.has(t.getAttribute('src'))) return true;
  const mark = t.getAttribute('data-ready');
  if (mark) return mark.split('.').reduce((o, k) => o == null ? o : o[k], window) != null;
  const R = window.CY && CY.ROUTES, ids = list(t, 'data-routes').filter(r => !r.endsWith('*'));
  return !!R && ids.length > 0 && ids.every(id => R[id] && R[id][0] && !R[id][0].lazy);
}
const inLang = t => { const l = t.getAttribute('data-lang'); return !l || l === (window.CY && CY.LANG); };
const pending = h => tags().filter(t => !t.failed && fits(t, h) && inLang(t) && !ready(t));
function need(name){
  const w = tags().filter(t => !t.failed && list(t, 'data-need').includes(name) && inLang(t) && !ready(t));
  return Promise.all(w.map(t => load(t).catch(e => { t.failed = true; console.warn(e.message); }))).then(() => w.length);
}
const langTag = l => tags().find(t => t.getAttribute('data-lang') === l && !t.hasAttribute('data-routes'));
function en(){
  if (typeof EN !== 'undefined') return Promise.resolve();
  const t = langTag('en');
  if (!t) return Promise.reject(new Error('data-en.js absent'));
  return load(t).then(() => { if (typeof EN === 'undefined') throw new Error('EN absent après chargement'); });
}
function intent(e){
  if (e.type === 'pointerover' && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
  const el = e.target && e.target.closest ? e.target : null; if (!el) return;
  const lb = el.closest('.lang button[data-l]');
  if (lb){
    const l = lb.dataset.l; if (l === 'en') en().catch(() => {});
    if (window.CY) tags().filter(t => t.getAttribute('data-lang') === l && fits(t, CY.here()) && !ready(t)).forEach(t => load(t).catch(() => {}));
    return;
  }
  const a = el.closest('a[href^="#"]'); if (!a || !window.CY) return;
  const h = (a.getAttribute('href').slice(1) || 'accueil').split('/')[0];
  pending(h).forEach(t => load(t).catch(() => {}));
}
['pointerover', 'pointerdown', 'focusin'].forEach(ev => document.addEventListener(ev, intent, {passive:true}));

function after(h){
  const w = tags().filter(t => !t.failed && list(t, 'data-after').some(r => r.endsWith('*') ? h.startsWith(r.slice(0, -1)) : r === h) && !ready(t));
  return Promise.all(w.map(t => load(t).catch(e => { t.failed = true; console.warn(e.message); }))).then(() => w.length);
}
window.CYLazy = {load, routes, en, pending, ready, need, after};
})();
