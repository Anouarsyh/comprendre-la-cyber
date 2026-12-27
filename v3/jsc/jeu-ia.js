/* v3/jsc/jeu-ia.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-ia', (t, C, K) => {
 const {x, A, pl, ci, cy, ez, bg, env, lines} = K;
  bg(C.surf, C.bleuT); env(28, 30, 130, 120, C); const k = cy(t, 6); lines(42, 52, 6, 100, C, 3, ez((k - .2) * 3));
  ci(236, 66, 24, C.bleu); ci(228, 62, 3.5, C.haute); ci(244, 62, 3.5, C.haute); pl([228, 74, 244, 74], C.haute, 2.5); pl([236, 42, 236, 34], C.bleu, 2); ci(236, 32, 3, C.acc);
  const p = cy(t * 1.3, 1); A(1 - p * .3); pl([162, 92, 162 + 50 * p, 92 - 20 * p], C.text2, 2); A(1);
  if (k > .5){ const q = ez((k - .5) * 4); x.save(); x.translate(236, 128); x.scale(q, q); pl([0, -20, 16, -12, 14, 6, 0, 18, -14, 6, -16, -12], C.ok, 0, 1); pl([-6, 0, -1, 5, 8, -5], C.haute, 2.5); x.restore(); }
});
