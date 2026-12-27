/* v3/jsc/jeu-mots-meles.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-mots-meles', (t, C, K) => {
 const {A, rc, tx, cy, ez, bg} = K;
  bg(C.surf, C.usurf); const W = 'PAREFEUXSECRETSPHISHINGCLEPATCHWIFIMFAVPN', k = cy(t, 5);
  const r0 = Math.floor(t / 5) % 6; A(.35 + .4 * ez(k * 3)); rc(58, 22 + r0 * 24, 30 + 170 * ez(k * 2), 20, 10, C.warn); A(1);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) tx(W[(r * 7 + c * 3) % W.length], 70 + c * 22, 32 + r * 24, 13, r === r0 && c * 22 < 170 * ez(k * 2) ? C.text : C.text2);
});
