/* v3/univers.js · Refonte V3, lot 3 : pages d'entrée PROVISOIRES des deux univers, #comprendre et #pratiquer (refaites au lot 4).
   Chargé à la demande avec ces deux routes seulement. Les entrées sont celles du panneau d'univers (textes uC / uP d'app.js et
   data-en.js) ; #pratiquer/simulations mène à la liste « Simulations et labos » (proposition d'AUDIT-V3.md § 2.4, à décider au lot 4).
   Aucune requête, aucun stockage, aucun style en ligne. Expose CY.UNIVERS. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, D, TOOLS, GAMES, FUN, crumbs } = CY;
const TX = {
  fr: { n: n => `${n} contenus`, nA: n => `${n} articles`, nO: n => `${n} outils`, nJ: n => `${n} jeux`, simT: 'Simulations et labos', simL: 'Des situations réalistes et fictives, à dérouler pas à pas : une attaque, une semaine de failles, un faux appel, un assistant IA piégé.', ouvrir: 'Ouvrir' },
  en: { n: n => `${n} items`, nA: n => `${n} articles`, nO: n => `${n} tools`, nJ: n => `${n} games`, simT: 'Simulations and labs', simL: 'Realistic, fictional situations to play out step by step: an attack, a week of flaws, a fake call, a trapped AI assistant.', ouvrir: 'Open' }
};
const tx = () => TX[CY.LANG] || TX.fr;
const SIM = ['outil-labo', 'outil-3d', 'jeu-attaque', 'jeu-triage', 'jeu-fraude', 'jeu-verifier', 'jeu-ia', 'jeu-config'];
const COUNT = { articles: () => tx().nA(D().ARTICLES.length), outils: () => tx().nO(TOOLS().length), jeux: () => tx().nJ(GAMES().length + FUN().length) };
function view(k) {
  const [n, d, L] = t(k === 'comprendre' ? 'uC' : 'uP'), X = tx();
  const card = ([h, tt, l]) => `<li class="cc-card-edito"><p class="cc-label cc-label--univers">${esc(n)}</p><h2 class="cc-card-edito__titre"><a href="#${h}">${esc(tt)}</a></h2><p class="cc-card-edito__chapo">${esc(l)}</p>${COUNT[h] ? `<p class="cc-meta"><span>${esc(COUNT[h]())}</span></p>` : ''}</li>`;
  const sim = k === 'pratiquer' ? `<section class="cc-univers__sim" id="simulations" aria-labelledby="u-sim" data-reveal><h2 id="u-sim">${esc(X.simT)}</h2><p class="cc-chapo">${esc(X.simL)}</p><ul class="cc-univers__simliste">${SIM.map(item).filter(Boolean).map(x => `<li><a href="${x.href}">${esc(x.t)}<span>${esc(x.sub || '')}</span></a></li>`).join('')}</ul></section>` : '';
  return `<div class="v3 cc-univers" data-univers="${k}"><div class="cc-container">${crumbs(n)}
<header class="cc-univers__hd"><p class="cc-label cc-label--univers">${esc(t('uK'))}</p><h1>${esc(n)}</h1><p class="cc-chapo">${esc(d)}</p></header>
<ul class="cc-univers__liste">${L.filter(([h]) => !h.includes('/')).map(card).join('')}</ul>${sim}</div></div>`;
}
CY.route('comprendre', () => view('comprendre'));
CY.route('pratiquer', () => view('pratiquer'));
CY.UNIVERS = { view, SIM };
})();
