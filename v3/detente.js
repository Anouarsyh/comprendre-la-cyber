/* v3/detente.js · Phase 2 : section « Jeux de détente » de l'accueil (les 4 jeux mis en avant de CY.VISUELS). Chargement : docs/redesign/PHASE2.md */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { t, item, FUN, ARR } = CY;
const HM = { 'jeu-morpion': [1, 3], 'jeu-serpent': [1, 3], 'jeu-code': [1, 5], 'jeu-memoire': [1, 3] };
const TX = { fr: { k: 'Faire une pause', h: 'Jeux de détente', l: 'Quelques minutes de logique et de mémoire, sans enjeu.', a: n => `Les ${n} jeux de détente` },
  en: { k: 'Take a break', h: 'Casual games', l: 'A few minutes of logic and memory, just for fun.', a: n => `All ${n} casual games` } };
function mount(h) {
  const m = h === 'accueil' && CY.VISUELS && document.getElementById('main'), b = m && m.querySelector('[data-ill="apercus"]');
  if (!b || m.querySelector('.cc-acc-detente')) return;
  const X = TX[CY.LANG] || TX.fr;
  b.insertAdjacentHTML('afterend', `<section class="cc-acc-detente" aria-labelledby="h-detente"><div class="cc-acc-tete"><div class="cc-stack"><p class="cc-label cc-label--univers">${X.k}</p><h3 id="h-detente">${X.h}</h3><p class="cc-chapo">${X.l}</p></div><a class="cc-btn cc-btn--discret" href="#pratiquer/p-detente">${X.a(FUN().length)} ${ARR}</a></div><ul class="cc-grid cc-grid--2">${CY.VISUELS.FEAT.map(item).filter(Boolean).map(x => `<li>${CY.VISUELS.CARD.jeu(x, HM[x.id][0], t('dAboutH')(HM[x.id][1]), CY.VISUELS.FUN_DECOR[x.id])}</li>`).join('')}</ul></section>`);
}
CY.hooks.push(mount);
CY.DETENTE = { mount };
if (CY.here && CY.here() === 'accueil') (window.CYLazy ? CYLazy.after('accueil') : Promise.resolve()).then(() => { if (CY.here() === 'accueil') mount('accueil'); });
})();
