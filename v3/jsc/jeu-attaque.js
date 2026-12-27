/* v3/jsc/jeu-attaque.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-attaque', (t, C, K) => {
 const {pl, ci, rc, cy, bg, sparks, S_} = K;
  bg(C.usurf, C.surf); const N = 7, k = cy(t, 6), wall = 4;
  for (let i = 0; i < N; i++){ const X = 30 + i * 43, Y = 90 + S_(i * 1.3) * 26; if (i) pl([X - 43, 90 + S_((i - 1) * 1.3) * 26, X, Y], C.line2, 2); ci(X, Y, 11, i < Math.min(wall, k * 9) ? C.ko : C.haute); ci(X, Y, 11, C.text2, 1.5); }
  const p = Math.min(wall - .4, k * 9), i0 = Math.floor(p), q = p - i0, ax = 30 + (i0 + q) * 43, ay = 90 + S_((i0 + q) * 1.3) * 26; ci(ax, ay, 5, C.ko);
  const X = 30 + (wall - .5) * 43; rc(X - 5, 40, 10, 100, 3, C.ok); if (k * 9 > wall - .5) sparks(8, X, ay, 22, t * 2, C.ok);
});
