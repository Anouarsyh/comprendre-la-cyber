/* v3/univers.js · Refonte V3, lot 4 : socle des pages d'entrée des deux univers (bandeau, recherche, filtres par thème et par niveau,
   textes communs). Pages : v3/comprendre.js (éditoriale) et v3/pratiquer.js (interactive), chargées avec leur route ; données :
   fiches F3 (v2/fiches.js) ; styles : v3/univers.css et v3/visuels.css. Aucune requête, aucun stockage, aucun style en ligne. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, crumbs, pwFold } = CY;
const TX = {
  fr: { rub: 'Rubriques', ph: 'Un mot, un sujet…', thL: 'Filtrer par thème', all: 'Tous', nC: (n, m) => `${n} contenu${n > 1 ? 's' : ''} sur ${m}`, none: 'Aucun contenu de cette rubrique ne correspond. Changez de mot ou de filtre.' },
  en: { rub: 'Sections', ph: 'A word, a topic…', thL: 'Filter by topic', all: 'All', nC: (n, m) => `${n} of ${m} items`, none: 'Nothing in this section matches. Try another word or filter.' }
};
/* textes d'une page : ceux du socle et ceux que la page ajoute (P[k], {fr, en}) */
const P = {};
const tx = k => Object.assign({}, TX[CY.LANG] || TX.fr, k && P[k] ? P[k][CY.LANG] || P[k].fr : {});
const ill = (vb, body, alt) => `<svg class="cc-ill" viewBox="0 0 ${vb}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true" focusable="false"'}>${body}</svg>`;
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
const F = id => CY.FICHE(id) || {};
const TH = () => t('TH') || {};
const THEME_ICONS = {comptes: 'comptes', arnaques: 'email', failles: 'failles', reseaux: 'reseaux', risques: 'norme', ia: 'ia'};
const themeIcon = k => { const p = CY.ICONS && CY.ICONS[THEME_ICONS[k]]; return p ? '<svg class="cc-i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>' : ''; };
const dur = id => CY.durTxt(id);
/* chaque contenu filtrable : <li data-id> ; texte de recherche replié (titre, résumé, thème de la fiche F3) */
const find = id => { const x = item(id); return pwFold([x.t, x.d, TH()[F(id).th]].join(' ')); };
const li = (id, html) => `<li data-id="${id}">${html}</li>`;
/* phase 5 : vignette animée d'un outil (images/v5/<id>.svg, scène 480 × 192, animation dans le fichier, fixe sous mouvement réduit),
   seule source des vignettes d'outils de #outils et de #pratiquer ; décorative (le titre de la carte dit tout), chargée à la demande */
const vignette = id => /^outil-[a-z0-9]+$/.test(id) ? `<img class="cc-vignette" src="images/v5/${id}.svg" alt="" width="480" height="192" loading="lazy" decoding="async">` : '';
const vide = () => `<p class="cc-u-vide" hidden>${esc(tx().none)}</p>`;
const chips = (ids, key, L, lbl) => `<div class="cc-filtres" role="group" aria-label="${esc(lbl)}" data-f="${key}">${L.map(([k, n], i) => `<button type="button" class="cc-filtre" data-v="${k}" aria-pressed="${!i}">${themeIcon(k)}<span>${esc(n)}</span>${k === 'all' ? '' : ` <span class="cc-filtre__n">${ids.filter(id => String(F(id)[key]) === String(k)).length}</span>`}</button>`).join('')}</div>`;
function bandeau(k, links, art) {
  const [n, d] = t(k === 'comprendre' ? 'uC' : 'uP');
  return `<section class="cc-u-bandeau"><div class="cc-container cc-container--large cc-u-bandeau__in"><div class="cc-stack cc-stack--3">${crumbs(n)}<p class="cc-label cc-label--univers cc-entree">${esc(t('uK'))}</p><h1 class="cc-entree cc-d1">${esc(n)}</h1><p class="cc-chapo cc-entree cc-d2">${esc(d)}</p>
<nav class="cc-filtres cc-entree cc-d3" aria-label="${esc(tx().rub)}">${links.map(([a, nm, c]) => `<a class="cc-filtre" href="#${k}/${a}">${esc(nm)}${c ? ` <span class="cc-filtre__n">${c}</span>` : ''}</a>`).join('')}</nav></div>
<div class="cc-u-bandeau__ill">${art}</div></div></section>`;
}
const outils = (ids, q, extra) => `<div class="cc-u-outils" data-ids="${ids.join(' ')}"><label class="cc-u-q"><span>${esc(q)}</span><input type="search" autocomplete="off" spellcheck="false" placeholder="${esc(tx().ph)}"></label>${extra}${chips(ids, 'th', [['all', tx().all], ...CY.THEMES.filter(h => ids.some(id => F(id).th === h)).map(h => [h, TH()[h]])], tx().thL)}<p class="cc-u-n" role="status" aria-live="polite"></p></div>`;
/* filtres : état en mémoire seulement (rien n'est enregistré) ; une section sans résultat affiche un message */
function init(more) {
  const box = document.querySelector('#main .cc-u-outils'); if (!box) return;
  const root = box.closest('.cc-u'), ids = box.dataset.ids.split(' '), q = box.querySelector('input'), out = box.querySelector('.cc-u-n'), S = { th: 'all', lv: 'all' }, T = {};
  ids.forEach(id => { T[id] = find(id); });
  const run = () => {
    const w = pwFold(q.value.trim()).split(/\s+/).filter(Boolean), keep = id => w.every(x => T[id].includes(x)) && ['th', 'lv'].every(k => S[k] === 'all' || String(F(id)[k]) === S[k]) && (!more || more(id));
    root.querySelectorAll('li[data-id]').forEach(el => { el.hidden = !keep(el.dataset.id); });
    root.querySelectorAll('.cc-u-sec').forEach(s => { const v = s.querySelector('.cc-u-vide'); if (v) v.hidden = !!s.querySelector('li[data-id]:not([hidden])'); });
    out.textContent = tx().nC(new Set([...root.querySelectorAll('li[data-id]:not([hidden])')].map(el => el.dataset.id)).size, new Set(ids).size);
  };
  box.addEventListener('click', e => { const b = e.target.closest('.cc-filtre[data-v]'); if (!b) return; const g = b.parentElement; S[g.dataset.f] = b.dataset.v; g.querySelectorAll('.cc-filtre').forEach(x => x.setAttribute('aria-pressed', x === b)); run(); });
  q.addEventListener('input', run);
  run();
  return run;
}
CY.UNIVERS = { P, tx, ill, one, F, TH, dur, li, vignette, vide, chips, bandeau, outils, init, SIM: ['outil-labo', 'outil-3d', 'jeu-attaque', 'jeu-triage', 'jeu-fraude', 'jeu-verifier', 'jeu-ia', 'jeu-config'] };
})();
