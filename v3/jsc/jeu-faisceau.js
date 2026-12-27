/* v3/jsc/jeu-faisceau.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-faisceau', (t, C, K) => {
 const {x, A, st, pl, ci, cy, bg, sparks, pkt, S_, C_} = K;
  bg(C.creux, C.surf); A(.7); for (let X = 16; X < 320; X += 20) for (let Y = 14; Y < 180; Y += 20) ci(X, Y, .9, C.line2); A(1);
  const P = k => [160 + C_(k * 1.3) * 118 + S_(k * 2.9) * 14, 90 + S_(k * 1.9) * 58];
  for (let L = 0; L < 3; L++){ x.beginPath(); for (let i = 0; i <= 40; i++){ const p = P(t * .9 - i * .035); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.lineCap = 'round'; x.lineJoin = 'round'; A([.16, 1, .8][L]); st([C.acc, C.acc, C.haute][L], [16, 7, 1.6][L]); x.stroke(); }
  A(1); const h = P(t * .9); ci(h[0], h[1], 6, C.text); ci(h[0], h[1], 2, C.haute); sparks(6, h[0], h[1], 16, t * 1.5, C.acc);
  [[70, 50], [240, 130], [210, 40]].forEach(([X, Y], i) => { const p = cy(t * .8 + i / 3, 1); A(.4 * (1 - p)); ci(X, Y, 8 + p * 10, C.bleu, 1.5); A(1); pkt(X, Y, C.bleu, C.haute); });
  const wy = 90 + S_(t * 1.2) * 40; x.lineCap = 'round'; pl([120, wy - 26, 120, wy + 26], C.ko, 7); x.lineCap = 'butt';
});
