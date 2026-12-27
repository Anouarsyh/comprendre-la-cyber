/* v3/jsc/jeu-config.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-config', (t, C, K) => {
 const {A, pl, ci, rc, tx, cy, bg, sparks} = K;
  bg(C.creux, C.surf); rc(50, 18, 220, 144, 8, C.haute); rc(50, 18, 220, 144, 8, C.line2, 1.5); ci(62, 28, 3, C.ko); ci(72, 28, 3, C.warn); ci(82, 28, 3, C.ok);
  const k = cy(t, 6), bad = 3, scan = Math.min(5, Math.floor(k * 9));
  for (let i = 0; i < 6; i++){ const Y = 48 + i * 18; tx(String(i + 1), 64, Y, 9, C.text2); const fix = k > .75 && i === bad; rc(78, Y - 3, 60 + (i * 41 % 90), 6, 3, i === bad && scan >= bad ? (fix ? C.ok : C.ko) : C.line2); }
  A(.25); rc(54, 41 + scan * 18, 212, 14, 3, C.bleu); A(1);
  if (k > .5 && k < .75) sparks(6, 200, 102, 24, t * 2, C.ko); if (k > .75){ pl([238, 100, 244, 106, 256, 94], C.ok, 3); }
});
