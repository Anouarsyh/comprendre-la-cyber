/* v3/comprendre.js · Refonte V3, lot 4 : page d'entrée éditoriale #comprendre (article à la une et sa couverture, index des articles,
   parcours, fiches, glossaire ; recherche et filtre par thème). Socle : v3/univers.js. Chargé avec la route. */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY || !CY.UNIVERS) return;
const { esc, t, item, D, ARR, lvl, edito } = CY;
const { tx, ill, one, F, TH, dur, li, vide, bandeau, outils, init } = CY.UNIVERS;
CY.UNIVERS.P.comprendre = {
  fr: { une: 'À la une', idxT: 'Articles et dossiers', idxAll: 'Le catalogue des articles', pcK: 'Parcours', pcN: (n, m) => `${n} étape${n > 1 ? 's' : ''} faite${n > 1 ? 's' : ''} sur ${m}`, fT: 'Fiches et mémos', fPr: 'À imprimer', fAll: 'Toutes les fiches', gT: 'Glossaire', gQ: 'Un mot vous échappe ?', gAll: 'Tout le glossaire, de A à Z', gl: [['phishing', 'Hameçonnage'], ['passkey', 'Passkey'], ['mfa', 'Double authentification'], ['rancongiciel', 'Rançongiciel'], ['cvss', 'CVSS'], ['moindre-privilege', 'Moindre privilège']], q: 'Chercher dans Comprendre', altC: 'Illustration animée : un globe de connaissances dont les nœuds s’éclairent tour à tour, comme des pages que l’on ouvre et que l’on lit.', altU: 'Un email fictif dont le bouton affiché mène, par un fil pointillé, à son adresse réelle, secure-l0gin.example : un zéro à la place du o.' },
  en: { une: 'Featured', idxT: 'Articles and guides', idxAll: 'The article catalogue', pcK: 'Learning path', pcN: (n, m) => `${n} of ${m} steps done`, fT: 'Cheat sheets', fPr: 'To print', fAll: 'All cheat sheets', gT: 'Glossary', gQ: 'A word you are not sure about?', gAll: 'The whole glossary, from A to Z', gl: [['phishing', 'Phishing'], ['passkey', 'Passkey'], ['mfa', 'Multi-factor authentication'], ['rancongiciel', 'Ransomware'], ['cvss', 'CVSS'], ['moindre-privilege', 'Least privilege']], q: 'Search Understand', altC: 'Animated illustration: a globe of knowledge whose nodes light up one after another, like pages being opened and read.', altU: 'A fictional email whose displayed button leads, by a dotted thread, to its real address, secure-l0gin.example: a zero instead of an o.' }
};
const UNE = 'article-reperer-phishing';
/* « Lire entre les lignes » : feuillets, une ligne soulignée, une question dans la marge */
/* couverture de l'article à la une : le lien affiché et l'adresse réelle (domaine fictif) */
const UNE_ART = '<rect class="il-s il-t" x="28" y="30" width="270" height="240" rx="10"/><circle class="il-t" cx="58" cy="64" r="12"/><path class="il-t" d="M80 58h90"/><path class="il-t il-d" d="M80 72h120M52 136h210M52 156h190M52 176h200"/><path class="il-t" stroke-width="5" d="M52 108h170"/><rect class="il-p" x="52" y="200" width="150" height="34" rx="17"/><path class="il-o" stroke-width="2" d="M76 217h100"/><path class="il-a" stroke-dasharray="2 6" d="M202 217c50 0 40-62 82-70"/><rect class="il-s il-a" x="284" y="120" width="180" height="50" rx="8"/><text class="il-m" x="296" y="150">secure-l0gin.example</text><path data-m="w" pathLength="1" class="il-a" stroke-width="2" d="M296 158h156"/>';
function comprendre() {
  const X = tx('comprendre'), A = D().ARTICLES.map(a => 'article-' + a.slug), FI = CY.FICHES.filter(id => id.startsWith('fiche-')), L = t('uC')[2];
  const pc = CY.pcDone(), m = CY.PC_IDS.length, go = CY.pcGo(), u = item(UNE), f = F(UNE);
  const tete = (id, h, all, href) => `<div class="cc-acc-tete"><h2 id="${id}">${esc(h)}</h2>${all ? `<a class="cc-btn cc-btn--discret" href="${href}">${esc(all)} ${ARR}</a>` : ''}</div>`;
  return `<div class="v3 cc-u" data-univers="comprendre">${bandeau('comprendre', [['u-articles', L[0][1], A.length], ['u-parcours', L[1][1], m], ['u-fiches', L[2][1], FI.length], ['u-glossaire', L[3][1]]], CY.mondeBox('comprendre', X.altC))}
<div class="cc-container cc-container--large cc-u-corps">
<section class="cc-u-sec" aria-labelledby="u-une"><h2 class="cc-sr" id="u-une">${esc(X.une)}</h2>${edito(u, f.lv, dur(UNE), `${X.une} · ${t('typ').article} · ${TH()[f.th]}`, 'h3', ill('480 300', UNE_ART, X.altU)).replace('class="cc-card-edito"', 'class="cc-card-edito cc-card-edito--une cc-u-une"')}</section>
${outils([...A, ...FI], X.q, '')}
<section class="cc-u-sec" id="u-articles" aria-labelledby="u-a">${tete('u-a', X.idxT, X.idxAll, '#articles')}<ol class="cc-u-index">${A.map((id, i) => { const x = item(id), fi = F(id); return li(id, `<span class="cc-u-index__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="cc-u-index__corps"><p class="cc-label">${esc(TH()[fi.th])}</p><h3 class="cc-u-index__t"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-u-index__c">${esc(one(x.d))}</p></div><p class="cc-meta">${lvl(fi.lv)}<span>${esc(dur(id))}</span></p>`); }).join('')}</ol>${vide()}</section>
<section class="cc-u-sec cc-u-parcours" id="u-parcours" aria-labelledby="u-p"><div class="cc-stack"><p class="cc-label cc-label--univers">${esc(X.pcK)}</p><h2 id="u-p">${esc(t('qPath'))}</h2><p class="cc-chapo">${esc(t('qWhy').path)}</p></div>
<div class="cc-etapes"><p class="cc-etapes__texte">${esc(X.pcN(pc.length, m))}</p><div class="cc-etapes__barre" aria-hidden="true">${CY.PC_IDS.map((s, i) => `<i${pc.includes(s) ? ' data-fait' : i === pc.length ? ' aria-current="step"' : ''}></i>`).join('')}</div></div><p><a class="cc-btn cc-btn--primaire" href="${go[0]}">${esc(go[1])} ${ARR}</a></p></section>
<section class="cc-u-sec" id="u-fiches" aria-labelledby="u-f">${tete('u-f', X.fT, X.fAll, '#fiches')}<ul class="cc-u-fiches">${FI.map(id => { const x = item(id), fi = F(id); return x ? li(id, `<a class="cc-u-feuille" href="${x.href}"><span class="cc-label">${esc(TH()[fi.th])}</span><strong>${esc(x.t)}</strong><span>${esc(x.d)}</span><span class="cc-meta">${esc(X.fPr)}</span></a>`) : ''; }).join('')}</ul>${vide()}</section>
<section class="cc-u-sec cc-u-glossaire" id="u-glossaire" aria-labelledby="u-g"><p class="cc-label cc-label--univers">${esc(X.gT)}</p><h2 id="u-g">${esc(X.gQ)}</h2><p class="cc-u-mots">${X.gl.map(([id, w]) => `<a href="#glossaire/gl-${id}">${esc(w)}</a>`).join('')}</p><p><a class="cc-btn cc-btn--discret" href="#glossaire">${esc(X.gAll)} ${ARR}</a></p></section>
</div></div>`;
}
CY.route('comprendre', comprendre, init);
CY.UNIVERS.comprendre = comprendre;
})();
