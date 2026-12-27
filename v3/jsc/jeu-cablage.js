/* v3/jsc/jeu-cablage.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-cablage', (t, C, K) => {
 const {x, pl, ci, rc, cy, bg, glow} = K;
  bg(C.usurf, C.surf); const k = cy(t, 5) * 6;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++){ const X = 70 + c * 40, Y = 40 + r * 40, i = r * 5 + c, lit = i <= k * 3; rc(X - 17, Y - 17, 34, 34, 6, C.haute); rc(X - 17, Y - 17, 34, 34, 6, C.line, 1);
   x.save(); x.translate(X, Y); x.rotate(Math.round(Math.min(1, Math.max(0, k * 3 - i + 1))) * 1.57 + (i % 3) * 1.57); pl([-17, 0, 0, 0, 0, 17], lit ? C.acc : C.line2, 5); x.restore(); }
  rc(18, 64, 30, 32, 5, C.text2); ci(33, 72, 3, cy(t, .6) < .5 ? C.ok : C.acc); rc(272, 64, 30, 32, 5, C.bleu); glow(287, 80, 18, C.acc);
});
