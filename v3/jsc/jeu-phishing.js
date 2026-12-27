/* v3/jsc/jeu-phishing.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-phishing', (t, C, K) => {
 const {A, pl, ci, rc, tx, cy, bg, env, lines, S_, C_} = K;
  bg(C.bleuT, C.surf); env(40, 24, 240, 132, C); ci(62, 46, 9, C.line2); rc(78, 40, 90, 5, 2, C.text2); rc(78, 50, 60, 4, 2, C.line2);
  const k = cy(t, 6), hl = Math.floor(k * 3); lines(56, 76, 5, 190, C, 1 + hl, cy(k * 3, 1));
  const lx = 90 + C_(t * 1.1) * 70, ly = 100 + S_(t * 1.7) * 26; ci(lx, ly, 18, C.bleu, 3); A(.12); ci(lx, ly, 17, C.bleu); A(1); pl([lx + 13, ly + 13, lx + 26, ly + 26], C.bleu, 4);
  for (let i = 0; i <= hl && i < 3; i++){ ci(262, 74 + i * 26, 9, C.warn); tx(String(i + 1), 262, 74 + i * 26, 10, C.haute); }
});
