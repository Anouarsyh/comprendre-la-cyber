/* v3/jsc/jeu-parefeu.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-parefeu', (t, C, K) => {
 const {x, A, fl, pl, rc, cy, bg, sparks, pkt, PI2} = K;
  bg(C.surf, C.creux);
  for (let l = 0; l < 3; l++){ const Y = 40 + l * 50; pl([10, Y + 22, 250, Y + 22], C.line, 1); }
  const open = cy(t, 3) < .5; rc(256, 20, 10, 150, 3, open ? C.ok : C.ko); for (let k = 0; k < 6; k++) pl([256, 30 + k * 25, 266, 30 + k * 25], C.surf, 1.5);
  for (let l = 0; l < 3; l++){ const Y = 46 + l * 50, p = cy(t * .5 + l * .37, 1), X = 20 + p * 230, s = l;
   if (!open && X > 236){ const b = (X - 236) / 14; A(1 - b); }
   x.beginPath(); if (s === 0) x.arc(X, Y, 10, 0, PI2); else if (s === 1) x.rect(X - 9, Y - 9, 18, 18); else { x.moveTo(X, Y - 11); x.lineTo(X + 11, Y + 9); x.lineTo(X - 11, Y + 9); } fl(C.bleu); x.fill(); A(1); }
  if (open){ for (let k = 0; k < 3; k++){ const p = cy(t * .7 + k / 3, 1); A(1 - p); pkt(276 + p * 34, 46 + k * 50, C.ok, C.haute); } A(1); } else sparks(6, 250, 96, 26, t, C.ko);
});
