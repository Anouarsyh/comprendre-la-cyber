/* v3/jsc/jeu-serpent.js · écran-titre animé (P4-15), dessiné par v3/jeu-scene.js dans un espace de 320 × 180 ; t en secondes, C = couleurs du thème. */
CY.JSC && CY.JSC.def('jeu-serpent', (t, C, K) => {
 const {x, A, st, pl, ci, rc, cy, bg} = K;
  bg(C.surf, C.surf); A(.8); for (let i = 0; i <= 16; i++) pl([i * 20, 0, i * 20, 180], C.line, 1); for (let i = 0; i <= 9; i++) pl([0, i * 20, 320, i * 20], C.line, 1); A(1);
  const loop = [[2, 2], [13, 2], [13, 6], [5, 6], [5, 4], [9, 4]], seg = [];
  let tot = 0; for (let i = 0; i < loop.length; i++){ const a = loop[i], b = loop[(i + 1) % loop.length], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); seg.push([a, b, l]); tot += l; }
  const at = d => { d = (d % tot + tot) % tot; for (const [a, b, l] of seg){ if (d <= l){ const k = d / l; return [(a[0] + (b[0] - a[0]) * k) * 20 + 10, (a[1] + (b[1] - a[1]) * k) * 20 + 10]; } d -= l; } return [0, 0]; };
  const d = t * 3.2; x.beginPath(); for (let i = 0; i <= 24; i++){ const p = at(d - i * .25); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.lineCap = 'round'; x.lineJoin = 'round'; st(C.acc, 12); x.stroke();
  const h = at(d); ci(h[0], h[1], 8, C.text);
  const f = at(d + 6 - (d % 6)), p = cy(t, .9); rc(f[0] - 7, f[1] - 5, 14, 10, 2, C.ok); A(.5 * (1 - p)); ci(f[0], f[1], 8 + p * 8, C.ok, 1.5); A(1);
  [[3, 7], [15, 1], [10, 8]].forEach(([c, r]) => { rc(c * 20 + 2, r * 20 + 2, 16, 16, 2, C.ko); pl([c * 20 + 4, r * 20 + 10, c * 20 + 16, r * 20 + 10], C.surf, 1.5); });
});
