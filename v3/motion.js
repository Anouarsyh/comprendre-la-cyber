/* =========================================================================
   v3/motion.js · Refonte V3, lot 2 « Fondations visuelles » (24 déc. 2026)
   Petit module de mouvement, sans dépendance. N'est chargé par aucune page actuelle (seulement #kit-v3).
   1. transition(update, {type})  : change de vue avec document.startViewTransition si le navigateur le sait,
                                    sinon applique le changement puis un simple fondu ; rien du tout sous mouvement réduit.
                                    type « page » (défaut) ou « univers » (passage Comprendre ↔ Pratiquer).
   2. reveal(racine)              : révélation au défilement des blocs [data-reveal] SITUÉS SOUS L'ÉCRAN au chargement,
                                    par IntersectionObserver. Sans script, sans l'API ou sous mouvement réduit : tout est
                                    visible d'emblée. Un bloc reçoit le focus ou la page s'imprime : il est révélé aussitôt.
                                    Jamais sur le texte de lecture (règle de DESIGN-SYSTEM.md).
   3. reduced()                   : vrai si l'appareil demande moins de mouvement.
   Expose window.CYMotion. Aucune requête réseau, aucun stockage, aucun style en ligne écrit.
   ========================================================================= */
(function () {
'use strict';
if (typeof window === 'undefined' || typeof document === 'undefined') return;

const RM = '(prefers-reduced-motion: reduce)';
function reduced() {
  try { return !!(window.matchMedia && window.matchMedia(RM).matches); } catch (e) { return false; }
}

/* ---------- 1. Transitions de vue ---------- */
function transition(update, opts) {
  const type = opts && opts.type === 'univers' ? 'univers' : 'page';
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
  /* Repli : la vue change d'abord, puis un fondu court sur la zone principale (classe de components.css) */
  run();
  if (target && target.classList) {
    target.classList.remove('cc-fondu');
    void target.offsetWidth;   // relance l'animation si elle vient de jouer
    target.classList.add('cc-fondu');
    target.addEventListener('animationend', () => target.classList.remove('cc-fondu'), { once: true });
  }
  return Promise.resolve();
}

/* ---------- 2. Révélation au défilement ---------- */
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
    if (!h || top < h) continue;   // déjà à l'écran (ou taille inconnue) : on ne cache rien
    el.classList.add('cc-reveal-attente');
    io.observe(el); n++;
  }
  return n;
}
/* Un bloc encore en attente qui reçoit le focus (clavier) est révélé tout de suite ; à l'impression, tout l'est. */
document.addEventListener('focusin', e => { const el = e.target && e.target.closest && e.target.closest('.cc-reveal-attente'); if (el) show(el); });
window.addEventListener('beforeprint', () => document.querySelectorAll('.cc-reveal-attente').forEach(show));
/* L'appareil passe en mouvement réduit en cours de visite : tout ce qui attendait apparaît. */
try { const mq = window.matchMedia && window.matchMedia(RM); if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (mq.matches) document.querySelectorAll('.cc-reveal-attente').forEach(show); }); } catch (e) {}

window.CYMotion = { transition, reveal, reduced };
})();
