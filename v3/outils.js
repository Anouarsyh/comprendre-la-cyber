/* v3/outils.js · Refonte V3, lot 6 : catalogue #outils (remplace la route « outils » de v2/catalogue.js). Un outil phare mis en
   avant, puis chaque outil en carte avec un aperçu fictif de son résultat (SVG au trait, couleurs des jetons), ce qu'on obtient,
   niveau et durée (fiches F3) ; recherche et filtres par thème et par niveau (socle v3/univers.js, état en mémoire seulement) ;
   les labos à part, avec un lien vers #pratiquer/simulations, leur lieu. Styles : v3/univers.css, v3/visuels.css, v3/outils.css.
   Aucune requête, aucun stockage, aucun style en ligne. Décision V3-29. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, TOOLS, ARR, lvl, crumbs } = CY;
const { tx, ill, one, F, dur, li, vide, chips, outils, init, SIM } = CY.UNIVERS;
CY.UNIVERS.P.outils = {
  fr: { k: 'Pratiquer', l: 'Des outils qui tournent dans votre navigateur : vous répondez, ils calculent, rien n’est envoyé. Chaque carte montre le résultat que vous obtiendrez.', nav: 'Dans cette page', phare: 'Outil phare', open: 'Ouvrir l’outil', obt: 'Vous obtenez', data: 'Vos données', loc: 'Rien n’est envoyé', lvLbl: 'Niveau', durLbl: 'Durée', qP: 'Chercher un outil', lvL: 'Filtrer par niveau', lvAll: 'Tous niveaux', oT: 'Tous les outils', oL: 'Choisissez par thème ou par niveau ; chaque outil commence en mode simple, avec des valeurs d’exemple fictives.', labT: 'Labos', labL: 'Deux labos pour voir une attaque se dérouler pas à pas. Ils sont rangés avec les simulations, dans Pratiquer.', labAll: 'Toutes les simulations et labos',
    O: { 'outil-risques': 'Une matrice 5 × 5 et un registre exportable', 'outil-vulns': 'Une priorité de P0 à P4, un délai et la justification', 'outil-mdp': 'Un verdict et le temps pour le deviner', 'outil-labo': 'L’étape où le mot de passe tombe', 'outil-entetes': 'Une note de A+ à F et les corrections', 'outil-diagnostic': 'Un score, un radar et trois priorités', 'outil-email': 'Une note de A à F et les corrections', 'outil-radiographie': 'L’expéditeur réel et les signaux d’alerte', 'outil-plan': 'Un plan d’une page à imprimer', 'outil-3d': 'Ce qui passe quand une protection manque', 'outil-hygiene': 'Un score sur 20, un radar et trois priorités', 'outil-recuperation': 'Une liste à cocher et à imprimer' } },
  en: { k: 'Practise', l: 'Tools that run in your browser: you answer, they work it out, nothing is sent. Each card shows the result you will get.', nav: 'On this page', phare: 'Flagship tool', open: 'Open the tool', obt: 'You get', data: 'Your data', loc: 'Nothing is sent', lvLbl: 'Level', durLbl: 'Time', qP: 'Search for a tool', lvL: 'Filter by level', lvAll: 'All levels', oT: 'All tools', oL: 'Choose by topic or level; each tool starts in simple mode, with fictional example values.', labT: 'Labs', labL: 'Two labs to watch an attack unfold step by step. They are kept with the simulations, in Practise.', labAll: 'All simulations and labs',
    O: { 'outil-risques': 'A 5 × 5 matrix and an exportable register', 'outil-vulns': 'A priority from P0 to P4, a deadline and the reasoning', 'outil-mdp': 'A verdict and the time to guess it', 'outil-labo': 'The step where the password falls', 'outil-entetes': 'A grade from A+ to F and the fixes', 'outil-diagnostic': 'A score, a radar chart and three priorities', 'outil-email': 'A grade from A to F and the fixes', 'outil-radiographie': 'The real sender and the warning signs', 'outil-plan': 'A one-page plan to print', 'outil-3d': 'What gets through when a protection is missing', 'outil-hygiene': 'A score out of 20, a radar chart and three priorities', 'outil-recuperation': 'A checklist to tick and print' } }
};
/* aperçus fictifs du RÉSULTAT de chaque outil (cadre 240 × 96) : verdict, échelle, jauge, matrice, radar, trajet, plan */
const CADRE = '<rect class="il-s il-t" x="8" y="8" width="224" height="80" rx="8"/>';
const PAS = (n, k, x0, w, y) => Array.from({ length: n }, (_, i) => `<rect class="${i === k ? 'il-p' : 'il-f'}" x="${x0 + i * (w + 4)}" y="${y}" width="${w}" height="8" rx="4"/>`).join('');
const AP = {
  'outil-vulns': '<rect class="il-f" x="20" y="18" width="92" height="40" rx="6"/><path class="il-a" stroke-width="5" d="M30 32h44"/><path class="il-t il-d" d="M30 46h68"/>' + PAS(5, 3, 124, 16, 30) + '<path class="il-t il-d" d="M124 54h96M124 68h70"/><path class="il-t il-d" d="M20 72h80"/>',
  'outil-mdp': '<rect class="il-t" x="20" y="18" width="200" height="22" rx="6"/><path class="il-t" stroke-width="5" d="M32 29h.01M44 29h.01M56 29h.01M68 29h.01M80 29h.01M92 29h.01M104 29h.01"/><path class="il-ft" stroke-width="10" d="M20 58h200"/><path class="il-a" stroke-width="10" d="M20 58h104"/><path class="il-t il-d" d="M20 76h60M150 76h70"/>',
  'outil-risques': '<rect class="il-t" x="20" y="16" width="64" height="64" rx="2"/><path class="il-t il-d" d="M20 28.8h64M20 41.6h64M20 54.4h64M20 67.2h64M32.8 16v64M45.6 16v64M58.4 16v64M71.2 16v64"/><path class="il-p" d="M58.4 16h12.8v12.8H58.4z"/><circle class="il-a" cx="39" cy="61" r="3"/><path class="il-t il-d" d="M102 26h110M102 42h92M102 58h100M102 74h70"/>',
  'outil-entetes': '<rect class="il-f" x="20" y="18" width="52" height="60" rx="8"/><text class="il-m" x="46" y="56" text-anchor="middle" font-size="26">B</text><path class="il-a" stroke-width="2" d="m88 22 3 3 5-6m-8 18 3 3 5-6"/><path class="il-t" stroke-width="2" d="m88 58 7 7m0-7-7 7"/><path class="il-t il-d" d="M106 24h108M106 42h92M106 62h100"/>' + PAS(7, 4, 88, 14, 76).replace(/height="8"/g, 'height="6"'),
  'outil-diagnostic': '<path class="il-t il-d" d="m60 16 26 15v30L60 76 34 61V31z"/><path class="il-a" stroke-width="2" d="m60 26 18 11-4 20-14 9-18-11 6-16z"/><circle class="il-p" cx="112" cy="30" r="4"/><circle class="il-p" cx="112" cy="48" r="4"/><circle class="il-p" cx="112" cy="66" r="4"/><path class="il-t il-d" d="M124 30h84M124 48h70M124 66h78"/>',
  'outil-email': '<path class="il-t" stroke-width="2" d="M20 28h24M20 48h28M20 68h36"/><path class="il-f" d="M66 25h70v6H66zm0 20h70v6H66zm0 20h70v6H66z"/><rect class="il-a" x="146" y="20" width="24" height="16" rx="8"/><rect class="il-a" x="146" y="40" width="24" height="16" rx="8"/><rect class="il-t" x="146" y="60" width="24" height="16" rx="8"/><rect class="il-f" x="184" y="24" width="36" height="48" rx="6"/><text class="il-m" x="202" y="55" text-anchor="middle" font-size="20">C</text>',
  'outil-radiographie': '<path class="il-t" stroke-width="2" d="M20 28h30M20 50h30"/><path class="il-t il-d" d="M62 28h120"/><path class="il-a" stroke-width="2" d="M62 50h120"/><path class="il-a" stroke-dasharray="2 4" d="M122 32v14"/><path class="il-t il-d" d="M28 74h164"/><circle class="il-s il-t" cx="28" cy="74" r="5"/><circle class="il-s il-t" cx="110" cy="74" r="5"/><circle class="il-p" cx="192" cy="74" r="5"/>',
  'outil-plan': '<rect class="il-s il-t" x="76" y="14" width="88" height="70" rx="3"/><path class="il-t" stroke-width="4" d="M88 26h48"/><path class="il-t" d="M88 40h8v8h-8zm0 16h8v8h-8z"/><path class="il-a" stroke-width="2" d="m89 44 2 2 4-5"/><path class="il-t il-d" d="M102 44h50M102 60h40M88 74h64"/>',
  'outil-recuperation': '<path class="il-t" d="M20 20h12v12H20zm0 20h12v12H20zm0 20h12v12H20z"/><path class="il-a" stroke-width="2" d="m22 26 3 3 6-7m-9 17 3 3 6-7"/><path class="il-t il-d" d="M42 26h120M42 46h100M42 66h110"/><rect class="il-f" x="176" y="20" width="44" height="56" rx="4"/>',
  'outil-hygiene': '<path class="il-t il-d" d="m66 16 30 20-11 36H47L36 36z"/><path class="il-a" stroke-width="2" d="m66 28 20 13-8 22H54l-6-21z"/><circle class="il-p" cx="124" cy="30" r="4"/><circle class="il-p" cx="124" cy="48" r="4"/><circle class="il-p" cx="124" cy="66" r="4"/><path class="il-t il-d" d="M136 30h76M136 48h60M136 66h68"/>',
  'outil-labo': '<path class="il-t il-d" d="M20 26h40M20 48h40M20 70h40"/><path class="il-ft" stroke-width="8" d="M72 26h148M72 48h148M72 70h148"/><path class="il-a" stroke-width="8" d="M72 26h148M72 48h70"/><circle class="il-p" cx="148" cy="48" r="6"/>',
  'outil-3d': '<circle class="il-t il-d" cx="64" cy="48" r="36"/><circle class="il-t il-d" cx="64" cy="48" r="26"/><circle class="il-t" cx="64" cy="48" r="16"/><rect class="il-p" x="58" y="42" width="12" height="12" rx="2"/><path class="il-a" stroke-width="2" d="M150 48h-56m8-6-8 6 8 6"/><path class="il-t il-d" d="M156 30h56M156 48h44M156 66h50"/>'
};
const ap = id => ill('240 96', CADRE + (AP[id] || ''));
const X = () => tx('outils');
const carte = id => { const x = item(id), f = F(id); if (!x) return '';
  return `<article class="cc-card-outil"><div class="cc-card-outil__apercu">${ap(id)}</div><div class="cc-card-outil__corps"><h3 class="cc-card-outil__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-card-outil__desc">${esc(one(x.d))}</p><p class="cc-o-obt"><span>${esc(X().obt + t('sep').trimEnd())}</span> ${esc(X().O[id] || '')}</p></div><div class="cc-card-outil__pied"><p class="cc-meta">${lvl(f.lv)}<span>${esc(dur(id))}</span></p><span class="cc-card-outil__action" aria-hidden="true">${esc(X().open)} →</span></div></article>`; };
const ligne = id => { const x = item(id), f = F(id); return x ? li(id, `<div class="cc-stack"><p class="cc-label cc-label--univers">${esc(X().labT)}</p><h3><a href="${x.href}">${esc(x.t)}</a></h3><p>${esc(one(x.d))}</p><p class="cc-o-obt"><span>${esc(X().obt + t('sep').trimEnd())}</span> ${esc(X().O[id] || '')}</p></div><p class="cc-meta">${lvl(f.lv)}<span>${esc(dur(id))}</span></p>`) : ''; };
const PHARE = 'outil-vulns';
function catalogue() {
  const T = X(), all = TOOLS().map(x => x.id), labs = all.filter(id => SIM.includes(id)), O = all.filter(id => !labs.includes(id)), p = item(PHARE), pf = F(PHARE);
  const lv = [['all', T.lvAll], ...[1, 2, 3].map(k => [k, CY.LV(k)])];
  return `<div class="v3 cc-u cc-o" data-univers="pratiquer">
<section class="cc-u-bandeau"><div class="cc-container cc-container--large cc-stack cc-stack--3">${crumbs(t('toolsT'))}<p class="cc-label cc-label--univers cc-entree">${esc(T.k)}</p><h1 class="cc-entree cc-d1">${esc(t('toolsT'))}</h1><p class="cc-chapo cc-entree cc-d2">${esc(T.l)}</p>
<nav class="cc-filtres cc-entree cc-d3" aria-label="${esc(T.nav)}"><a class="cc-filtre" href="#outils/o-outils">${esc(T.oT)} <span class="cc-filtre__n">${O.length}</span></a><a class="cc-filtre" href="#outils/o-labos">${esc(T.labT)} <span class="cc-filtre__n">${labs.length}</span></a></nav></div></section>
<div class="cc-container cc-container--large cc-u-corps">
<ul class="cc-o-phare">${p ? li(PHARE, `<section class="cc-o-phare__in" aria-labelledby="o-ph"><div class="cc-o-phare__ap">${ap(PHARE)}</div><div class="cc-stack cc-stack--3"><p class="cc-label cc-label--univers">${esc(T.phare)}</p><h2 id="o-ph">${esc(p.t)}</h2><p class="cc-chapo">${esc(p.d)}</p>
<dl class="cc-o-fiche"><div><dt>${esc(T.obt)}</dt><dd>${esc(T.O[PHARE])}</dd></div><div><dt>${esc(T.lvLbl)}</dt><dd>${lvl(pf.lv)}</dd></div><div><dt>${esc(T.durLbl)}</dt><dd>${esc(dur(PHARE))}</dd></div><div><dt>${esc(T.data)}</dt><dd>${esc(T.loc)}</dd></div></dl>
<p><a class="cc-btn cc-btn--primaire cc-btn--grand" href="${p.href}">${esc(T.open)} ${ARR}</a></p></div></section>`) : ''}</ul>
${outils([...O, ...labs], T.qP, chips([...O, ...labs], 'lv', lv, T.lvL))}
<section class="cc-u-sec" id="o-outils" aria-labelledby="o-o"><div class="cc-acc-tete"><div class="cc-stack"><h2 id="o-o">${esc(T.oT)}</h2><p class="cc-chapo">${esc(T.oL)}</p></div></div>
<ul class="cc-u-grille">${O.filter(id => id !== PHARE).map(id => li(id, carte(id))).join('')}</ul>${vide()}</section>
<section class="cc-u-sec cc-u-sims" id="o-labos" aria-labelledby="o-l"><div class="cc-acc-tete"><div class="cc-stack"><h2 id="o-l">${esc(T.labT)}</h2><p class="cc-chapo">${esc(T.labL)}</p></div><a class="cc-btn cc-btn--discret" href="#pratiquer/simulations">${esc(T.labAll)} ${ARR}</a></div>
<ul class="cc-u-lignes">${labs.map(ligne).join('')}</ul>${vide()}</section>
</div></div>`;
}
/* thème partagé avec la bibliothèque et les jeux (clé existante cyber-nav, {v: 1, sj}) : lu à l'ouverture, écrit au choix d'un thème */
function initO() {
  init();
  const g = document.querySelector('#main .cc-u-outils .cc-filtres[data-f="th"]'); if (!g) return;
  const o = CY.store.get('cyber-nav', null), T = new Set(CY.THEMES || []), k = o && o.v === 1 && T.has(o.sj) ? o.sj : 'all', b = k !== 'all' && g.querySelector(`.cc-filtre[data-v="${k}"]`);
  if (b) b.click();
  g.addEventListener('click', e => { const x = e.target.closest('.cc-filtre[data-v]'); if (x) CY.store.set('cyber-nav', { v: 1, sj: T.has(x.dataset.v) ? x.dataset.v : 'all' }); });
}
CY.route('outils', catalogue, initO);
CY.OUTILS = { catalogue, AP };
})();
