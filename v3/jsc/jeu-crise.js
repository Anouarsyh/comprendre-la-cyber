/* v3/jsc/jeu-crise.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-crise', (t, C, K) => {
 const {A, pl, ci, rc, cy, bg, S_} = K;
  bg(C.creux, C.surf); const P = [[70, 50], [130, 36], [190, 52], [250, 40], [100, 110], [170, 120], [240, 112]], k = cy(t, 7) * 8;
  [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [2, 5], [3, 6]].forEach(([a, b]) => pl([P[a][0], P[a][1], P[b][0], P[b][1]], C.line2, 1.5));
  P.forEach(([X, Y], i) => { const inf = k > [0, 1.2, 2.2, 9, 1.8, 3, 9][i], cut = k > 4; rc(X - 14, Y - 11, 28, 22, 4, inf ? (cut && k > 5.5 + i * .2 ? C.ok : C.ko) : C.haute); rc(X - 14, Y - 11, 28, 22, 4, C.text2, 1.2); if (cut && (i === 3 || i === 6)){ A(.6); ci(X, Y, 20, C.bleu, 2); A(1); } });
  for (let i = 0; i < 3; i++){ const v = [70 - k * 5, 60 + S_(t + i) * 8, 30 + k * 7][i]; rc(40 + i * 86, 156, 70, 8, 4, C.line); rc(40 + i * 86, 156, 70 * Math.max(.05, Math.min(1, v / 100)), 8, 4, [C.acc, C.bleu, C.warn][i]); }
});
