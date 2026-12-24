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
  const FUN_DECOR = {
   'jeu-morpion': V.ill('320 180', '<rect class="il-s il-t" x="104" y="22" width="112" height="112" rx="8"/><path class="il-t il-d" stroke-width="3" d="M141 22v112m38-112v112M104 59h112m-112 38h112"/><circle class="il-a" stroke-width="5" cx="122" cy="40" r="11"/><path class="il-a" stroke-width="5" d="m157 73 20 20m0-20-20 20m2 20 20 20m0-20-20 20"/>'),
   'jeu-serpent': V.ill('320 180', '<rect class="il-s il-t" x="42" y="24" width="236" height="132" rx="10"/><path class="il-a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M78 120h52V78h54v44h54"/><circle class="il-p" cx="78" cy="120" r="8"/><rect class="il-t" x="220" y="52" width="16" height="16" rx="3"/><path class="il-t il-d" d="M58 44h44m-44 16h26"/>'),
   'jeu-code': V.ill('320 180', '<rect class="il-s il-t" x="62" y="28" width="196" height="124" rx="12"/><g class="il-a"><rect x="83" y="48" width="30" height="34" rx="5"/><rect x="123" y="48" width="30" height="34" rx="5"/><rect x="163" y="48" width="30" height="34" rx="5"/><rect x="203" y="48" width="30" height="34" rx="5"/></g><path class="il-t il-d" stroke-width="3" d="M83 101h150m-150 19h100"/><circle class="il-p" cx="239" cy="120" r="7"/>'),
   'jeu-memoire': V.ill('320 180', '<g class="il-t"><rect x="74" y="28" width="48" height="58" rx="7"/><rect x="136" y="28" width="48" height="58" rx="7"/><rect x="198" y="28" width="48" height="58" rx="7"/><rect x="74" y="99" width="48" height="58" rx="7"/><rect x="136" y="99" width="48" height="58" rx="7"/><rect x="198" y="99" width="48" height="58" rx="7"/></g><path class="il-a" stroke-width="4" d="m91 57 7 7 14-17m45 79 7 7 14-17"/>'),
  };
  b.insertAdjacentHTML('afterend', `<section class="cc-acc-detente" aria-labelledby="h-detente"><div class="cc-acc-tete"><div class="cc-stack"><p class="cc-label cc-label--univers">${X.k}</p><h3 id="h-detente">${X.h}</h3><p class="cc-chapo">${X.l}</p></div><p class="cc-acc-detente__l"><a class="cc-btn cc-btn--discret" href="#jeux-divertissement">${X.a(FUN().length)} ${ARR}</a><a class="cc-btn cc-btn--discret" href="#jeux-reflexion">${X.r} ${ARR}</a></p></div><ul class="cc-grid cc-grid--2">${FEAT.map(item).filter(Boolean).map(x => `<li>${V.CARD.jeu(x, HM[x.id][0], t('dAboutH')(HM[x.id][1]), FUN_DECOR[x.id])}</li>`).join('')}</ul></section>`);
}
CY.hooks.push(mount);
CY.DETENTE = { mount };
if (CY.here && CY.here() === 'accueil') (window.CYLazy ? CYLazy.after('accueil') : Promise.resolve()).then(() => { if (CY.here() === 'accueil') mount('accueil'); });
})();
