/* v3/outil-plus.js · lot 6 de la V3 : compléments du gabarit des outils, chargés à la demande (data-need) à la première interaction,
   au premier verdict qui a une visualisation ou 1,5 s après l'affichage, comme les animations d'agrément : visualisation sous le
   verdict (échelle ou jauge, role=img ; barre en scaleX réglée par l'objet style), copie du résultat, déclenchement des animations. */
(() => {
if (!window.CY) return;
const {$, esc, t} = CY;
const POS = {fr: (c, a, b) => `${c}, sur une échelle de ${a} à ${b}`, en: (c, a, b) => `${c}, on a scale from ${a} to ${b}`};
const TON = ['ok', 'warn', 'bad', 'info'];
CY.tvueDraw = V => {
  const el = $('#t6-vis'); if (!el || !V || !Array.isArray(V.pas) || !V.pas.length) return;
  const n = V.pas.length, i = Math.max(0, Math.min(n - 1, V.i | 0)), ton = TON.includes(V.ton) ? V.ton : 'info', jauge = V.type === 'jauge';
  const lbl = V.lib || (POS[CY.LANG] || POS.fr)(V.pas[i], V.pas[0], V.pas[n - 1]);
  const v = jauge ? Math.max(0, Math.min(1, +V.v || 0)) : (i + 1) / n;
  const old = el.querySelector('.cc-vue'), from = old ? old.style.getPropertyValue('--v') : '';
  el.hidden = false;
  el.innerHTML = `<div class="cc-vue cc-vue--${jauge ? 'jauge' : 'echelle'}" data-ton="${ton}" role="img" aria-label="${esc(lbl)}"><div class="cc-vue__piste"><i></i></div><ol aria-hidden="true">${V.pas.map((p, k) => `<li${!jauge && k === i ? ' data-ici' : ''}>${esc(p)}</li>`).join('')}</ol></div>`;
  const box = el.querySelector('.cc-vue'), set = x => box.style.setProperty('--v', String(x));
  box.style.setProperty('--n', String(n)); set(from || 0); void box.offsetWidth;
  requestAnimationFrame(() => set(v.toFixed(3)));
};
const TX = {fr: ['Résultat copié dans le presse-papiers.', 'Copie impossible ici : sélectionnez le texte ci-dessous.'], en: ['Result copied to the clipboard.', 'Copying is not possible here: select the text below.']};
/* copier : titre, verdict, actions ; sinon le texte est sélectionné, à copier soi-même */
CY.tcopier = () => {
  const v = $('#t6-v'); if (!v || v.dataset.v === 'vide') return;
  const L = [($('#main h1') || {}).textContent, ...[...v.querySelectorAll('.c-t6-vw, .c-t6-vs')].map(e => e.textContent), ...[...document.querySelectorAll('#t6-todo > li')].map((e, i) => `${i + 1}. ${e.textContent}`)];
  const txt = L.map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'), st = $('#t6-copy-st'), ta = $('#t6-copy-ta'), M = TX[CY.LANG] || TX.fr;
  const ko = () => { ta.value = txt; ta.hidden = false; ta.focus(); ta.select(); st.textContent = M[1]; };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { ta.hidden = true; st.textContent = M[0]; }, ko); else ko(); } catch(e){ ko(); }
};
/* phase 4 (P4-10) : le résultat s'anime quand il change (rendu seulement : aucun texte, attribut ni valeur touché) ; appelé par v3/scene.js */
const NOTE = '.se-grade, .em-grade, .d3-score, #hy-total, .dg-r-score b', LIST = '#t6-todo, #v-why, #pw-finds, #rc-doc ul';
let prev = null, nb = 0;
const go = (el, k, o) => { if (el && el.animate){ el.animate(k, Object.assign({duration: 460, easing: CY.EZ || 'ease-out'}, o)); nb++; } };
function lire(tp){
  const v = tp.querySelector('#t6-v'), P = {v: v ? v.dataset.v : '', n: {}, b: {}, l: {}};
  tp.querySelectorAll(NOTE).forEach((e, i) => { P.n[i] = e.textContent.trim(); });
  tp.querySelectorAll('#pw-bars .fill').forEach((e, i) => { P.b[i] = parseFloat(e.style.width) || 0; });
  tp.querySelectorAll(LIST).forEach((e, i) => { P.l[i] = e.textContent.trim(); });
  return P;
}
CY.treagir = (tp, init) => {
  const P = lire(tp), O = prev; prev = P; if (init || !O || (CY.calm && CY.calm())) return;
  if (P.v !== O.v && P.v !== 'vide') go(tp.querySelector('#t6-v .c-t6-vi'), [{transform: 'rotate(-90deg) scale(.6)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520});
  tp.querySelectorAll(NOTE).forEach((e, i) => { if (P.n[i] && P.n[i] !== O.n[i]) go(e, [{transform: 'perspective(400px) rotateX(85deg)', opacity: .2}, {transform: 'none', opacity: 1}]); });
  tp.querySelectorAll('#pw-bars .fill').forEach((e, i) => { const w = P.b[i], w0 = O.b[i] || 0; if (w > 0 && Math.abs(w - w0) > .5) go(e, [{transform: `scaleX(${(w0 / w).toFixed(3)})`, transformOrigin: '0 50%'}, {transform: 'none', transformOrigin: '0 50%'}], {duration: 520}); });
  tp.querySelectorAll(LIST).forEach((e, i) => { if (P.l[i] && P.l[i] !== O.l[i]) [...e.children].slice(0, 8).forEach((c, j) => go(c, [{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {delay: j * 70, fill: 'backwards'})); });
};
CY.treagirN = () => nb;
if (CY.here && /^outil-/.test(CY.here()) && document.getElementById('tp')) CY.treagir(document.getElementById('tp'), 1);
/* animations d'agrément (data-need) : quand leur repère est visible, ou tout de suite s'il l'est déjà */
const AG = {'outil-email': ['anim-outils', '#ao-slot'], 'outil-labo': ['anim-outils', '#lb-slow-out'], 'outil-risques': ['anim-outils', '#heat'], 'outil-radiographie': ['anim-pros', '#rx-out'], 'outil-entetes': ['anim-pros', '#se-an']};
const anim = h => {
  const a = AG[h], el = a && $(a[1]); if (!el || !window.CYLazy) return;
  let io = null, tm = 0;
  const go = () => { clearTimeout(tm); if (io) io.disconnect(); if (CY.here() === h) CYLazy.need(a[0]); };
  if ('IntersectionObserver' in window){ io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) go(); }, {rootMargin: '200px'}); io.observe(el); }
  tm = setTimeout(go, 1500);
};
if (/^outil-/.test(CY.here())) anim(CY.here());
CY.hooks.push(anim);
})();
