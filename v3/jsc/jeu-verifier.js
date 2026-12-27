/* v3/jsc/jeu-verifier.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-verifier', (t, C, K) => {
 const {x, A, st, pl, ci, rc, cy, ez, bg} = K;
  bg(C.bleuT, C.surf); rc(118, 10, 84, 160, 14, C.text); rc(124, 22, 72, 136, 6, C.haute); const k = cy(t, 6);
  A(ez(k * 5)); rc(130, 34 + (1 - ez(k * 5)) * 14, 60, 28, 6, C.warn); rc(136, 42, 40, 4, 2, C.haute); rc(136, 50, 28, 4, 2, C.haute); A(1);
  if (k > .3){ const q = ez((k - .3) * 4); pl([200, 60, 200 + 46 * q, 60], C.acc, 2.5); if (q > .9) pl([238, 54, 246, 60, 238, 66], C.acc, 2.5); }
  if (k > .5){ const ph = cy(t, .7); ci(272, 60, 14, C.acc); for (let i = 0; i < 2; i++){ A(1 - (i / 2 + ph) % 1); x.beginPath(); x.arc(272, 60, 18 + ((i / 2 + ph) % 1) * 14, -.8, .8); st(C.acc, 2); x.stroke(); } A(1); }
  if (k > .72){ A(ez((k - .72) * 5)); ci(160, 118, 16, C.ok); pl([152, 118, 158, 124, 169, 112], C.haute, 3); A(1); }
});
