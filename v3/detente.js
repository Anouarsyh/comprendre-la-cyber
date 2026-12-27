/* v3/detente.js · Phase 2, revu en phase 3 : section « Divertissement » de l'accueil (4 jeux mis en avant, lien vers les deux catégories de jeux).
   Décors des 4 jeux déplacés ici depuis v3/visuels.js (phase 3 : l'accueil s'ouvre plus léger). Chargement : docs/redesign/PHASE2.md */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { t, item, FUN, ARR } = CY;
const HM = { 'jeu-morpion': [1, 3], 'jeu-serpent': [1, 3], 'jeu-code': [1, 5], 'jeu-memoire': [1, 3] };
const TX = { fr: { k: 'Faire une pause', h: 'Divertissement', l: 'Quelques minutes de logique et de réflexes, sans enjeu.', a: n => `Les ${n} jeux de divertissement`, r: 'Jeux de réflexion' },
  en: { k: 'Take a break', h: 'Just for fun', l: 'A few minutes of logic and reflexes, just for fun.', a: n => `All ${n} games just for fun`, r: 'Thinking games' } };
function mount(h) {
  const V = CY.VISUELS, m = h === 'accueil' && V && document.getElementById('main'), b = m && m.querySelector('[data-ill="apercus"]');
  if (!b || m.querySelector('.cc-acc-detente')) return;
  const X = TX[CY.LANG] || TX.fr;
  const FEAT = ['jeu-morpion', 'jeu-serpent', 'jeu-code', 'jeu-memoire'];
  /* phase 5 : les quatre décors sont les vignettes animées des jeux (images/v5/<jeu>.svg, à la demande) */
  b.insertAdjacentHTML('afterend', `<section class="cc-acc-detente" aria-labelledby="h-detente"><div class="cc-acc-tete"><div class="cc-stack"><p class="cc-label cc-label--univers">${X.k}</p><h3 id="h-detente">${X.h}</h3><p class="cc-chapo">${X.l}</p></div><p class="cc-acc-detente__l"><a class="cc-btn cc-btn--discret" href="#jeux-divertissement">${X.a(FUN().length)} ${ARR}</a><a class="cc-btn cc-btn--discret" href="#jeux-reflexion">${X.r} ${ARR}</a></p></div><ul class="cc-grid cc-grid--2">${FEAT.map(item).filter(Boolean).map(x => `<li>${V.CARD.jeu(x, HM[x.id][0], t('dAboutH')(HM[x.id][1]), V.jimg(x.id))}</li>`).join('')}</ul></section>`);
}
CY.hooks.push(mount);
CY.DETENTE = { mount };
if (CY.here && CY.here() === 'accueil') (window.CYLazy ? CYLazy.after('accueil') : Promise.resolve()).then(() => { if (CY.here() === 'accueil') mount('accueil'); });
})();
