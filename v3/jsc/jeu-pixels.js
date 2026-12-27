/* v3/jsc/jeu-pixels.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-pixels', (t, C, K) => {
 const {x, rc, tx, cy, ez, bg, sparks} = K;
  bg(C.surf, C.surf); const M = ['0011100', '0111110', '1101011', '1111111', '0111110', '0101010', '0010100'], k = cy(t, 6) * 60;
  for (let r = 0; r < 7; r++){ tx(String(M[r].split('1').length - 1), 98, 30 + r * 18, 10, C.text2); for (let c = 0; c < 7; c++){ const X = 110 + c * 18, Y = 22 + r * 18, i = r * 7 + c;
   rc(X, Y, 16, 16, 2, C.line, 1); if (M[r][c] === '1' && i < k){ const q = ez(Math.min(1, k - i)); x.save(); x.translate(X + 8, Y + 8); x.scale(q, q); rc(-8, -8, 16, 16, 2, C.acc); x.restore(); } } }
  if (k > 49) sparks(9, 173, 85, 70, t, C.acc);
});
