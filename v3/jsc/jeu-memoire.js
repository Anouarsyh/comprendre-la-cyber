/* v3/jsc/jeu-memoire.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-memoire', (t, C, K) => {
 const {ci, rc, tx, cy, ez, bg, flip} = K;
  bg(C.usurf, C.surf); const k = cy(t, 7) * 8;
  for (let i = 0; i < 8; i++){ const X = 40 + (i % 4) * 62, Y = 22 + Math.floor(i / 4) * 74, o = Math.min(1, Math.max(0, k - [0, 2, 1, 3, 2, 0, 3, 1][i] * 1.4)), q = o > .5 && o < 1 ? 1 : ez(o * 2) * .5;
   flip(X, Y, 48, 64, k > 7.4 ? Math.max(0, 1 - (k - 7.4) * 2) : q, (w, h) => { rc(0, 0, w, h, 8, C.acc); tx('?', w / 2, h / 2, 20, C.haute); }, (w, h) => { rc(0, 0, w, h, 8, C.haute); rc(0, 0, w, h, 8, C.line2, 1.5); ci(w / 2, h / 2, 11, [C.bleu, C.ok, C.warn, C.ko][[0, 1, 2, 3, 1, 0, 3, 2][i]]); }); }
});
