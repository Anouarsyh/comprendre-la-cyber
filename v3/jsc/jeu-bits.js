/* v3/jsc/jeu-bits.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-bits', (t, C, K) => {
 const {A, ci, rc, tx, bg} = K;
  bg(C.surf, C.usurf); const n = Math.floor(t * 2.2) % 256;
  for (let i = 0; i < 8; i++){ const on = (n >> (7 - i)) & 1, X = 36 + i * 32; rc(X, 70, 22, 40, 11, on ? C.acc : C.line); ci(X + 11, on ? 81 : 99, 8, C.haute); tx(String(on), X + 11, 128, 11, on ? C.acc : C.text2); }
  tx(String(n), 160, 40, 26, C.text); A(.5); tx('= ' + n.toString(2).padStart(8, '0'), 160, 152, 12, C.text2); A(1);
});
