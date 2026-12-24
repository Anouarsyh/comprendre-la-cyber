/* v3/motion.js · Refonte V3 : mouvement sans dépendance, branché sur le routeur au lot 3. Expose window.CYMotion :
   transition(maj, {type}) : View Transitions si présentes (type page, univers ou theme), sinon fondu court ; rien sous mouvement réduit.
   reveal(racine) : seuls les blocs [data-reveal] situés sous l'écran attendent (IntersectionObserver) ; sans l'API, sous mouvement
   réduit, au focus ou à l'impression, tout est visible (V3-13). reduced() : l'appareil demande moins de mouvement.
   Aucune requête, aucun stockage, aucun style en ligne. Charte : docs/redesign/DESIGN-SYSTEM.md § 9 */
(function () {
'use strict';
if (typeof window === 'undefined' || typeof document === 'undefined') return;
const RM = '(prefers-reduced-motion: reduce)';
function reduced() {
  try { return !!(window.matchMedia && window.matchMedia(RM).matches); } catch (e) { return false; }
}
function transition(update, opts) {
  const type = opts && /^(univers|theme)$/.test(opts.type) ? opts.type : 'page';
  const target = (opts && opts.target) || document.getElementById('main');
  const run = () => { try { update(); } catch (e) { console.error('[CYMotion]', e); } };
  if (reduced()) { run(); return Promise.resolve(); }
  if (typeof document.startViewTransition === 'function') {
    const root = document.documentElement;
    root.setAttribute('data-vt', 'v3-' + type);
    let t;
    try { t = document.startViewTransition(run); }
    catch (e) { root.removeAttribute('data-vt'); run(); return Promise.resolve(); }
    const done = t && t.finished ? t.finished : Promise.resolve();
    return done.catch(() => {}).then(() => root.removeAttribute('data-vt'));
  }
  run();
  if (type !== 'theme' && target && target.classList) {
    target.classList.remove('cc-fondu');
    void target.offsetWidth;
    target.classList.add('cc-fondu');
    target.addEventListener('animationend', () => target.classList.remove('cc-fondu'), { once: true });
  }
  return Promise.resolve();
}
let io = null;
const show = el => { el.classList.remove('cc-reveal-attente'); el.classList.add('cc-reveal-in'); if (io) io.unobserve(el); };
function reveal(root) {
  const scope = root || document;
  const items = [...scope.querySelectorAll('[data-reveal]')];
  if (!items.length || reduced() || typeof window.IntersectionObserver !== 'function') return 0;
  if (!io) io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) show(e.target); }), { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  const h = window.innerHeight || document.documentElement.clientHeight || 0;
  let n = 0;
  for (const el of items) {
    if (el.classList.contains('cc-reveal-in')) continue;
    const top = el.getBoundingClientRect ? el.getBoundingClientRect().top : 0;
    if (!h || top < h) continue;
    el.classList.add('cc-reveal-attente');
    io.observe(el); n++;
  }
  return n;
}
document.addEventListener('focusin', e => { const el = e.target && e.target.closest && e.target.closest('.cc-reveal-attente'); if (el) show(el); });
window.addEventListener('beforeprint', () => document.querySelectorAll('.cc-reveal-attente').forEach(show));
try { const mq = window.matchMedia && window.matchMedia(RM); if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (mq.matches) document.querySelectorAll('.cc-reveal-attente').forEach(show); }); } catch (e) {}
window.CYMotion = { transition, reveal, reduced };
})();
