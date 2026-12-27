/* v3/jsc/jeu-cesar.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-cesar', (t, C, K) => {
 const {pl, ci, tx, bg, PI2, S_, C_} = K;
  bg(C.usurf, C.surf); const a = S_(t * .6) * .6 + t * .15;
  for (const [R0, rot, c] of [[70, a, C.text2], [48, -a * .7, C.acc]]){ ci(160, 90, R0 + 12, C.line, 1); for (let i = 0; i < 13; i++){ const q = rot + i / 13 * PI2; tx(String.fromCharCode(65 + i * 2), 160 + C_(q) * R0, 90 + S_(q) * R0, 11, c); } }
  ci(160, 90, 22, C.haute); ci(160, 90, 22, C.acc, 2); pl([160, 90, 160 + C_(t) * 18, 90 + S_(t) * 18], C.acc, 2.5); pl([160, 8, 155, 0, 165, 0], C.warn, 0, 1);
});
