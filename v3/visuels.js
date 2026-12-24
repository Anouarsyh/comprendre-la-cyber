/* v3/visuels.js · Refonte V3, lot 4 : illustrations au trait (SVG en ligne, couleurs des jetons) et cartes d'outil et de jeu.
   Accueil : chargé après l'affichage (data-after), il remplit l'illustration principale et les aperçus (deux outils, trois jeux).
   #comprendre et #pratiquer : chargé avec la route, ses briques servent à v3/univers.js. Styles : v3/visuels.css.
   Aucune requête, aucun stockage, aucun style en ligne. Expose CY.VISUELS. Charte : docs/redesign/DESIGN-SYSTEM.md § 8 */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
const { esc, t, item, lvl, ARR, PLAY } = CY;
const TX = {
  fr: { alt: 'Une page de texte dont une ligne surlignée est reliée par un fil pointillé à un petit panneau d’interface : un champ, un choix et une coche. Comprendre, puis pratiquer.',
        open: 'Ouvrir', play: 'Jouer', mode: { solo: 'Solo', duo: 'Solo ou duo', defi: 'Solo ou défi' } },
  en: { alt: 'A page of text with one highlighted line linked by a dotted thread to a small interface panel: a field, a choice and a tick. Understand, then practise.',
        open: 'Open', play: 'Play', mode: { solo: 'Solo', duo: 'Solo or duo', defi: 'Solo or challenge' } }
};
const tx = () => TX[CY.LANG] || TX.fr;
const ill = (vb, body, alt) => `<svg class="cc-ill" viewBox="0 0 ${vb}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true" focusable="false"'}>${body}</svg>`;
/* « De la page à l'interface » : une ligne surlignée, un fil, un panneau d'interface (champ, choix, coche) */
const ACCUEIL = '<rect class="il-s il-t cc-apparait" x="36" y="56" width="236" height="316" rx="4"/><path class="il-t cc-trace cc-d1" pathLength="1" stroke-width="5" d="M64 104h150"/><path class="il-t il-d cc-trace cc-d2" pathLength="1" d="M64 146h176M64 170h160M64 194h178M64 242h170M64 266h150M64 290h176M64 314h120"/><rect class="il-f cc-apparait cc-d2" x="58" y="206" width="190" height="24" rx="3"/><path class="il-a cc-trace cc-d3" pathLength="1" stroke-width="2.5" d="M64 218h168"/><path class="il-a cc-apparait cc-d3" stroke-dasharray="2 6" d="M248 218c30 0 22 37 52 37"/><g class="cc-apparait cc-d3"><rect class="il-s il-t" x="300" y="150" width="184" height="232" rx="12"/><path class="il-t il-d" d="M322 182h80M334 211h72M322 296h140M322 316h110M364 352h80"/><rect class="il-t" x="322" y="196" width="140" height="30" rx="6"/><rect class="il-t" x="322" y="242" width="64" height="26" rx="13"/><rect class="il-p" x="398" y="242" width="64" height="26" rx="13"/><circle class="il-a" cx="340" cy="352" r="12"/></g><path class="il-a cc-trace cc-d4" pathLength="1" stroke-width="2" d="m334 352 4.5 4.5 8-9"/>';
const FRAME = '<rect class="il-s il-t" x="8" y="8" width="224" height="80" rx="8"/>';
/* aperçus fictifs dans le style des outils : formulaire et verdict (Vulnérabilités), radar et priorités (hygiène) */
const APERCU = {
  'outil-vulns': ill('240 96', FRAME + '<path class="il-t il-d" d="M22 28h60M22 46h90"/><rect class="il-t" x="22" y="58" width="44" height="16" rx="8"/><rect class="il-p" x="72" y="58" width="44" height="16" rx="8"/><rect class="il-f" x="140" y="20" width="80" height="56" rx="6"/><path class="il-a" stroke-width="5" d="M152 40h40"/><path class="il-t il-d" d="M152 58h54"/>'),
  'outil-hygiene': ill('240 96', FRAME + '<path class="il-t il-d" d="m70 18 30 20-11 36H51L40 38z"/><path class="il-a" stroke-width="2" d="m70 30 20 13-8 22H58l-6-21z"/><circle class="il-p" cx="128" cy="30" r="4"/><circle class="il-p" cx="128" cy="48" r="4"/><circle class="il-p" cx="128" cy="66" r="4"/><path class="il-t il-d" d="M140 30h76M140 48h60M140 66h68"/>')
};
const TILE = x => `<rect class="il-s il-t" x="${x}" y="40" width="40" height="40" rx="6"/>`;
/* décors de jeu : boîte de réception (un message piégé), appel et contre-appel, lettres du mot du jour ; réseau à câbler : v3/univers.js */
const DECOR = {
  'jeu-phishing': ill('320 180', '<rect class="il-s il-t" x="40" y="22" width="240" height="34" rx="6"/><rect class="il-s il-a" stroke-width="2.5" x="40" y="72" width="240" height="34" rx="6"/><rect class="il-s il-t" x="40" y="122" width="240" height="34" rx="6"/><circle class="il-t" cx="60" cy="39" r="7"/><circle class="il-a" cx="60" cy="89" r="7"/><circle class="il-t" cx="60" cy="139" r="7"/><path class="il-t il-d" d="M78 39h110M78 139h86"/><path class="il-a" d="M78 89h120"/><path class="il-a" stroke-width="2.5" d="m246 82 12 14m0-14-12 14"/>'),
  'jeu-fraude': ill('320 180', '<rect class="il-s il-t" x="44" y="20" width="76" height="140" rx="14"/><path class="il-t il-d" d="M72 34h20M70 146h24M60 64h44M60 80h36M60 96h40"/><path class="il-s il-t" d="M148 36h120a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10h-92l-16 14V86h-12a10 10 0 0 1-10-10V46a10 10 0 0 1 10-10z"/><path class="il-t il-d" d="M160 54h84M160 70h60"/><path class="il-a" stroke-width="2" d="M266 112c0 28-40 44-124 30m10-12-12 12 14 6"/>'),
  'jeu-mot': ill('320 180', '<rect class="il-p" x="32" y="40" width="40" height="40" rx="6"/>' + TILE(86) + '<rect class="il-f" x="140" y="40" width="40" height="40" rx="6"/>' + TILE(194) + '<rect class="il-p" x="248" y="40" width="40" height="40" rx="6"/><g class="il-d" transform="translate(0 60)">' + [32, 86, 140, 194, 248].map(TILE).join('') + '</g>')
};
const one = s => { s = String(s || ''); const m = /^[\s\S]+?[.!?…](?=\s+[A-ZÀ-ÖØ-Þ«“"]|$)/.exec(s); return m ? m[0] : s; };
const meta = (n, dur) => `<p class="cc-meta">${lvl(n)}${dur ? `<span>${esc(dur)}</span>` : ''}</p>`;
const mt = id => tx().mode[PLAY[id] || 'solo'];
const mode = id => `<p class="cc-mode" data-mode="${PLAY[id] || 'solo'}">${esc(mt(id))}</p>`;
const CARD = {
  outil: (x, n, dur, ap, desc) => `<article class="cc-card-outil"><div class="cc-card-outil__apercu">${ap}</div><div class="cc-card-outil__corps"><h3 class="cc-card-outil__titre"><a href="${x.href}">${esc(x.t)}</a></h3><p class="cc-card-outil__desc">${esc(desc || one(x.d))}</p></div><div class="cc-card-outil__pied">${meta(n, dur)}<span class="cc-card-outil__action" aria-hidden="true">${tx().open} →</span></div></article>`,
  jeu: (x, n, dur, decor) => `<article class="cc-card-jeu"><div class="cc-card-jeu__decor">${decor}</div>${mode(x.id)}<h3 class="cc-card-jeu__titre"><a href="${x.href}">${esc(x.t)}</a></h3><div class="cc-card-jeu__pied">${meta(n, dur)}<span class="cc-card-jeu__jouer" aria-hidden="true">${tx().play} ${ARR}</span></div></article>`
};
/* niveau et durée des aperçus de l'accueil (fiches F3 de v2/fiches.js, non chargé sur l'accueil ; identité contrôlée par qa/v3-accueil-check.mjs) */
const HM = { 'outil-vulns': [3, 5], 'outil-hygiene': [1, 5], 'jeu-phishing': [1, 10], 'jeu-fraude': [1, 5], 'jeu-mot': [1, 3] };
function fill(h) {
  if (h !== 'accueil') return;
  const m = document.getElementById('main'), a = m && m.querySelector('[data-ill="accueil"]:empty'), b = m && m.querySelector('[data-ill="apercus"]:empty');
  const L = (ids, f, c) => `<ul class="cc-grid cc-grid--${c}">${ids.map(item).filter(Boolean).map(x => `<li>${f(x, HM[x.id][0], t('dAboutH')(HM[x.id][1]))}</li>`).join('')}</ul>`;
  if (a) a.innerHTML = ill('520 440', ACCUEIL, tx().alt);
  if (b) b.innerHTML = L(['outil-vulns', 'outil-hygiene'], (x, n, d) => CARD.outil(x, n, d, APERCU[x.id]), 2) + L(['jeu-phishing', 'jeu-fraude', 'jeu-mot'], (x, n, d) => CARD.jeu(x, n, d, DECOR[x.id]), 3);
}
CY.hooks.push(fill);
CY.VISUELS = { ill, FRAME, APERCU, DECOR, CARD, mt };
})();
