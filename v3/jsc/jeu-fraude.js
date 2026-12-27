/* v3/jsc/jeu-fraude.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-fraude', (t, C, K) => {
 const {x, A, st, pl, ci, rc, cy, ez, bg, S_} = K;
  bg(C.usurf, C.surf); const k = cy(t, 6), ring = k < .45;
  x.save(); x.translate(110, 92); x.rotate(ring ? S_(t * 30) * .12 : 0); rc(-30, -54, 60, 108, 10, C.text); rc(-25, -44, 50, 84, 4, C.haute); ci(0, -10, 13, ring ? C.ko : C.line2); x.restore();
  if (ring) for (let i = 0; i < 3; i++){ const q = cy(t * 1.2 + i / 3, 1); A(1 - q); x.beginPath(); x.arc(110, 92, 64 + q * 26, -.6, .6); st(C.ko, 2.5); x.stroke(); x.beginPath(); x.arc(110, 92, 64 + q * 26, 2.54, 3.74); x.stroke(); }
  A(1); if (!ring){ const q = ez((k - .45) * 4); pl([150, 92, 150 + 70 * q, 92], C.acc, 3); if (q > .95){ rc(224, 66, 52, 52, 26, C.acc); pl([238, 90, 248, 100, 264, 82], C.haute, 4); } }
});
