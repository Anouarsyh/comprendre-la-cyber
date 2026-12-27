/* v3/jsc/jeu-triage.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-triage', (t, C, K) => {
 const {x, A, st, pl, ci, rc, cy, bg} = K;
  bg(C.surf, C.creux); [[16, 'Internet'], [118, ''], [220, '']].forEach(([X], i) => { rc(X, 24, 88, 132, 10, [C.ko, C.bleu, C.ok][i], 1.5); A(.08); rc(X, 24, 88, 132, 10, [C.ko, C.bleu, C.ok][i]); A(1); });
  for (let i = 0; i < 6; i++){ const X = 30 + (i % 3) * 102 + (i > 2 ? 34 : 0), Y = 60 + (i > 2 ? 54 : 0), e = (i * 29 % 70) + 20; rc(X, Y, 44, 22, 5, C.haute); rc(X + 4, Y + 15, 36 * e / 100, 3, 1.5, i === 0 ? C.ko : C.warn); ci(X + 8, Y + 7, 3, i === 0 || i === 4 ? C.ko : C.line2); }
  const p = cy(t, 2.6); x.beginPath(); x.moveTo(0, 30); x.quadraticCurveTo(40, -10 + p * 20, 52 + p * 10, 64); A(1 - p * .4); st(C.ko, 2); x.setLineDash ? x.setLineDash([5, 4]) : 0; x.stroke(); if (x.setLineDash) x.setLineDash([]); A(1);
  const sh = cy(t, 5.2) > .5; x.save(); x.translate(56, 72); x.scale(sh ? 1 : .8, sh ? 1 : .8); pl([0, -14, 11, -8, 10, 4, 0, 12, -10, 4, -11, -8], sh ? C.ok : C.line2, 0, 1); x.restore();
});
