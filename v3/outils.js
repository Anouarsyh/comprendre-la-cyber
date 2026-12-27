/* v3/outils.js · catalogue #outils (V3-29, P3-11) : outil phare, cartes (vignette animée de la phase 5, « Vous obtenez », « Pour »), tri par
   situation, recherche et filtres (v3/univers.js, état en mémoire) ; labos à part. Textes : v3/outils-<langue>.js. Aucune requête ni stockage. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, TOOLS, ARR, lvl, crumbs } = CY;
const { tx, one, F, dur, li, vignette, vide, chips, outils, init, SIM } = CY.UNIVERS;
CY.UNIVERS.P.outils = { get fr() { return (window.CY_TX || {}).outilsFr || {}; }, get en() { return (window.CY_TX || {}).outilsEn || this.fr; } };
/* P3-11 : public et situation (« Pour »), tri par situation */
const SIT = { mail: ['outil-radiographie', 'outil-email'], comptes: ['outil-mdp', 'outil-recuperation', 'outil-hygiene', 'outil-labo'], site: ['outil-entetes', 'outil-vulns', 'outil-email'], equipe: ['outil-plan', 'outil-diagnostic', 'outil-risques', 'outil-3d', 'outil-labo'] };
const U = { risques: 'dir equipe', vulns: 'it site', mdp: 'tous comptes', labo: 'form comptes', entetes: 'dev site', diagnostic: 'dir equipe', email: 'it mail', radiographie: 'tous mail', plan: 'dir equipe', '3d': 'form equipe', hygiene: 'part comptes', recuperation: 'part comptes' };
const pour = id => { const [a, k] = U[id.slice(6)].split(' '); return `<p class="cc-o-pour"><span>${esc(X().pour + t('sep').trimEnd())}</span> ${esc(X().A[a])} · ${X().q.replace('$', esc(X().si[k]))}</p>`; };
const situations = () => `<section class="cc-o-sit" aria-labelledby="o-si"><h2 id="o-si">${esc(X().siT)}</h2><p>${esc(X().siL)}</p><div class="cc-filtres">${Object.keys(SIT).map(k => `<button type="button" class="cc-filtre" data-si="${k}" aria-pressed="false">${esc(X().si[k])} <span class="cc-filtre__n">${SIT[k].length}</span></button>`).join('')}</div></section>`;
/* phase 5 : vignette animée de chaque outil (v3/univers.js, images/v5/), à la place des aperçus au trait (AP) */
const ap = id => vignette(id);
const X = () => tx('outils');
const carte = id => { const x = item(id), f = F(id); if (!x) return '';
  return `<article class="cc-card-outil"><div class="cc-card-outil__apercu">${ap(id)}</div><div class="cc-card-outil__corps"><h3 class="cc-card-outil__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-card-outil__desc">${esc(one(x.d))}</p><p class="cc-o-obt"><span>${esc(X().obt + t('sep').trimEnd())}</span> ${esc(X().O[id] || '')}</p>${pour(id)}</div><div class="cc-card-outil__pied"><p class="cc-meta">${lvl(f.lv)}<span>${esc(dur(id))}</span></p><span class="cc-card-outil__action" aria-hidden="true">${esc(X().open)} ${ARR}</span></div></article>`; };
const ligne = id => { const x = item(id), f = F(id); return x ? li(id, `<div class="cc-u-lab"><div class="cc-u-lab__ap">${vignette(id)}</div><div class="cc-stack"><p class="cc-label cc-label--univers">${esc(X().labT)}</p><h3><a href="${x.href}">${esc(x.t)}</a></h3><p>${esc(one(x.d))}</p><p class="cc-o-obt"><span>${esc(X().obt + t('sep').trimEnd())}</span> ${esc(X().O[id] || '')}</p>${pour(id)}</div></div><p class="cc-meta">${lvl(f.lv)}<span>${esc(dur(id))}</span></p>`) : ''; };
const PHARE = 'outil-vulns';
/* phase 4 (P4-05) : texte de la scène d'en-tête, ici pour laisser intacts les textes du catalogue (v3/outils-<langue>.js) */
const ALT = { fr: 'Illustration animée : un globe que des instruments en orbite examinent nœud après nœud, sous un faisceau de mesure qui tourne.', en: 'Animated illustration: a globe that orbiting instruments examine node by node, under a rotating measuring beam.' };
function catalogue() {
  const T = X(), all = TOOLS().map(x => x.id), labs = all.filter(id => SIM.includes(id)), O = all.filter(id => !labs.includes(id)), p = item(PHARE), pf = F(PHARE);
  const lv = [['all', T.lvAll], ...[1, 2, 3].map(k => [k, CY.LV(k)])];
  return `<div class="v3 cc-u cc-o" data-univers="pratiquer">
<section class="cc-u-bandeau"><div class="cc-container cc-container--large cc-u-bandeau__in"><div class="cc-stack cc-stack--3">${crumbs(t('toolsT'))}<p class="cc-label cc-label--univers cc-entree">${esc(T.k)}</p><h1 class="cc-entree cc-d1">${esc(t('toolsT'))}</h1><p class="cc-chapo cc-entree cc-d2">${esc(T.l)}</p>
<nav class="cc-filtres cc-entree cc-d3" aria-label="${esc(T.nav)}"><a class="cc-filtre" href="#outils/o-outils">${esc(T.oT)} <span class="cc-filtre__n">${O.length}</span></a><a class="cc-filtre" href="#outils/o-labos">${esc(T.labT)} <span class="cc-filtre__n">${labs.length}</span></a></nav></div><div class="cc-u-bandeau__ill">${CY.mondeBox('outils', ALT[CY.LANG] || ALT.fr)}</div></div></section>
<div class="cc-container cc-container--large cc-u-corps">
${situations()}
<ul class="cc-o-phare">${p ? li(PHARE, `<section class="cc-o-phare__in" aria-labelledby="o-ph"><div class="cc-o-phare__ap">${ap(PHARE)}</div><div class="cc-stack cc-stack--3"><p class="cc-label cc-label--univers">${esc(T.phare)}</p><h2 id="o-ph">${esc(p.t)}</h2><p class="cc-chapo">${esc(p.d)}</p>${pour(PHARE)}
<dl class="cc-o-fiche"><div><dt>${esc(T.obt)}</dt><dd>${esc(T.O[PHARE])}</dd></div><div><dt>${esc(T.lvLbl)}</dt><dd>${lvl(pf.lv)}</dd></div><div><dt>${esc(T.durLbl)}</dt><dd>${esc(dur(PHARE))}</dd></div><div><dt>${esc(T.data)}</dt><dd>${esc(T.loc)}</dd></div></dl>
<p><a class="cc-btn cc-btn--primaire cc-btn--grand" href="${p.href}">${esc(T.open)} ${ARR}</a></p></div></section>`) : ''}</ul>
${outils([...O, ...labs], T.qP, chips([...O, ...labs], 'lv', lv, T.lvL))}
<section class="cc-u-sec" id="o-outils" aria-labelledby="o-o"><div class="cc-acc-tete"><div class="cc-stack"><h2 id="o-o">${esc(T.oT)}</h2><p class="cc-chapo">${esc(T.oL)}</p></div></div>
<ul class="cc-u-grille">${O.filter(id => id !== PHARE).map(id => li(id, carte(id))).join('')}</ul>${vide()}</section>
<section class="cc-u-sec cc-u-sims" id="o-labos" aria-labelledby="o-l"><div class="cc-acc-tete"><div class="cc-stack"><h2 id="o-l">${esc(T.labT)}</h2><p class="cc-chapo">${esc(T.labL)}</p></div><a class="cc-btn cc-btn--discret" href="#pratiquer/simulations">${esc(T.labAll)} ${ARR}</a></div>
<ul class="cc-u-lignes">${labs.map(ligne).join('')}</ul>${vide()}</section>
</div></div>`;
}
/* thème partagé (clé cyber-nav existante) */
function initO() {
  let si = '';
  const run = init(id => !si || SIT[si].includes(id)), S = document.querySelector('#main .cc-o-sit');
  if (S && run) S.addEventListener('click', e => { const b = e.target.closest('[data-si]'); if (!b) return; si = si === b.dataset.si ? '' : b.dataset.si; S.querySelectorAll('[data-si]').forEach(x => x.setAttribute('aria-pressed', x.dataset.si === si)); run(); });
  const g = document.querySelector('#main .cc-u-outils .cc-filtres[data-f="th"]'); if (!g) return;
  const o = CY.store.get('cyber-nav', null), T = new Set(CY.THEMES || []), k = o && o.v === 1 && T.has(o.sj) ? o.sj : 'all', b = k !== 'all' && g.querySelector(`.cc-filtre[data-v="${k}"]`);
  if (b) b.click();
  g.addEventListener('click', e => { const x = e.target.closest('.cc-filtre[data-v]'); if (x) CY.store.set('cyber-nav', { v: 1, sj: T.has(x.dataset.v) ? x.dataset.v : 'all' }); });
}
CY.route('outils', catalogue, initO);
CY.OUTILS = { catalogue, SIT };
})();
