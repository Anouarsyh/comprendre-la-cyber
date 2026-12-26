/* v3/couvertures.js · Refonte V3, lot 5 : couvertures au trait des 16 articles (SVG en ligne, couleurs des jetons, une idée par image).
   Chargé avec #articles, et après l'affichage d'un article (data-after) : il remplit les emplacements [data-couv] de taille réservée.
   Décoratives (aria-hidden) : le titre est toujours écrit à côté. Aucune requête, aucun stockage, aucun style en ligne.
   Charte : docs/redesign/DESIGN-SYSTEM.md § 8 ; décision V3-26. Classes il-* : v3/lire.css */
(function () {
'use strict';
if (typeof window === 'undefined' || !window.CY) return;
/* briques : feuille, lignes de texte, points */
const F = (x, y, w, h, r = 6) => `<rect class="il-s il-t" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const T = (x, y, L, g = 18) => `<path class="il-t il-d" d="${L.map((w, i) => `M${x} ${y + i * g}h${w}`).join('')}"/>`;
const C = {
  /* l'appel qui affiche le numéro de l'agence ; la demande de code, barrée */
  'faux-conseiller-bancaire': F(70, 40, 120, 220, 18) + T(102, 70, [56]) + '<circle class="il-p" cx="130" cy="120" r="22"/><path class="il-o" stroke-width="2" d="M121 113c2 8 8 14 16 16l4-5-5-4-3 2c-3-1-5-3-6-6l2-3-4-5z"/>' + T(98, 166, [64, 50]) + '<path class="il-a" stroke-dasharray="2 6" d="M196 120c40 0 50-30 88-30"/>' + F(286, 56, 150, 74, 12) + '<path class="il-t" d="M304 80h70"/><path class="il-a" stroke-width="3" d="M306 106h14M330 106h14M354 106h14M378 106h14"/><path class="il-a" stroke-width="2.5" d="m296 150 136 0M300 186h120"/><path data-m="s" class="il-a" stroke-width="2.5" d="m410 160 22 22m0-22-22 22"/>',
  /* un ordinateur, un téléphone, la boucle de mise à jour et sa barre qui avance */
  'mettre-a-jour-ses-appareils': F(60, 60, 220, 140, 10) + '<path class="il-t" d="M40 216h260"/>' + F(318, 90, 86, 150, 14) + '<path class="il-a" stroke-width="2.5" d="M196 116a26 26 0 1 1-8-19M190 88v10h10"/><path class="il-ft" stroke-width="8" d="M96 176h148"/><path data-m="w" pathLength="1" class="il-a" stroke-width="8" d="M96 176h104"/>' + T(336, 118, [50, 40, 46]) + '<path class="il-a" stroke-width="2.5" d="M361 196a10 10 0 1 1-3-7M359 184v6h6"/>',
  /* des ondes de Wi-Fi, et le tunnel qui va de l'appareil au site */
  'wifi-public-vpn': '<path class="il-t il-d" d="M60 124a110 110 0 0 1 150 0M82 150a76 76 0 0 1 106 0M106 176a42 42 0 0 1 58 0"/><circle class="il-p" cx="135" cy="200" r="7"/>' + F(110, 220, 50, 46, 8) + '<path data-m="x" class="il-a" stroke-width="2" d="M170 232h196M170 256h196"/><path class="il-a" stroke-dasharray="2 6" d="M176 244h184"/>' + F(366, 200, 90, 80, 10) + T(382, 226, [56, 44, 50]),
  /* un questionnaire : oui, partiel, non ; une case cochée à moitié */
  'questionnaire-securite-client-assureur': F(110, 26, 260, 250, 8) + '<rect class="il-f" x="190" y="16" width="100" height="22" rx="6"/>' + [70, 122, 174, 226].map((y, i) => `<rect class="il-s il-t" x="140" y="${y}" width="22" height="22" rx="4"/><path class="il-t il-d" d="M178 ${y + 7}h150M178 ${y + 17}h100"/>` + (i === 0 ? `<path class="il-a" data-m="w" pathLength="1" stroke-width="2.5" d="m144 ${y + 11} 5 5 10-11"/>` : i === 1 ? `<path class="il-a" stroke-width="2.5" d="M145 ${y + 11}h12"/>` : '')).join(''),
  /* un trousseau de clés d'administration, et l'œil qui le surveille */
  'qui-garde-les-gardiens': '<path class="il-t" d="M150 88c40-40 140-40 180 0-40 40-140 40-180 0z"/><circle data-m="s" class="il-p" cx="240" cy="88" r="16"/><path class="il-a" stroke-dasharray="2 6" d="M240 110v52"/><circle class="il-s il-t" cx="240" cy="192" r="28"/><path class="il-t" stroke-width="2" d="M214 214v60M214 254h12M214 266h9M266 214v60M266 254h12M266 266h9"/><path class="il-a" stroke-width="2" d="M240 220v62M240 262h13M240 274h10"/>',
  /* une voix, et sa copie fabriquée qui réclame un virement */
  'fraude-president-deepfake': '<path class="il-t" stroke-width="2" d="M40 110h30l10-30 14 60 14-80 14 90 12-50 10 20h40"/><path class="il-a" stroke-width="2" stroke-dasharray="5 5" d="M40 190h30l10-30 14 60 14-80 14 90 12-50 10 20h40"/><path data-m="x" class="il-a" stroke-width="2" d="M210 190h60m-12-12 12 12-12 12"/>' + F(290, 140, 160, 100, 12) + '<path class="il-t" d="M308 170h80"/><path class="il-a" stroke-width="5" d="M308 200h110"/>' + T(308, 222, [60]),
  /* une horloge dont le premier quart est marqué, et huit gestes cochés en file */
  'compte-pirate-premiere-heure': '<circle class="il-s il-t" cx="150" cy="150" r="96"/><path data-m="w" pathLength="1" class="il-a" stroke-width="6" d="M150 54a96 96 0 0 1 96 96"/><path class="il-t" stroke-width="2.5" d="M150 150V92M150 150l34 20"/><circle class="il-p" cx="150" cy="150" r="6"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect class="${i < 3 ? 'il-p' : 'il-s il-t'}" x="300" y="${44 + i * 28}" width="16" height="16" rx="4"/><path class="il-t il-d" d="M326 ${52 + i * 28}h${[100, 80, 110, 70, 96, 84, 104, 76][i]}"/>`).join(''),
  /* une page dont une ligne cachée file jusqu'à l'assistant */
  'prompt-injection-ia': F(46, 40, 180, 230, 4) + T(70, 74, [130, 116, 126, 104, 120], 22) + '<path class="il-a" stroke-width="2" stroke-dasharray="3 5" d="M70 196h126"/>' + T(70, 222, [110, 90], 22) + '<path class="il-a" stroke-dasharray="2 6" d="M200 196c50 0 50-70 96-70"/><path class="il-s il-t" d="M300 84h140a12 12 0 0 1 12 12v72a12 12 0 0 1-12 12h-96l-24 22v-22h-20a12 12 0 0 1-12-12V96a12 12 0 0 1 12-12z"/><path data-m="s" class="il-a" stroke-width="2" d="m370 108 6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/>',
  /* une clé dont le panneton est une empreinte : ce qui ne se recopie pas */
  'passkeys-mfa': '<circle class="il-s il-t" cx="150" cy="150" r="70"/><path data-m="w" pathLength="1" class="il-a" stroke-width="2" d="M112 150a38 38 0 0 1 76 0M124 168a26 26 0 0 1 52-18M136 180a14 14 0 0 1 28-8M150 150v40"/><path class="il-t" stroke-width="2" d="M220 150h200M380 150v34M410 150v24"/><circle class="il-p" cx="420" cy="150" r="6"/>',
  /* trois copies ; la dernière, débranchée, que l'attaquant ne peut pas atteindre */
  'sauvegarde-rancongiciel': [70, 180].map(x => `<ellipse class="il-s il-t" cx="${x + 50}" cy="96" rx="50" ry="16"/><path class="il-t" d="M${x} 96v100c0 9 22 16 50 16s50-7 50-16V96M${x} 146c0 9 22 16 50 16s50-7 50-16"/>`).join('') + '<ellipse class="il-f" cx="390" cy="96" rx="50" ry="16"/><path class="il-a" stroke-width="2" d="M340 96v100c0 9 22 16 50 16s50-7 50-16V96M340 146c0 9 22 16 50 16s50-7 50-16"/><path class="il-t il-d" d="M120 230v30h110v-30"/><path class="il-a" stroke-dasharray="3 6" d="M230 260h80"/><path data-m="s" class="il-a" stroke-width="2.5" d="m310 250 20 20m0-20-20 20"/>',
  /* la boucle en six temps, et le temps de la priorisation qui ressort */
  'cycle-vulnerabilites': '<circle class="il-t il-d" cx="240" cy="150" r="104"/>' + [0, 1, 2, 3, 4, 5].map(i => { const a = (i * 60 - 90) * Math.PI / 180, x = 240 + 104 * Math.cos(a), y = 150 + 104 * Math.sin(a); return `<circle class="${i === 2 ? 'il-p" data-m="s' : 'il-s il-t'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 2 ? 20 : 15}"/>`; }).join('') + '<path class="il-a" stroke-width="2" d="m316 62 12 14-18 2"/><path class="il-t" d="M210 150h60M226 134h28M226 166h28"/>',
  /* gouvernance, risque, conformité : trois cercles et leur cœur commun */
  'grc-en-5-minutes': '<circle class="il-t" cx="200" cy="124" r="78"/><circle class="il-t" cx="280" cy="124" r="78"/><circle class="il-t" cx="240" cy="192" r="78"/><path data-m="u" class="il-p" d="M240 120c18 12 26 30 24 52-16 10-32 10-48 0-2-22 6-40 24-52z"/>',
  /* le lien affiché et l'adresse réelle (domaine fictif) : couverture de l'article à la une de #comprendre */
  'reperer-phishing': F(28, 30, 270, 240, 10) + '<circle class="il-t" cx="58" cy="64" r="12"/><path class="il-t" d="M80 58h90"/><path class="il-t il-d" d="M80 72h120M52 136h210M52 156h190M52 176h200"/><path class="il-t" stroke-width="5" d="M52 108h170"/><rect class="il-p" x="52" y="200" width="150" height="34" rx="17"/><path class="il-o" stroke-width="2" d="M76 217h100"/><path class="il-a" stroke-dasharray="2 6" d="M202 217c50 0 40-62 82-70"/><rect class="il-s il-a" x="284" y="120" width="180" height="50" rx="8"/><text class="il-m" x="296" y="150">secure-l0gin.example</text><path data-m="w" pathLength="1" class="il-a" stroke-width="2" d="M296 158h156"/>',
  /* la roue de César : deux couronnes de lettres, décalées */
  'histoire-chiffrement': '<circle class="il-s il-t" cx="240" cy="150" r="120"/><circle class="il-f" cx="240" cy="150" r="78"/><circle class="il-t" cx="240" cy="150" r="78"/><circle class="il-s il-t" cx="240" cy="150" r="36"/>' + Array.from({ length: 26 }, (_, i) => { const a = i * 2 * Math.PI / 26, c = Math.cos(a), s = Math.sin(a); return `M${(240 + 84 * c).toFixed(1)} ${(150 + 84 * s).toFixed(1)}L${(240 + 112 * c).toFixed(1)} ${(150 + 112 * s).toFixed(1)}`; }).reduce((p, d) => p + d, '<path class="il-t il-d" d="') + '"/><path data-m="w" pathLength="1" class="il-a" stroke-width="2.5" d="M240 72a78 78 0 0 1 54 22m-14 2 14-2-2-14"/>',
  /* la matrice des risques, et l'événement qui tombe hors du cadre */
  'risque-incertitude': '<rect class="il-s il-t" x="60" y="50" width="250" height="200" rx="4"/><path class="il-t il-d" d="M110 50v200M160 50v200M210 50v200M260 50v200M60 90h250M60 130h250M60 170h250M60 210h250"/>' + [[85, 230], [135, 190], [185, 150], [235, 110], [135, 230], [235, 150]].map(([x, y]) => `<circle class="il-t" cx="${x}" cy="${y}" r="7"/>`).join('') + '<circle data-m="s" class="il-p" cx="410" cy="70" r="16"/><path class="il-a" stroke-dasharray="2 6" d="M396 82c-40 40-60 80-60 120"/>',
  /* une phrase de passe longue contre un mot de passe court et « compliqué » */
  'mots-de-passe-longs': '<path class="il-t il-d" d="M60 90h40M60 220h40"/>' + [0, 1, 2, 3].map(i => `<rect class="il-s il-t" x="${116 + i * 60}" y="74" width="14" height="32" rx="4"/>`).join('') + [0, 1, 2, 3, 4, 5].map(i => `<rect class="${i % 2 ? 'il-f' : 'il-s il-t'}" x="${116 + i * 58}" y="198" width="50" height="44" rx="6"/>`).join('') + '<path class="il-ft" stroke-width="8" d="M116 140h340"/><path data-m="w" pathLength="1" class="il-a" stroke-width="8" d="M116 140h70M116 280h340"/>'
};
const svg = slug => C[slug] ? `<svg class="cc-ill cc-couv" viewBox="0 0 480 300" aria-hidden="true" focusable="false">${C[slug]}</svg>` : '';
/* remplit les emplacements vides de la page (bibliothèque, en-tête d'article) */
function fill() {
  document.querySelectorAll('#main [data-couv]:empty').forEach(el => { el.innerHTML = svg(el.dataset.couv); });
  if (CY.bouge) CY.bouge();
}
CY.hooks.push(fill);
CY.COUV = { svg, slugs: () => Object.keys(C), fill };
})();
