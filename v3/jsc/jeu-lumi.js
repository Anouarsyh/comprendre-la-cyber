/* v3/jsc/jeu-lumi.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-lumi', (t, C, K) => {
 const {x, A, st, fl, pl, ci, rc, cy, ez, bg, glow, sparks, star, S_} = K;
  bg(C.bleuT, C.surf);
  A(.45); for (let k = 0; k < 6; k++){ const bx = cy(k / 6 - t * .02, 1) * 400 - 40, h = 50 + k % 3 * 22; pl([bx, 160, bx + 11, 160 - h, bx + 22, 160], C.line2, 1.4); pl([bx + 4, 160 - h * .45, bx + 18, 160 - h * .45], C.line2, 1); ci(bx + 11, 157 - h, 1.6, C.acc); } A(1);
  for (let k = 0; k < 3; k++){ x.beginPath(); x.moveTo(262, 52 + k * 26); x.quadraticCurveTo(150, 82 + k * 26 + S_(t * 1.7 + k) * 9, 28, 62 + k * 24); st(C.line2, 1.3); x.stroke(); }
  pl([240, 172, 262, 30, 284, 172], C.text2, 2.2); for (let i = 1; i < 6; i++){ const y = 172 - i * 24, d = 22 - i * 3.3; pl([262 - d, y, 262 + d, y, 262 - d + 3, y - 20], C.text2, 1.2); }
  const ph = cy(t, 1.4); for (let k = 0; k < 3; k++){ const q = (k / 3 + ph) % 1; A(1 - q); x.beginPath(); x.arc(262, 26, 6 + q * 24, -2.6, -.55); st(C.acc, 1.6); x.stroke(); } A(1); ci(262, 26, 3.6, cy(t, .8) < .5 ? C.acc : C.ok);
  fl(C.creux); x.fillRect(0, 160, 320, 20); pl([0, 160.5, 320, 160.5], C.line2, 1.5); rc(66, 122, 62, 7, 3, C.line2); rc(146, 96, 52, 7, 3, C.acc);
  [[97, 108], [172, 82], [36, 146]].forEach(([X, Y], i) => { const b = S_(t * 3 + i) * 2.5; pl([X, Y - 7 + b, X + 5, Y + b, X, Y + 7 + b, X - 5, Y + b], C.bleu, 0, 1); });
  const ex = 214 + S_(t * 1.3) * 18; star(ex, 152, 7, C.warn, t * 2);
  const k = cy(t, 6), X = 18 + ez(k) * 196, j = Math.abs(S_(k * Math.PI * 3)), Y = 151 - j * (k > .33 && k < .66 ? 64 : 40);
  glow(X, Y, 26 + S_(t * 4) * 3, C.bleu); ci(X, Y, 8.5, C.haute); ci(X, Y, 8.5, C.bleu, 2.5); ci(X + 3, Y - .5, 3, C.text); pl([X - 2, Y - 8, X - 6, Y - 14], C.text2, 1.5); ci(X - 6, Y - 14, 2, C.acc);
  sparks(8, X, Y, 20, t * 1.2, C.warn);
});
