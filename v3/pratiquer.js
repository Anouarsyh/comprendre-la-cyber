/* v3/pratiquer.js · Refonte V3, lot 4 : page d'entrée interactive #pratiquer (outils dont les deux outils phares, simulations et labos,
   jeux et défis ; filtres par niveau et par thème). Socle : v3/univers.js ; cartes et décors : v3/visuels.js. Chargé avec la route. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, TOOLS, GAMES, FUN, ARR, lvl } = CY;
const { tx, one, F, TH, dur, li, vignette, vide, chips, bandeau, outils, init, SIM } = CY.UNIVERS;
const V = () => CY.VISUELS;
CY.UNIVERS.P.pratiquer = {
  fr: { qP: 'Chercher dans Pratiquer', lvL: 'Filtrer par niveau', lvAll: 'Tous niveaux', oT: 'Outils', oL: 'Des outils qui tournent dans votre navigateur : vous répondez, ils calculent, rien n’est envoyé.', oAll: 'Le catalogue des outils', phare: 'Outil phare', labT: 'Labos', labL: 'Manipuler pour voir : comment un mot de passe tombe, ce qui passe quand une défense manque.', lab: 'Labo', jT: 'Jeux', jL: 'Deux grandes entrées : se détendre, ou s’entraîner sur des situations cyber réalistes.', jAll: 'La page des jeux', go: 'Voir les jeux', n: n => `${n} jeux`, altP: 'Illustration animée : un globe balayé par un faisceau de mesure ; deux instruments en orbite examinent les nœuds qu’il éclaire.' },
  en: { qP: 'Search Practise', lvL: 'Filter by level', lvAll: 'All levels', oT: 'Tools', oL: 'Tools that run in your browser: you answer, they work it out, nothing is sent.', oAll: 'The tool catalogue', phare: 'Flagship tool', labT: 'Labs', labL: 'Hands-on: see how a password falls, and what gets through when a defence is missing.', lab: 'Lab', jT: 'Games', jL: 'Two big ways in: take a break, or train on realistic cyber situations.', jAll: 'The games page', go: 'See the games', n: n => `${n} games`, altP: 'Animated illustration: a globe swept by a measuring beam; two orbiting instruments examine the nodes it lights up.' }
};
/* phase 5 : vignettes animées des outils et des labos (v3/univers.js, images/v5/), à la place des aperçus au trait du lot 4 */
const PHARES = ['outil-vulns', 'outil-hygiene'];
/* « Banc d'essai » : un formulaire, une réglette de priorité, une liste dont une ligne est signalée */
/* phase 3 : les jeux ne sont plus rangés ici en « pédagogiques », « détente » et « simulations » : deux grandes entrées vers
   #jeux-divertissement et #jeux-reflexion, chacune avec la liste de ses jeux (cherchables et filtrables ici) */
function pratiquer() {
  const X = tx('pratiquer'), labs = SIM.filter(id => id.startsWith('outil-') && item(id)), O = TOOLS().map(x => x.id).filter(id => !labs.includes(id)), G = [['jeux-divertissement', 'jeu-mot', FUN()], ['jeux-reflexion', 'jeu-phishing', GAMES()]], all = [...O, ...labs, ...G.flatMap(g => g[2].map(x => x.id))];
  const tete = (id, h, l, all, href) => `<div class="cc-acc-tete"><div class="cc-stack"><h2 id="${id}">${esc(h)}</h2><p class="cc-chapo">${esc(l)}</p></div>${all ? `<a class="cc-btn cc-btn--discret" href="${href}">${esc(all)} ${ARR}</a>` : ''}</div>`;
  const ligne = id => { const x = item(id), f = F(id); return x ? li(id, `<div class="cc-u-lab"><div class="cc-u-lab__ap">${vignette(id)}</div><div class="cc-stack"><p class="cc-label cc-label--univers">${esc(X.lab)}</p><h3><a href="${x.href}">${esc(x.t)}</a></h3><p>${esc(one(x.d))}</p></div></div><p class="cc-meta"><span>${esc(TH()[f.th])}</span>${lvl(f.lv)}<span>${esc(dur(id))}</span></p>`) : ''; };
  const entree = ([r, dec, L]) => { const U = t('uP')[2].find(e => e[0] === r) || [r, r, ''];
    return `<div class="cc-p-entree"><article class="cc-card-jeu"><div class="cc-card-jeu__decor">${V().DECOR[dec]}</div><h3 class="cc-card-jeu__titre"><a href="#${r}">${esc(U[1])}</a></h3><p>${esc(U[2])}</p><div class="cc-card-jeu__pied"><p class="cc-meta"><span>${esc(X.n(L.length))}</span></p><span class="cc-card-jeu__jouer" aria-hidden="true">${esc(X.go)} ${ARR}</span></div></article><ul class="cc-p-jeux">${L.map(x => li(x.id, `<a href="#${x.id}">${esc(x.t)}</a>`)).join('')}</ul></div>`; };
  const lv = [['all', X.lvAll], ...[1, 2, 3].map(k => [k, CY.LV(k)])];
  return `<div class="v3 cc-u" data-univers="pratiquer">${bandeau('pratiquer', [['p-outils', X.oT, O.length], ['p-labos', X.labT, labs.length], ['p-jx', X.jT, all.length - O.length - labs.length]], CY.mondeBox('pratiquer', X.altP))}
<div class="cc-container cc-container--large cc-u-corps">${outils(all, X.qP, chips(all, 'lv', lv, X.lvL))}
<section class="cc-u-sec" id="p-outils" aria-labelledby="p-o">${tete('p-o', X.oT, X.oL, X.oAll, '#outils')}
<ul class="cc-u-phares">${PHARES.map(id => { const x = item(id), f = F(id); return li(id, `<p class="cc-label cc-label--univers">${esc(X.phare)}</p>${V().CARD.outil(x, f.lv, dur(id), vignette(id))}`); }).join('')}</ul>
<ul class="cc-u-grille">${O.filter(id => !PHARES.includes(id)).map(id => { const x = item(id), f = F(id); return x ? li(id, V().CARD.outil(x, f.lv, dur(id), vignette(id))) : ''; }).join('')}</ul>${vide()}</section>
<section class="cc-u-sec cc-u-sims" id="p-labos" aria-labelledby="p-l">${tete('p-l', X.labT, X.labL)}<ul class="cc-u-lignes">${labs.map(ligne).join('')}</ul>${vide()}</section>
<section class="cc-u-sec" id="p-jx" aria-labelledby="p-j">${tete('p-j', X.jT, X.jL, X.jAll, '#jeux')}<div class="cc-p-entrees">${G.map(entree).join('')}</div>${vide()}</section>
</div></div>`;
}
CY.route('pratiquer', pratiquer, init);
CY.UNIVERS.pratiquer = pratiquer;
})();
