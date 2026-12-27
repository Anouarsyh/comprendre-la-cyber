/* v3/jsc/jeu-morpion.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-morpion', (t, C, K) => {
 const {x, st, pl, cy, ez, bg, sparks, PI2} = K;
  bg(C.usurf, C.surf); const X0 = 115, Y0 = 15, s = 50;
  for (let i = 1; i < 3; i++){ pl([X0 + i * s, Y0 + 4, X0 + i * s, Y0 + 3 * s - 4], C.text2, 3); pl([X0 + 4, Y0 + i * s, X0 + 3 * s - 4, Y0 + i * s], C.text2, 3); }
  const mv = [4, 0, 2, 6, 8, 1, 7], k = cy(t, 8) * 9, n = Math.floor(k);
  mv.forEach((c, i) => { if (i > n) return; const q = i === n ? ez(k - n) : 1, cx = X0 + (c % 3) * s + s / 2, cY = Y0 + Math.floor(c / 3) * s + s / 2, r = 15;
   if (i % 2 === 0){ pl([cx - r, cY - r, cx - r + 2 * r * Math.min(1, q * 2), cY - r + 2 * r * Math.min(1, q * 2)], C.acc, 5); if (q > .5) pl([cx + r, cY - r, cx + r - 2 * r * (q * 2 - 1), cY - r + 2 * r * (q * 2 - 1)], C.acc, 5); }
   else { x.beginPath(); x.arc(cx, cY, r, -1.57, -1.57 + PI2 * q); st(C.bleu, 5); x.stroke(); } });
  if (n >= 7){ const q = ez(k - 7); pl([X0 + 25, Y0 + 125, X0 + 25 + 100 * q, Y0 + 125 - 0 * q], C.warn, 4); sparks(6, X0 + 75, Y0 + 125, 30, t, C.warn); }
});
