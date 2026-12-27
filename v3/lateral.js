/* v3/lateral.js · Phase 3 : barre latérale (ordinateur, repliable) et rail (tablette), demandés par app.js après l'affichage, jamais sur l'accueil. Décisions P3-01 à P3-05 */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, store } = CY, html = document.documentElement;
const TX = { fr: ['Rubriques du site', 'Passer le menu', 'Replier le menu', 'Déplier le menu', 'Enquêtes', 'Décisions', 'Simulations'],
  en: ['Site sections', 'Skip the menu', 'Collapse the menu', 'Expand the menu', 'Investigations', 'Decisions', 'Simulations'] };
const I = {
  debuter: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5.5a3 3 0 0 0 0-6h-3a3 3 0 0 1 0-6H16"/>',
  fiches: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5v2h6v-2m-6.5 5.5 1.5 1.5 3-3m-4.5 8.5h7"/>',
  glossaire: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11.5M9 12.5l2.25-5.5 2.25 5.5m-3.6-2h2.7"/>',
  'jeux-divertissement': '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01m7 7h.01M12 12h.01m3.5-3.5h.01m-7 7h.01" stroke-width="2.6"/>',
  'jeux-reflexion': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 9h6m-6 3h4"/>',
  rail: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16m6-10-2 2 2 2"/>'
}, IA = { 'outils/o-labos': 'outil-labo', pratiquer: 'essayer' };
/* phase 8 : ceux du menu d'abord, CY.ICONS lu au dessin (parcours.js, glossaire.js, memo.js redéfinissent les leurs) */
const ic = k => { const p = I[k] || CY.ICONS[IA[k] || k]; return p ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>` : ''; };
const a = (r, n) => `<a href="#${r}">${ic(r)}<span>${esc(n)}</span></a>`;
const li = (r, n, sub = '') => `<li>${a(r, n)}${sub}</li>`;
const g = (r, n) => `<p class="cc-lat__g">${a(r, n)}</p>`;
let nav = null, lang = '';
const X = () => TX[CY.LANG] || TX.fr;
function build() {
  const x = X(), C = t('uC'), P = t('uP'), L = P[2];
  const f = `<ul class="cc-lat__f">${['enquetes', 'decisions', 'simulations'].map((k, i) => `<li><a href="#jeux-reflexion/${k}"><span>${esc(x[4 + i])}</span></a></li>`).join('')}</ul>`;
  if (!nav) { nav = document.createElement('div'); nav.className = 'v3 cc-coque'; document.body.insertBefore(nav, document.getElementById('main')); }
  nav.innerHTML = `<nav class="cc-lat" id="lat" aria-label="${esc(x[0])}"><a class="cc-skip" href="#main" data-lat-skip>${esc(x[1])}</a><button type="button" class="cc-lat__bascule" aria-controls="lat-l">${ic('rail')}<span></span></button>
<div class="cc-lat__l" id="lat-l"><div data-univers="comprendre">${g('comprendre', C[0])}<ul>${C[2].map(([r, n]) => li(r, n)).join('')}</ul></div>
<div data-univers="pratiquer">${g('pratiquer', P[0])}<ul>${li(L[0][0], L[0][1])}${li(L[3][0], L[3][1])}${li('jeux', t('nav')[2], `<ul>${li(L[1][0], L[1][1])}${li(L[2][0], L[2][1], f)}</ul>`)}</ul></div>${g('aide', t('nv')[4])}</div></nav>`;
  lang = CY.LANG;
}
/* rubrique active : aria-current="page" pour l'adresse exacte, "true" pour la rubrique d'un contenu ; data-dans sur les parents */
const RUB = h => /^article-/.test(h) ? 'articles' : /^fiche-/.test(h) ? 'fiches' : /^outil-(labo|3d)$/.test(h) ? 'outils/o-labos' : /^outil-/.test(h) ? 'outils'
  : /^jeu-/.test(h) ? ((CY.item(h) || {}).fam === 'edu' ? 'jeux-reflexion' : 'jeux-divertissement') : '';
function maj(h) {
  if (!html.dataset.lat) return;
  if (!nav || lang !== CY.LANG) build();
  nav.querySelector('.cc-lat__bascule span').textContent = X()[html.dataset.lat === 'rail' ? 3 : 2];
  const full = location.hash.slice(1) || h, A = [...nav.querySelectorAll('.cc-lat__l a')], ex = A.some(x => x.getAttribute('href') === '#' + full), rub = html.dataset.univers === 'transverse' ? '' : RUB(h);
  nav.querySelectorAll('[data-dans]').forEach(p => delete p.dataset.dans);
  A.forEach(x => {
    const r = x.getAttribute('href').slice(1), v = r === full || (!ex && r === h) ? 'page' : r === rub ? 'true' : '';
    if (!v) return x.removeAttribute('aria-current');
    x.setAttribute('aria-current', v);
    for (let p = x.parentElement.parentElement.closest('li'); p; p = p.parentElement.closest('li')) p.dataset.dans = '';
  });
}
const wide = matchMedia('(min-width: 1024px)'), etat = () => { html.dataset.lat = !wide.matches || store.get('cyber-menu', 0) ? 'rail' : 'plein'; maj(CY.here()); };
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('.cc-lat__bascule, [data-lat-skip]'); if (!el) return;
  if (el.hasAttribute('data-lat-skip')) { e.preventDefault(); const m = document.getElementById('main'); m.focus(); m.scrollIntoView(); return; }
  if (store.get('cyber-menu', 0)) { try { localStorage.removeItem('cyber-menu'); } catch (x) {} } else store.set('cyber-menu', 'rail');
  etat(); el.focus();
});
/* rail : Échap masque l'infobulle (WCAG 1.4.13) jusqu'au prochain survol ou focus */
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav && nav.contains(document.activeElement)) nav.firstChild.dataset.calme = ''; });
['pointerover', 'focusin'].forEach(v => document.addEventListener(v, () => { if (nav) delete nav.firstChild.dataset.calme; }, { passive: true }));
if (wide.addEventListener) wide.addEventListener('change', () => { if (html.dataset.lat) etat(); });
addEventListener('hashchange', () => maj(CY.here()));   /* ancre sur la même page (#outils/o-labos, filtre) : la rubrique active suit */
CY.hooks.push(maj);
CY.LATERALE = { maj };
})();
