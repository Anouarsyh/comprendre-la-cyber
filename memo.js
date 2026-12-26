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

/* Illustrations éditoriales des six fiches mémo : SVG local, vectoriel et adapté aux thèmes clair/sombre. */
const MM_ART = {
 'faux-message': '<rect class="il-s il-t" x="42" y="42" width="250" height="190" rx="12"/><circle class="il-f" cx="68" cy="70" r="12"/><path class="il-t" d="M94 66h145M94 82h92M62 112h205M62 132h180M62 152h126"/><rect class="il-f" x="62" y="176" width="154" height="28" rx="6"/><path class="il-t" d="M76 190h100"/><circle class="il-s il-a" cx="360" cy="130" r="64"/><path class="il-a" stroke-width="4" d="m404 175 42 42M324 130h72m-36-36v72"/><path data-m="w" pathLength="1" class="il-a" stroke-width="3" d="m346 130 10 10 22-24"/>',
 'mots-de-passe': '<rect class="il-s il-t" x="44" y="54" width="264" height="156" rx="12"/><path class="il-t il-d" d="M68 88h210M68 114h150M68 140h190"/><g class="il-f"><rect x="66" y="164" width="42" height="28" rx="5"/><rect x="116" y="164" width="42" height="28" rx="5"/><rect x="166" y="164" width="42" height="28" rx="5"/><rect x="216" y="164" width="42" height="28" rx="5"/></g><path data-m="w" pathLength="1" class="il-a" stroke-width="4" d="M344 112a50 50 0 1 1-12 68M344 112v-22m0 22h22"/><circle class="il-p" cx="344" cy="146" r="12"/><path class="il-t" d="M344 158v26h18v-12h12v-12"/>',
 'double-authentification': '<rect class="il-s il-t" x="44" y="58" width="132" height="186" rx="16"/><rect class="il-s il-t" x="304" y="88" width="116" height="144" rx="12"/><path class="il-t il-d" d="M86 84h48M86 210h48M328 116h68M328 136h48M328 156h58"/><circle class="il-p" cx="110" cy="140" r="26"/><path data-m="w" pathLength="1" class="il-o" stroke-width="3" d="m98 140 9 9 17-20"/><path class="il-a" stroke-width="3" d="M178 150h106m-14-14 14 14-14 14"/><path class="il-a" stroke-width="3" d="M226 86v-22h48"/>',
 'sauvegardes': '<rect class="il-s il-t" x="44" y="76" width="112" height="148" rx="10"/><rect class="il-s il-t" x="184" y="76" width="112" height="148" rx="10"/><rect class="il-f" x="324" y="76" width="112" height="148" rx="10"/><path class="il-t il-d" d="M64 112h72M204 112h72M344 112h72"/><path class="il-a" stroke-width="3" d="M76 160a26 26 0 1 1 46 17m-1-25 1 25-24-5M216 160a26 26 0 1 1 46 17m-1-25 1 25-24-5"/><path data-m="x" class="il-a" stroke-width="3" d="M296 150h28m-10-10 10 10-10 10"/>',
 'compte-pirate': '<circle class="il-s il-t" cx="154" cy="116" r="58"/><circle class="il-p" cx="154" cy="98" r="18"/><path class="il-a" stroke-width="4" d="M112 162c9-28 29-40 42-40s34 12 42 40"/><path class="il-t" d="M74 212h160"/><circle class="il-s il-a" cx="336" cy="142" r="72"/><path data-m="w" pathLength="1" class="il-a" stroke-width="4" d="M336 94v52l32 20"/><path class="il-t" d="M300 58h72M310 44h52"/><path class="il-p" d="M388 80l22 38h-44z"/><path class="il-o" stroke-width="3" d="M388 92v12m0 7v.01"/>',
 'assistant-ia': '<rect class="il-s il-t" x="42" y="42" width="230" height="192" rx="10"/><path class="il-t il-d" d="M68 76h160M68 100h150M68 124h174M68 172h142M68 196h110"/><path class="il-a" stroke-width="3" stroke-dasharray="5 6" d="M68 148h172"/><path data-m="w" pathLength="1" class="il-a" d="M272 148h50c26 0 28-46 56-46"/><rect class="il-f il-t" x="342" y="76" width="94" height="112" rx="14"/><path class="il-a" stroke-width="3" d="M365 112h48m-48 20h48m-48 20h30"/><circle class="il-p" cx="392" cy="58" r="12"/>'
};
const coverArt = slug => MM_ART[slug]
 ? `<svg class="cc-ill cc-mm-art" viewBox="0 0 480 300" aria-hidden="true" focusable="false">${MM_ART[slug]}</svg>`
 : '';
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
