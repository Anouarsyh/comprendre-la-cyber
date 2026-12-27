/* v3/jsc/jeu-mot.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-mot', (t, C, K) => {
 const {rc, tx, cy, ez, bg, flip} = K;
  bg(C.usurf, C.surf); const w = 'CYBER', S = [2, 1, 0, 2, 2], k = cy(t, 5) * 6;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++){ const X = 70 + i * 38, Y = 30 + r * 64, o = r ? Math.min(1, Math.max(0, k - i * .7)) : 1, s = r ? 2 : S[i];
   flip(X, Y, 32, 44, ez(o), (ww, h) => { rc(0, 0, ww, h, 5, C.line2, 2); }, (ww, h) => { rc(0, 0, ww, h, 5, [C.line2, C.warn, C.ok][s]); tx(w[i], ww / 2, h / 2, 18, C.haute); }); }
});
