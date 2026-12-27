/* v3/jsc/jeu-code.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-code', (t, C, K) => {
 const {A, pl, ci, rc, tx, cy, ez, bg, sparks} = K;
  bg(C.surf, C.usurf); const k = cy(t, 6);
  for (let i = 0; i < 4; i++){ const X = 60 + i * 52, lock = k > .2 + i * .15, d = lock ? [7, 2, 9, 4][i] : Math.floor(t * 12 + i * 3) % 10;
   rc(X, 50, 40, 56, 8, lock ? C.teinte : C.haute); rc(X, 50, 40, 56, 8, lock ? C.acc : C.line2, 2); tx(String(d), X + 20, 79, 26, C.text);
   ci(X + 20, 124, 5, lock ? C.ok : C.line2); if (lock && k < .25 + i * .15) sparks(5, X + 20, 78, 26, t * 3, C.acc); }
  if (k > .82){ A(ez((k - .82) * 6)); rc(250, 64, 34, 28, 6, C.ok); pl([258, 64, 258, 54, 276, 54, 276, 64], C.ok, 3); A(1); }
});
