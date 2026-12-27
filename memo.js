/* =========================================================
   Fiches mémo imprimables (#fiches, #fiche-<slug>).
   - six fiches d’une page qui résument les bons réflexes, en français et en anglais ;
   - chaque fiche a sa propre adresse et un bouton « Imprimer ou enregistrer en PDF »
     qui ouvre simplement la fenêtre d’impression du navigateur (window.print) :
     aucun fichier n’est créé ni envoyé par le site ;
   - à l’impression, la fiche tient sur une page A4, avec le nom du site et son adresse,
     sans menu ni pied de page (bloc « Impression » de v3/lire.css) ;
   - lot F5 : page au modèle de Lire ; le lien sous les articles concernés est posé par article.js ;
   - lot 5 de la V3 : feuillet V3 (troisième mise en page de Comprendre, v3/lire.css), impression A4 dans v3/lire.css (pro.css n'est plus chargé).
   ========================================================= */
(function(){
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const {esc, ICONS, svgi} = CY;
const L = () => CY.LANG === 'en' ? 'en' : 'fr';

Object.assign(ICONS, {
  fiches: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5v2h6v-2"/><path d="m8.5 11 1.5 1.5 3-3M8.5 16.5h7"/>',
  'mm-print': '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'
});

/* ---------- textes de l’interface ---------- */
const TX = {
 fr: {
  k: 'Fiches mémo', t: 'Fiches mémo à garder',
  l: 'Six fiches d’une page qui résument les bons réflexes. Lisez-les à l’écran, ou imprimez-les pour les garder près de l’ordinateur ou les donner à un proche.',
  nav: 'Fiches mémo', kick: (n, m) => `Fiche mémo ${n} sur ${m}`,
  print: 'Imprimer ou enregistrer en PDF', all: 'Toutes les fiches',
  key: 'À retenir', more: 'Pour aller plus loin',
  how: 'Chaque fiche tient sur une page A4. Pour la garder, imprimez-la ou enregistrez-la en PDF depuis votre navigateur : le fichier est créé sur votre appareil, rien n’est envoyé.',
  printFoot: 'Fiche pédagogique. Les conseils sont généraux : en cas de doute, demandez de l’aide à une personne de confiance.',
  typ: {article: 'Article', tool: 'Outil', game: 'Jeu'},
  fType: 'Type', fTh: 'Thème', fLv: 'Niveau', fDur: 'Durée', fFmt: 'Format', fPage: 'Une page A4', about: 'À propos de cette fiche'
 },
 en: {
  k: 'Cheat sheets', t: 'Cheat sheets to keep',
  l: 'Six one-page sheets that sum up the right habits. Read them on screen, or print them to keep next to your computer or give to someone close to you.',
  nav: 'Cheat sheets', kick: (n, m) => `Cheat sheet ${n} of ${m}`,
  print: 'Print or save as PDF', all: 'All the sheets',
  key: 'Remember', more: 'Go further',
  how: 'Each sheet fits on one A4 page. To keep it, print it or save it as a PDF from your browser: the file is created on your device and nothing is sent.',
  printFoot: 'A learning sheet. The advice is general: when in doubt, ask someone you trust for help.',
  typ: {article: 'Article', tool: 'Tool', game: 'Game'},
  fType: 'Type', fTh: 'Topic', fLv: 'Level', fDur: 'Time', fFmt: 'Format', fPage: 'One A4 page', about: 'About this sheet'
 }
};
/* typographie française : espace insécable avant « : », espace fine avant « ; ! ? », espaces insécables dans les guillemets */
const typo = v => L() !== 'fr' || typeof v !== 'string' ? v : v.replace(/ :/g, '\u00a0:').replace(/ ([;!?])/g, '\u202f$1').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
const tx = k => { const v = TX[L()][k]; return typeof v === 'function' ? (...a) => typo(v(...a)) : typo(v); };

/* ---------- les fiches ----------
   [slug, article associé, liens, numérotée] ; textes dans memo-fr.js et memo-en.js (CY.MM.fr, CY.MM.en, lot F5) :
   lazy.js ne charge que ceux de la langue affichée (l'autre au changement de langue) ; à défaut, ceux de l'autre langue */
const SHEETS = [
 ['faux-message', 'article-reperer-phishing', ['article-reperer-phishing', 'jeu-phishing', 'article-fraude-president-deepfake'], false],
 ['mots-de-passe', 'article-mots-de-passe-longs', ['article-mots-de-passe-longs', 'outil-mdp'], false],
 ['double-authentification', 'article-passkeys-mfa', ['article-passkeys-mfa', 'jeu-phishing'], false],
 ['sauvegardes', 'article-sauvegarde-rancongiciel', ['article-sauvegarde-rancongiciel'], false],
 ['compte-pirate', 'article-compte-pirate-premiere-heure', ['article-compte-pirate-premiere-heure', 'outil-mdp'], true],
 ['assistant-ia', 'article-prompt-injection-ia', ['article-prompt-injection-ia', 'jeu-ia'], false]
];
const MM = () => { const M = CY.MM || {}; return M[L()] || M.fr || M.en || {}; };
const sheet = s => { const [slug, art, links, ordered] = s; return Object.assign({slug, id: 'fiche-' + slug, art, links, ordered, t: '', sub: '', intro: '', blocks: [], key: ''}, MM()[slug]); };

/* phase 7 : couverture animée de chaque fiche mémo (CY.couv d'app.js, images/v5/fiche-<slug>.svg), décorative, à la demande */
const coverArt = slug => CY.couv ? CY.couv('fiche-' + slug) : '';
const SHEET_ICON = {'faux-message':'reperer-phishing','mots-de-passe':'outil-mdp','double-authentification':'passkey','sauvegardes':'sauvegarde','compte-pirate':'comptes','assistant-ia':'ia'};


/* adresse lisible de la fiche (sa page statique), pour l’en-tête imprimé */
const base = () => location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
const pageUrl = id => base() + L() + '/' + id + '/';
const shortUrl = u => u.replace(/^https?:\/\//, '');

/* ---------- une fiche (lot F5, modèle v2 de Lire : v2/lire.css) : fil d'Ariane, format · thème · niveau · durée, titre, chapô,
   UNE action principale (imprimer), puis la fiche. Les classes mm-* restent celles de l'impression (pro.css, « Impression »).
   Bloc « pre » : un préalable non numéroté (« Avant tout ») ; les gestes numérotés suivent sans le compter. ---------- */
function sheetView(slug){
  const k = SHEETS.findIndex(s => s[0] === slug), x = sheet(SHEETS[k]), id = x.id;
  const links = x.links.map(i => CY.item && CY.item(i)).filter(Boolean), f = CY.FICHE ? CY.FICHE(id) : null;
  let n = 0;
  /* lot 0 : un bloc de signaux d’alerte ou de pièges (« warn ») porte un repère d’alerte, pas une coche */
  const list = (items, flag) => flag === 'pre'
    ? `<p class="mm-pre">${items.map(v => esc(typo(v))).join(' ')}</p>`
    : x.ordered
    ? `<ol class="mm-items" start="${n + 1}">${items.map(v => `<li><span class="mm-no" aria-hidden="true">${++n}</span>${esc(typo(v))}</li>`).join('')}</ol>`
    : `<ul class="mm-items${flag === 'warn' ? ' mm-warn' : ''}">${items.map(v => `<li>${flag === 'warn' ? '<span class="mm-ic" aria-hidden="true">!</span>' : ''}${esc(typo(v))}</li>`).join('')}</ul>`;
  const dd = (k, val) => val ? `<div><dt>${k}</dt><dd>${val}</dd></div>` : '';
  const meta = f ? [dd(tx('fType'), `<span class="c-ar-fmt">${esc(CY.FMT(id))}</span>`), dd(tx('fTh'), esc(CY.t('TH')[f.th])), dd(tx('fLv'), CY.lvl ? CY.lvl(f.lv) : esc(CY.LV(f.lv))), dd(tx('fDur'), esc(CY.durTxt(id))), dd(tx('fFmt'), esc(tx('fPage')))].join('') : '';
  return `<div class="v3 c-mm cc-mm" data-univers="comprendre" data-variante="fiche"><div class="cc-container cc-mm__in"><article class="mm-fiche cc-feuillet${x.ordered ? ' is-ordered' : ''}" aria-labelledby="mm-title">
  <header class="c-ar-hd mm-top cc-feuillet__tete">${CY.crumbs(typo(x.t))}
   <p class="mm-ph"><strong>${esc(CY.S('nomSite'))}</strong><span>${esc(shortUrl(pageUrl(id)))}</span></p>
   <p class="cc-label cc-label--univers mm-k">${esc(tx('kick')(k + 1, SHEETS.length))}</p>
   <figure class="mm-illustration">${coverArt(slug)}</figure>
   <h1 class="c-ar-h1 cc-feuillet__titre" id="mm-title">${svgi(SHEET_ICON[slug] || 'fiches')}<span>${esc(typo(x.t))}</span></h1><p class="mm-sub">${esc(typo(x.sub))}</p><p class="c-ar-chapo mm-intro cc-chapo">${esc(typo(x.intro))}</p>
   ${meta ? `<dl class="cc-fiche c-ar-meta" aria-label="${esc(tx('about'))}">${meta}</dl>` : ''}
   <p class="mm-act"><button type="button" class="c-cta cc-btn cc-btn--primaire mm-print">${svgi('mm-print')}<span>${tx('print')}</span></button><a class="c-ar-lnk cc-btn cc-btn--discret" href="#fiches">${tx('all')} <span aria-hidden="true">→</span></a></p>
  </header>
  <div class="mm-wrap">
   <div class="mm-blocks">${x.blocks.map(([h, items, flag], b) => `<section class="mm-b${flag === 'pre' ? ' mm-b-pre' : ''}${flag === 'warn' ? ' mm-b-warn' : ''}" aria-labelledby="mm-b${b}"><h2 id="mm-b${b}">${esc(typo(h))}</h2>${list(items, flag)}</section>`).join('')}</div>
   <p class="mm-key"><b>${tx('key')}</b><span>${esc(typo(x.key))}</span></p>
   ${links.length ? `<aside class="mm-more" aria-labelledby="mm-more-h"><h2 id="mm-more-h">${tx('more')}</h2><ul>${links.map(r => `<li><a href="${r.href}"><span class="c-ar-fmt">${esc(CY.FMT ? CY.FMT(r.id) : TX[L()].typ[r.type] || '')}</span> ${esc(r.t)}</a><span class="mm-u">${esc(shortUrl(pageUrl(r.id)))}</span></li>`).join('')}</ul></aside>` : ''}
   <p class="mm-how">${tx('how')}</p>
   <p class="mm-pf">${tx('printFoot')}</p>
  </div>
  </article></div></div>`;
}
function sheetInit(){
  const b = document.querySelector('#main .mm-print'); if (!b) return;
  b.addEventListener('click', () => { if (typeof window.print === 'function') window.print(); });
}

/* lot 5 de la V3 : la liste des fiches (#fiches) est dans v3/bibliotheque.js (feuillets), chargé avec cette route */
SHEETS.forEach(s => { const id = 'fiche-' + s[0]; CY.route(id, () => sheetView(s[0]), sheetInit); });
/* lot F5 : le lien « Fiche mémo de cet article » est posé par article.js (memo.js n'est plus chargé sur les articles) */

/* ---------- recherche du site ---------- */
CY.addPages(() => [
  ['fiches', tx('t'), tx('l'), SHEETS.map(sheet).map(x => x.t).join(' ')],
  ...SHEETS.map(sheet).map(x => [x.id, typo(x.t), typo(x.intro), x.blocks.map(b => b[0] + ' ' + b[1].join(' ')).join(' ') + ' ' + x.key])]);

/* lot F2 : la barre latérale (Lire, Aide) liste les fiches ; la page Aide reprend leurs phrases */
CY.MEMO = {label: () => tx('nav'), title: () => tx('t'), lead: () => tx('l'), how: () => tx('how'), ids: () => SHEETS.map(s => 'fiche-' + s[0]), list: () => SHEETS.map(sheet).map(x => [x.id, typo(x.t)]), sheet: id => { const s = SHEETS.find(x => 'fiche-' + x[0] === id); return s ? sheet(s) : null; }, coverArt, typo};
})();
