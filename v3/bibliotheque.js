/* v3/bibliotheque.js · Refonte V3, lot 5 : bibliothèque-magazine #articles (une à la une, une sélection, puis le sommaire complet avec
   recherche et filtres par thème et par niveau) et feuillets #fiches. Socle des filtres : v3/univers.js ; couvertures animées : CY.couv (app.js, images/v5/, phase 7) ;
   données : fiches F3 (v2/fiches.js), fiches mémo (memo.js). Styles : v3/lire.css. Le thème choisi est partagé avec les catalogues Outils
   et Jeux (clé existante cyber-nav, comme au lot F3b) ; niveau et recherche restent en mémoire.
   Aucune requête, aucun style en ligne. Décisions V3-25 (article ou dossier selon le niveau) et V3-26. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, D, ARR, lvl } = CY;
const { one, F, TH, dur, li, vide, chips, outils, init } = CY.UNIVERS;
const TX = {
  fr: { une: 'À la une', sel: 'Sélection', selL: 'Trois lectures sur d’autres thèmes, des plus récentes aux plus anciennes.', idx: 'Le sommaire complet', idxL: 'Tous les articles et dossiers, du plus récent au plus ancien.', q: 'Chercher un article', lvL: 'Filtrer par niveau', lvAll: 'Tous niveaux', typ: ['Article', 'Dossier'], nA: (a, b) => `${a} articles d’introduction · ${b} dossiers techniques`, lire: 'Lire', pub: 'Publié le',
    fK: n => `Fiche ${n} sur 6`, fPage: 'Une page · à imprimer', fFrom: a => `Tirée de l’article « ${a} »`, fOpen: 'Ouvrir la fiche' },
  en: { une: 'Featured', sel: 'Selection', selL: 'Three reads on other topics, newest first.', idx: 'Full contents', idxL: 'Every article and in-depth guide, newest first.', q: 'Search the articles', lvL: 'Filter by level', lvAll: 'All levels', typ: ['Article', 'In-depth guide'], nA: (a, b) => `${a} introductory articles · ${b} in-depth guides`, lire: 'Read', pub: 'Published',
    fK: n => `Sheet ${n} of 6`, fPage: 'One page · to print', fFrom: a => `Based on the article “${a}”`, fOpen: 'Open the sheet' }
};
const tx = () => TX[CY.LANG] || TX.fr;
/* type affiché : article d'introduction (niveau 1) ou dossier technique (niveaux 2 et 3), d'après la fiche F3 (V3-25) */
const typeOf = id => tx().typ[F(id).lv > 1 ? 1 : 0];
CY.ARTYPE = id => F(id).lv > 1 ? 'dossier' : 'intro';
const day = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Intl.DateTimeFormat(CY.LANG === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(+m[1], +m[2] - 1, +m[3])) : ''; };
const art = id => D().ARTICLES.find(a => 'article-' + a.slug === id) || {};
/* ordre : du plus récent au plus ancien, l'ordre du catalogue départageant */
const ordre = () => { const A = D().ARTICLES.map(a => 'article-' + a.slug); return A.slice().sort((p, q) => (art(q).pub || '').localeCompare(art(p).pub || '') || A.indexOf(p) - A.indexOf(q)); };
const meta = id => `<p class="cc-meta">${lvl(F(id).lv)}<span>${esc(dur(id))}</span>${day(art(id).pub) ? `<span><time datetime="${esc(art(id).pub)}">${esc(day(art(id).pub))}</time></span>` : ''}</p>`;
const lbl = id => `<p class="cc-label cc-label--univers">${esc(typeOf(id))} · ${esc(TH()[F(id).th] || '')}</p>`;
/* phase 7 : couverture animée (CY.couv, images/v5/article-<slug>.svg) dans son emplacement de taille réservée (8:5) */
const couv = (id, cls) => `<div class="${cls}" data-couv="${esc(id.slice(8))}" aria-hidden="true">${CY.couv(id)}</div>`;
function articles() {
  const X = tx(), A = ordre(), L = t('uC')[2], une = A[0], seen = new Set([F(une).th]), S = [];
  A.slice(1).forEach(id => { if (S.length < 3 && !seen.has(F(id).th)) { seen.add(F(id).th); S.push(id); } });
  const nI = A.filter(id => F(id).lv <= 1).length, lv = [['all', X.lvAll], ...[1, 2, 3].map(k => [k, CY.LV(k)])];
  const x = item(une);
  return `<div class="v3 cc-u cc-bib" data-univers="comprendre">
<section class="cc-u-bandeau cc-bib__bandeau"><div class="cc-container cc-container--large cc-stack cc-stack--3">${CY.crumbs(L[0][1])}<p class="cc-label cc-label--univers cc-entree">${esc(t('uC')[0])}</p><h1 class="cc-entree cc-d1">${esc(L[0][1])}</h1><p class="cc-chapo cc-entree cc-d2">${esc(t('artL'))}</p><p class="cc-meta cc-entree cc-d3">${esc(X.nA(nI, A.length - nI))}</p>${CY.lireTabs ? CY.lireTabs('articles') : ''}</div></section>
<div class="cc-container cc-container--large cc-u-corps cc-bib__corps">
<section class="cc-bib__une" aria-labelledby="b-une"><h2 class="cc-sr" id="b-une">${esc(X.une)}</h2><article class="cc-bib__une-in">${couv(une, 'cc-bib__couv cc-bib__couv--une')}<div class="cc-stack cc-stack--3"><p class="cc-label cc-label--univers">${esc(X.une)} · ${esc(typeOf(une))} · ${esc(TH()[F(une).th] || '')}</p><h3 class="cc-bib__une-t"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-chapo">${esc(x.d)}</p>${meta(une)}<p class="cc-bib__lire" aria-hidden="true">${esc(X.lire)} ${ARR}</p></div></article></section>
<section class="cc-bib__sel" aria-labelledby="b-sel"><div class="cc-stack"><h2 id="b-sel">${esc(X.sel)}</h2><p class="cc-chapo">${esc(X.selL)}</p></div><ul class="cc-bib__sel-l" data-reveal>${S.map(id => { const y = item(id); return `<li><article class="cc-bib__carte">${couv(id, 'cc-bib__couv')}${lbl(id)}<h3 class="cc-bib__carte-t"><a href="${y.href}">${esc(y.t)}</a></h3><p class="cc-bib__chapo">${esc(one(y.d))}</p>${meta(id)}</article></li>`; }).join('')}</ul></section>
${outils(A, X.q, chips(A, 'lv', lv, X.lvL))}
<section class="cc-u-sec cc-bib__idx" id="b-sommaire" aria-labelledby="b-idx"><div class="cc-stack"><h2 id="b-idx">${esc(X.idx)}</h2><p class="cc-chapo">${esc(X.idxL)}</p></div><ol class="cc-bib__lignes">${A.map(id => { const y = item(id); return li(id, `${couv(id, 'cc-bib__vignette')}<div class="cc-bib__ligne">${lbl(id)}<h3 class="cc-bib__ligne-t"><a href="${y.href}">${esc(y.t)}</a></h3><p class="cc-bib__chapo">${esc(one(y.d))}</p>${meta(id)}</div>`); }).join('')}</ol>${vide()}</section>
</div></div>`;
}
function fiches() {
  const X = tx(), L = t('uC')[2], M = CY.MEMO, ids = M ? M.ids() : [];
  return `<div class="v3 cc-u cc-bib cc-bib--fiches" data-univers="comprendre">
<section class="cc-u-bandeau cc-bib__bandeau"><div class="cc-container cc-container--large cc-stack cc-stack--3">${CY.crumbs(M ? M.title() : L[2][1])}<p class="cc-label cc-label--univers cc-entree">${esc(t('uC')[0])}</p><h1 class="cc-entree cc-d1">${esc(M ? M.title() : L[2][1])}</h1><p class="cc-chapo cc-entree cc-d2">${esc(M ? M.lead() : '')}</p>${CY.lireTabs ? CY.lireTabs('fiches') : ''}</div></section>
<div class="cc-container cc-container--large cc-u-corps cc-bib__corps">
<ul class="cc-feuillets" data-reveal>${ids.map((id, i) => { const s = M.sheet(id), f = F(id), a = item(s.art); return `<li><article class="cc-feuillet-carte"><p class="cc-label">${esc(X.fK(i + 1))} · ${esc(TH()[f.th] || '')}</p><div class="cc-feuillet-carte__visuel">${CY.couv(id)}</div><h2 class="cc-feuillet-carte__t"><a href="#${id}">${esc(M.typo(s.t))}</a></h2><p class="cc-feuillet-carte__sub">${esc(M.typo(s.sub))}</p><p class="cc-bib__chapo">${esc(M.typo(one(s.intro)))}</p><p class="cc-meta">${lvl(f.lv)}<span>${esc(dur(id))}</span><span>${esc(X.fPage)}</span></p>${a ? `<p class="cc-feuillet-carte__de">${esc(X.fFrom(a.t))}</p>` : ''}</article></li>`; }).join('')}</ul>
<p class="cc-bib__note">${esc(M ? M.how() : '')}</p>
</div></div>`;
}
/* thème partagé avec les catalogues Outils et Jeux (lot F3b) : même clé cyber-nav ({v: 1, sj}), lue à l'ouverture, écrite au choix d'un thème */
const THM = () => new Set(CY.THEMES || []);
const sjGet = () => { const o = CY.store.get('cyber-nav', null); return o && typeof o === 'object' && o.v === 1 && THM().has(o.sj) ? o.sj : 'all'; };
function initArticles() {
  init();
  const g = document.querySelector('#main .cc-u-outils .cc-filtres[data-f="th"]'); if (!g) return;
  const k = sjGet(), b = k !== 'all' && g.querySelector(`.cc-filtre[data-v="${k}"]`); if (b) b.click();
  g.addEventListener('click', e => { const x = e.target.closest('.cc-filtre[data-v]'); if (x) CY.store.set('cyber-nav', { v: 1, sj: THM().has(x.dataset.v) ? x.dataset.v : 'all' }); });
}
CY.route('articles', articles, initArticles);
CY.route('fiches', fiches);
CY.BIBLIO = { articles, fiches, typeOf, ordre };
})();
