/* v3/pratiquer.js · Refonte V3, lot 4 : page d'entrée interactive #pratiquer (outils dont les deux outils phares, simulations et labos,
   jeux et défis ; filtres par niveau et par thème). Socle : v3/univers.js ; cartes et décors : v3/visuels.js. Chargé avec la route. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, TOOLS, GAMES, FUN, ARR, lvl } = CY;
const { tx, ill, one, F, TH, dur, li, vide, chips, bandeau, outils, init, SIM } = CY.UNIVERS;
const V = () => CY.VISUELS;
CY.UNIVERS.P.pratiquer = {
  fr: { qP: 'Chercher dans Pratiquer', lvL: 'Filtrer par niveau', lvAll: 'Tous niveaux', oT: 'Outils', oL: 'Des outils qui tournent dans votre navigateur : vous répondez, ils calculent, rien n’est envoyé.', oAll: 'Le catalogue des outils', phare: 'Outil phare', labT: 'Labos', labL: 'Manipuler pour voir : comment un mot de passe tombe, ce qui passe quand une défense manque.', lab: 'Labo', jT: 'Jeux', jL: 'Deux grandes entrées : se détendre, ou s’entraîner sur des situations cyber réalistes.', jAll: 'La page des jeux', go: 'Voir les jeux', n: n => `${n} jeux`, altP: 'Trois panneaux d’interface superposés : un formulaire avec un choix, une réglette de priorité au curseur posé, une liste dont une ligne est signalée.' },
  en: { qP: 'Search Practise', lvL: 'Filter by level', lvAll: 'All levels', oT: 'Tools', oL: 'Tools that run in your browser: you answer, they work it out, nothing is sent.', oAll: 'The tool catalogue', phare: 'Flagship tool', labT: 'Labs', labL: 'Hands-on: see how a password falls, and what gets through when a defence is missing.', lab: 'Lab', jT: 'Games', jL: 'Two big ways in: take a break, or train on realistic cyber situations.', jAll: 'The games page', go: 'See the games', n: n => `${n} games`, altP: 'Three stacked interface panels: a form with a choice, a priority slider with its cursor set, a list with one line flagged.' }
};
/* aperçus fictifs dans le style des outils (redessinés au lot 4 : ils suivent le thème, à la place des images F3) */
const MINI = {
  'outil-risques': '<rect class="il-t" x="22" y="16" width="64" height="64" rx="2"/><path class="il-t il-d" d="M22 28.8h64M22 41.6h64M22 54.4h64M22 67.2h64M34.8 16v64M47.6 16v64M60.4 16v64M73.2 16v64"/><path class="il-p" d="M60.4 16h12.8v12.8H60.4z"/><circle class="il-a" cx="41" cy="60" r="3"/><path class="il-t il-d" d="M104 30h100M104 48h80M104 66h90"/>',
  'outil-mdp': '<rect class="il-t" x="22" y="20" width="196" height="26" rx="6"/><path class="il-t" stroke-width="5" d="M36 33h.01M48 33h.01M60 33h.01M72 33h.01M84 33h.01M96 33h.01M108 33h.01M120 33h.01"/><path class="il-p" d="M22 60h44v6H22zm50 0h44v6H72zm50 0h44v6h-44z"/><path class="il-f" d="M172 60h44v6h-44z"/>',
  'outil-entetes': '<path class="il-a" stroke-width="2" d="m22 26 3 3 5-6m-8 18 3 3 5-6m-8 18 3 3 5-6"/><path class="il-t" stroke-width="2" d="m22 68 7 7m0-7-7 7"/><path class="il-t il-d" d="M40 28h100M40 46h86M40 64h110M40 76h60"/><rect class="il-f" x="170" y="20" width="48" height="56" rx="8"/><path class="il-a" stroke-width="5" d="M184 48h20"/>',
  'outil-email': '<path class="il-t" stroke-width="2" d="M22 28h24M22 48h28M22 68h36"/><path class="il-f" d="M70 25h70v6H70zm0 20h70v6H70zm0 20h70v6H70z"/><rect class="il-a" x="150" y="20" width="24" height="16" rx="8"/><rect class="il-a" x="150" y="40" width="24" height="16" rx="8"/><rect class="il-t" x="150" y="60" width="24" height="16" rx="8"/><rect class="il-f" x="186" y="28" width="32" height="40" rx="6"/>',
  'outil-radiographie': '<path class="il-t" stroke-width="2" d="M22 28h30M22 50h30"/><path class="il-t il-d" d="M64 28h120"/><path class="il-a" stroke-width="2" d="M64 50h120"/><path class="il-a" stroke-dasharray="2 4" d="M124 32v14"/><path class="il-t il-d" d="M30 74h160"/><circle class="il-s il-t" cx="30" cy="74" r="5"/><circle class="il-s il-t" cx="110" cy="74" r="5"/><circle class="il-p" cx="190" cy="74" r="5"/>',
  'outil-diagnostic': '<path class="il-t il-d" d="m60 18 26 15v30L60 78 34 63V33z"/><path class="il-a" stroke-width="2" d="m60 28 18 11-4 20-14 9-18-11 6-16z"/><circle class="il-p" cx="112" cy="30" r="4"/><circle class="il-p" cx="112" cy="48" r="4"/><circle class="il-p" cx="112" cy="66" r="4"/><path class="il-t il-d" d="M124 30h84M124 48h70M124 66h78"/>',
  'outil-plan': '<rect class="il-s il-t" x="76" y="14" width="88" height="70" rx="3"/><path class="il-t" stroke-width="4" d="M88 26h48"/><path class="il-t" d="M88 40h8v8h-8zm0 16h8v8h-8z"/><path class="il-a" stroke-width="2" d="m89 44 2 2 4-5"/><path class="il-t il-d" d="M102 44h50M102 60h40M88 74h64"/>',
  'outil-recuperation': '<path class="il-t" d="M22 22h12v12H22zm0 20h12v12H22zm0 20h12v12H22z"/><path class="il-a" stroke-width="2" d="m24 28 3 3 6-7m-9 17 3 3 6-7"/><path class="il-t il-d" d="M44 28h120M44 48h100M44 68h110"/>'
};
const PHARES = ['outil-vulns', 'outil-hygiene'];
/* « Banc d'essai » : un formulaire, une réglette de priorité, une liste dont une ligne est signalée */
const ART = '<g class="cc-apparait"><rect class="il-s il-t" x="40" y="40" width="220" height="150" rx="12"/><path class="il-t il-d" d="M62 72h70M74 98h96"/><rect class="il-t" x="62" y="84" width="176" height="28" rx="6"/><rect class="il-t" x="62" y="128" width="54" height="24" rx="12"/><rect class="il-p" x="122" y="128" width="54" height="24" rx="12"/><rect class="il-t" x="182" y="128" width="54" height="24" rx="12"/></g><g class="cc-apparait cc-d2"><rect class="il-s il-t" x="220" y="150" width="220" height="110" rx="12"/><path class="il-t il-d" d="M242 180h60M242 240h40M330 240h40"/><path class="il-ft" stroke-width="10" d="M242 214h176"/></g><path class="il-a cc-trace cc-d3" pathLength="1" stroke-width="10" d="M242 214h132"/><path class="il-t cc-apparait cc-d3" stroke-width="2" d="M374 200v28"/><g class="cc-apparait cc-d4"><rect class="il-s il-t" x="70" y="226" width="200" height="104" rx="12"/><path class="il-t il-d" d="M92 254h120M92 302h110"/><rect class="il-f" x="84" y="266" width="172" height="24" rx="4"/><path class="il-t" d="M92 278h96"/><circle class="il-p" cx="242" cy="278" r="5"/></g>';
/* phase 3 : les jeux ne sont plus rangés ici en « pédagogiques », « détente » et « simulations » : deux grandes entrées vers
   #jeux-divertissement et #jeux-reflexion, chacune avec la liste de ses jeux (cherchables et filtrables ici) */
function pratiquer() {
  const X = tx('pratiquer'), labs = SIM.filter(id => id.startsWith('outil-') && item(id)), O = TOOLS().map(x => x.id).filter(id => !labs.includes(id)), G = [['jeux-divertissement', 'jeu-mot', FUN()], ['jeux-reflexion', 'jeu-phishing', GAMES()]], all = [...O, ...labs, ...G.flatMap(g => g[2].map(x => x.id))];
  const tete = (id, h, l, all, href) => `<div class="cc-acc-tete"><div class="cc-stack"><h2 id="${id}">${esc(h)}</h2><p class="cc-chapo">${esc(l)}</p></div>${all ? `<a class="cc-btn cc-btn--discret" href="${href}">${esc(all)} ${ARR}</a>` : ''}</div>`;
  const ligne = id => { const x = item(id), f = F(id); return x ? li(id, `<div class="cc-stack"><p class="cc-label cc-label--univers">${esc(X.lab)}</p><h3><a href="${x.href}">${esc(x.t)}</a></h3><p>${esc(one(x.d))}</p></div><p class="cc-meta"><span>${esc(TH()[f.th])}</span>${lvl(f.lv)}<span>${esc(dur(id))}</span></p>`) : ''; };
  const entree = ([r, dec, L]) => { const U = t('uP')[2].find(e => e[0] === r) || [r, r, ''];
    return `<div class="cc-p-entree"><article class="cc-card-jeu"><div class="cc-card-jeu__decor">${V().DECOR[dec]}</div><h3 class="cc-card-jeu__titre"><a href="#${r}">${esc(U[1])}</a></h3><p>${esc(U[2])}</p><div class="cc-card-jeu__pied"><p class="cc-meta"><span>${esc(X.n(L.length))}</span></p><span class="cc-card-jeu__jouer" aria-hidden="true">${esc(X.go)} ${ARR}</span></div></article><ul class="cc-p-jeux">${L.map(x => li(x.id, `<a href="#${x.id}">${esc(x.t)}</a>`)).join('')}</ul></div>`; };
  const lv = [['all', X.lvAll], ...[1, 2, 3].map(k => [k, CY.LV(k)])];
  return `<div class="v3 cc-u" data-univers="pratiquer">${bandeau('pratiquer', [['p-outils', X.oT, O.length], ['p-labos', X.labT, labs.length], ['p-jx', X.jT, all.length - O.length - labs.length]], ill('480 360', ART, X.altP))}
<div class="cc-container cc-container--large cc-u-corps">${outils(all, X.qP, chips(all, 'lv', lv, X.lvL))}
<section class="cc-u-sec" id="p-outils" aria-labelledby="p-o">${tete('p-o', X.oT, X.oL, X.oAll, '#outils')}
<ul class="cc-u-phares">${PHARES.map(id => { const x = item(id), f = F(id); return li(id, `<p class="cc-label cc-label--univers">${esc(X.phare)}</p>${V().CARD.outil(x, f.lv, dur(id), V().APERCU[id])}`); }).join('')}</ul>
<ul class="cc-u-grille">${O.filter(id => !PHARES.includes(id)).map(id => { const x = item(id), f = F(id); return x ? li(id, V().CARD.outil(x, f.lv, dur(id), ill('240 96', V().FRAME + (MINI[id] || '')))) : ''; }).join('')}</ul>${vide()}</section>
<section class="cc-u-sec cc-u-sims" id="p-labos" aria-labelledby="p-l">${tete('p-l', X.labT, X.labL)}<ul class="cc-u-lignes">${labs.map(ligne).join('')}</ul>${vide()}</section>
<section class="cc-u-sec" id="p-jx" aria-labelledby="p-j">${tete('p-j', X.jT, X.jL, X.jAll, '#jeux')}<div class="cc-p-entrees">${G.map(entree).join('')}</div>${vide()}</section>
</div></div>`;
}
CY.route('pratiquer', pratiquer, init);
CY.UNIVERS.pratiquer = pratiquer;
})();
