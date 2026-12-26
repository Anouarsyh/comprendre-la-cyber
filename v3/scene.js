/* v3/scene.js · phase 4, pages d'outil : mini-animation de « À quoi ça sert » (pas `an` de v3/usages/), résultat animé quand il change (rendu seulement), résultat remonté sur petit écran. Détails : DECISIONS.md P4-09 à P4-11 (commentaires retirés pour le budget de poids). */
(() => {
if (!window.CY) return;
const RM = '(prefers-reduced-motion: reduce)', calm = () => !!(window.matchMedia && matchMedia(RM).matches);
const TX = {fr: ['Mettre l’animation en pause', 'Relancer l’animation'], en: ['Pause the animation', 'Play the animation']};
const ICO = ['<path d="M8 5v14M16 5v14"/>', '<path d="M7 4.5v15l12-7.5z"/>'];
const EZ = CY.EZ = 'cubic-bezier(.2,.7,.2,1)';
let paused = false, cur = null;
function frames(ty, a, t0, t1, L){
  const A = t0 / L, B = t1 / L, E1 = (L - .75) / L, E2 = (L - .2) / L, k = [];
  const f = (o, p) => k.push(Object.assign({offset: Math.min(1, Math.max(0, o)), easing: EZ}, p));
  const tr = p => `translate(${p[0]}px, ${p[1]}px)`;
  if (ty === 'w'){ const d = v => ({strokeDasharray: '1 3', strokeDashoffset: v}); f(0, Object.assign(d(1.05), {opacity: 1})); f(A, Object.assign(d(1.05), {opacity: 1})); f(B, Object.assign(d(0), {opacity: 1})); f(E1, Object.assign(d(0), {opacity: 1})); f(E2, Object.assign(d(0), {opacity: 0})); f(1, Object.assign(d(1.05), {opacity: 0})); }
  else if (ty === 'x'){ const P = a || [[-20, 0]], g = Math.min(.25 / L, (B - A) / 4); f(0, {opacity: 0, transform: tr(P[0])}); f(A, {opacity: 0, transform: tr(P[0])}); f(A + g, {opacity: 1, transform: tr(P[0])}); P.slice(1).forEach((p, i) => f(A + g + (B - A - g) * (i + 1) / P.length, {opacity: 1, transform: tr(p)})); f(B, {opacity: 1, transform: tr([0, 0])}); f(E1, {opacity: 1, transform: tr([0, 0])}); f(E2, {opacity: 0, transform: tr([0, 0])}); f(1, {opacity: 0, transform: tr(P[0])}); }
  else if (ty === 'sx' || ty === 'sy'){ const s = v => ({transform: `${ty === 'sx' ? 'scaleX' : 'scaleY'}(${v})`}); f(0, s(a)); f(A, s(a)); f(B, s(1)); f(E1, s(1)); f(E2, s(a)); f(1, s(a)); }
  else if (ty === 's' || ty === 'r'){ const s = v => ({transform: ty === 's' ? `scale(${v})` : `rotate(${v}deg)`}), z = ty === 's' ? 1 : 0; f(0, Object.assign(s(a), {opacity: +(ty === 'r')})); f(A, Object.assign(s(a), {opacity: +(ty === 'r')})); f(B, Object.assign(s(z), {opacity: 1})); f(E1, Object.assign(s(z), {opacity: 1})); f(E2, Object.assign(s(z), {opacity: 0})); f(1, Object.assign(s(a), {opacity: 0})); }
  else if (ty === 'b'){ f(0, {opacity: 0}); f(A, {opacity: 0}); [1, .25, 1, .25, 1].forEach((o, i) => f(A + (B - A) * (i + 1) / 5, {opacity: o})); f(E1, {opacity: 1}); f(E2, {opacity: 0}); f(1, {opacity: 0}); }
  else { f(0, {opacity: 0}); f(A, {opacity: 0}); f(B, {opacity: 1}); f(E1, {opacity: 1}); f(E2, {opacity: 0}); f(1, {opacity: 0}); }
  return k;
}
function stop(){ if (!cur) return; cur.A.forEach(x => x.cancel()); if (cur.io) cur.io.disconnect(); document.removeEventListener('visibilitychange', cur.sync); cur = null; }
function mount(id){
  stop();
  const box = document.querySelector('#t6-u .c-t6-sc'), U = ((CY.T6U || {})[CY.LANG === 'en' ? 'en' : 'fr'] || {})[id], an = U && U.an, sv = box && box.querySelector('svg');
  if (!sv || !Array.isArray(an) || calm() || typeof sv.animate !== 'function'){ if (box) box.dataset.fixe = ''; return null; }
  const L = +an[0], A = [], S = {A, vis: false, over: false, L};
  an.slice(1).forEach(([k, ty, t0, t1, a]) => { const el = sv.querySelector(`[data-k="${k}"]`); if (el) A.push(el.animate(frames(ty, a, t0, t1, L), {duration: L * 1000, iterations: Infinity})); });
  A.forEach(x => x.pause());
  const pb = document.createElement('button'), u = box.closest('#t6-u') || box;
  pb.type = 'button'; pb.className = 'c-t6-pause'; pb.id = 't6-pause'; box.appendChild(pb);
  S.sync = () => {
    if (!box.isConnected){ if (cur === S) stop(); return; }
    const on = !paused && S.vis && !S.over && !document.hidden && box.isConnected, M = TX[CY.LANG] || TX.fr;
    A.forEach(x => on ? x.play() : x.pause()); S.on = on;
    pb.setAttribute('aria-label', M[+paused]); pb.title = M[+paused]; pb.setAttribute('aria-pressed', String(paused));
    pb.innerHTML = `<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true">${ICO[+paused]}</svg>`;
  };
  pb.addEventListener('click', () => { paused = !paused; S.sync(); });
  sv.addEventListener('pointerenter', () => { S.over = true; S.sync(); }); sv.addEventListener('pointerleave', () => { S.over = false; S.sync(); });
  u.addEventListener('focusin', e => { if (e.target !== pb){ S.over = true; S.sync(); } }); u.addEventListener('focusout', () => { S.over = false; S.sync(); });
  document.addEventListener('visibilitychange', S.sync);
  if ('IntersectionObserver' in window){ S.io = new IntersectionObserver(E => { S.vis = E[E.length - 1].isIntersecting; S.sync(); }); S.io.observe(box); } else S.vis = true;
  cur = S; S.sync();
  return S;
}
let att = 0, mo = null, q = 0;
function monter(tp){
  const v = tp.querySelector('#t6-v'), k = v ? v.dataset.v : 'vide';
  if (!att || Date.now() > att || k === 'vide' || tp.dataset.st === 'calcul' || !matchMedia('(max-width: 1023px)').matches) return;
  att = 0;
  const r = tp.querySelector('#t6-res'), h = tp.querySelector('#t6-h-res');
  if (r) r.scrollIntoView({block: 'start', behavior: calm() ? 'auto' : 'smooth'}); if (h) h.focus({preventScroll: true});
}
function suivre(tp){
  if (mo) mo.disconnect();
  att = 0; if (CY.treagir) CY.treagir(tp, 1);
  tp.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-t6-main]:not([role="tab"]), #r-save'); if (b && !b.closest('#t6-u')) att = Date.now() + 12000; });
  if (!('MutationObserver' in window)) return;
  mo = new MutationObserver(() => { if (!q) q = (window.requestAnimationFrame || setTimeout)(() => { q = 0; if (!tp.isConnected){ mo.disconnect(); return; } if (CY.treagir) CY.treagir(tp); monter(tp); }); });
  mo.observe(tp, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-v', 'data-st', 'style']});
}
CY.hooks.push(h => { if (!/^outil-/.test(h)){ stop(); if (mo) mo.disconnect(); return; } const tp = document.getElementById('tp'); if (!tp) return; mount(h); suivre(tp); });
CY.SCENE = {mount, stop, frames, get cur(){ return cur; }, get paused(){ return paused; }};
})();
